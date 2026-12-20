import { Pool } from '@neondatabase/serverless'
import { createHash } from 'node:crypto'
import { resolve } from 'node:path'
import { dispatchMail, thankYouMessage } from '../../server/utils/siteMail'

// Runs from the cPanel scheduler, independent of open tabs and site traffic.
async function main(){
  const root=resolve(__dirname,'../../..')
  require('../app.cjs').init(root)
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
