import { biographyRecordingPath } from '../../shared/bookRecordings'
import { biographyPerson } from '../utils/biographyPerson'

// Compatibility for older clients. Only a complete published MP3 is playable.
export default defineEventHandler(async event => {
  const person = await biographyPerson(getQuery(event).personId)
  if (!person) throw createError({ statusCode: 404, statusMessage: 'Biography not found' })
  const available = Object.values(person.audioRecordings || {}).some(url => biographyRecordingPath(url))
  return { available, chunks: available ? 1 : 0 }
})
