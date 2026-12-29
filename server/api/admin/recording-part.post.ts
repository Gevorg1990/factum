import { randomUUID } from 'node:crypto'
import { createWriteStream } from 'node:fs'
import { link, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { z } from 'zod'
import { bookRecordingMaxBytes, recordingPartBytes } from '../../../shared/bookRecordings'
import { requireUser } from '../../utils/auth'
import { hasHostMedia, mediaFile, hostOrigin } from '../../utils/hostMedia'

const uploadQuery = z.object({
  kind: z.enum(['book', 'biography']),
  id: z.string().uuid().toLowerCase(),
  offset: z.coerce.number().int().nonnegative().multipleOf(recordingPartBytes),
  size: z.coerce.number().int().min(4).max(bookRecordingMaxBytes),
})

async function clearAbandonedUploads(root: string) {
  const cutoff = Date.now() - 24 * 60 * 60 * 1000
  for (const entry of await readdir(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || !/^[a-f0-9-]{36}-[0-9]+$/.test(entry.name)) continue
    const path = join(root, entry.name)
    const info = await stat(path).catch(() => null)
    if (info && info.mtimeMs < cutoff) await rm(path, { recursive: true, force: true })
  }
}

// The host limits individual requests. Keep each part private and retryable,
// and expose the MP3 only after every byte has arrived.
export default defineEventHandler(async event => {
  const user = await requireUser(event, ['ADMIN', 'EDITOR'])
  if (!hasHostMedia()) throw createError({ statusCode: 404 })
  const parsed = uploadQuery.safeParse(getQuery(event))
  if (!parsed.success) throw createError({ statusCode: 400 })
  const { kind, id, size, offset } = parsed.data
  const expected = Math.min(recordingPartBytes, size - offset)
  if (expected <= 0 || Number(getHeader(event, 'content-length')) !== expected) {
    throw createError({ statusCode: 400 })
  }
  if (getHeader(event, 'content-type') !== 'audio/mpeg') throw createError({ statusCode: 415 })
  const bytes = await readRawBody(event, false)
  if (!bytes || bytes.length !== expected) throw createError({ statusCode: 400 })
  if (offset === 0 && bytes.toString('ascii', 0, 3) !== 'ID3' &&
      !(bytes[0] === 255 && (bytes[1]! & 224) === 224)) {
    throw createError({ statusCode: 422 })
  }

  const key = `factum/${kind}-audio/${id}.mp3`
  const target = mediaFile(key)
  const root = join(dirname(target), '.uploads', encodeURIComponent(user.id))
  const folder = join(root, `${id}-${size}`)
  const received = offset + expected
  const result = { received: size, url: hostOrigin + '/' + key }
  const existing = await stat(target).catch(() => null)
  if (existing) {
    if (existing.size === size && received === size) return result
    throw createError({ statusCode: 409 })
  }
  if (offset === 0) {
    await mkdir(folder, { recursive: true, mode: 0o700 })
    await clearAbandonedUploads(root)
  } else if (!(await stat(join(folder, String(offset - recordingPartBytes))).catch(() => null))) {
    throw createError({ statusCode: 409 })
  }

  const part = join(folder, String(offset))
  const temp = join(folder, randomUUID())
  try {
    await writeFile(temp, bytes, { flag: 'wx', mode: 0o600 })
    try {
      await link(temp, part)
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error
      if (!(await readFile(part)).equals(bytes)) throw createError({ statusCode: 409 })
    }
    if (received < size) return { received }
    await rm(temp)
    async function* parts() {
      for (let start = 0; start < size; start += recordingPartBytes) {
        yield await readFile(join(folder, String(start)))
      }
    }
    await pipeline(parts(), createWriteStream(temp, { flags: 'wx', mode: 0o600 }))
    if ((await stat(temp)).size !== size) throw createError({ statusCode: 409 })
    await link(temp, target)
    await rm(folder, { recursive: true, force: true })
    return result
  } finally {
    await rm(temp, { force: true })
  }
})
