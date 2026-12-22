import {Prisma} from '@prisma/client'
import {localRows} from '../utils/mariaQuery'
import { getSearchTerms } from '~/utils/searchTerms'
import { getSearchSubject } from '~/utils/searchSubjects'
import { findSearchHits, searchPage, type SearchHit, type SearchRecord } from '~/utils/searchRecords'
import { findPerformer, personSearchName } from '../utils/personDirectorySearch'
import { atomSections, atomParticles, atomFacts } from '~/data/atomArticle'
import {allEncyclopediaQuestions,people,timeline,facts,subjects} from '~/data/content'
import {libraryBooks} from '~/data/library/catalog'
import { bibleBooks } from '~/data/bible'
import { personMonuments } from '~/data/personMonuments'
import { geographicPlaces } from '~/data/geography/places'
import { worldRecords } from '~/data/geography/records'
import { armeniaRegions } from '~/data/geography/armeniaRegions'
import { localGallerySearchRecords, publishedGallerySearchRecords } from '../utils/gallerySearch'

// The local catalog is static; build its searchable records once per server worker.
 const atomContent = [...atomSections.flatMap(section => [section.title,...section.paragraphs]),...atomParticles.flatMap(particle => [particle.name,particle.charge,particle.location,particle.detail]),...atomFacts].join(' ')
 const records:SearchRecord[]=[
 ...allEncyclopediaQuestions.map(x=>({title:x.title,description:x.answer,content:[x.detail, ...(x.sections || []).flatMap(section => [section.title, section.text]), x.example || '', x.takeaway || '', x.id === 'c1' ? atomContent : ''].join(' '),url:'/articles/'+x.id,kind:'Հոդված'})),
 ...people.map(x=>({title:x.name,description:x.role+' · '+x.bio,content:(x.biographySections || []).map(section => section.title+' '+section.text).join(' '),url:'/people/'+x.id,kind:'Կենսագրություն'})),
 ...timeline.map(x=>({title:x.title,description:x.year+' · '+x.era,url:'/history?event='+encodeURIComponent(x.id),kind:'Պատմություն'})),
 ...facts.map(x=>({title:x.title,description:x.text,url:'/facts?fact='+encodeURIComponent(x.id),kind:'Փաստ'})),
 ...bibleBooks.map(x=>({title:x.name,description:`${x.category} · ${x.chapters} գլուխ`,url:'/bible',kind:'Աստվածաշնչի գիրք'})),
 ...personMonuments.map(x=>({title:x.name,description:[x.city,x.location,x.sculptor].filter(Boolean).join(' · '),url:'/people/'+x.personId,kind:'Հուշարձան'})),
 ...geographicPlaces.map(x=>({title:x.title,description:x.detail,url:'/globe',kind:'Աշխարհագրական վայր'})),
 ...worldRecords.map(x=>({title:x.title,description:x.detail,url:'/globe',kind:'Աշխարհագրական ռեկորդ'})),
 ...armeniaRegions.map(x=>({title:x.name,description:x.description,url:'/globe',kind:'Հայաստանի մարզ'})),
 ...subjects.map(x=>({title:x.name,description:'Հանրագիտարանի բաժին',url:'/subjects/'+x.slug,kind:'Բաժին'}))].map(record=>({...record,subject:getSearchSubject(record.url)}))
const localBookRecords:SearchRecord[]=libraryBooks.map(book=>({title:book.title,description:book.author,url:'/library?book='+encodeURIComponent(book.id),kind:'Գիրք',subject:getSearchSubject('/library')}))

const fileRecords=[...records,...localBookRecords,...localGallerySearchRecords]
type ArticleMatch={key:string;title:string;answer:string}

