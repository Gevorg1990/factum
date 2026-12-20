import { randomBytes, randomInt } from 'node:crypto'
import type { H3Event } from 'h3'
import { db } from './db'
import { tokenHash } from './auth'
import { failMail, mailLimit, requireMailDomain } from './mailValidation'
import { activationMessage, dispatchMail } from './siteMail'

export const registrationCookie = '__Host-cognitio-registration'
const expiry=15*60
export const invalidProof = () => failMail(400,'Կոդը կամ հղումն անվավեր է կամ ժամկետանց։ Ստուգիր վերջին նամակը կամ նոր կոդ խնդրիր։')

export async function sendActivation(event:H3Event,email:string,google?:{subject:string;name:string}) {
  await mailLimit(event,'activate',email)
  await requireMailDomain(email)
  const account=await db.user.findUnique({where:{email},select:{id:true}})
  if(account) failMail(409,'Այս հասցեն արդեն գրանցված է։ Ընտրիր «Մուտք»։')
  const session=randomBytes(32).toString('hex')
  const token=randomBytes(32).toString('hex')
  const code=String(randomInt(0,1_000_000)).padStart(6,'0')
  const id=tokenHash(session)
  await db.pendingRegistration.create({data:{
    id, email, tokenHash:tokenHash(token), codeHash:tokenHash(session+':'+code),
    googleSubject:google?.subject, name:google?.name, expiresAt:new Date(Date.now()+expiry*1000),
  }})
  try {
    await dispatchMail(activationMessage(email,token,code))
  }catch{
    await db.pendingRegistration.deleteMany({where:{id}})
    failMail(503,'Չհաջողվեց ուղարկել հաստատման նամակը։ Մի փոքր սպասիր և փորձիր կրկին։')
  }
  setCookie(event,registrationCookie,session,{path:'/',httpOnly:true,sameSite:'lax',secure:true,maxAge:expiry})
  return {activation:true,email,google:Boolean(google),name:google?.name}
}

export async function proveAddress(event:H3Event,token?:string,code?:string) {
  const expiresAt={gt:new Date()}
  const select={id:true,email:true,googleSubject:true,name:true}
  if(token) {
    if(!/^[a-f0-9]{64}$/.test(token)) return invalidProof()
    const pending=await db.pendingRegistration.findFirst({where:{tokenHash:tokenHash(token),expiresAt},select})
    return pending||invalidProof()
  }
  const session=getCookie(event,registrationCookie)
  if(!session || !code || !/^\d{6}$/.test(code))return invalidProof()
  const id=tokenHash(session)
  const attempt=await db.pendingRegistration.updateMany({where:{id,expiresAt,attempts:{lt:5}},data:{attempts:{increment:1}}})
  if(!attempt.count) return invalidProof()
  const pending=await db.pendingRegistration.findFirst({where:{id,codeHash:tokenHash(session+':'+code),expiresAt},select})
  return pending||invalidProof()
}
