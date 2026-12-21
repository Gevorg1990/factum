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
 for(const url of ['/people/papazian','/login?next=/admin','/register','/admin','/library']){
   const res={setHeader(){},writeHead(code,headers){this.code=code;this.headers=headers;return this},end(body){this.body=body}}
   await protect(()=>assert.fail('private app must not run'),digest)({method:'GET',url,headers:{}},res)
   assert.equal(res.code,200)
   assert.ok(res.body.toString().includes('Շուտով'))
   assert.match(res.body.toString(),/noindex/)
   assert.doesNotMatch(res.body.toString(),/<form|<script|\/login|\/owner|__NUXT|canonical|google-site-verification/)
 }
 async function request(url,headers={},key=digest,method='GET'){
   const res={headers:{},setHeader(k,v){this.headers[k]=v},writeHead(code,extra){this.code=code;Object.assign(this.headers,extra);return this},end(body){this.body=body}}
   await protect(req=>{res.forwarded=req.headers;res.code=200},key)({method,url,headers},res)
   return res
 }
 const rules=await request('/robots.txt')
 assert.equal(rules.code,200)
 assert.match(rules.headers['Content-Type'],/^text\/plain/)
 assert.match(rules.body.toString(),/^User-agent: \*\nDisallow: \/api\//)
 assert.match(rules.body.toString(),/\nSitemap: https:\/\/cognitio\.am\/sitemap\.xml\n$/)
 assert.equal(rules.forwarded,undefined)
 const proof='f7a98e32b633d0edcba81693552090ac'
 const proofResponse=await request('/'+proof+'.txt')
 assert.equal(proofResponse.code,200)
 assert.equal(proofResponse.body.toString(),proof)
 assert.equal(proofResponse.headers['X-Robots-Tag'],'noindex')
 assert.equal(proofResponse.forwarded,undefined)
 assert.equal((await request('/other.txt')).code,403)
 const home=await request('/')
 const html=home.body.toString()
 assert.equal(home.code,200)
 assert.ok(!html.includes(proof))
 assert.equal(home.forwarded,undefined)
 assert.equal(home.headers['X-Robots-Tag'],undefined)
 assert.equal(home.headers['Content-Language'],'hy')
 assert.match(html,/<title>COGNITIO[^<]*Շուտով/)
 assert.match(html,/<link rel="canonical" href="https:\/\/cognitio\.am\/">/)
 assert.match(html,/<meta name="description" content="[^"]{50,}">/)
 assert.match(html,/<meta name="google-site-verification" content="[\w-]+">/)
 const schema=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
 assert.equal(JSON.parse(schema[1])['@type'],'WebSite')
 assert.equal(JSON.parse(schema[1]).url,'https://cognitio.am/')
 assert.doesNotMatch(html.replace(schema[0],''),/noindex|<form|<script|\/login|\/owner|__NUXT|\/api\/|\/admin/)
 for(const agent of ['Googlebot','YandexBot','Mozilla/5.0']){
   const visitor=await request('/',{'user-agent':agent})
   assert.deepEqual(visitor.body,home.body)
   assert.equal(visitor.headers['X-Robots-Tag'],undefined)
 }
 const map=await request('/sitemap.xml')
 assert.equal(map.code,200)
 assert.equal(map.forwarded,undefined)
 assert.match(map.headers['Content-Type'],/^application\/xml/)
 assert.deepEqual(map.body.toString().match(/<loc>.*?<\/loc>/g),['<loc>https://cognitio.am/</loc>'])
 for(const url of ['/','/sitemap.xml','/robots.txt','/favicon.ico','/favicon.svg','/apple-touch-icon.png','/images/social/cognitio-og.png']){
   const res=await request(url),head=await request(url,{},digest,'HEAD')
   assert.equal(res.code,200)
   assert.equal(res.forwarded,undefined)
   assert.equal(head.code,200)
   assert.equal(head.body,undefined)
   assert.equal(head.headers['Content-Length'],res.body.length)
   assert.ok(res.body.length>0)
   const www=await request(url,{host:'www.cognitio.am'})
   assert.equal(www.code,308)
   assert.equal(www.headers.Location,'https://cognitio.am'+url)
 }
 assert.equal((await request('/',{},digest,'POST')).code,403)
 for(const url of ['/sitemap.xml?part=1','/api/auth/me','/factum/something.mp3','/_nuxt/chunk.js','/images/social/other.png','/images/armenian-people/reviewed/papazian.webp']){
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
 for (const url of ['/','/sitemap.xml']) {
   const inside=await request(url,{cookie:value})
   assert.ok(inside.forwarded)
   assert.match(inside.headers['X-Robots-Tag'],/noindex/)
   assert.equal(inside.headers['Cache-Control'],'private, no-store')
 }
 console.log('The public sitemap contains only the Armenian landing page. Preview content stays private.')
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
