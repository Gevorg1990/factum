import { mkdir, stat, writeFile } from 'node:fs/promises'
import { join, dirname, isAbsolute } from 'node:path'

export const hasHostMedia = () => Boolean(process.env.FACTUM_MEDIA_DIR)
export const hostOrigin = 'https://cognitio.am'
export const previousOrigin = 'https://b6p5zrawyqivjl1w.public.blob.vercel-storage.com'

export function mediaFile(path: string) {
  const root = process.env.FACTUM_MEDIA_DIR
  if (!root || !isAbsolute(root) || !/^factum\/(?:[\w-]+\/)*[\w-]+\.(?:mp3|mp4|webp)$/.test(path)) {
    throw new Error('Invalid media path')
  }
  return join(root, path)
}
export async function storeMedia(path: string, data: Uint8Array) {
  const file = mediaFile(path)
  await mkdir(dirname(file), { recursive:true, mode:0o700 })
  await writeFile(file, data, { flag:'wx', mode:0o600 })
  return {url:hostOrigin+'/'+path}
}
export async function audioMetadata(url: string, path: string) {
  if (!path || !path.endsWith('.mp3') || ![hostOrigin+'/'+path, previousOrigin+'/'+path].includes(url)) return null
  const file = await stat(mediaFile(path))
  return file.isFile() ? {url, size:file.size, contentType:'audio/mpeg'} : null
}
