import { biographyRecordingPath } from '../../shared/bookRecordings'
import { biographyPerson } from '../utils/biographyPerson'

// Retain the old route for open tabs without generating speech on demand.
export default defineEventHandler(async event => {
  const body = await readBody<{ personId?: string; voice?: string; part?: number }>(event)
  const person = await biographyPerson(body?.personId)
  if (!person || (body?.voice !== 'female' && body?.voice !== 'male') || body.part !== 0) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid biography, voice or part' })
  }
  const url = person.audioRecordings?.[body.voice]
  if (!url || !biographyRecordingPath(url)) {
    throw createError({ statusCode: 404, statusMessage: 'Recording not found' })
  }
  setHeader(event, 'Cache-Control', 'private, no-store')
  return sendRedirect(event, url, 303)
})
