import { biographyChunks } from '../../utils/biographySpeech'
import { biographyPerson } from '../utils/biographyPerson'
import { armenianSpeechAvailable } from '../utils/armenianSpeech'

export default defineEventHandler(async event => {
  const config = useRuntimeConfig(event)
  const person = await biographyPerson(getQuery(event).personId)
  if (!person) throw createError({ statusCode: 404, statusMessage: 'Biography not found' })
  return {
    available: armenianSpeechAvailable(config),
    chunks: biographyChunks(person).length,
  }
})
