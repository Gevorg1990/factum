import {z} from 'zod'
import {Prisma} from '@prisma/client'
import {libraryBooks,libraryTopics,type LibraryBook} from '../../../data/library/catalog'
import {chamberBookIds} from '../../../shared/chamberProgress'
import {db,databaseEnabled} from '../../utils/db'
const knownCoverAccents:Record<string,string>={cinderella:'#9b8a72','hansel-gretel':'#c95778','little-match-girl':'#8e8175'}
const priorityBookIds=new Set<string>(chamberBookIds)
const publishedBooks=Prisma.sql`kind = 'BOOK' AND "publishedData" IS NOT NULL AND "publishedData" <> 'null'::jsonb`
const bookMetadata=Prisma.sql`"publishedData" - 'text' - 'audioRecordings' - 'audioChapters'`
type BookRow={key:string;metadata:Record<string,unknown>}

export default defineEventHandler(async event=>{
 const query=getQuery(event)
 const parsed=z.coerce.number().int().min(1).max(100000).safeParse(query.page??1)
 if(!parsed.success)throw createError({statusCode:400,statusMessage:'Էջավորման սխալ տվյալներ'})
 const selectedId=query.book===undefined?undefined:z.string().min(1).max(160).safeParse(query.book)
 if(selectedId&&!selectedId.success)throw createError({statusCode:400,statusMessage:'Գրքի սխալ հասցե'})
 const page=parsed.data,limit=48,offset=(page-1)*limit
 setHeader(event,'Cache-Control','private, no-store')
 if(!databaseEnabled()){
  if(selectedId){
   const items=libraryBooks.filter(book=>book.id===selectedId.data)
   return {items,total:items.length,page,hasMore:false}
  }
  const ordered=[...libraryBooks.filter(book=>priorityBookIds.has(book.id)),...libraryBooks.filter(book=>!priorityBookIds.has(book.id))]
  return {items:ordered.slice(offset,offset+limit),total:ordered.length,page,hasMore:page*limit<ordered.length}
 }
 // The reader retrieves the text and audio metadata separately.
 const [rows,count]=selectedId
  ? [await db.$queryRaw<BookRow[]>`
      SELECT key,${bookMetadata} AS metadata FROM "Content"
      WHERE ${publishedBooks} AND key = ${selectedId.data} LIMIT 1
    `,undefined] as const
  : await Promise.all([
     db.$queryRaw<BookRow[]>`
      WITH priority AS (
        SELECT key,${bookMetadata} AS metadata FROM "Content"
        WHERE ${publishedBooks} AND key IN (${Prisma.join(chamberBookIds)})
      ),
      regular_page AS (
        SELECT key,${bookMetadata} AS metadata FROM "Content"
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
})
