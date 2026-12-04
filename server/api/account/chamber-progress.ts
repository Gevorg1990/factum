import {z} from 'zod'
import {chamberProgressPrefix as prefix} from '../../../shared/chamberProgress'
import {db} from '../../utils/db'
import {requireUser} from '../../utils/auth'

const flag=z.string().regex(/^(door|welcome|daily|passage|key:(letter|compass|key|book|hall)|clue:(book|article|history)|award:(seeker|master|guardian|wisdom|chosen)|(chest|orb|read):\d{1,2})$/u)

export default defineEventHandler(async event=>{
 const user=await requireUser(event)
 setResponseHeader(event,'Cache-Control','private, no-store')
 if(event.method==='GET'){
  const items=await db.progress.findMany({where:{userId:user.id,key:{startsWith:prefix}},select:{key:true,value:true}})
  return {flags:items.filter(item=>item.value===true||item.value==='true').map(item=>item.key.slice(prefix.length))}
 }
 if(event.method!=='PUT')throw createError({statusCode:405})
 const {flags}=await readValidatedBody(event,z.object({flags:z.array(flag).min(1).max(50)}).parse)
 await db.$transaction([...new Set(flags)].map(flag=>{
  const key=prefix+flag
  return db.progress.upsert({where:{userId_key:{userId:user.id,key}},create:{userId:user.id,key,value:'true'},update:{value:'true'}})
 }))
 return {ok:true}
})
