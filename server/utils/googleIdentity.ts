import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose'
import { z } from 'zod'

const keys=createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'),{timeoutDuration:6000})
export const clientIdPattern=/^\d+-[a-z0-9_-]+\.apps\.googleusercontent\.com$/i
export const nonceCookie='__Host-cognitio-google'
export function googleIdentity(payload:JWTPayload,nonce:string,client:string) {
  const email=z.string().trim().max(254).email().safeParse(payload.email)
  if(!email.success || payload.email_verified!==true || typeof payload.sub!=='string' || !payload.sub.trim() || payload.sub.length>255 ||
     !nonce || nonce!==payload.nonce || (payload.azp && payload.azp!==client))throw Error('Invalid Google identity')
  const name=typeof payload.name==='string'?payload.name.trim().slice(0,100):''
  return {subject:payload.sub,email:email.data.toLowerCase(),name}
}
export async function verifyGoogle(credential:string,client:string,nonce:string) {
  const {payload}=await jwtVerify(credential,keys,{
    issuer:['https://accounts.google.com','accounts.google.com'], audience:client,
    algorithms:['RS256'],requiredClaims:['exp','iat','sub','nonce'],maxTokenAge:'10m',
  })
  return googleIdentity(payload,nonce,client)
}