export default defineEventHandler(async event=>{
 const params=getQuery(event)
 const article=typeof params.article==='string' ? params.article.slice(0,256) : ''
 const requested=String(params.q||'').trim().slice(0,512)
 const query=requested.slice(0,160)
 if(!query)return {items:[],query,total:0}
 const terms=getSearchTerms(query)

 const offset=Math.max(0,Math.min(10000,Number.parseInt(String(params.offset||'0'),10)||0))
 const limit=Math.max(1,Math.min(50,Number.parseInt(String(params.limit||'20'),10)||20))
 const {databaseEnabled,db,usingMaria}=await import('../utils/db')
 const hasDatabase=databaseEnabled()
 const local=findSearchHits(hasDatabase?records:fileRecords,terms,query)
 const best=terms.length*5+10
 // Directory-only artists are outside the old file catalogue. A matching
 // alias still goes through the same publication check as every profile.
 const singer=findPerformer(query)
 if(singer){
  const url='/people/'+singer.id
  local.push({record:{title:singer.name,description:singer.description,url,kind:'Կենսագրություն',subject:getSearchSubject(url)},score:singer.exact?best:5})
 }
 if(article&&!hasDatabase){
  const hit=local.find(item=>item.record.url==='/articles/'+article&&item.record.title.trim()===requested)
  if(hit)hit.score=best+1
 }
 if(hasDatabase) {
  const prefixQuery=terms.map(term=>`'${term.replace(/[^\p{L}\p{N}]/gu,'')}':*`).filter(term=>term!=="'':*").join(' | ')
  // A locally indexed biography or monument may outlive its CMS profile.
  // Check only the matching profile keys, without reading the biographies.
  const personKeys=[...new Set(local.filter(item=>item.record.url.startsWith('/people/')).map(item=>item.record.url.slice(8)))]
  const words=terms.map(s=>s.replace(/[^\p{L}\p{N}]/gu,'')).filter(Boolean)
  const booleanSearch=words.map(s=>s+'*').join(' ')
  // The suggested article may be outside the first 500 keyword hits.
  // Read it by (kind,key), checking the public title before promoting it.
  const selected = !article ? [] : usingMaria
   ? localRows<ArticleMatch>(Prisma.sql`SELECT c.key,pubTitle AS title,JSON_VALUE(publishedData,'$.answer') AS answer
     FROM Content c WHERE kind='ARTICLE' AND c.key=${article} AND status<>'ARCHIVED'
     AND publishedData IS NOT NULL AND pubListed=1 AND pubSubject<>'' LIMIT 1`)
   : db.$queryRaw<ArticleMatch[]>`SELECT key,"publishedData"->>'title' AS title,"publishedData"->>'answer' AS answer
     FROM "Content" WHERE kind='ARTICLE' AND key=${article} AND status<>'ARCHIVED' AND "publishedData" IS NOT NULL
     AND ("publishedData"->'listed') IS DISTINCT FROM 'false'::jsonb AND "publishedData"->>'subject'<>'' LIMIT 1`
  const [picked,[rows,bookRows,galleryRecords,profiles]]=await Promise.all([selected,usingMaria&&words.length ? Promise.all([
   localRows<{kind:string;key:string;data:Record<string,string>}>(Prisma.sql`
      SELECT kind,c.key,JSON_OBJECT('title',pubTitle,'name',JSON_VALUE(publishedData,'$.name'),
        'answer',JSON_VALUE(publishedData,'$.answer'),'bio',JSON_VALUE(publishedData,'$.bio'),'text',JSON_VALUE(publishedData,'$.text')) AS data
      FROM Content c WHERE publishedData IS NOT NULL AND kind IN ('ARTICLE','PERSON','FACT','EVENT','CATEGORY','PAGE','VIDEO')
        AND MATCH(searchText) AGAINST(${booleanSearch} IN BOOLEAN MODE) LIMIT 500`,['data']),
   localRows<{key:string;title:string;author:string}>(Prisma.sql`SELECT c.key,pubTitle AS title,pubAuthor AS author FROM Content c
     WHERE kind='BOOK' AND publishedData IS NOT NULL AND (${Prisma.join(words.map(term=>Prisma.sql`
       LOCATE(LOWER(${term}),LOWER(CONCAT_WS(' ',pubTitle,pubAuthor)))>0`),' OR ')}) LIMIT 500`),
   publishedGallerySearchRecords(query,terms),
   personKeys.length?localRows<{key:string}>(Prisma.sql`SELECT c.key FROM Content c WHERE kind='PERSON' AND c.key IN (${Prisma.join(personKeys)})
     AND publishedData IS NOT NULL AND publishedData<>'null'`):[],
  ]) : prefixQuery ? Promise.all([
   db.$queryRaw<any[]>`SELECT kind, key, "publishedData" AS data FROM "Content" WHERE "publishedData" IS NOT NULL AND kind IN ('ARTICLE','PERSON','FACT','EVENT','CATEGORY','PAGE','VIDEO') AND to_tsvector('simple', "publishedData"::text) @@ to_tsquery('simple', ${prefixQuery}) LIMIT 500`,
   db.$queryRaw<{key:string;title:string;author:string}[]>`SELECT key, "publishedData"->>'title' AS title, "publishedData"->>'author' AS author FROM "Content" WHERE kind = 'BOOK' AND "publishedData" IS NOT NULL AND "publishedData" <> 'null'::jsonb AND to_tsvector('simple', coalesce("publishedData"->>'title','') || ' ' || coalesce("publishedData"->>'author','')) @@ to_tsquery('simple', ${prefixQuery}) LIMIT 500`,
   publishedGallerySearchRecords(query,terms),
   personKeys.length ? db.$queryRaw<{key:string}[]>`SELECT key FROM "Content" WHERE kind = 'PERSON' AND key = ANY(${personKeys}) AND "publishedData" IS NOT NULL AND "publishedData" <> 'null'::jsonb` : [],
  ]) : [[],[],[],[]] as const])
  const publishedProfiles=new Set(profiles.map(row=>'/people/'+row.key))
  const visibleLocal=local.filter(item=>!item.record.url.startsWith('/people/')||publishedProfiles.has(item.record.url))
  const urls:Record<string,string>={ARTICLE:'/articles/',PERSON:'/people/',FACT:'/facts?fact=',EVENT:'/history?event=',CATEGORY:'/subjects/',PAGE:'/content/',VIDEO:'/videos?video='}
  const hits:SearchHit[]=[...findSearchHits(galleryRecords,terms,query),...visibleLocal]
  const seen=new Set(visibleLocal.map(item=>item.record.url))
  const add=(record:SearchRecord)=>{
   const exact=record.title?.trim()===requested
   if(seen.has(record.url)){
    if(!exact)return
    const duplicate=hits.find(hit=>hit.record.url===record.url)
    if(duplicate){duplicate.record=record;duplicate.score=best;return}
   }
   hits.push({record,score:exact?best:1})
   seen.add(record.url)
  }
  for(const row of rows){
   const title=row.data.title||row.data.name
   if(!title||!urls[row.kind])continue
   add({title:row.kind==='PERSON'?personSearchName(row.key,title):title,
    description:row.data.answer||row.data.bio||row.data.text||'',url:urls[row.kind]+encodeURIComponent(row.key),kind:'COGNITIO'})
  }
  for(const book of bookRows)add({title:book.title,description:book.author||'',url:'/library?book='+encodeURIComponent(book.key),kind:'Գիրք',subject:getSearchSubject('/library')})
  const suggestion=picked[0]
  if(suggestion?.key===article&&suggestion.title?.trim()===requested){
   const url='/articles/'+encodeURIComponent(article)
   const record={title:suggestion.title,description:suggestion.answer||'',url,kind:'Հոդված',subject:getSearchSubject(url)}
   const existing=hits.find(hit=>hit.record.url===url)
   if(existing){existing.record=record;existing.score=best+1}
   else hits.push({record,score:best+1})
  }
  return {query,total:hits.length,items:searchPage(hits,terms,offset,limit)}
 }
 return {query,total:local.length,items:searchPage(local,terms,offset,limit)}
})
