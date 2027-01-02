import { bookCard } from '../../../deploy/hayhost/book-card.cjs'
import { normalizeHistorySpelling } from '../../../utils/searchTerms'
import { Prisma } from '@prisma/client'
import { z } from 'zod'
import {gunzipSync} from 'node:zlib'
import {geographyAreaSchema} from '../../../shared/geographyCms'
import { fieldLabels } from '../../../shared/cmsEditor'
import { directoryRestoration } from '../../../data/portraitDisplay'
import {bookCoverPreview} from '../../utils/bookCoverPreview'
import { parseContent, kindSchema } from '../../../shared/cms'
import { usingMaria, db } from '../../utils/db'
import { classifyContentImages } from '../../utils/cmsMedia'
import { requireUser } from '../../utils/auth'
import {galleryAutomaticSlot,galleryDefaultSlot,galleryIsSculpture} from '../../../utils/art/galleryLayout'
import { biographyRecordingPath, bookRecordingMaxBytes, bookRecordingPath, publishedBookAudioChapters, type VoiceRecordings } from '../../../shared/bookRecordings'
import { head } from '@vercel/blob'
import { hasHostMedia, audioMetadata, hostOrigin, previousOrigin } from '../../utils/hostMedia'
export default defineEventHandler(async event => {
  const user = await requireUser(event, ['ADMIN','EDITOR'])
  const query = getQuery(event)
  if (event.method === 'GET') {
    if (query.id){const record=await db.content.findUniqueOrThrow({ where: { id: String(query.id) } });return record.kind==='BOOK'?{...record,publishedData:undefined}:record}
    const kind = kindSchema.parse(query.kind || 'ARTICLE')
    const page = Math.max(1, Math.min(100000, Number(query.page) || 1))
    const term = String(query.q || '').trim().slice(0,500)
    const q = kind === 'EVENT' ? normalizeHistorySpelling(term) : term
    const status=z.enum(['DRAFT','PUBLISHED','ARCHIVED']).safeParse(query.status)
    const subject = kind === 'ARTICLE' && query.subject !== undefined
      ? z.string().min(1).max(200).parse(query.subject)
      : undefined
    const gameFilters: Prisma.ContentWhereInput[]=[]
    if(kind==='GAME'){
      if(query.mode!==undefined)gameFilters.push({data:{path:['mode'],equals:z.enum(['million','genius','logic']).parse(query.mode)}})
      if(query.difficulty!==undefined)gameFilters.push({data:{path:['difficulty'],equals:z.enum(['easy','medium','hard']).parse(query.difficulty)}})
      if(query.slot!==undefined)gameFilters.push({data:{path:['slot'],equals:z.coerce.number().int().min(0).max(14).parse(query.slot)}})
    }
    const parsedGeoArea=query.area!==undefined?geographyAreaSchema.safeParse(query.area):undefined
    if(parsedGeoArea&&!parsedGeoArea.success)throw createError({statusCode:400,statusMessage:'Սխալ աշխարհագրական բաժին'})
    const geoArea=parsedGeoArea?.success?parsedGeoArea.data:undefined
    const matches: Prisma.ContentWhereInput[] = [
      { title: { contains: q, mode: 'insensitive' } },
      { key: { contains: q, mode: 'insensitive' } },
    ]
    if (q && kind === 'EVENT') matches.push({data:{path:['year'],string_contains:q,mode:'insensitive'}})
    if (q && kind === 'GAME') {
      for (const field of ['question','statement']) matches.push({data:{path:[field],string_contains:q,mode:'insensitive'}})
    }
    const where: Prisma.ContentWhereInput = { kind,...(subject ? {data:{path:['subject'],equals:subject}} : {}),...(['GEO_ENTRY','GEO_CATEGORY'].includes(kind)&&geoArea?{data:{path:['area'],equals:geoArea}}:{}),...(gameFilters.length?{AND:gameFilters}:{}),...(status.success?{status:status.data}:{}), ...(q ? { OR: matches } : {}) }
    if(usingMaria){
      const genre=kind==='GAME'?Prisma.sql`
        ${query.mode!==undefined?Prisma.sql`AND JSON_VALUE(data,'$.mode')=${String(query.mode)}`:Prisma.empty}
        ${query.difficulty!==undefined?Prisma.sql`AND JSON_VALUE(data,'$.difficulty')=${String(query.difficulty)}`:Prisma.empty}
        ${query.slot!==undefined?Prisma.sql`AND JSON_VALUE(data,'$.slot')=${String(Number(query.slot))}`:Prisma.empty}`:Prisma.empty
      const text=kind==='GAME'?Prisma.sql`,JSON_VALUE(data,'$.question'),JSON_VALUE(data,'$.statement')`:
        kind==='EVENT'?Prisma.sql`,JSON_VALUE(data,'$.year')`:Prisma.empty
      const filter=Prisma.sql`kind=${kind} ${genre}
        ${subject ? Prisma.sql`AND BINARY JSON_VALUE(data,'$.subject')=${subject}` : Prisma.empty}
        ${geoArea&&['GEO_ENTRY','GEO_CATEGORY'].includes(kind)?Prisma.sql`AND JSON_VALUE(data,'$.area')=${geoArea}`:Prisma.empty}
        ${status.success?Prisma.sql`AND status=${status.data}`:Prisma.empty}
        ${q?Prisma.sql`AND LOCATE(LOWER(${q}),LOWER(CONCAT_WS(' ',title,c.key ${text})))>0`:Prisma.empty}`
      const supportsAudio = kind === 'BOOK' || kind === 'PERSON'
      const audioStatus = supportsAudio
        ? Prisma.sql`, JSON_SEARCH(
            JSON_EXTRACT(data, '$.audioRecordings', '$.audioChapters[*].recordings'),
            'one', '%.mp3'
          ) IS NOT NULL AS hasMp3`
        : Prisma.empty
      const [items,total]=await db.$transaction([
        db.$queryRaw<{hasMp3?: number | bigint}[]>`SELECT id,c.key,title,status,version,updatedAt ${audioStatus} FROM Content c WHERE ${filter}
          ORDER BY updatedAt DESC,id LIMIT 25 OFFSET ${Math.floor(page-1)*25}`,
        db.$queryRaw<{n:bigint}[]>`SELECT COUNT(*) AS n FROM Content c WHERE ${filter}`
      ])
      const rows = supportsAudio
        ? items.map(item => ({ ...item, hasMp3: Number(item.hasMp3) === 1 }))
        : items
      return { items: rows, total: Number(total[0]?.n ?? 0), page }
    }
    const [items,total] = await db.$transaction([db.content.findMany({ where, orderBy: { updatedAt: 'desc' }, take: 25, skip: (page-1)*25, select: { id:true,key:true,title:true,status:true,version:true,updatedAt:true } }), db.content.count({ where })])
    if ((kind !== 'BOOK' && kind !== 'PERSON') || !items.length) return { items,total,page }

    const recordings = await db.$queryRaw<{ id: string }[]>`
      SELECT id FROM "Content"
      WHERE id IN (${Prisma.join(items.map(item => item.id))})
        AND (
          jsonb_path_exists(data, '$.audioRecordings.* ? (@ like_regex "[.]mp3$" flag "i")')
          OR jsonb_path_exists(data, '$.audioChapters[*].recordings.* ? (@ like_regex "[.]mp3$" flag "i")')
        )
    `
    const recordedIds = new Set(recordings.map(record => record.id))
    return { items: items.map(item => ({ ...item, hasMp3: recordedIds.has(item.id) })), total, page }
  }
  if (event.method === 'DELETE') {
    if (user.role !== 'ADMIN') throw createError({ statusCode:403, statusMessage:'Ջնջումը թույլատրված է միայն ադմինիստրատորին' })
    // Tombstones keep deleted imported records from reappearing via legacy fallback or reseeding.
    const id = z.string().min(1).parse(query.id)
    if (query.permanent === 'true') {
      const confirmation = z.object({ title:z.string().min(1).max(500), version:z.number().int().positive() }).parse(await readBody(event))
      await db.$transaction(async tx => {
        const current = await tx.content.findUnique({where:{id}})
        if (!current) throw createError({statusCode:404,statusMessage:'Նյութն այլևս գոյություն չունի'})
        if (confirmation.title !== current.title) throw createError({statusCode:400,statusMessage:'Հաստատման համար մուտքագրիր նյութի ամբողջական անվանումը'})
        if (confirmation.version !== current.version) throw createError({statusCode:409,statusMessage:'Նյութը փոփոխվել է։ Վերաբացիր այն ցանկից և կրկին ստուգիր։'})
        const deleted = await tx.content.deleteMany({where:{id,version:confirmation.version}})
        if (!deleted.count) throw createError({statusCode:409,statusMessage:'Նյութը փոփոխվել է։ Վերաբացիր այն ցանկից։'})
        await tx.deletedContentKey.upsert({where:{kind_key:{kind:current.kind,key:current.key}},create:{kind:current.kind,key:current.key},update:{deletedAt:new Date()}})
        await tx.auditLog.create({data:{userId:user.id,action:'permanent-delete',target:id}})
      })
      return {ok:true,permanent:true}
    }
    await db.$transaction([...(usingMaria?[db.$executeRaw`UPDATE Content SET bookCard=NULL,searchText=NULL WHERE id=${id}`]:[]),db.content.update({ where:{id}, data:{status:'ARCHIVED',publishedData:Prisma.DbNull,version:{increment:1}} }), db.auditLog.create({data:{userId:user.id,action:'delete',target:id}})])
    return {ok:true}
  }
  if (!['POST','PUT'].includes(event.method)) throw createError({statusCode:405})
  let input
  try {
    let body:unknown
    if(getHeader(event,'x-factum-payload')==='gzip-json'){
      const compressed=await readRawBody(event,false)
      if(!compressed||compressed.length>4_000_000)throw createError({statusCode:413,statusMessage:'Սեղմված գրքի տվյալները չափազանց մեծ են։'})
      body=JSON.parse(gunzipSync(compressed,{maxOutputLength:8_000_000}).toString('utf8'))
    }else body=await readBody(event)
    input = parseContent(body)
  } catch(error) {
    if(error&&typeof error==='object'&&'statusCode' in error&&error.statusCode===413)throw error
    const fields=error instanceof z.ZodError?error.issues.slice(0,12).map(issue=>({path:issue.path.join('.'),label:issue.path.map(part=>typeof part==='number'?String(part+1):fieldLabels[String(part)]||'Բովանդակություն').join(' → '),message:'Ստուգիր այս դաշտը․ այն բացակայում է կամ սխալ է լրացված։'})):[]
    throw createError({statusCode:400,statusMessage:'Որոշ դաշտեր լրացված չեն կամ սխալ են։ Ստուգիր ստորև նշված դաշտերը։',data:{fields}})
  }
  const { action, version, data, ...fields } = input
  if ((input.kind === 'ARTWORK' || input.kind === 'BOOK') && action !== 'archive' &&
    typeof data.creatorPersonId === 'string' && data.creatorPersonId &&
    !(await db.content.findUnique({where:{kind_key:{kind:'PERSON',key:data.creatorPersonId}},select:{id:true}}))) {
    throw createError({statusCode:400,message:'Ընտրիր հեղինակի գործող էջը։'})
  }
  if ((input.kind === 'BOOK' || input.kind === 'PERSON') && action !== 'archive') {
    const isBook = input.kind === 'BOOK'
    const pathOf = isBook ? bookRecordingPath : biographyRecordingPath
    const chapters = isBook ? publishedBookAudioChapters(data.audioChapters) : []
    if (isBook && action === 'publish' && Array.isArray(data.audioChapters) && chapters.length !== data.audioChapters.length) {
      throw createError({ statusCode: 400, message: 'Հրապարակելուց առաջ յուրաքանչյուր գլխին կցիր առնվազն մեկ MP3։' })
    }
    const urls = [...new Set([
      ...Object.values((data.audioRecordings ?? {}) as VoiceRecordings),
      ...chapters.flatMap(chapter => Object.values(chapter.recordings)),
    ])]
    for (let offset = 0; offset < urls.length; offset += 8) {
      const batch = urls.slice(offset, offset + 8)
      const blobs = await Promise.all(batch.map(url => (hasHostMedia() ? audioMetadata(url,pathOf(url)!) : head(pathOf(url)!)).catch(() => null)))
      if (blobs.some((blob, index) => !blob || blob.url !== batch[index] || blob.contentType !== 'audio/mpeg' ||
        blob.size <= 0 || blob.size > bookRecordingMaxBytes)) {
        throw createError({ statusCode: 400, message: 'MP3 ֆայլը պահոցում չի գտնվել։ Կցիր այն նորից։' })
      }
    }
  }
  if(input.kind==='GEO_CATEGORY'&&event.method==='PUT'){const current=await db.content.findUnique({where:{id:String(query.id||'')},select:{data:true}});if(current&&(current.data as Record<string,unknown>).area!==data.area)throw createError({statusCode:400,statusMessage:'Գործող բաժնի տեղը մի փոխիր․ անհրաժեշտության դեպքում ստեղծիր նոր բաժին։'})}
  if(input.kind==='GEO_ENTRY'&&event.method==='POST'&&data.id!==input.key)throw createError({statusCode:400,statusMessage:'Նոր նյութի ներքին նշումը պետք է համապատասխանի հասցեի նշմանը։'})
  if(input.kind==='GEO_ENTRY'&&event.method==='PUT'){const current=await db.content.findUnique({where:{id:String(query.id||'')},select:{data:true}});if(current&&(current.data as Record<string,unknown>).id!==data.id)throw createError({statusCode:400,statusMessage:'Աշխարհագրական նյութի սկզբնական նշումը չի փոխվում։'})}
  if(input.kind==='GEO_ENTRY'){
    const category=await db.content.findUnique({where:{kind_key:{kind:'GEO_CATEGORY',key:String(data.category)}},select:{data:true,publishedData:true}})
    const categoryData=category?.data as Record<string,unknown>|undefined,published=category?.publishedData as Record<string,unknown>|undefined
    if(!categoryData||categoryData.area!==data.area)throw createError({statusCode:400,statusMessage:'Ընտրիր նույն աշխարհագրական բաժնի թեման։'})
    if(action==='publish'&&(!published||published.area!==data.area))throw createError({statusCode:400,statusMessage:'Նախ հրապարակիր նյութի աշխարհագրական բաժինը։'})
  }

  if(input.kind==='CATEGORY'&&data.cardVideo&&String(data.cardVideo).startsWith('https:')&&!(await db.videoPreview.findFirst({where:{url:{in:hasHostMedia()?[String(data.cardVideo),String(data.cardVideo).replace(hostOrigin,previousOrigin)]:[String(data.cardVideo)]}}})))throw createError({statusCode:400,statusMessage:'Վիդեոն նախ վերբեռնիր և օպտիմիզացրու CMS-ից'})
  for (const [id,kind] of [[fields.categoryId,'CATEGORY'],[fields.authorId,'AUTHOR']] as const) {
    if (id && !(await db.content.findFirst({where:{id,kind}}))) throw createError({statusCode:400,statusMessage:'Սխալ հեղինակ կամ կատեգորիա'})
  }
  // Build the distant texture once, outside the transaction and only for the published snapshot.
  const shelfPreview = input.kind==='BOOK' && action==='publish' && typeof data.cover==='string'
    ? await bookCoverPreview(data.cover) : undefined
  const status = action === 'archive' ? 'ARCHIVED' : action === 'publish' ? 'PUBLISHED' : 'DRAFT'
  try {
    return await db.$transaction(async tx => {
      let contentData=data
      if(input.kind==='ARTWORK'&&action==='publish'&&!galleryIsSculpture(input.key)){
        if(usingMaria)await tx.$queryRaw`SELECT id FROM GalleryMutex WHERE id=1 FOR UPDATE`
        else await tx.$queryRaw`SELECT pg_advisory_xact_lock(241106)::text AS lock_status`
        const occupied=usingMaria?await tx.$queryRaw<{key:string;slot:number|null}[]>`
          SELECT c.key,pubSlot AS slot FROM Content c WHERE kind='ARTWORK' AND status='PUBLISHED'
            AND publishedData IS NOT NULL AND c.key<>${input.key} FOR UPDATE`:await tx.$queryRaw<{key:string;slot:number|null}[]>`
          SELECT key, ("publishedData"->>'gallerySlot')::integer AS slot
          FROM "Content" WHERE kind = 'ARTWORK' AND status = 'PUBLISHED'
            AND "publishedData" IS NOT NULL AND key <> ${input.key}
        `
        const taken=new Set(occupied.flatMap(item=>{const slot=item.slot??galleryDefaultSlot(item.key);return slot===undefined?[]:[slot]}))
        const slot=typeof data.gallerySlot==='number'?data.gallerySlot:galleryDefaultSlot(input.key)??galleryAutomaticSlot(taken)
        if(slot===undefined)throw createError({statusCode:400,statusMessage:'Պատկերասրահում ազատ տեղ չի մնացել։'})
        if(taken.has(slot))throw createError({statusCode:409,statusMessage:'Այդ տեղն արդեն զբաղեցված է։ Ընտրիր ազատ տեղ և կրկին հրապարակի՛ր։'})
        contentData={...data,gallerySlot:slot}
      }
      const published=shelfPreview?{...contentData,shelfPreview}:contentData
      const publish=action==='publish'?{publishedData:published as Prisma.InputJsonValue,publishedAt:new Date()}:action==='archive'?{publishedData:Prisma.DbNull}:{}
      let record
      if (event.method === 'POST') record = await tx.content.create({data:{...fields,data:contentData as Prisma.InputJsonValue,status,...publish,editorId:user.id}})
      else {
        const id = z.string().min(1).parse(query.id)
        const current = await tx.content.findUniqueOrThrow({where:{id}})
        if (current.kind !== fields.kind || current.key !== fields.key) throw createError({statusCode:400,statusMessage:'Նյութի տեսակը և սկզբնական ID-ն անփոփոխ են'})
        if (fields.kind === 'PERSON' && (current.data as Prisma.JsonObject).portrait !== data.portrait) {
          // Uploaded files use their CMS media credit. For a reviewed local
          // restoration, persist its own metadata when the editor selects it.
          delete contentData.portraitFrame
          delete contentData.portraitCredit
          const restoration = directoryRestoration(fields.key, data.portrait)
          if (restoration) Object.assign(contentData, restoration)
        }
        const updated = await tx.content.updateMany({where:{id,version:version || 0},data:{...fields,data:contentData as Prisma.InputJsonValue,status,...publish,editorId:user.id,version:{increment:1}}})
        if (!updated.count) throw createError({statusCode:409,statusMessage:'Նյութը մեկ ուրիշն արդեն փոփոխել է։ Վերաբացիր այն ցանկից՝ վերջին տարբերակը ստանալու համար։'})
        record = await tx.content.findUniqueOrThrow({where:{id}})
      }
      if(usingMaria && action!=='save'){
        const snapshot=action==='publish'?published:null
        const card=snapshot&&input.kind==='BOOK'?JSON.stringify(bookCard(snapshot)):null
        const search=snapshot&&['ARTICLE','PERSON','FACT','EVENT','CATEGORY','PAGE','VIDEO'].includes(input.kind)?JSON.stringify(snapshot):null
        await tx.$executeRaw`UPDATE Content SET bookCard=${card},searchText=${search} WHERE id=${record.id}`
      }
      if (action !== 'archive') await classifyContentImages(tx, input.kind, contentData)
      await tx.auditLog.create({data:{userId:user.id,action,target:record.id}})
      return record.kind==='BOOK'?{...record,publishedData:undefined}:record
    })
  } catch(error:any) {
    if(error.code === 'P2002') throw createError({statusCode:409,statusMessage:'Այդ հասցեով նյութ արդեն կա։ Գտիր այն ցանկում և խմբագրիր գործող նյութը։'})
    throw error
  }
})
