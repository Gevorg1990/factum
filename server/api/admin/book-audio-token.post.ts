import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { bookRecordingMaxBytes, isRecordingPath } from '../../../shared/bookRecordings'
import { requireUser } from '../../utils/auth'

export default defineEventHandler(async event => {
  await requireUser(event, ['ADMIN', 'EDITOR'])
  if (!process.env.BLOB_READ_WRITE_TOKEN) throw createError({ statusCode: 503, message: 'Աուդիոյի պահոցը միացված չէ։' })
  const body = await readBody<HandleUploadBody>(event)
  if (body?.type !== 'blob.generate-client-token' || typeof body.payload?.pathname !== 'string' || (
    !isRecordingPath(body.payload.pathname, 'book') && !isRecordingPath(body.payload.pathname, 'biography')
  )) {
    throw createError({ statusCode: 400, message: 'Վերբեռնման հարցումը սխալ է։' })
  }
  return handleUpload({ body, request: event.node.req, onBeforeGenerateToken: async () => ({
    allowedContentTypes: ['audio/mpeg'], maximumSizeInBytes: bookRecordingMaxBytes, validUntil: Date.now() + 60 * 60_000,
    addRandomSuffix: false, allowOverwrite: false, cacheControlMaxAge: 31_536_000,
  }) })
})
