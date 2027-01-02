import { z } from 'zod'
import { dispatchMail, mailbox } from '../utils/siteMail'
import { mailAddress, mailLimit, failMail, requireMailDomain } from '../utils/mailValidation'

const form=z.object({
  email:mailAddress,
  subject:z.string().trim().min(1).max(100).regex(/^[^\u0000-\u001f\u007f]+$/),
  message:z.string().trim().min(1).max(1000),
  website:z.literal('').optional(),
}).strict()
export default defineEventHandler(async event=>{
  const result=form.safeParse(await readBody(event))
  if(!result.success) failMail(400,'Ստուգիր էլ․ հասցեն, թեման և հաղորդագրությունը։')
  const {email,subject,message}=result.data
  await mailLimit(event,'contact',email)
  await requireMailDomain(email)
  try {
    await dispatchMail({
      to:mailbox, replyTo:email, subject:'[COGNITIO] '+subject,
      text:'Կայքի կապի ձևից\nԹեմա՝ '+subject+'\nՊատասխանելու հասցեն՝ '+email+' (նշել է ուղարկողը)\n\n'+message,
    })
  }catch{ failMail(503,'Չհաջողվեց ուղարկել նամակը։ Փորձիր կրկին կամ գրիր '+mailbox+' հասցեին։') }
  return {ok:true}
})
