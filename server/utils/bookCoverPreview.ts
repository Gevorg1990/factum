import sharp from 'sharp'
import {readFile} from 'node:fs/promises'
import {hasHostMedia,mediaFile,hostOrigin,previousOrigin} from './hostMedia'

// CMS covers have immutable names. Never fetch editor-supplied arbitrary origins
// or follow redirects when creating the small texture for the reading hall.
export async function bookCoverPreview(cover: string) {
 if(hasHostMedia()) {
  try{
   const url=new URL(cover)
   if(![hostOrigin,previousOrigin].includes(url.origin)||!url.pathname.endsWith('.webp'))return
   const image=await sharp(await readFile(mediaFile(url.pathname.slice(1))),{limitInputPixels:25000000}).resize(36,50,{fit:'fill'}).webp({quality:64}).toBuffer()
   return 'data:image/webp;base64,'+image.toString('base64')
  }catch{return}
 }
 if (!/^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/factum\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.webp$/i.test(cover)) return
 try {
  const response = await fetch(cover, {redirect:'error', signal:AbortSignal.timeout(7000)})
  if (!response.ok || !response.headers.get('content-type')?.startsWith('image/webp')) return
  const length = Number(response.headers.get('content-length'))
  if (!Number.isFinite(length) || length <= 0 || length > 8_000_000) return
  const image = await sharp(Buffer.from(await response.arrayBuffer()), {limitInputPixels:25_000_000})
   .resize(36, 50, {fit:'fill'}).webp({quality:64}).toBuffer()
  return 'data:image/webp;base64,' + image.toString('base64')
 } catch {
  // The current full cover is the fallback if the blob is temporarily unavailable.
  return
 }
}
