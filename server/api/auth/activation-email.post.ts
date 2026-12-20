import { z } from 'zod'
import { mailAddress, failMail } from '../../utils/mailValidation'
import { sendActivation } from '../../utils/activation'

export default defineEventHandler(async event=>{
  const result=z.object({email:mailAddress}).strict().safeParse(await readBody(event))
  if(!result.success) failMail(400,'Մուտքագրիր վավեր էլ․ հասցե։')
  return sendActivation(event,result.data.email)
})
