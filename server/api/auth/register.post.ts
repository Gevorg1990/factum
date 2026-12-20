import { z } from 'zod'
import { registrationSchema } from '../../../shared/registration'
import { hashPassword } from '../../../shared/password'
import { db } from '../../utils/db'
import { limitAuth, publicUser, startSession } from '../../utils/auth'
import { failMail, mailAddress } from '../../utils/mailValidation'
import { invalidProof, proveAddress, registrationCookie } from '../../utils/activation'

const registration=z.object({
  email:mailAddress, name:z.string().trim().min(2).max(100),
  password:z.string().max(128).optional(),passwordConfirmation:z.string().max(128).optional(),
  code:z.string().regex(/^\d{6}$/).optional(),token:z.string().regex(/^[a-f0-9]{64}$/).optional(),
}).strict().refine(v=>Boolean(v.code)!==Boolean(v.token))
export default defineEventHandler(async event=>{
  const input=registration.safeParse(await readBody(event))
  if(!input.success) return invalidProof()
  const {token,code,email,name}=input.data
  const pending=await proveAddress(event,token,code)
  if(pending.email!==email) return invalidProof()
  await limitAuth(event,email)
  let passwordHash=''
  if(!pending.googleSubject) {
    const fields=registrationSchema.safeParse(input.data)
    if(!fields.success) failMail(400,fields.error.issues[0]?.message||'Ստուգիր գրանցման տվյալները։')
    passwordHash=await hashPassword(fields.data.password)
  }
  try {
    const user=await db.$transaction(async tx=>{
      const result=await tx.pendingRegistration.deleteMany({where:{id:pending.id,expiresAt:{gt:new Date()}}})
      if(result.count!==1)return invalidProof()
      const created=await tx.user.create({data:{name,email,passwordHash,googleSubject:pending.googleSubject,activationRequired:false}})
      await tx.pendingRegistration.deleteMany({where:{email}})
      return created
    })
    deleteCookie(event,registrationCookie,{path:'/',secure:true})
    await startSession(event,user.id)
    return {user:publicUser(user)}
  }catch(error:any) {
    if(error.code==='P2002')failMail(409,'Հաշիվն արդեն ակտիվ է։ Ընտրիր «Մուտք»։')
    throw error
  }
})
