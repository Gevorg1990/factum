import {Prisma} from '@prisma/client'
import {localRows,searchCollation} from '../../utils/mariaQuery'
import { z } from 'zod'
import { kindSchema } from '../../../shared/cms'
import { cmsMediaSorts, unassignedMedia } from '../../../shared/cmsMedia'
import { usingMaria, db } from '../../utils/db'
import { requireUser } from '../../utils/auth'

const urlSchema = z.string().max(2000).refine(value => /^\/(?!\/)[^\\]*$/.test(value) || /^https:\/\//.test(value))
const listQuery = z.object({
  section: z.union([kindSchema, z.literal(unassignedMedia)]).optional(),
  q: z.string().max(160).trim().default(''),
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  sort: z.enum(cmsMediaSorts).default('recent'),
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
    const { section, q, page, sort } = await getValidatedQuery(event, listQuery.parse)
    if(usingMaria){
      const sectionFilter=section===unassignedMedia?Prisma.sql`JSON_LENGTH(sections)=0`
        :section?Prisma.sql`JSON_CONTAINS(sections,JSON_QUOTE(${section}))`:Prisma.sql`1=1`
      const term=q.toLocaleLowerCase('hy')
      const where=Prisma.sql`${sectionFilter} ${term?Prisma.sql`AND (
        LOCATE(${term},LOWER(alt))>0 OR LOCATE(${term},LOWER(credit))>0 OR
        LOCATE(${term},LOWER(url))>0 OR LOCATE(${term},LOWER(sourceUrl))>0)`:Prisma.empty}`
      const order=sort==='name'?Prisma.sql`alt ${searchCollation} ASC`:Prisma.sql`createdAt DESC`
      const [items,counts]=await Promise.all([
        localRows(Prisma.sql`SELECT * FROM Media WHERE ${where} ORDER BY ${order},id LIMIT 25 OFFSET ${(page-1)*25}`,['sections']),
        localRows<{n:number}>(Prisma.sql`SELECT COUNT(*) AS n FROM Media WHERE ${where}`,[],['n'])
      ])
      return {items,total:counts[0]?.n??0}
    }
    const where: Prisma.MediaWhereInput = {
      ...(section ? { sections: section === unassignedMedia ? { isEmpty: true } : { has: section } } : {}),
      ...(q ? { OR: [
        { alt: { contains: q, mode: 'insensitive' } },
        { credit: { contains: q, mode: 'insensitive' } },
        { url: { contains: q, mode: 'insensitive' } },
        { sourceUrl: { contains: q, mode: 'insensitive' } },
      ] } : {}),
    }
    const [items, total] = await Promise.all([
      db.media.findMany({ where, take: 25, skip: (page - 1) * 25, orderBy: [sort === 'name' ? { alt: 'asc' } : { createdAt: 'desc' }, { id: 'asc' }] }),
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
