import { aliasIdsForTerm, matchesDirectoryTerm, normalizeDirectoryTerm } from '../../utils/personDirectorySearch'
import { z } from 'zod'
import { Prisma } from '@prisma/client'
import { kindSchema } from '../../../shared/cms'
import { db, databaseEnabled } from '../../utils/db'
import { publishedPage } from '../../utils/publishedPages'
// A circular sample includes new additions without fetching the catalog or sorting by random().
async function carouselSample(fields: Prisma.Sql, where: Prisma.Sql, limit: number) {
  const pivot = Math.random()
  return db.$queryRaw<Prisma.JsonObject[]>`WITH sampled AS (
    SELECT ${fields} FROM "Content" WHERE ${where} AND "sampleKey" >= ${pivot}
    ORDER BY "sampleKey" LIMIT ${limit}
  ) SELECT * FROM sampled UNION ALL (
    SELECT ${fields} FROM "Content" WHERE ${where} AND "sampleKey" < ${pivot}
    ORDER BY "sampleKey" LIMIT (${limit} - (SELECT count(*) FROM sampled))
  )`
}

function publicProfile(data: Prisma.JsonValue) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return data
  const profile = { ...data }
  delete profile.biographyDocument
  // Detailed works are fetched separately from the published WORK records.
  delete profile.workInformation
  return profile
}

export default defineEventHandler(async event=>{
  const query=getQuery(event)
  setHeader(event,'cache-control','private, no-store')
  return publishedPage('content',query,()=>readContent(query))
})

