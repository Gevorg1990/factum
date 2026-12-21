'use strict'
const fs = require('node:fs')
const path = require('node:path')
const { createServer } = require('node:http')
const { createHash, createHmac, randomBytes, timingSafeEqual } = require('node:crypto')
const { pathToFileURL } = require('node:url')
const { imageWidth, selectImage } = require('./images.cjs')
const { indexClientFiles, sendClientFile } = require('./retained-assets.cjs')
// The landing page and the launch catalog have separate sitemaps. These bytes
// are built once and never include CMS, account or request data.
const landing=fs.readFileSync(path.join(__dirname,'soon.html'),'utf8')
const home=Buffer.from(landing)
const noIndex='noindex, nofollow, noarchive'
const soon=Buffer.from(landing.replace(/<!-- homepage -->[\s\S]*?<!-- \/homepage -->/,
  '<meta name="robots" content="'+noIndex+'">'))
const origin='https://cognitio.am'
const robots=Buffer.from('User-agent: *\nDisallow: /api/\nDisallow: /factum/\nDisallow: /_nuxt/\n\nSitemap: '+origin+'/sitemap.xml\n')
const landingMap=Buffer.from('<?xml version="1.0" encoding="UTF-8"?>\n'+
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>'+origin+'/</loc></url></urlset>\n')

// Both the source tree (checks) and the packaged release use the same brand files.
// Read fixed paths only. No visitor-supplied filename reaches the filesystem.
const publicRoot=fs.existsSync(path.join(__dirname,'public')) ? path.join(__dirname,'public') : path.resolve(__dirname,'../../public')
const shared = new Map([['/robots.txt',['text/plain; charset=utf-8',robots]]])
// IndexNow's public site proof is a single fixed text response. It grants no app access.
const indexNowProof='f7a98e32b633d0edcba81693552090ac'
const proofPath='/'+indexNowProof+'.txt'
shared.set(proofPath,['text/plain; charset=utf-8',Buffer.from(indexNowProof)])
for (const [filename,type] of [
  ['favicon.ico','image/x-icon'], ['favicon.svg','image/svg+xml'],
  ['apple-touch-icon.png','image/png'], ['images/social/cognitio-og.png','image/png']
]) shared.set('/'+filename,[type,fs.readFileSync(path.join(publicRoot,filename))])

function fixedResponse(req,res,type,body,headers={}) {
  res.writeHead(200,{
    'Content-Type':type,'Content-Length':body.length,
    'X-Content-Type-Options':'nosniff', ...headers
  }).end(req.method==='HEAD'?undefined:body)
}

// The private worker and credentials live outside the web root and all releases.
function speechEnv(config) {
  const env = {}
  for (const name of ['SONABO','AVOICE']) {
    const address = config[name+'_URL']
    const token = config[name+'_TOKEN']
    if (!address && !token) continue
    if (typeof address !== 'string' || typeof token !== 'string' || !/^[!-~]{16,512}$/.test(token)) {
      throw Error('Incomplete '+name+' configuration')
    }
    const url = new URL(address)
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
      throw Error('Invalid '+name+' endpoint')
    }
    env['NUXT_'+name+'_URL'] = url.href.replace(/\/+$/, '')
    env['NUXT_'+name+'_TOKEN'] = token
  }
  return env
}

