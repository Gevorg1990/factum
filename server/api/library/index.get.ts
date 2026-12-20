import {localRows} from '../../utils/mariaQuery'
import {z} from 'zod'
import {libraryPageSize} from '../../../utils/library/hallPages'
import {bookSearchTerms,bookSearchText} from '../../../utils/library/search'
import {Prisma} from '@prisma/client'
import {bookMetadata,hallBookMetadata} from '../../utils/libraryMetadata'
import {libraryBooks,libraryTopics,type LibraryBook} from '../../../data/library/catalog'
import {chamberBookIds} from '../../../shared/chamberProgress'
import { usingMaria, db, databaseEnabled } from '../../utils/db'
import {publishedPage} from '../../utils/publishedPages'
const knownCoverAccents:Record<string,string>={cinderella:'#9b8a72','hansel-gretel':'#c95778','little-match-girl':'#8e8175'}
const priorityBookIds=new Set<string>(chamberBookIds)
const published=Prisma.sql`kind = 'BOOK' AND "publishedData" IS NOT NULL AND "publishedData" <> 'null'::jsonb`
type BookRow={key:string;metadata:Record<string,unknown>}

export default defineEventHandler(async event=>{
 const query=getQuery(event)
 setHeader(event,'Cache-Control','private, no-store')
 return publishedPage('library',query,()=>readLibrary(query))
})

async function localBooks(terms:string[],id:string|undefined,hall:boolean,limit:number,offset:number) {
 const text=Prisma.sql`REPLACE(LOWER(CONCAT_WS(' ',c.pubTitle,c.pubAuthor)),'եւ','և')`
 const match=terms.length?Prisma.sql` AND ${Prisma.join(terms.map(s=>Prisma.sql`LOCATE(${s},${text}) > 0`),' AND ')}`:Prisma.empty
 const where=Prisma.sql`kind='BOOK' AND publishedData IS NOT NULL AND bookCard IS NOT NULL
    ${id?Prisma.sql` AND c.key=${id}`:match}`
 const fields=hall
  ? Prisma.sql`JSON_REMOVE(bookCard,'$.source','$.edition','$.coverCredit','$.coverLicense','$.coverSource','$.textLicense','$.rightsConfirmed','$.creatorPersonId')`
  : Prisma.sql`JSON_REMOVE(bookCard,'$.shelfPreview')`
 return Promise.all([
   localRows<BookRow>(Prisma.sql`SELECT c.key, ${fields} AS metadata FROM Content c WHERE ${where}
     ORDER BY (c.key IN (${Prisma.join([...chamberBookIds])})) DESC,c.key
     LIMIT ${id?1:limit} OFFSET ${id?0:offset}`,['metadata']),
   id?undefined:localRows<{total:number}>(Prisma.sql`SELECT COUNT(*) AS total FROM Content c WHERE ${where}`,[],['total'])
 ])
}

async function readLibrary(query:ReturnType<typeof getQuery>){
 const parsed=z.coerce.number().int().min(1).max(100000).safeParse(query.page??1)
 if(!parsed.success)throw createError({statusCode:400,statusMessage:'Էջավորման սխալ տվյալներ'})
 const selectedId=query.book===undefined?undefined:z.string().min(1).max(160).safeParse(query.book)
 if(selectedId&&!selectedId.success)throw createError({statusCode:400,statusMessage:'Գրքի սխալ հասցե'})
 const search=z.string().max(160).safeParse(query.q??'')
 if(!search.success)throw createError({statusCode:400,statusMessage:'Գրքի որոնման սխալ հարցում'})
 const terms=selectedId?[]:bookSearchTerms(search.data)
 const hall=query.view==='hall'&&!selectedId&&!terms.length
 const page=parsed.data,limit=libraryPageSize(hall,query.limit),offset=(page-1)*limit
 // The room needs the book cards, but not the full editorial and source records.
 const projection=hall
  ? Prisma.sql`(${hallBookMetadata}) - ARRAY['source','edition','coverCredit','coverLicense','coverSource','textLicense','rightsConfirmed','creatorPersonId']::text[]`
  : bookMetadata
 if(!databaseEnabled()){
  if(selectedId){
   const items=libraryBooks.filter(book=>book.id===selectedId.data)
   return {items,total:items.length,page,hasMore:false}
  }
  const matches=terms.length?libraryBooks.filter(book=>{
   const text=bookSearchText(book)
   return terms.every(term=>text.includes(term))
  }):libraryBooks
  const ordered=[...matches.filter(book=>priorityBookIds.has(book.id)),...matches.filter(book=>!priorityBookIds.has(book.id))]
  return {items:ordered.slice(offset,offset+limit),total:ordered.length,page,hasMore:page*limit<ordered.length}
 }
 // Match title and author before pagination. Treat punctuation as literal input.
 const searchText=Prisma.sql`replace(lower(coalesce("publishedData"->>'title','') || ' ' || coalesce("publishedData"->>'author','')), 'եւ', 'և')`
 const publishedBooks=terms.length
  ? Prisma.sql`${published} AND ${Prisma.join(terms.map(term=>Prisma.sql`strpos(${searchText},${term})>0`),' AND ')}`
  : published
 // The reader retrieves the text and audio metadata separately.
 const [rows,count]=usingMaria
  ? await localBooks(terms,selectedId?.data,hall,limit,offset)
  : selectedId
  ? [await db.$queryRaw<BookRow[]>`
      SELECT key,${projection} AS metadata FROM "Content"
      WHERE ${publishedBooks} AND key = ${selectedId.data} LIMIT 1
    `,undefined] as const
  : await Promise.all([
     db.$queryRaw<BookRow[]>`
      WITH priority AS (
        SELECT key,${projection} AS metadata FROM "Content"
        WHERE ${publishedBooks} AND key IN (${Prisma.join(chamberBookIds)})
      ),
      regular_page AS (
        SELECT key,${projection} AS metadata FROM "Content"
        WHERE ${publishedBooks} AND key NOT IN (${Prisma.join(chamberBookIds)})
        ORDER BY key
        LIMIT ${limit} - CASE WHEN ${page} = 1 THEN (SELECT count(*) FROM priority) ELSE 0 END
        OFFSET GREATEST(0,${offset} - (SELECT count(*) FROM priority))
      )
      SELECT key,metadata,0 AS rank FROM priority WHERE ${page} = 1
      UNION ALL
      SELECT key,metadata,1 AS rank FROM regular_page
      ORDER BY rank,key
     `,
     db.$queryRaw<{total:number}[]>`SELECT count(*)::integer AS total FROM "Content" WHERE ${publishedBooks}`,
    ])
 const total=count?.[0]?.total??rows.length
 const custom=rows.map(({key,metadata:d})=>({...d,id:key,language:'Հայերեն',originalTitle:d.title,shelf:libraryTopics.find(topic=>topic.id===d.topic)?.shelf??0,color:typeof d.color==='string'&&/^#[0-9a-f]{6}$/i.test(d.color)?d.color:knownCoverAccents[key]||libraryBooks.find(book=>book.id===key)?.color||libraryTopics.find(topic=>topic.id===d.topic)?.color||'#426078',file:d.editionUrl?'':`/api/library/${encodeURIComponent(key)}/text`}) as LibraryBook)
 // With a configured database, CMS is authoritative, including archived/deleted books.
 return {items:custom,total,page,hasMore:page*limit<total}
}
