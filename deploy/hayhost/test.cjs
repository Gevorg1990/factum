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
   assert.equal(res.code,403);assert.equal(calls,0)
 }
 for(const url of ['/','/login?next=/admin','/register','/admin','/library']){
   const res={setHeader(){},writeHead(code,headers){this.code=code;this.headers=headers;return this},end(body){this.body=body}}
   await protect(()=>assert.fail('private app must not run'),digest)({method:'GET',url,headers:{}},res)
   assert.equal(res.code,200)
   assert.ok(res.body.toString().includes('Շուտով'))
   assert.doesNotMatch(res.body.toString(),/<form|<script|\/login|\/owner|__NUXT/)
 }
 async function request(url,headers={},key=digest){
   const res={headers:{},setHeader(k,v){this.headers[k]=v},writeHead(code,extra){this.code=code;Object.assign(this.headers,extra);return this},end(body){this.body=body}}
   await protect(req=>{res.forwarded=req.headers;res.code=200},key)({method:'GET',url,headers},res)
   return res
 }
 const rules=await request('/robots.txt')
 assert.equal(rules.code,200)
 assert.match(rules.headers['Content-Type'],/^text\/plain/)
 assert.equal(rules.body.toString(),'User-agent: *\nDisallow: /api/\n')
 assert.equal(rules.forwarded,undefined)
 for(const url of ['/sitemap.xml','/sitemap.xml?part=1','/api/auth/me','/favicon.ico','/factum/something.mp3','/_nuxt/chunk.js']){
   const response=await request(url)
   assert.equal(response.code,403)
   assert.equal(response.headers['WWW-Authenticate'],undefined)
 }
 const entry=await request('/owner')
 const preview=await request('/articles/example',{'user-agent':'Googlebot'})
 assert.match(preview.headers['X-Robots-Tag'],/noindex/)
 assert.ok(preview.body.toString().includes('Շուտով'))
 assert.equal(entry.code,401)
 assert.match(entry.headers['WWW-Authenticate'],/^Basic /)
 assert.equal((await request('/owner',{'sec-fetch-dest':'empty'})).code,403)
 const accepted=await request('/owner',{authorization:auth})
 assert.equal(accepted.code,303)
 assert.equal(accepted.headers.Location,'/login')
 const cookie=accepted.headers['Set-Cookie']
 assert.match(cookie,/^__Host-cognitio-owner=.*; Secure; HttpOnly; Path=\/; SameSite=Lax; Max-Age=43200$/)
 const value=cookie.split(';')[0]
 const script=await request('/_nuxt/a.js',{cookie:'factum-session=account; '+value})
 assert.equal(script.code,200)
 assert.equal(script.forwarded.cookie,'factum-session=account')
 assert.equal((await request('/api/auth/me',{cookie:value},randomBytes(32))).code,403)
 assert.equal((await request('/api/auth/me',{cookie:value.slice(0,-1)+(value.endsWith('0')?'1':'0')})).code,403)
 const now=Date.now
 try {
   Date.now=()=>now()+43201*1000
   assert.equal((await request('/api/auth/me',{cookie:value})).code,403)
 } finally {Date.now=now}
 console.log('Only the owner entry requests a password. Signed access expires and stays separate from the CMS.')
 const res={setHeader(){},writeHead(code){this.code=code;return this},end(){}}
 await protect(req=>{assert(!req.headers.authorization);res.code=200},digest)({url:'/admin',headers:{authorization:auth}},res)
 assert.equal(res.code,200)
 console.log('Private access checks passed')
}
main().catch(()=>process.exit(1))
