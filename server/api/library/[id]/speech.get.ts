import {armenianSpeechAvailable,sonaboAvailable} from '../../../utils/armenianSpeech'
import {librarySpeechMaterial} from '../../../utils/librarySpeech'
import {estimatedBookAudioSeconds} from '../../../../utils/library/audio'

export default defineEventHandler(async event=>{
 const id=getRouterParam(event,'id')||''
 if(!id||id.length>160)throw createError({statusCode:400,statusMessage:'Գրքի սխալ հասցե'})
 const material=await librarySpeechMaterial(id)
 if(!material)throw createError({statusCode:404,statusMessage:'Գիրքը հասանելի չէ'})
 setHeader(event,'Cache-Control','private, no-store')
 const config=useRuntimeConfig(event)
 const {chunks,recordings,audioChapters}=material
 const hasRecordings=Boolean(audioChapters.length||recordings.male||recordings.female)
 const streaming=!hasRecordings&&sonaboAvailable(config)
 return {available:hasRecordings||streaming||armenianSpeechAvailable(config),streaming,recordings,audioChapters,chunks:chunks.length,estimatedSeconds:estimatedBookAudioSeconds(chunks)}
})
