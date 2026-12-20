import { resolveMx, resolve4, resolve6 } from 'node:dns/promises'
import { z } from 'zod'
import type { H3Event } from 'h3'
import { db } from './db'
import { tokenHash } from './auth'
import { mailbox } from './siteMail'

export const mailAddress = z.string().trim().max(254).email().transform(v=>v.toLowerCase())
  .refine(v=>!v.startsWith('-') && v.split('@')[0]!.length<=64 && v.split('@')[1]!.split('.').every(part=>part.length<=63))
export function failMail(statusCode:number, message:string):never {
  throw createError({statusCode, message, data:{message}})
}
export async function requireMailDomain(email:string) {
  // Local deliveries are handled by the cPanel mail exchanger, even during DNS delegation.
  if(email===mailbox) return
  const domain=email.split('@')[1]!
  let valid=false
  try {
    const records=await resolveMx(domain)
    if(records.length) valid=records.some(record=>record.exchange && record.exchange!=='.')
    else valid=await addressExists(domain)
  } catch(e:any) {
    if(e.code==='ENODATA') valid=await addressExists(domain)
    else if(e.code!=='ENOTFOUND') failMail(503,'Այս պահին չհաջողվեց ստուգել էլ․ հասցեի դոմեյնը։ Փորձիր մի փոքր ուշ։')
  }
  if(!valid) failMail(400,'Այս դոմեյնը նամակ չի ընդունում։ Ստուգիր էլ․ հասցեդ։')
}
async function addressExists(domain:string) {
  const answers=await Promise.allSettled([resolve4(domain),resolve6(domain)])
  return answers.some(r=>r.status==='fulfilled' && r.value.length>0)
}
export async function mailLimit(event:H3Event, category:string, email?:string) {
  const now=Date.now()
  const ip = getRequestIP(event) || 'unavailable'
  const windows: [string,number,number][] = [['ip:'+ip,900,20]]
  if(email) windows.push(['inbox:'+email,900,4],['cooldown:'+email,60,1])
  for (const [subject,seconds,maximum] of windows) {
    const bucket=Math.floor(now/(1000*seconds))
    const key=tokenHash([category,subject,seconds,bucket].join(':'))
    const { count }=await db.rateLimit.upsert({where:{key},create:{key,expiresAt:new Date((bucket+1)*seconds*1000)},update:{count:{increment:1}}})
    if(count>maximum) failMail(429,'Չափազանց շատ փորձեր։ Մի փոքր սպասիր և կրկին փորձիր։')
  }
}
