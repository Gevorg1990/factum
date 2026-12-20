const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {createRequire}=require('node:module')
const assert=require('node:assert/strict')
const release=__dirname
async function run(){
  const {init}=require('./app.cjs')
  const server=path.join(release,'server','index.mjs')
  const fromServer=createRequire(server)
  const live=process.argv.includes('--live')
  if (live) init(path.dirname(path.dirname(release)))
  else {
    // Import the real production entry point with no live credentials on the runner.
    process.env.FACTUM_NEON_WSS='1'
    process.env.DATABASE_URL='postgresql://test@invalid.invalid/build'
  }
  process.env.NODE_ENV='production'
  const {listener}=await import(pathToFileURL(server).href)
  assert.equal(typeof listener,'function')
  const ffmpeg=fromServer('ffmpeg-static')
  fs.accessSync(ffmpeg,fs.constants.X_OK)
  require('node:child_process').execFileSync(ffmpeg,['-version'],{stdio:'ignore',timeout:8000})
  const sharp=fromServer('sharp')
  await sharp({create:{width:5,height:5,channels:3,background:'#fff'}}).webp().toBuffer()
  if (!live) return
  // Render the actual MIME stream in memory. No message or verification code is sent.
  const keyPath=process.env.COGNITIO_DKIM_FILE
  assert.equal(fs.statSync(keyPath).mode & 0o077,0)
  const {signedMail,mailbox}=fromServer('./mail.cjs')
  const preview=fromServer('nodemailer').createTransport({streamTransport:true,buffer:true,newline:'unix'})
  const mail=await preview.sendMail(signedMail({to:mailbox,subject:'COGNITIO',text:'Բարի գալուստ'},fs.readFileSync(keyPath,'utf8')))
  const headers=mail.message.toString().split(/\r?\n\r?\n/)[0].replace(/\r?\n[ \t]+/g,' ')
  assert.match(headers,/^DKIM-Signature: .*d=cognitio\.am;.*s=site202612;/mi)
  console.log('DKIM signed preview verified')
  const {PrismaClient}=fromServer('@prisma/client')
  const {PrismaNeon}=fromServer('@prisma/adapter-neon')
  const local=process.env.FACTUM_DB_DRIVER==='mariadb'
  const db=local ? fromServer('./local-database.cjs').client(process.env.FACTUM_DB_ROOT) : new PrismaClient({adapter:new PrismaNeon({connectionString:process.env.DATABASE_URL,max:1,connectionTimeoutMillis:15000})})
  try {
    const count=await db.content.count({where:{kind:'ARTICLE',status:'PUBLISHED'}})
    assert(count>0)
    const result=local ? [{n:await db.content.count({where:{kind:'CATEGORY'}})}] : await db.$queryRawUnsafe('SELECT count(*)::int AS n FROM "Content" WHERE kind=\'CATEGORY\'')
    assert(result[0].n>0)
    await db.user.findFirst({select:{googleSubject:true,activationRequired:true}})
    await db.pendingRegistration.count()
    await db.donationNotice.count()
    fs.accessSync('/usr/sbin/sendmail',fs.constants.X_OK)
    console.log('CMS check passed',count,result[0].n)
  }finally{await db.$disconnect()}
}
run().then(()=>{console.log('Release ready');process.exit(0)},err=>{console.error('Release check failed',err.name,err.code||'',process.argv.includes('--live')?'':err.message.slice(0,750));process.exit(1)})
