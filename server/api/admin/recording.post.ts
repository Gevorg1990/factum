import { createWriteStream } from 'node:fs'
import { mkdir, unlink, rename, open, stat } from 'node:fs/promises'
import { dirname } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { Transform } from 'node:stream'
import { bookRecordingMaxBytes } from '../../../shared/bookRecordings'
import { requireUser } from '../../utils/auth'
import { hasHostMedia, mediaFile, hostOrigin } from '../../utils/hostMedia'

export default defineEventHandler(async event => {
  await requireUser(event, ['ADMIN','EDITOR'])
  if (!hasHostMedia()) throw createError({ statusCode:404 })
  const kind = getQuery(event).kind
  if ((kind !== 'book' && kind !== 'biography') || getHeader(event,'content-type') !== 'audio/mpeg') {
    throw createError({statusCode:415})
  }
  const key = 'factum/' + kind + '-audio/' + crypto.randomUUID() + '.mp3'
  const path = mediaFile(key)
  const tmp = path + '.part'
  await mkdir(dirname(path), {recursive:true,mode:0o700})
  let length=0
  try {
    await pipeline(event.node.req, new Transform({ transform(chunk,_encoding,next) {
      length+=chunk.length
      if(length>bookRecordingMaxBytes) return next(createError({statusCode:413}))
      next(null,chunk)
    }}),createWriteStream(tmp,{flags:'wx',mode:0o600}))
    const header = Buffer.alloc(3)
    const handle=await open(tmp,'r')
    try { await handle.read(header,0,3,0) } finally { await handle.close() }
    if (length<4 || (await stat(tmp)).size!==length ||
        !(header.toString('ascii')==='ID3' || (header[0]===255 && (header[1]! & 224)===224))) {
      throw createError({statusCode:422,message:'Ընտրիր աշխատող MP3 ֆայլ։'})
    }
    await rename(tmp,path)
    return {url:hostOrigin+'/'+key}
  } finally { await unlink(tmp).catch(()=>{}) }
})
