import {Prisma} from '@prisma/client'
import { z } from 'zod'
import { usingMaria, db } from '../../utils/db'
import { requireUser } from '../../utils/auth'
export default defineEventHandler(async event=>{
  await requireUser(event,['ADMIN','EDITOR'])
  const input=z.object({kind:z.enum(['CATEGORY','AUTHOR','PERSON','FACT_CATEGORY','GEO_CATEGORY']),q:z.string().max(160).default(''),page:z.coerce.number().int().min(1).max(100000).default(1),selected:z.string().max(250).default(''),area:z.enum(['world-facts','records','places','facts']).optional()}).safeParse(getQuery(event))
  if(!input.success)throw createError({statusCode:400,statusMessage:'Սխալ ընտրացանկ'})
  const {kind,q,page,selected,area}=input.data
  if(kind==='FACT_CATEGORY'){const {factCategories}=await import('../../../data/facts');const all=factCategories.map(x=>({id:x.id,key:x.id,title:x.name}));const filtered=all.filter(x=>!q||x.title.includes(q));return {items:filtered.slice((page-1)*25,page*25),total:filtered.length,current:all.find(x=>x.key===selected)||null}}
  if(usingMaria){
    const filter=Prisma.sql`kind=${kind} ${kind==='GEO_CATEGORY'&&area?Prisma.sql`AND JSON_VALUE(data,'$.area')=${area}`:Prisma.empty}`
    const query=Prisma.sql`${filter} ${q?Prisma.sql`AND LOCATE(LOWER(${q}),LOWER(title))>0`:Prisma.empty}`
    type Option={id:string;key:string;title:string}
    const [items,total,current]=await Promise.all([
      db.$queryRaw<Option[]>`SELECT id,c.key,title FROM Content c WHERE ${query} ORDER BY title,id LIMIT 25 OFFSET ${(page-1)*25}`,
      db.$queryRaw<{n:bigint}[]>`SELECT COUNT(*) AS n FROM Content WHERE ${query}`,
      selected?db.$queryRaw<Option[]>`SELECT id,c.key,title FROM Content c WHERE ${filter} AND (id=${selected} OR c.key=${selected}) LIMIT 1`:[]
    ])
    return {items,total:Number(total[0]?.n??0),current:current[0]??null}
  }
  const areaFilter=kind==='GEO_CATEGORY'&&area?{data:{path:['area'],equals:area}}:{}
  const where={kind,...areaFilter,...(q?{title:{contains:q,mode:'insensitive' as const}}:{})}
  const [items,total,current]=await Promise.all([db.content.findMany({where,take:25,skip:(page-1)*25,orderBy:[{title:'asc'},{id:'asc'}],select:{id:true,key:true,title:true}}),db.content.count({where}),selected?db.content.findFirst({where:{kind,...areaFilter,OR:[{id:selected},{key:selected}]},select:{id:true,key:true,title:true}}):null])
  return {items,total,current}
})
