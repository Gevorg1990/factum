const { protect, allowed, speechEnv } = require('./app.cjs')
const assert = require('node:assert/strict')
const { createHash, randomBytes } = require('node:crypto')
const secret = 'owner:'+randomBytes(32).toString('hex')
const digest=createHash('sha256').update(secret).digest()
const auth='Basic '+Buffer.from(secret).toString('base64')
assert(allowed(auth,digest))
assert(!allowed('Basic Zm9v',digest))
async function main(){
 const token=randomBytes(32).toString('hex')
 const worker={SONABO_URL:'https://speech.example/worker/',SONABO_TOKEN:token}
 assert.deepEqual(speechEnv({}),{})
 assert.deepEqual(speechEnv(worker),{NUXT_SONABO_URL:'https://speech.example/worker',NUXT_SONABO_TOKEN:token})
 assert.throws(()=>speechEnv({SONABO_URL:worker.SONABO_URL}))
 for(const url of ['http://speech.example', 'https://user@host/', 'https://host/?query=1', 'https://host/#secret']) {
   assert.throws(()=>speechEnv({...worker,SONABO_URL:url}))
 }
 console.log('Private speech configuration checks passed')
 for (const url of ['/', '/admin','/api/auth/login','/api/health','/factum/clip.mp4','/_nuxt/a.js','/images/a.png']) {
   const res={setHeader(){},writeHead(code){this.code=code;return this},end(){}}
   let calls=0
   await protect(()=>{calls++},digest)({url,headers:{}},res)
   assert.equal(res.code,401);assert.equal(calls,0)
 }
 for(const url of ['/','/login?next=/admin','/register','/admin','/library']){
   const res={setHeader(){},writeHead(code,headers){this.code=code;this.headers=headers;return this},end(body){this.body=body}}
   await protect(()=>assert.fail('private app must not run'),digest)({method:'GET',url,headers:{}},res)
   assert.equal(res.code,200)
   assert.ok(res.body.toString().includes('Շուտով'))
   assert.doesNotMatch(res.body.toString(),/<form|<script|\/login|\/owner|__NUXT/)
 }
 for(const url of ['/owner','/api/auth/me','/factum/something.mp3','/_nuxt/chunk.js']){
   const res={setHeader(){},writeHead(code){this.code=code;return this},end(){}}
   await protect(()=>assert.fail(),digest)({method:'GET',url,headers:{}},res)
   assert.equal(res.code,401)
 }
 const res={setHeader(){},writeHead(code){this.code=code;return this},end(){}}
 await protect(req=>{assert(!req.headers.authorization);res.code=200},digest)({url:'/admin',headers:{authorization:auth}},res)
 assert.equal(res.code,200)
 console.log('Private access checks passed')
}
main().catch(()=>process.exit(1))
