import { armenianSpeechAvailable, sonaboAvailable } from '../../utils/armenianSpeech'
import { requireUser } from '../../utils/auth'

export default defineEventHandler(async event => {
  await requireUser(event, ['ADMIN', 'EDITOR'])
  setHeader(event, 'Cache-Control', 'private, no-store')
  const config = useRuntimeConfig(event)
  return { available: sonaboAvailable(config), avoice: armenianSpeechAvailable(config) }
})
