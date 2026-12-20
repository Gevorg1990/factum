'use strict'
const fs = require('node:fs/promises')
const path = require('node:path')
const { createRequire } = require('node:module')
const { randomUUID } = require('node:crypto')
const widths = new Set([160,320,480,640,960])
const running = new Map()
const waiters = []
let busy = 0
let sharp

// Only existing local WebPs can be resized. Never fetch a URL or accept
// arbitrary dimensions. Store derivatives outside the document root.
function imageWidth(key,query) {
  if (!/^(?:factum|images)\/(?:[\w-]+\/)*[\w-]+\.webp$/.test(key)) return
  const size = /^cw=(\d{3})$/.exec(query || '')
  if (size && widths.has(Number(size[1]))) return Number(size[1])
}

async function generate(source,dest,original,width) {
  // Keep peak memory bounded on the shared host. Queued cards share work.
  if (busy >= 1) await new Promise(resolve=>waiters.push(resolve))
  else busy++
  const temp = dest + '.' + randomUUID()
  try {
    if (!sharp) {
      sharp = createRequire(path.join(__dirname,'server','index.mjs'))('sharp')
      sharp.concurrency(1)
      sharp.cache({memory:16,files:0,items:32})
    }
    const input = sharp(source,{limitInputPixels:24000000, sequentialRead:true})
    const metadata = await input.metadata()
    if (!metadata.width || metadata.width<=width || (metadata.pages||1)>1) return original
    const bytes = await input.rotate().resize({width,withoutEnlargement:true})
      .webp({quality:78,effort:3}).toBuffer()
    if (bytes.length>=original.size) return original
    await fs.mkdir(path.dirname(dest),{recursive:true,mode:0o700})
    await fs.writeFile(temp,bytes,{flag:'wx',mode:0o600})
    await fs.rename(temp,dest)
    return {file:dest,size:bytes.length}
  } catch {
    await fs.unlink(temp).catch(()=>{})
    return original
  } finally {
    const next = waiters.shift()
    if (next) next()
    else busy--
  }
}

async function selectImage(root,source,key,stat,width) {
  const original={file:source,size:stat.size}
  if (!widths.has(width) || stat.size<7000 || !imageWidth(key,'cw='+width)) return original
  const dest=path.join(root,'v1',String(width),key+'.'+Math.floor(stat.mtimeMs)+'.webp')
  const existing=await fs.stat(dest).catch(()=>null)
  if (existing?.isFile() && existing.size) return {file:dest,size:existing.size}
  if (running.has(dest)) return running.get(dest)
  if (running.size>=48) return original
  const work=generate(source,dest,original,width).finally(()=>running.delete(dest))
  running.set(dest,work)
  return work
}
module.exports={imageWidth,selectImage}
