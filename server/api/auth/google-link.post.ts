import { z } from 'zod'
import { confirmGoogleLink, googleLinkCookie } from '../../utils/googleLink'
import { startSession, publicUser } from '../../utils/auth'
import { failMail } from '../../utils/mailValidation'

export default defineEventHandler(async event=>{
  const input=z.object({code:z.string().regex(/^\d{6}$/)}).strict().safeParse(await readBody(event))
  if(!input.success)failMail(400,'Մուտքագրիր նամակում նշված վեցանիշ կոդը։')
  const user=await confirmGoogleLink(getCookie(event,googleLinkCookie)||'',input.data.code)
  deleteCookie(event,googleLinkCookie,{path:'/',secure:true})
  await startSession(event,user.id)
  return {user:publicUser(user)}
})
