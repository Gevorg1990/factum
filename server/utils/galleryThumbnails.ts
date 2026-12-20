import {dirname,join,isAbsolute} from 'node:path'
import {mkdir,readFile,rename,stat,writeFile,unlink} from 'node:fs/promises'
import {randomUUID} from 'node:crypto'
import {hostOrigin,previousOrigin} from './hostMedia'

const cached=new Map<string,string>()
const pending=new Map<string,Promise<void>>()
let queue=Promise.resolve()

function localKey(url:string) {
  const path=url.startsWith(hostOrigin+'/') ? url.slice(hostOrigin.length)
    : url.startsWith(previousOrigin+'/factum/') ? url.slice(previousOrigin.length) : url
  if (/^\/(?:factum|images)\/(?:[\w-]+\/)*[\w-]+\.webp$/.test(path)) return path.slice(1)
}

// Queue one resize at a time, independently of the API's response deadline.
// Derivatives are private, keyed by source version and reusable across workers.
function prepare(key:string,root:string,release:string) {
  const active=pending.get(key)
  if (active || cached.has(key) || pending.size>=64) return active
  const work=(async()=>{
    const source=key.startsWith('factum/') ? join(root,key) : join(release,'public',key)
    const info=await stat(source)
    if(!info.isFile())return
    const file=join(dirname(root),'image-cache','gallery-v1',key+'.'+Math.floor(info.mtimeMs)+'.webp')
    let bytes=await readFile(file).catch(()=>undefined)
    if (!bytes) {
      const render=queue.then(async()=>{
        const {default:sharp}=await import('sharp')
        return sharp(source,{limitInputPixels:24000000})
          .rotate().resize(64,64,{fit:'inside',withoutEnlargement:true})
          .webp({quality:45,effort:2}).toBuffer()
      })
      queue=render.then(()=>{},()=>{})
      bytes=await render
      await mkdir(dirname(file),{recursive:true,mode:0o700})
      const temp=file+'.'+randomUUID()
      try {
        await writeFile(temp,bytes,{flag:'wx',mode:0o600})
        await rename(temp,file)
      } finally { await unlink(temp).catch(()=>{}) }
    }
    if(!bytes.length || bytes.length>4096)return
    if(cached.size>=128)cached.delete(cached.keys().next().value!)
    cached.set(key,'data:image/webp;base64,'+bytes.toString('base64'))
  })().catch(()=>{}).finally(()=>pending.delete(key))
  pending.set(key,work)
  return work
}

export async function galleryThumbnails<T extends {image:string}>(works:T[]) {
  const root=process.env.FACTUM_MEDIA_DIR,release=process.env.FACTUM_RELEASE_DIR
  if(!root||!release||!isAbsolute(root)||!isAbsolute(release))return works
  const keys=works.map(item=>localKey(item.image))
  const jobs=keys.map(key=>key&&prepare(key,root,release))
  // Cold thumbnails can arrive on the next visit. Never wait for a batch
  // of image conversions before showing a published page.
  let timer:ReturnType<typeof setTimeout>|undefined
  try {
    await Promise.race([Promise.all(jobs),new Promise(resolve=>{timer=setTimeout(resolve,50)})])
  } finally {clearTimeout(timer)}
  return works.map((item,i)=>{
    const key=keys[i],wallPreview=key&&cached.get(key)
    return wallPreview ? {...item,wallPreview} : item
  })
}
