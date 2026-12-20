import { randomBytes } from 'node:crypto'
import { clientIdPattern, nonceCookie } from '../../utils/googleIdentity'
export default defineEventHandler(event=>{
  const client=useRuntimeConfig(event).public.googleClientId
  if(!clientIdPattern.test(client)) throw createError({statusCode:503})
  const nonce=randomBytes(32).toString('hex')
  setCookie(event,nonceCookie,nonce,{secure:true,path:'/',httpOnly:true,sameSite:'lax',maxAge:600})
  return {nonce}
})
