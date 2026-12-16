import { z } from 'zod'
import { Prisma } from '@prisma/client'
import { kindSchema } from '../../../shared/cms'
import { db, databaseEnabled } from '../../utils/db'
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
  setHeader(event,'cache-control','private, no-store')
  if(!databaseEnabled()) {
    const {getLegacyContent}=await import('../../utils/legacyContent')
    const rows=getLegacyContent().filter(x=>x.kind===kind&&(!armenian||x.data.isArmenian===true)&&(!key||x.key===key)&&(!(kind==='ARTICLE'&&subject)||x.data.listed!==false)&&(!subject||!field||x.data[field]===subject)&&(!q||x.title.toLowerCase().includes(q.toLowerCase())))
    return {items:rows.slice((page-1)*limit,page*limit).map(x=>kind==='PERSON'?publicProfile(x.data):x.data),total:rows.length,page,limit,source:'files'}
  }
  // Once configured, the database is authoritative; an outage must not silently restore deleted content.
  if (armenian && !key && (query.view === 'directory' || query.view === 'featured')) {
    // Avoid moving the complete biography archive (including works and document metadata)
    // through the application for a grid of names and portraits.
    const featured = query.view === 'featured'
    const term = q.normalize('NFC').toLocaleLowerCase('hy-AM').trim()
    const where = Prisma.sql`kind = 'PERSON' AND "publishedData" @> '{"isArmenian":true}'::jsonb
      ${term ? Prisma.sql`AND strpos(translate(lower(concat_ws(' ',
        "publishedData"->>'name', "publishedData"->>'role', "publishedData"->>'bio',
        "publishedData"->>'works', "publishedData"->>'biographySections')),
        'ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔՕՖ',
        'աբգդեզէըթժիլխծկհձղճմյնշոչպջռսվտրցւփքօֆ'), ${term}) > 0` : Prisma.empty}`
    const [items, counts] = await db.$transaction([
      db.$queryRaw<{id:string;name:string}[]>`SELECT key AS id, "publishedData"->>'name' AS name,
        "publishedData"->>'portrait' AS portrait, "publishedData"->'portraitFrame' AS "portraitFrame", "publishedData"->>'years' AS years,
        "publishedData"->>'role' AS role, "publishedData"->>'category' AS category,
        ${featured ? Prisma.sql`"publishedData"->>'bio'` : Prisma.sql`''`} AS bio
        FROM "Content" WHERE ${where} ORDER BY key LIMIT ${limit} OFFSET ${(page-1)*limit}`,
      db.$queryRaw<{total:number}[]>`SELECT count(*)::int AS total FROM "Content" WHERE ${where}`,
    ])
    return { items, total: counts[0]?.total ?? 0, page, limit, source:'database' }
  }
  const where:Prisma.ContentWhereInput={...(kind==='ARTICLE'&&subject?{NOT:{publishedData:{path:['listed'],equals:false}}}:{}),...(armenian?{AND:[{publishedData:{path:['isArmenian'],equals:true}}]}:{}),kind,publishedData:{not:Prisma.DbNull},...(key?{key}:{}),...(subject&&field?{AND:[{publishedData:{path:[field],equals:subject}}]}:{}),...(q?{publishedData:{path:[kind==='PERSON'?'name':'title'],string_contains:q}}:{})}
  const [rows,total]=await db.$transaction([db.content.findMany({where,orderBy:{key:'asc'},take:limit,skip:(page-1)*limit,select:{key:true,publishedData:true}}),db.content.count({where})])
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
})
