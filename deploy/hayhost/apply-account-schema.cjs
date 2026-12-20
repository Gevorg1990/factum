// Run by the hosting account only, over its existing secure Neon connection.
const fs = require('node:fs')
const {randomUUID,createHash}=require('node:crypto')
const {Pool}=require('./probe/node_modules/@neondatabase/serverless')
const name='20261220000000_mail_and_identity'
const sql=fs.readFileSync(name+'.sql','utf8')
const checksum=createHash('sha256').update(sql).digest('hex')
const pool=new Pool({connectionString:require('./cognitio-runtime.json').DATABASE_URL,max:1})
async function apply(){
  if(checksum!==process.argv[2])throw Error('Checksum mismatch')
  const db=await pool.connect()
  try{
    await db.query('BEGIN')
    await db.query("SET LOCAL lock_timeout='5s'")
    await db.query('SELECT pg_advisory_xact_lock(72707369)')
    const prior=await db.query('SELECT checksum,finished_at FROM "_prisma_migrations" WHERE migration_name=$1 AND rolled_back_at IS NULL',[name])
    if(!prior.rowCount){
      const check=await db.query('SELECT count(*)::int AS n FROM "_prisma_migrations" WHERE finished_at IS NULL AND rolled_back_at IS NULL')
      if(check.rows[0].n)throw Error('Unfinished migration')
      const id=randomUUID()
      await db.query('INSERT INTO "_prisma_migrations" (id,checksum,migration_name,started_at) VALUES ($1,$2,$3,now())',[id,checksum,name])
      await db.query(sql)
      await db.query('UPDATE "_prisma_migrations" SET finished_at=now(),applied_steps_count=1 WHERE id=$1',[id])
    }else if(prior.rows[0].checksum!==checksum||!prior.rows[0].finished_at)throw Error('Migration history mismatch')
    const counts=await db.query('SELECT (SELECT count(*) FROM "User" WHERE NOT "activationRequired") AS members, (SELECT count(*) FROM "DonationNotice") AS notices, (SELECT count(*) FROM "PendingRegistration") AS pending')
    await db.query('COMMIT')
    console.log('Account schema ready',JSON.stringify(counts.rows[0]))
  }catch(e){await db.query('ROLLBACK');throw e}
  finally{db.release();await pool.end()}
}
apply().catch(e=>{console.error('Account migration error',e.name,e.code||'');process.exit(1)})
