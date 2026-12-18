import { cmsSpeechPartLimit } from '../../../utils/cmsSpeech'
import { armenianSpeechAvailable, sonaboAvailable, streamSonaboSpeech, synthesizeArmenianSpeech } from '../../utils/armenianSpeech'
import { requireUser } from '../../utils/auth'
import { bufferCmsSpeech, encodeCmsSpeechMp3 } from '../../utils/cmsSpeechMp3'

export default defineEventHandler(async event => {
  await requireUser(event, ['ADMIN', 'EDITOR'])
  const body = await readBody<{ text?: unknown; voice?: unknown; provider?: unknown }>(event)
  const { text, voice, provider } = body || {}
  if (typeof text !== 'string' || !text.trim() || text.length > cmsSpeechPartLimit ||
    (voice !== 'male' && voice !== 'female') ||
    (provider !== 'avoice' && provider !== 'sonabo')) {
    throw createError({ statusCode: 400, message: 'Ստուգիր տեքստի հատվածը և ձայնը։' })
  }

  const config = useRuntimeConfig(event)
  if (provider === 'sonabo' ? !sonaboAvailable(config) : !armenianSpeechAvailable(config)) {
    throw createError({ statusCode: 503, message: 'Ընտրված ձայնային ծառայությունը կարգավորված չէ։' })
  }

  const controller = new AbortController()
  const disconnect = () => controller.abort()
  const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(45000)])
  event.node.res.once('close', disconnect)
  try {
    const audio = provider === 'sonabo'
      ? await bufferCmsSpeech(await streamSonaboSpeech(text, voice, config, signal))
      : await synthesizeArmenianSpeech(text, voice, config)
    const mp3 = await encodeCmsSpeechMp3(audio, provider === 'sonabo' ? 'mp3' : 'wav', signal)
    setHeader(event, 'Content-Type', 'audio/mpeg')
    return mp3
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'statusCode' in error && error.statusCode === 429) {
      throw createError({ statusCode: 429, message: 'Ձայնային ծառայությունը զբաղված է։ Փորձիր շարունակել մի փոքր ուշ։' })
    }
    throw createError({ statusCode: 502, message: 'Չհաջողվեց պատրաստել հատվածը։ Ստուգիր ձայնային ծառայությունը և փորձիր շարունակել։' })
  } finally {
    event.node.res.off('close', disconnect)
  }
})
