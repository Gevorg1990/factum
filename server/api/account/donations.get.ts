import { requireUser } from '../../utils/auth'
import { db } from '../../utils/db'
import { z } from 'zod'
export default defineEventHandler(async event=>{
  const {id:userId}=await requireUser(event)
  const {before}=await getValidatedQuery(event,z.object({before:z.string().min(1).max(128).optional()}).parse)
  const pageSize=10
  const rows=await db.confirmedDonation.findMany({
    where:{userId},
    ...(before?{cursor:{id:before,userId},skip:1}:{}),
    take:pageSize+1,
    orderBy:[{receivedAt:'desc'},{id:'desc'}],
    select:{id:true,amountAmd:true,receivedAt:true},
  })
  return {items:rows.slice(0,pageSize),more:rows.length>pageSize}
})