function init(root) {
  const file = path.join(root, 'cognitio-runtime.json')
  if ((fs.statSync(file).mode & 0o077) !== 0) throw Error('Unsafe config permissions')
  const config = JSON.parse(fs.readFileSync(file, 'utf8'))
  const local = fs.existsSync(path.join(root, 'mariadb-active'))
  if (!/^[a-f0-9]{64}$/.test(config.OWNER_DIGEST) ||
      (!local && !new URL(config.DATABASE_URL).hostname.endsWith('.neon.tech'))) throw Error('Invalid private runtime')
  if (local) require('./server/local-database.cjs').options(root)
  Object.assign(process.env, {
    ...speechEnv(config),
    // The socket credentials stay in a private file and are read only by the local adapter.
    DATABASE_URL: local ? 'mysql://localhost/cognitio' : config.DATABASE_URL,
    FACTUM_DB_ROOT: root,
    FACTUM_DB_DRIVER: local ? 'mariadb' : 'neon',
    NODE_ENV: 'production',
    FACTUM_MEDIA_DIR: path.join(root, 'media'),
    COGNITIO_DKIM_FILE: path.join(root, 'mail-signing', 'site202612.pem'),
    FACTUM_NEON_WSS: local ? '0' : '1',
    FACTUM_RELEASE_DIR: __dirname,
    NUXT_PUBLIC_CONTACT_EMAIL: 'info@cognitio.am',
    NUXT_PUBLIC_GOOGLE_CLIENT_ID: config.GOOGLE_CLIENT_ID || '',
    NUXT_PUBLIC_SITE_URL: 'https://cognitio.am'
  })
  return Buffer.from(config.OWNER_DIGEST, 'hex')
}
function allowed(header, expected) {
  if (!/^Basic [A-Za-z0-9+/]{1,256}={0,2}$/i.test(header || '')) return false
  return timingSafeEqual(createHash('sha256').update(Buffer.from(header.slice(6),'base64')).digest(), expected)
}
// The owner gate is distinct from the account session. It grants no CMS role.
const gateCookie = '__Host-cognitio-owner'
const gateLifetime = 12 * 60 * 60
function signGrant(payload,expected) {
  return createHmac('sha256',expected).update('cognitio-owner-v1:'+payload).digest()
}
function ownerGrant(expected) {
  const expires = Math.floor(Date.now()/1000) + gateLifetime
  const payload = expires + '.' + randomBytes(16).toString('hex')
  return gateCookie+'='+payload+'.'+signGrant(payload,expected).toString('hex')+
    '; Secure; HttpOnly; Path=/; SameSite=Lax; Max-Age='+gateLifetime
}
function takeGrant(headers,expected) {
  const cookies = (headers.cookie || '').split(/;\s*/)
  const index = cookies.findIndex(item=>item.startsWith(gateCookie+'='))
  if(index < 0) return false
  const grant = cookies[index].slice(gateCookie.length+1)
  headers.cookie = cookies.filter(item=>!item.startsWith(gateCookie+'=')).join('; ')
  const parts = /^(\d{10})\.([a-f0-9]{32})\.([a-f0-9]{64})$/.exec(grant)
  if(!parts || Number(parts[1]) <= Date.now()/1000) return false
  return timingSafeEqual(Buffer.from(parts[3],'hex'),signGrant(parts[1]+'.'+parts[2],expected))
}
async function media(req, res, key, width) {
  if (!['GET','HEAD'].includes(req.method) || (!width && !/^factum\/(?:[\w-]+\/)*[\w-]+\.(webp|mp3|mp4)$/.test(key))) {
    res.writeHead(404).end(); return
  }
  const root=process.env.FACTUM_MEDIA_DIR
  const source=path.join(key.startsWith('images/') ? path.join(__dirname,'public') : root,key)
  const stat=await fs.promises.stat(source).catch(()=>null)
  if (!stat?.isFile()) { res.writeHead(404).end(); return }
  const {file,size}=width
    ? await selectImage(path.join(path.dirname(root),'image-cache'),source,key,stat,width)
    : {file:source,size:stat.size}
  let start=0,end=size-1
  const headers={
    'Content-Type':{webp:'image/webp',mp3:'audio/mpeg',mp4:'video/mp4'}[key.split('.').at(-1)],
    'Cache-Control':key.startsWith('factum/')&&key.endsWith('.webp')?'private, max-age=2592000, immutable':'private, max-age=86400, immutable',
    'X-Content-Type-Options':'nosniff','Accept-Ranges':'bytes'
  }
  if(req.headers.range){
    const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
    if (range && range[1]) {
      start=Number(range[1])
      end=range[2]?Math.min(end,Number(range[2])):end
    } else if(range && range[2]) start=Math.max(0,size-Number(range[2]))
    else start=size
    if(start>end || start>=size){ res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return }
    headers['Content-Range']='bytes '+start+'-'+end+'/'+size
  }
  headers['Content-Length']=end-start+1
  res.writeHead(req.headers.range?206:200, headers)
  if(req.method==='HEAD'){res.end();return}
  const stream=fs.createReadStream(file,{start,end})
  res.on('close',()=>stream.destroy())
  stream.on('error',()=>res.destroy()).pipe(res)
}
function protect(handler, expected, revision, retained=new Map()) {
  return async (req,res)=>{
    res.setHeader('Cache-Control','private, no-store')
    const pathOnly=req.url.split('?')[0]
    const read=req.method==='GET'||req.method==='HEAD'
    if (read && req.headers.host?.toLowerCase()==='www.cognitio.am' &&
        (pathOnly==='/' || pathOnly==='/sitemap.xml' || shared.has(pathOnly))) {
      res.writeHead(308,{Location:origin+req.url}).end()
      return
    }
    const asset=read && shared.get(pathOnly)
    if (asset) return fixedResponse(req,res,asset[0],asset[1],{
      ...(pathOnly===proofPath && {'X-Robots-Tag':'noindex'}),
      'Cache-Control':pathOnly==='/robots.txt'?'public, max-age=300':'public, max-age=86400',
    })

    const saved=takeGrant(req.headers,expected)
    const owner=saved || allowed(req.headers.authorization,expected)
    const visitorRead=read && !owner && !req.headers.authorization
    // A signed-in admin can still inspect the launch sitemap behind both gates.
    if (visitorRead && req.url==='/sitemap.xml') {
      return fixedResponse(req,res,'application/xml; charset=utf-8',landingMap,{Vary:'Cookie, Authorization'})
    }
    const publicHome=visitorRead && pathOnly==='/'
    if (!publicHome) res.setHeader('X-Robots-Tag',noIndex)
    if (!owner) {
      if(visitorRead && /^\/(?!owner(?:\/|$)|api(?:\/|$)|factum(?:\/|$)|_nuxt(?:\/|$))[a-z0-9_\/-]*$/i.test(pathOnly)) {
        return fixedResponse(req,res,'text/html; charset=utf-8',publicHome?home:soon,{
          'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
          'Content-Language':'hy','Referrer-Policy':'no-referrer',Vary:'Cookie, Authorization',
        })
      }
      // A challenge on a background fetch or favicon request opens another
      // browser password dialog. Only a visit to the owner entry can do that.
      if(pathOnly==='/owner' && req.method==='GET' && (!req.headers['sec-fetch-dest'] || req.headers['sec-fetch-dest']==='document')){
        res.writeHead(401,{'WWW-Authenticate':'Basic realm="COGNITIO Private", charset="UTF-8"'}).end()
      } else res.writeHead(403).end()
      return
    }
    delete req.headers.authorization
    if (revision) res.setHeader('X-Cognitio-Release', revision)
    if (req.headers.host?.toLowerCase()==='www.cognitio.am') {
      res.writeHead(308, {Location:'https://cognitio.am/'+req.url.replace(/^\/+/, '')}).end()
      return
    }
    if(pathOnly==='/owner'){
      if(req.method==='GET' && !saved) res.setHeader('Set-Cookie',ownerGrant(expected))
      res.writeHead(303,{Location:'/login'}).end()
      return
    }
    try {
      const key = pathOnly.slice(1)
      if(retained.has(key)){
        await sendClientFile(req,res,retained.get(key))
        return
      }
      const width=imageWidth(key,req.url.slice(pathOnly.length+1))
      if(key.startsWith('factum/') || width) await media(req,res,key,width)
      else {
        const root = process.env.FACTUM_DB_ROOT
        if (root && !['GET','HEAD','OPTIONS'].includes(req.method) &&
            (fs.existsSync(path.join(root, 'database-freeze')) ||
             fs.existsSync(path.join(root, 'mariadb-active')) !== (process.env.FACTUM_DB_DRIVER === 'mariadb'))) {
          res.writeHead(503,{'Retry-After':'10'}).end()
          return
        }
        await handler(req,res)
      }
    } catch {
      if (!res.headersSent) res.writeHead(500)
      res.end()
    }
  }
}
async function launch(root=path.join(require('node:os').homedir(),'cognitio-private')) {
  const expected=init(root)
  const server = fs.realpathSync(path.join(root,'current','server'))
  const { listener }=await import(pathToFileURL(path.join(server,'index.mjs')).href)
  if (typeof listener!=='function')throw Error('No Nitro handler')
  const revision=fs.readFileSync(path.join(__dirname,'revision'),'utf8').trim()
  if (!/^[0-9a-f]{40}$/.test(revision)) throw Error('Invalid release')
  const retained=await indexClientFiles(root,path.dirname(server)).catch(()=>new Map())
  const service=createServer(protect(listener,expected,revision.slice(0,12),retained))
  if (typeof PhusionPassenger!=='undefined') service.listen('passenger')
  else service.listen(Number(process.env.PORT)||3000,'127.0.0.1')
}
module.exports={init,protect,allowed,launch,speechEnv}
