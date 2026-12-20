import {Prisma} from '@prisma/client'
import {localRows} from '../utils/mariaQuery'
import { requireUser } from '../utils/auth'
import { usingMaria, db } from '../utils/db'
import { publishedPage } from '../utils/publishedPages'
import { searchSitemap, sitemapBatch, type SearchEntry } from '../utils/searchSitemap'

export default defineEventHandler(async event => {
  // Prelaunch preview only. Check the administrator before any cached read.
  setHeader(event, 'Cache-Control', 'private, no-store')
  setHeader(event, 'X-Robots-Tag', 'noindex')
  await requireUser(event, ['ADMIN'])
  const query = getQuery(event)
  if (Object.keys(query).some(k => k !== 'part') ||
      (query.part !== undefined && (typeof query.part !== 'string' || !/^[1-9]\d{0,4}$/.test(query.part)))) {
    throw createError({statusCode: 404})
  }
  const part = query.part ? Number(query.part) : undefined
  const offset = ((part ?? 1) - 1) * sitemapBatch
  const document = await publishedPage('sitemap', query, async () => {
    // Read only identifiers and publication dates. Draft JSON and user data are never selected.
    const rows = usingMaria ? await localRows<SearchEntry>(Prisma.sql`
      SELECT kind, c.key, publishedAt, COUNT(*) OVER () AS total FROM Content c
      WHERE status='PUBLISHED' AND kind IN ('ARTICLE','CATEGORY','PERSON')
        AND publishedData IS NOT NULL AND publishedData <> 'null' AND pubListed=1
        AND (kind <> 'PERSON' OR pubArmenian=1)
      ORDER BY kind,c.key LIMIT ${sitemapBatch} OFFSET ${offset}`,[],['total']) : await db.$queryRaw<SearchEntry[]>`
      SELECT kind, key, "publishedAt", (count(*) OVER ())::integer AS total
      FROM "Content" WHERE status = 'PUBLISHED'
        AND kind IN ('ARTICLE','CATEGORY','PERSON')
        AND "publishedData" IS NOT NULL AND "publishedData" <> 'null'::jsonb
        AND ("publishedData"->'listed') IS DISTINCT FROM 'false'::jsonb
        AND (kind <> 'PERSON' OR "publishedData" @> '{"isArmenian":true}'::jsonb)
      ORDER BY kind, key LIMIT ${sitemapBatch} OFFSET ${offset}`
    return searchSitemap(rows, part)
  })
  if (!document) throw createError({statusCode: 404})
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return document
})
