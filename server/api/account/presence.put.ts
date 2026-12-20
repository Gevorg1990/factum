import { z } from 'zod'
import { presenceSections } from '~/shared/sitePresence'
import { requireUser } from '../../utils/auth'
import { usingMaria, db } from '../../utils/db'

const section = z.enum(Object.keys(presenceSections))
const presence = z.union([
  z.object({ section, tab: z.uuid().optional() }),
  z.object({ section: z.null(), tab: z.uuid() }),
])

export default defineEventHandler(async event => {
  const { id } = await requireUser(event)
  const input = await readValidatedBody(event, presence.parse)
  if (usingMaria) {
    await db.$transaction(async tx=>{
      // Serialize changes for this account, including its very first heartbeat.
      await tx.$queryRaw`SELECT id FROM User WHERE id=${id} FOR UPDATE`
      const previous=await tx.userPresence.findUnique({where:{userId:id}})
      const now=new Date(),active=input.section!==null,tab=input.tab??null
      if(!previous&&!active)return
      if(tab===null && previous?.activityAt && now.getTime()-previous.activityAt.getTime()<=45000)return
      if(!active && previous?.activityTab!==tab)return
      if(previous?.activityAt && tab && previous.activityTab===tab){
        const ms=now.getTime()-previous.activityAt.getTime()
        if(ms>0 && ms<=45000){
          const key={userId:id,section:previous.section}
          await tx.userSectionTime.upsert({where:{userId_section:key},create:{...key,milliseconds:BigInt(ms)},update:{milliseconds:{increment:BigInt(ms)}}})
        }
      }
      const state={section:input.section??previous!.section,seenAt:now,activityTab:active?tab:null,activityAt:active&&tab?now:null}
      await tx.userPresence.upsert({where:{userId:id},create:{userId:id,...state},update:state})
    })
    return sendNoContent(event)
  }
  await db.$executeRaw`
    SELECT record_site_presence(${id}::text, ${input.section}::text, ${input.tab ?? null}::text, ${input.section !== null}::boolean)
  `
  return sendNoContent(event)
})
