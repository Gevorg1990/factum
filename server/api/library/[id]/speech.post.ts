import type {BiographyVoice} from '../../../../utils/biographySpeech'
import {sendSonaboSpeech,sonaboAvailable,synthesizeArmenianSpeech} from '../../../utils/armenianSpeech'
import {librarySpeechMaterial} from '../../../utils/librarySpeech'
import {bookSpeechText} from '../../../../utils/library/audio'

export default defineEventHandler(async event=>{
 const id=getRouterParam(event,'id')||''
 if(!id||id.length>160)throw createError({statusCode:400,statusMessage:'Գրքի սխալ հասցե'})
 const body=await readBody<{part?:number;voice?:string}>(event)
 if(!Number.isSafeInteger(body?.part)||body.part!<0||!['male','female'].includes(body?.voice||''))throw createError({statusCode:400,statusMessage:'Ձայնի սխալ հարցում'})
 const material=await librarySpeechMaterial(id)
 if(!material||body.part!>=material.chunks.length)throw createError({statusCode:404,statusMessage:'Գրքի հատվածը հասանելի չէ'})
 const {chunks,recordings}=material
 if(recordings.male||recordings.female)throw createError({statusCode:409,message:'Գիրքն ունի պատրաստի ձայնագրություն։'})
 const config=useRuntimeConfig(event),text=chunks[body.part!]!,voice=body.voice as BiographyVoice
 if(sonaboAvailable(config))return sendSonaboSpeech(event,text,voice,config)
 const audio=await synthesizeArmenianSpeech(bookSpeechText(text),voice,config,fetch)
 setHeader(event,'Content-Type','audio/wav')
 setHeader(event,'Cache-Control','private, no-store')
 return audio
})
