import {Prisma} from '@prisma/client'
import {localRows} from './mariaQuery'
import { usingMaria, db, databaseEnabled } from './db'
import type { Question } from '../../data/content'

type EventEntry = { year: string, title: string, era: string, details?: { intro?: string } }
type Article = Question & { listed?: boolean, readingOrder?: number }

export function questionRow(q: Article) {
  const {id, title, answer, source} = q
  const more = [q.detail, q.example, q.takeaway, ...(q.sections || []).flatMap(s => [s.title,s.text])]
  return { card: {id, title, answer, source}, order: q.readingOrder ?? Number.MAX_SAFE_INTEGER,
    text: [title, answer, ...more].filter(Boolean).join(' ').normalize('NFC').toLocaleLowerCase('hy') }
}

export function eventRow(id: string, event: EventEntry) {
  const {year, title, era} = event
  return {id, year, title, era, summary: event.details?.intro?.match(/^[^։]+։?/u)?.[0]?.trim() || ''}
}

// Cache each public subject once. Search strings and long explanations never
// leave the server with the listing. A search returns matching IDs only.
const questionIndex = defineCachedFunction(async (subject: string) => {
  let rows: Article[]
  if (databaseEnabled()) {
    const result = usingMaria ? await localRows<{data:Article}>(Prisma.sql`
      SELECT JSON_REMOVE(publishedData,'$.image','$.imageCredit','$.imageCaption','$.video') AS data
      FROM Content c WHERE kind='ARTICLE' AND pubSubject=${subject} AND pubListed=1 ORDER BY c.key`,['data'])
      : await db.$queryRaw<{data: Article}[]>`
      SELECT "publishedData" - ARRAY['image','imageCredit','imageCaption','video']::text[] AS data
      FROM "Content" WHERE kind='ARTICLE' AND "publishedData"->>'subject' = ${subject}
        AND ("publishedData"->'listed') IS DISTINCT FROM 'false'::jsonb ORDER BY key`
    rows = result.map(r => r.data)
  } else {
    const {getLegacyContent} = await import('./legacyContent')
    rows = getLegacyContent().flatMap(row => row.kind === 'ARTICLE' && row.data.subject === subject && row.data.listed !== false ? [row.data as Article] : [])
  }
  return rows.map(questionRow).sort((a,b) => a.order-b.order)
}, {name:'question-index-v1', maxAge:30, swr:false, getKey: subject => (databaseEnabled() ? 'db-' : 'files-') + subject})

const historyIndex = defineCachedFunction(async () => {
  if (!databaseEnabled()) {
    const {getLegacyContent} = await import('./legacyContent')
    return getLegacyContent().flatMap(row => row.kind === 'EVENT' ? [eventRow(row.key,row.data as EventEntry)] : [])
  }
  const result = usingMaria ? await localRows<{id:string, year:string, title:string, era:string, intro:string|null}>(Prisma.sql`
    SELECT c.key AS id,JSON_VALUE(publishedData,'$.year') AS year,pubTitle AS title,
      JSON_VALUE(publishedData,'$.era') AS era,JSON_VALUE(publishedData,'$.details.intro') AS intro
    FROM Content c WHERE kind='EVENT' AND JSON_VALUE(publishedData,'$.year') IS NOT NULL ORDER BY c.key`)
    : await db.$queryRaw<{id:string, year:string, title:string, era:string, intro:string|null}[]>`
    SELECT key AS id, "publishedData"->>'year' AS year, "publishedData"->>'title' AS title,
           "publishedData"->>'era' AS era, "publishedData"#>>'{details,intro}' AS intro
      FROM "Content" WHERE kind='EVENT' AND "publishedData"->>'year' IS NOT NULL ORDER BY key`
  return result.map(row => eventRow(row.id,{...row,details:{intro:row.intro || ''}}))
}, {name:'event-index-v1', maxAge:30, swr:false, getKey: () => databaseEnabled() ? 'db' : 'files'})

// Homepage cards only render the date, title and era. Reuse the cached catalog.
export async function historyPreview(page: number, limit: number) {
  const rows = await historyIndex()
  const items = rows.slice((page - 1) * limit, page * limit).map(({ id, year, title, era }) => ({ id, year, title, era }))
  return { items, page, limit, total: rows.length, source: databaseEnabled() ? 'database' : 'files' }
}

export async function readingIndex(kind: 'EVENT'|'ARTICLE', subject: string, search: string) {
  const source = databaseEnabled() ? 'database' : 'files'
  if (kind === 'EVENT') {
    const items = await historyIndex()
    return {source, items, total:items.length}
  }
  const rows = await questionIndex(subject)
  const items = search ? rows.filter(r => r.text.includes(search)).map(r => r.card.id) : rows.map(r => r.card)
  return {source, items, total:items.length}
}
