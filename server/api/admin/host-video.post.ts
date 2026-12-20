import { z } from 'zod'
import { unlink } from 'node:fs/promises'
import { requireUser } from '../../utils/auth'
import { db } from '../../utils/db'
import { storeMedia, hasHostMedia, mediaFile } from '../../utils/hostMedia'
import { maxVideoSourceBytes, previewFilePrefix, optimizePreviewVideo, optimizeArticleVideo } from '../../utils/previewVideo'
let processing=false

export default defineEventHandler(async event=>{
  await requireUser(event,['ADMIN','EDITOR'])
  if(!hasHostMedia()) throw createError({statusCode:404})
  const purpose=z.enum(['preview','article']).parse(getQuery(event).purpose)
  if(!['video/mp4','video/webm'].includes(getHeader(event,'content-type')||''))throw createError({statusCode:415})
  const size=Number(getHeader(event,'content-length'))
  if(!Number.isSafeInteger(size)||size<1||size>maxVideoSourceBytes)throw createError({statusCode:413})
  if(processing)throw createError({statusCode:429,statusMessage:'Մեկ այլ վիդեո մշակվում է։ Քիչ անց փորձիր կրկին։'})
  processing=true
  try {
    const input=await readRawBody(event,false)
    if(!input||input.length!==size)throw createError({statusCode:400})
    const output=await (purpose==='article'?optimizeArticleVideo(input):optimizePreviewVideo(input))
    const key='factum/'+(purpose==='article'?'articles/':'previews/'+previewFilePrefix(output))+crypto.randomUUID()+'.mp4'
    const {url}=await storeMedia(key,output)
    try {
      return await db.videoPreview.create({data:{url,bytes:output.length,sourceBytes:input.length},select:{url:true,bytes:true,sourceBytes:true}})
    }catch(error){ await unlink(mediaFile(key)).catch(()=>{});throw error }
  } finally { processing=false }
})
