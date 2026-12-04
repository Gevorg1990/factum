import { createError, defineEventHandler, getRequestHeader, send, sendNoContent, setResponseHeader, type H3Event } from 'h3'
import sharp from 'sharp'
import { isProfileAvatarType, PROFILE_AVATAR_MAX_BYTES } from '../../../shared/profileAvatar'
import { requireUser } from '../../utils/auth'
import { db } from '../../utils/db'

async function readAvatar(event: H3Event) {
  const type = getRequestHeader(event, 'content-type')?.split(';')[0]?.trim().toLowerCase()
  if (!isProfileAvatarType(type)) throw createError({ statusCode: 415 })

  if (Number(getRequestHeader(event, 'content-length')) > PROFILE_AVATAR_MAX_BYTES) {
    throw createError({ statusCode: 413 })
  }

  const chunks: Buffer[] = []
  let length = 0
  for await (const chunk of event.node.req.iterator({ destroyOnReturn: false })) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    length += bytes.length
    if (length > PROFILE_AVATAR_MAX_BYTES) throw createError({ statusCode: 413 })
    chunks.push(bytes)
  }
  if (!length) throw createError({ statusCode: 422 })

  try {
    const image = sharp(Buffer.concat(chunks, length), { limitInputPixels: 25_000_000 })
    const { format } = await image.metadata()
    if (!format || !isProfileAvatarType(`image/${format}`)) throw new Error('Unsupported image format')
    return await image.rotate()
      .resize(320, 320, { fit: 'cover', withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer()
  } catch {
    throw createError({ statusCode: 422 })
  }
}

export default defineEventHandler(async event => {
  const { id } = await requireUser(event)
  const where = { userId: id }
  setResponseHeader(event, 'Cache-Control', 'private, no-store')

  if (event.method === 'DELETE') {
    await db.profileAvatar.deleteMany({ where })
    return sendNoContent(event)
  }

  if (event.method === 'PUT') {
    const encoded = await readAvatar(event)
    const image = Uint8Array.from(encoded)
    await db.profileAvatar.upsert({ where, create: { ...where, image }, update: { image } })
    return send(event, encoded, 'image/webp')
  }

  if (event.method === 'GET') {
    const photo = await db.profileAvatar.findUnique({ where, select: { image: true } })
    return photo ? send(event, Buffer.from(photo.image), 'image/webp') : sendNoContent(event)
  }

  setResponseHeader(event, 'Allow', 'GET, PUT, DELETE')
  throw createError({ statusCode: 405 })
})
