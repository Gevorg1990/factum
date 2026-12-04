import { sonaboAvailable } from '../../utils/armenianSpeech'
import { requireUser } from '../../utils/auth'

export default defineEventHandler(async event => {
  await requireUser(event, ['ADMIN', 'EDITOR'])
  setHeader(event, 'Cache-Control', 'private, no-store')
  return { available: sonaboAvailable(useRuntimeConfig(event)) }
})
