import {localRows} from '../../../utils/mariaQuery'
import { Prisma } from '@prisma/client'
import { z } from 'zod'
import type { PersonCatalogPage, PersonCatalogWork } from '../../../../shared/personCatalog'
import { usingMaria, db, databaseEnabled } from '../../../utils/db'
import { publicArtworks, localArtFilter } from '../../../utils/gallerySearch'

const pageSize = 12
const querySchema = z.object({page:z.coerce.number().int().min(1).max(10000).default(1)})

export default defineEventHandler(async (event):Promise<PersonCatalogPage> => {
  const id = z.string().min(1).max(200).safeParse(getRouterParam(event,'id'))
  const query = querySchema.safeParse(getQuery(event))
  if (!id.success || !query.success) throw createError({statusCode:400,statusMessage:'Անվավեր հասցե'})
  const personId = id.data
  const start = (query.data.page-1)*pageSize
  const length = pageSize+1
  setHeader(event,'Cache-Control','private, max-age=30')

  let artworks:PersonCatalogWork[]
  let books:PersonCatalogWork[]
  if (databaseEnabled()) {
    const [person] = usingMaria ? await localRows<{name:string}>(Prisma.sql`
      SELECT JSON_VALUE(publishedData,'$.name') AS name FROM Content c WHERE kind='PERSON' AND c.key=${personId} AND publishedData IS NOT NULL`)
      : await db.$queryRaw<{name:string}[]>`
      SELECT "publishedData"->>'name' AS name
      FROM "Content" WHERE kind = 'PERSON' AND key = ${personId} AND "publishedData" IS NOT NULL
    `
    if (!person?.name) return {artworks:[],books:[],hasMore:false}
    const {name} = person
    const personMatch = Prisma.sql`"publishedData"->>'creatorPersonId' = ${personId}`
    const noPerson = Prisma.sql`NULLIF("publishedData"->>'creatorPersonId','') IS NULL`
    const creator = Prisma.sql`NULLIF(JSON_VALUE(publishedData,'$.creatorPersonId'),'')`
    const [publishedArtworks,publishedBooks] = usingMaria ? await Promise.all([
      localRows<PersonCatalogWork>(Prisma.sql`SELECT c.key AS id, pubTitle AS title FROM Content c WHERE ${localArtFilter}
        AND (${creator}=${personId} OR (${creator} IS NULL AND JSON_VALUE(publishedData,'$.creator')=${name}))
        ORDER BY c.key LIMIT ${length} OFFSET ${start}`),
      localRows<PersonCatalogWork>(Prisma.sql`SELECT c.key AS id, pubTitle AS title FROM Content c WHERE kind='BOOK' AND publishedData IS NOT NULL
        AND (${creator}=${personId} OR (${creator} IS NULL AND pubAuthor=${name}))
        ORDER BY c.key LIMIT ${length} OFFSET ${start}`),
    ]) : await Promise.all([
      db.$queryRaw<PersonCatalogWork[]>`
        SELECT key AS id, "publishedData"->>'title' AS title
        FROM "Content" WHERE ${publicArtworks}
          AND (${personMatch} OR (${noPerson} AND "publishedData"->>'creator' = ${name}))
        ORDER BY key LIMIT ${length} OFFSET ${start}
      `,
      db.$queryRaw<PersonCatalogWork[]>`
        SELECT key AS id, "publishedData"->>'title' AS title
        FROM "Content" WHERE kind = 'BOOK' AND "publishedData" IS NOT NULL AND "publishedData" <> 'null'::jsonb
          AND (${personMatch} OR (${noPerson} AND LEFT("publishedData"->>'author',200) = LEFT(${name}::text,200)
            AND "publishedData"->>'author' = ${name}))
        ORDER BY key LIMIT ${length} OFFSET ${start}
      `,
    ])
    artworks = publishedArtworks
    books = publishedBooks
  } else {
    const [{people},{visibleGalleryArtworks},{libraryBooks}] = await Promise.all([
      import('../../../../data/content'),
      import('../../../../data/art/gallery'),
      import('../../../../data/library/catalog'),
    ])
    const name = people.find(person=>person.id===personId)?.name
    if (!name) return {artworks:[],books:[],hasMore:false}
    artworks = visibleGalleryArtworks.filter(item=>item.creator===name).slice(start,start+length)
    books = libraryBooks.filter(item=>item.author===name).slice(start,start+length)
  }

  const summaries = (items:PersonCatalogWork[]) => items.slice(0,pageSize).map(({id,title})=>({id,title}))
  return {artworks:summaries(artworks),books:summaries(books),hasMore:artworks.length>pageSize||books.length>pageSize}
})