async function readContent(query:ReturnType<typeof getQuery>) {
  const parsed=kindSchema.safeParse(query.kind)
  if(!parsed.success) throw createError({statusCode:400,statusMessage:'Սխալ բաժին'})
  const kind=parsed.data
  const key=typeof query.key==='string'?query.key:undefined
  const subject=typeof query.subject==='string'?query.subject:undefined
  const armenian=kind==='PERSON'&&query.armenian==='true'
  const field=kind==='ARTICLE'?'subject':kind==='MONUMENT'||kind==='WORK'?'personId':kind==='GAME'?'mode':kind==='FACT'?'category':undefined
  const q=String(query.q||'').slice(0,160)
  const pagination=z.object({page:z.coerce.number().int().min(1).max(100000).default(1),limit:z.coerce.number().int().min(1).max(100).default(25)}).safeParse(query)
  if(!pagination.success)throw createError({statusCode:400,statusMessage:'Էջավորման սխալ տվյալներ'})
  const {page,limit}=pagination.data
  const directory = armenian && !key && query.view === 'directory'
  const sampleFacts = kind === 'FACT' && !key && !subject && !q && query.view === 'carousel'
  const carousel = armenian && !key && query.view === 'carousel'
  const category = directory && typeof query.category === 'string' ? query.category.trim().slice(0,160) : ''
  const term = normalizeDirectoryTerm(q)
  const aliasIds = directory ? aliasIdsForTerm(term) : []
  if (kind === 'EVENT' && query.view === 'featured' && !key) {
    const { historyPreview } = await import('../../utils/readingIndex')
    return historyPreview(page, limit)
  }
  if (query.view === 'catalog' && !key && (kind === 'EVENT' || (kind === 'ARTICLE' && subject))) {
    const { readingIndex } = await import('../../utils/readingIndex')
    return readingIndex(kind, subject || '', term)
  }
  if(!databaseEnabled()) {
    const {getLegacyContent}=await import('../../utils/legacyContent')
    const local = getLegacyContent()
    if (sampleFacts) {
      const rows = local.filter(x => x.kind === 'FACT')
      const start = Math.floor(Math.random() * rows.length)
      return {items: rows.slice(start).concat(rows.slice(0,start)).slice(0,limit).map(x => x.data), source:'files'}
    }
    if (directory || carousel) {
      const all = local.filter(x => x.kind === 'PERSON' && x.data.isArmenian === true)
      const categories = [...new Set(all.map(x => x.data.category).filter(Boolean))]
      const matches = all.filter(({data}) =>
        (!category || data.category === category) &&
        matchesDirectoryTerm({ id: data.id, name: data.name, role: data.role, works: data.works }, term, aliasIds))
      const start = carousel && matches.length ? Math.floor(Math.random() * matches.length) : (page-1)*limit
      const rows = carousel ? matches.slice(start).concat(matches.slice(0,start)) : matches.slice(start)
      const items = rows.slice(0,limit).map(({data:{id,name,role,portrait,portraitFrame,years,category,bio}}) =>
        ({id,name,role,portrait,portraitFrame,years,category,bio:carousel ? bio : ''}))
      return {items, categories, total:matches.length, page, limit, source:'files'}
    }
    const rows=local.filter(x=>x.kind===kind&&(!armenian||x.data.isArmenian===true)&&(!key||x.key===key)&&(!(kind==='ARTICLE'&&subject)||x.data.listed!==false)&&(!subject||!field||x.data[field]===subject)&&(!q||x.title.toLowerCase().includes(q.toLowerCase())))
    return {items:rows.slice((page-1)*limit,page*limit).map(x=>kind==='PERSON'?publicProfile(x.data):x.data),total:rows.length,page,limit,source:'files'}
  }
  if (sampleFacts) {
    const rows = await carouselSample(Prisma.sql`"publishedData" AS data`,
      Prisma.sql`kind = 'FACT' AND "publishedData" IS NOT NULL AND "publishedData" <> 'null'::jsonb`, limit)
    return {items: rows.map(row => row.data), source:'database'}
  }
  // Once configured, the database is authoritative; an outage must not silently restore deleted content.
  if (directory || carousel || (armenian && !key && query.view === 'featured')) {
    // Avoid moving the complete biography archive (including works and document metadata)
    // through the application for a grid of names and portraits.
    const featured = query.view === 'featured'
    const where = Prisma.sql`kind = 'PERSON' AND "publishedData" @> '{"isArmenian":true}'::jsonb
      ${category ? Prisma.sql`AND "publishedData"->>'category' = ${category}` : Prisma.empty}
      ${term ? Prisma.sql`AND (key = ANY(${aliasIds}::text[]) OR strpos(translate(lower(concat_ws(' ',
        "publishedData"->>'name', "publishedData"->>'role', "publishedData"->>'works')),
        'ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔՕՖ',
        'աբգդեզէըթժիլխծկհձղճմյնշոչպջռսվտրցւփքօֆ'), ${term}) > 0)` : Prisma.empty}`
    const fields = Prisma.sql`key AS id, "publishedData"->>'name' AS name,
        "publishedData"->>'portrait' AS portrait, "publishedData"->'portraitFrame' AS "portraitFrame", "publishedData"->>'years' AS years,
        "publishedData"->>'role' AS role, "publishedData"->>'category' AS category,
        ${featured || carousel ? Prisma.sql`"publishedData"->>'bio'` : Prisma.sql`''`} AS bio`
    if (carousel) {
      const items = await carouselSample(fields, where, limit)
      return {items, source:'database'}
    }
    const includeCategories = directory && !category && !term && page === 1
    const facets = includeCategories
      ? Prisma.sql`, array_remove(array_agg(DISTINCT "publishedData"->>'category'),NULL) AS categories`
      : Prisma.empty
    const [items, counts] = await Promise.all([
      db.$queryRaw<Prisma.JsonObject[]>`SELECT ${fields} FROM "Content" WHERE ${where}
        ORDER BY key LIMIT ${limit} OFFSET ${(page-1)*limit}`,
      db.$queryRaw<{total:number;categories?:string[]}[]>`SELECT count(*)::int AS total ${facets} FROM "Content" WHERE ${where}`,
    ])
    return { items, total: counts[0]?.total ?? 0, categories:counts[0]?.categories, page, limit, source:'database' }
  }
  const where:Prisma.ContentWhereInput={...(kind==='ARTICLE'&&subject?{NOT:{publishedData:{path:['listed'],equals:false}}}:{}),...(armenian?{AND:[{publishedData:{path:['isArmenian'],equals:true}}]}:{}),kind,publishedData:{not:Prisma.DbNull},...(key?{key}:{}),...(subject&&field?{AND:[{publishedData:{path:[field],equals:subject}}]}:{}),...(q?{publishedData:{path:[kind==='PERSON'?'name':'title'],string_contains:q}}:{})}
  const selection=db.content.findMany({where,orderBy:{key:'asc'},take:limit,skip:(page-1)*limit,select:{key:true,publishedData:true}})
  // A (kind, key) pair has at most one row. The first page gives the count too.
  const [rows,count]=await Promise.all([selection,key&&page===1 ? undefined : db.content.count({where})])
  const total=count??rows.length
  const items = rows.map(({ key, publishedData }) => {
    if (kind === 'PERSON') return publicProfile(publishedData)
    if (kind === 'EVENT') return { ...publishedData as Prisma.JsonObject, id: key }
    return publishedData
  })
  if (kind === 'PERSON' && key && items.length === 1) {
    const profile = items[0] as Prisma.JsonObject
    const portrait = profile?.portrait
    if (typeof portrait === 'string' && portrait) {
      const media = await db.media.findFirst({
        where: {url:portrait,sourceUrl:{startsWith:'https://'}},
        select: {sourceUrl:true,credit:true,license:true},
      })
      if (media) {
        const label = [media.credit,media.license].filter(Boolean).join(' · ')
        items[0] = {...profile,portraitCredit:{label:label||'Դիտել սկզբնաղբյուրը',url:media.sourceUrl}}
      }
    }
  }
  return {items,total,page,limit,source:'database'}
}
