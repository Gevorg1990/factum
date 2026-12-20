const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs/promises')
const path = require('node:path')
const {tmpdir}=require('node:os')
const {gzipSync,gunzipSync} = require('node:zlib')
const {createHash}=require('node:crypto')
const {indexClientFiles}=require('../deploy/hayhost/retained-assets.cjs')
const {protect}=require('../deploy/hayhost/app.cjs')

test('An older private tab can still fetch verified chunks after a deployment',async t=>{
  const root=await fs.mkdtemp(path.join(tmpdir(),'retained-js-'))
  t.after(()=>fs.rm(root,{recursive:true,force:true}))
  async function release(code,names,verified){
    const dir=path.join(root,'releases',code.repeat(40))
    const assets=path.join(dir,'public','_nuxt')
    await fs.mkdir(assets,{recursive:true})
    if(verified)await fs.writeFile(path.join(dir,'.cognitio-verified'),'')
    for(const name of names)await fs.writeFile(path.join(assets,name),code)
    return dir
  }
  const old=await release('a',['Older111.js','entry.Styles21.css','Current1.js','secret.txt','source.map','latest.json'],true)
  await fs.writeFile(path.join(old,'public','_nuxt','Older111.js.gz'),gzipSync('a'))
  await release('b',['Unlisted.js'],false)
  const current=await release('c',['Current1.js'],true)
  const assets=await indexClientFiles(root,current)
  assert.deepEqual([...assets.keys()].sort(),['_nuxt/Older111.js','_nuxt/entry.Styles21.css'])
  const digest=createHash('sha256').update('test:private').digest()
  const handler=protect(()=>assert.fail('no fallback to an HTML page'),digest,'test',assets)
  const res={setHeader(){},writeHead(status,headers){this.status=status;this.headers=headers;return this},end(body){this.body=body}}
  const url='/_nuxt/Older111.js'
  await handler({method:'GET',url,headers:{}},res)
  assert.equal(res.status,403)
  await handler({method:'GET',url,headers:{authorization:'Basic '+Buffer.from('test:private').toString('base64'),'accept-encoding':'gzip'}},res)
  assert.equal(res.status,200)
  assert.match(res.headers['Content-Type'],/javascript/)
  assert.equal(gunzipSync(res.body).toString(),'a')
})
