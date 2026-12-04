import {PrismaClient, Prisma} from '@prisma/client'
import {galleryArtworks} from '../data/art/gallery'
import {artistPortraits} from '../data/art/artistPortraits'
import {saryanArtworkDrafts} from '../data/art/saryanArtworkDrafts'
import {artCmsSchema} from '../shared/artCms'

const db=new PrismaClient()
try {
  const deleted=await db.deletedContentKey.findMany({where:{kind:'ARTWORK'},select:{key:true}})
  const excluded=new Set(deleted.map(row=>row.key))
  const requested=new Set(process.argv.slice(2))
  const items=[...galleryArtworks,...saryanArtworkDrafts.map(work=>({...work,creator:'Մարտիրոս Սարյան',image:''}))]
  const knownIds=new Set(items.map(work=>work.id))
  for(const id of requested){
    if(!knownIds.has(id))throw new Error(`Unknown artwork: ${id}`)
  }
  const records=items.filter(work=>!excluded.has(work.id)&&(!requested.size||requested.has(work.id))).map(work=>{
    const artist=artistPortraits[work.creator]
    const fields={
      ...work,
      creatorInfo:work.creatorInfo||artist?.bio||'Ստեղծագործության հեղինակի անունը հայտնի չէ։',
      creatorPortrait:work.creatorPortrait||artist?.image||'',
      creatorPortraitCredit:work.creatorPortraitCredit||artist?.credit||'',
      creatorPortraitSource:work.creatorPortraitSource||artist?.source||'',
    }
    if(!work.image)return {kind:'ARTWORK' as const,key:work.id,title:work.title,data:fields as Prisma.InputJsonValue,status:'DRAFT' as const}
    const data=artCmsSchema.parse(fields)
    return {kind:'ARTWORK' as const,key:work.id,title:work.title,data:data as Prisma.InputJsonValue,publishedData:data as Prisma.InputJsonValue,status:'PUBLISHED' as const,publishedAt:new Date()}
  })
  const result=await db.content.createMany({data:records,skipDuplicates:true})
  console.log(`Ներմուծված գրառումներ՝ ${result.count}։ Հրապարակման համար պատրաստ՝ ${records.filter(record=>record.status==='PUBLISHED').length}, սևագրեր՝ ${records.filter(record=>record.status==='DRAFT').length}։`)
} finally {
  await db.$disconnect()
}
