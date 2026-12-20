import { z } from 'zod'
import { db } from '../../utils/db'
import { limitAuth, publicUser, startSession, tokenHash } from '../../utils/auth'
import { failMail, mailAddress } from '../../utils/mailValidation'
import { verifyPassword } from '../../../shared/password'
import { clientIdPattern, nonceCookie, verifyGoogle } from '../../utils/googleIdentity'
import { sendActivation } from '../../utils/activation'

export default defineEventHandler(async event=>{
  const client=useRuntimeConfig(event).public.googleClientId
  if(!clientIdPattern.test(client))failMail(503,'Google-ով մուտքը դեռ միացված չէ։')
  const input=z.object({credential:z.string().min(40).max(9000),password:z.string().max(128).optional()}).strict().safeParse(await readBody(event))
  const nonce=getCookie(event,nonceCookie)
  if(!input.success||!nonce)failMail(400,'Կրկին ընտրիր Google հաշիվդ։')
  const identity=await verifyGoogle(input.data.credential,client,nonce).catch(()=>failMail(401,'Չհաջողվեց հաստատել Google հաշիվը։ Կրկին փորձիր։'))
  const {subject,email}=identity
  if(!mailAddress.safeParse(email).success)failMail(400,'Էլ․ հասցեն անվավեր է։')
  await limitAuth(event,email)
  let user=await db.user.findUnique({where:{googleSubject:subject}})
  if(user && (user.email!==email || user.disabled || user.activationRequired))failMail(403,'Մուտքն այս հաշվով հասանելի չէ։')
  if(!user){
    const existing=await db.user.findUnique({where:{email}})
    if(existing){
      if(existing.disabled||existing.activationRequired||existing.googleSubject) failMail(403,'Այս հաշիվը հնարավոր չէ կապել։')
      if(!input.data.password) return {link:true,email}
      if(!await verifyPassword(input.data.password,existing.passwordHash))failMail(401,'Կայքի գաղտնաբառը սխալ է։')
      user=await db.user.update({where:{id:existing.id,disabled:false,googleSubject:null,passwordHash:existing.passwordHash},data:{googleSubject:subject}})
    }
  }
  // Consume each signed login challenge once, including concurrent callbacks.
  const used=await db.rateLimit.createMany({data:[{key:tokenHash('google:'+nonce),count:1,expiresAt:new Date(Date.now()+900000)}],skipDuplicates:true})
  if(!used.count)failMail(409,'Կրկին ընտրիր Google հաշիվդ։')
  deleteCookie(event,nonceCookie,{path:'/',secure:true})
  if(!user)return sendActivation(event,email,identity)
  await startSession(event,user.id)
  return {user:publicUser(user)}
})
