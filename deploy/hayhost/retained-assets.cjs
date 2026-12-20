'use strict'
const fs = require('node:fs')
const path = require('node:path')

// Open tabs may still request the editor, styles or another route from their
// original release. Only serve fingerprinted client files from verified builds.
const fingerprint = /^(?:[a-zA-Z0-9_-]+\.)*[a-zA-Z0-9_-]{8,20}\.(?:js|css)$/
async function indexClientFiles(root,current) {
  const releases=path.join(root,'releases')
  const currentFiles=new Set(await fs.promises.readdir(path.join(current,'public','_nuxt')))
  const retained=new Map()
  for(const directory of await fs.promises.readdir(releases,{withFileTypes:true})){
    if(!directory.isDirectory()||!/^[a-f0-9]{40}$/.test(directory.name)) continue
    const release=path.join(releases,directory.name)
    if(release===current) continue
    try{
      await fs.promises.access(path.join(release,'.cognitio-verified'))
      const dir=path.join(release,'public','_nuxt')
      for(const file of await fs.promises.readdir(dir,{withFileTypes:true})){
        if(file.isFile() && fingerprint.test(file.name) && !currentFiles.has(file.name)){
          retained.set('_nuxt/'+file.name,path.join(dir,file.name))
        }
      }
    }catch{ /* The installer may be retiring an older build. */ }
  }
  return retained
}
async function sendClientFile(req,res,file){
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return}
  const zipped=(req.headers['accept-encoding']||'').split(',').some(e=>e.trim()==='gzip')
  let body=zipped?await fs.promises.readFile(file+'.gz').catch(()=>null):null
  const compressed=!!body
  body ||= await fs.promises.readFile(file).catch(()=>null)
  if(!body){res.writeHead(404).end();return}
  res.writeHead(200,{
    'Content-Type':file.endsWith('.css')?'text/css; charset=utf-8':'text/javascript; charset=utf-8',
    'Content-Length':body.length,'Cache-Control':'private, max-age=31536000, immutable',
    'X-Content-Type-Options':'nosniff',Vary:'Accept-Encoding',
    ...(compressed?{'Content-Encoding':'gzip'}:{}),
  }).end(req.method==='HEAD'?undefined:body)
}
module.exports={indexClientFiles,sendClientFile}
