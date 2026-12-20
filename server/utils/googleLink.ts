import { randomBytes, randomInt } from 'node:crypto'
import type { H3Event } from 'h3'
import type { User } from '@prisma/client'
import { db } from './db'
import { tokenHash } from './auth'
import { failMail, mailLimit } from './mailValidation'
import { dispatchMail } from './siteMail'

export const googleLinkCookie = '__Host-cognitio-google-link'
type Member = Pick<User,'email'|'id'|'role'|'googleSubject'|'activationRequired'|'disabled'|'passwordHash'>
export function canLinkGoogle(user:Member) {
  return user.role==='USER' && !user.disabled && !user.activationRequired && user.googleSubject===null
}
// This proof can never be redeemed as a signup token or registration code.
export function linkProof(session:string, code:string, user:Member, subject:string) {
  const digest=(...parts:string[])=>tokenHash(JSON.stringify(parts))
  return {
    id:'link:'+digest(session),
    tokenHash:'link:'+digest(session,user.id,user.email,user.passwordHash,subject),
    codeHash:digest('link',session,code,subject),
  }
}
export function linkMessage(email:string, code:string){
  if(!/^\d{6}$/.test(code))throw Error('Invalid code')
  return {
    to:email, subject:'Հաստատիր Google հաշվի կապը · COGNITIO',
    text:['Google հաշիվդ COGNITIO-ի գործող հաշվիդ կապելու համար նույն պատուհանում գրիր այս կոդը։',
      code,'Կոդը գործում է մեկ անգամ՝ 10 րոպե։ Եթե այս գործողությունը դու չես սկսել, անտեսիր նամակը։ Կոդը ոչ մեկին մի փոխանցիր։'].join('\n\n'),
  }
}
export async function sendGoogleLink(event:H3Event, user:Member, subject:string){
  if(!canLinkGoogle(user))failMail(403,'Այս հաշվին Google կապելու համար դիմիր կայքի ադմինիստրատորին։')
  const {email}=user
  await mailLimit(event,'google-link',email)
  const session=randomBytes(32).toString('hex')
  const code=String(randomInt(1_000_000)).padStart(6,'0')
  const proof=linkProof(session,code,user,subject)
  await db.pendingRegistration.create({data:{
    ...proof,email,googleSubject:subject,expiresAt:new Date(Date.now()+600000),
  }})
  try { await dispatchMail(linkMessage(email,code)) }
  catch {
    await db.pendingRegistration.deleteMany({where:{id:proof.id}})
    failMail(503,'Չհաջողվեց ուղարկել հաստատման կոդը։ Փորձիր ավելի ուշ։')
  }
  setCookie(event,googleLinkCookie,session,{maxAge:600,httpOnly:true,path:'/',secure:true,sameSite:'lax'})
  return {link:true,email}
}
export async function confirmGoogleLink(session:string, code:string, repo:typeof db=db){
  const invalid=()=>failMail(400,'Կոդը սխալ է կամ ժամկետանց։ Ստուգիր վերջին նամակը կամ նորից ընտրիր Google հաշիվդ։')
  if(!/^[a-f0-9]{64}$/.test(session)||!/^\d{6}$/.test(code))return invalid()
  const id='link:'+tokenHash(JSON.stringify([session]))
  const attempt=await repo.pendingRegistration.updateMany({
    where:{id,expiresAt:{gt:new Date()},attempts:{lt:5}},data:{attempts:{increment:1}},
  })
  if(attempt.count!==1)return invalid()
  const pending=await repo.pendingRegistration.findUnique({where:{id}})
  if(!pending?.googleSubject)return invalid()
  const {email,googleSubject}=pending
  try {
    return await repo.$transaction(async tx=>{
      const user=await tx.user.findUnique({where:{email}})
      if(!user||!canLinkGoogle(user))return invalid()
      const proof=linkProof(session,code,user,googleSubject)
      const claimed=await tx.pendingRegistration.deleteMany({
        where:{...proof,email,googleSubject,expiresAt:{gt:new Date()}},
      })
      if(claimed.count!==1)return invalid()
      const linked=await tx.user.update({
        where:{id:user.id,email,role:'USER',disabled:false,activationRequired:false,googleSubject:null,passwordHash:user.passwordHash},
        data:{googleSubject},
      })
      await tx.pendingRegistration.deleteMany({where:{email,id:{startsWith:'link:'}}})
      return linked
    })
  }catch(e:any){
    if(e.code==='P2002'||e.code==='P2025')return invalid()
    throw e
  }
}
