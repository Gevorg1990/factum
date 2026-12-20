import { proveAddress, invalidProof } from '../../utils/activation'
export default defineEventHandler(async event=>{
  const body=await readBody(event)
  if(typeof body?.token!=='string'||!body.token) return invalidProof()
  const pending=await proveAddress(event,body.token)
  return {email:pending.email,google:Boolean(pending.googleSubject),name:pending.name}
})
