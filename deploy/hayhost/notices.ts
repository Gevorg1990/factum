import { Pool } from '@neondatabase/serverless'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { dispatchMail, thankYouMessage } from '../../server/utils/siteMail'

async function localNotices(root:string) {
  const {client} = createRequire(resolve(__dirname,'index.mjs'))('./local-database.cjs')
  const db:import('@prisma/client').PrismaClient=client(root)
  try {
    if(process.argv.includes('--check')){
      await db.donationNotice.count()
      console.log('Mail queue ready')
      return
    }
    const now=new Date()
    await db.pendingRegistration.deleteMany({where:{expiresAt:{lt:now}}})
    await db.rateLimit.deleteMany({where:{expiresAt:{lt:now}}})
    for(let n=0;n<20;n++){
      if(existsSync(resolve(root,'database-freeze')))break
      const item=await db.$transaction(async tx=>{
        const [job]=await tx.$queryRaw<{donationId:string}[]>`SELECT donationId FROM DonationNotice
          WHERE sentAt IS NULL AND nextAttempt<=UTC_TIMESTAMP(3) AND claimedAt IS NULL AND attempts<6
          ORDER BY nextAttempt,donationId LIMIT 1 FOR UPDATE SKIP LOCKED`
        if(!job)return null
        return tx.donationNotice.update({where:{donationId:job.donationId},data:{claimedAt:new Date(),attempts:{increment:1}},
          select:{attempts:true,donation:{select:{id:true,amountAmd:true,receivedAt:true,user:{select:{name:true,email:true}}}}}})
      })
      if(!item)break
      const {id,amountAmd,receivedAt,user}=item.donation
      const identifier=createHash('sha256').update('donation:'+id).digest('hex')
      try{
        const content=await thankYouMessage({id,amountAmd,receivedAt,...user},resolve(__dirname,'..'))
        await dispatchMail({...content,messageId:'<'+identifier+'@cognitio.am>'})
      }catch{
        await db.donationNotice.updateMany({where:{donationId:id,sentAt:null},data:{
          claimedAt:null,nextAttempt:new Date(Date.now()+300000*2**(item.attempts-1))}})
        console.warn('Donation notice failed',identifier.slice(0,12))
        continue
      }
      await db.donationNotice.update({where:{donationId:id},data:{sentAt:new Date()}})
    }
  }finally{await db.$disconnect()}
}

// Runs from the cPanel scheduler, independent of open tabs and site traffic.
async function main(){
  const root=resolve(__dirname,'../../..')
  require('../app.cjs').init(root)
  if(existsSync(resolve(root,'database-freeze')))return
  if(process.env.FACTUM_DB_DRIVER==='mariadb')return localNotices(root)
  const db=new Pool({connectionString:process.env.DATABASE_URL,max:1,connectionTimeoutMillis:15000})
  try {
    await db.query('DELETE FROM "PendingRegistration" WHERE "expiresAt" < CURRENT_TIMESTAMP')
    await db.query('DELETE FROM "RateLimit" WHERE "expiresAt" < CURRENT_TIMESTAMP')
    for (let i=0;i<20;i++){
      const result=await db.query(`
        WITH job AS (
          SELECT "donationId" FROM "DonationNotice"
          WHERE "sentAt" IS NULL AND "nextAttempt"<=CURRENT_TIMESTAMP
            AND "claimedAt" IS NULL AND attempts<6
          ORDER BY "nextAttempt","donationId" LIMIT 1 FOR UPDATE SKIP LOCKED
        ), claimed AS (
          UPDATE "DonationNotice" n SET "claimedAt"=CURRENT_TIMESTAMP, attempts=attempts+1
          FROM job WHERE n."donationId"=job."donationId" RETURNING n."donationId"
        )
        SELECT d.id,d."amountAmd",d."receivedAt",u.email,u.name
        FROM claimed c JOIN "ConfirmedDonation" d ON d.id=c."donationId"
        JOIN "User" u ON u.id=d."userId"
      `)
      if(!result.rowCount)break
      const row=result.rows[0]
      const identifier=createHash('sha256').update('donation:'+row.id).digest('hex')
      try {
        const content=await thankYouMessage({...row,receivedAt:new Date(row.receivedAt)},resolve(__dirname,'..'))
        await dispatchMail({...content,messageId:'<'+identifier+'@cognitio.am>'})
      }catch{
        // Retry transport failures only. A crash after handoff is kept for manual review.
        await db.query(`UPDATE "DonationNotice" SET "claimedAt"=NULL,
           "nextAttempt"=CURRENT_TIMESTAMP + interval '5 minutes' * power(2,attempts-1)
           WHERE "donationId"=$1 AND "sentAt" IS NULL`,[row.id])
        console.warn('Donation notice failed',identifier.slice(0,12))
        continue
      }
      await db.query(`UPDATE "DonationNotice" SET "sentAt"=CURRENT_TIMESTAMP WHERE "donationId"=$1`,[row.id])
    }
    if(process.argv.includes('--check'))console.log('Mail queue ready')
  }finally{await db.end()}
}
main().catch((e)=>{console.error('Mail queue error',e.name,e.code||'');process.exitCode=1})
