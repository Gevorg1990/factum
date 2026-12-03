import { sendSonaboSpeech } from '../../../utils/armenianSpeech'
import { librarySpeechMaterial } from '../../../utils/librarySpeech'

export default defineEventHandler(async event => {
  const id = getRouterParam(event, 'id') || ''
  const { part, voice } = getQuery(event)
  const index = typeof part === 'string' && /^\d+$/.test(part) ? Number(part) : -1
  if (!id || id.length > 160 || !Number.isSafeInteger(index) || index < 0 || (voice !== 'male' && voice !== 'female')) {
    throw createError({ statusCode: 400, statusMessage: 'Ձայնի սխալ հարցում' })
  }
  const material = await librarySpeechMaterial(id)
  const text = material?.chunks[index]
  if (!text) throw createError({ statusCode: 404, statusMessage: 'Գրքի հատվածը հասանելի չէ' })
  if (material?.recordings.male || material?.recordings.female) throw createError({ statusCode: 409, message: 'Գիրքն ունի պատրաստի ձայնագրություն։' })

  return sendSonaboSpeech(event, text, voice, useRuntimeConfig(event))
})
