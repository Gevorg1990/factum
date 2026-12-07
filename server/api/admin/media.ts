import { z } from 'zod'
import type { Prisma } from '@prisma/client'
import { kindSchema } from '../../../shared/cms'
import { unassignedMedia } from '../../../shared/cmsMedia'
import { db } from '../../utils/db'
import { requireUser } from '../../utils/auth'

const urlSchema = z.string().max(2000).refine(value => /^\/(?!\/)[^\\]*$/.test(value) || /^https:\/\//.test(value))
const listQuery = z.object({
  section: z.union([kindSchema, z.literal(unassignedMedia)]).optional(),
  q: z.string().max(160).default(''),
  page: z.coerce.number().int().min(1).max(100_000).default(1),
})
const fields = z.object({
  url: urlSchema,
  alt: z.string().trim().min(1).max(500),
  credit: z.string().max(500).default(''),
  license: z.string().max(500).default(''),
  sourceUrl: z.string().max(2000).default(''),
  sections: z.array(kindSchema).max(kindSchema.options.length).transform(items => [...new Set(items)]).optional(),
})

export default defineEventHandler(async event => {
  const actor = await requireUser(event, ['ADMIN', 'EDITOR'])
  if (event.method === 'GET') {
    const { section, q, page } = await getValidatedQuery(event, listQuery.parse)
    const where: Prisma.MediaWhereInput = {
      ...(section ? { sections: section === unassignedMedia ? { isEmpty: true } : { has: section } } : {}),
      ...(q ? { OR: [
        { alt: { contains: q, mode: 'insensitive' } },
        { credit: { contains: q, mode: 'insensitive' } },
      ] } : {}),
    }
    const [items, total] = await Promise.all([
      db.media.findMany({ where, take: 25, skip: (page - 1) * 25, orderBy: [{ createdAt: 'desc' }, { id: 'asc' }] }),
      db.media.count({ where }),
    ])
    return { items, total }
  }

  const id = String(getQuery(event).id || '')
  if (event.method === 'DELETE') {
    if (actor.role !== 'ADMIN') throw createError({ statusCode: 403 })
    await db.media.delete({ where: { id } })
    return { ok: true }
  }
  if (event.method !== 'POST' && event.method !== 'PUT') throw createError({ statusCode: 405 })
  const data = await readValidatedBody(event, fields.parse)
  return event.method === 'PUT' ? db.media.update({ where: { id }, data }) : db.media.create({ data })
})
