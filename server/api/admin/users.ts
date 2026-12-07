import { z } from 'zod'
import { db } from '../../utils/db'
import { requireUser } from '../../utils/auth'

const managedAdminNames = ['FACTUM ադմինիստրատոր', 'Կոգնիտիո', 'Կօգնիտիո ադմինիստրատոր']

export default defineEventHandler(async event=>{
  const actor = await requireUser(event,['ADMIN'])
  if(event.method === 'GET') {
    const { page } = z.object({ page: z.coerce.number().int().min(1).max(1_000_000).default(1) }).parse(getQuery(event))
    const users = await db.user.findMany({
      take: 25,
      skip: (page - 1) * 25,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      select: {
        id: true, name: true, email: true, role: true, disabled: true,
        _count: { select: { confirmedDonations: true } },
        confirmedDonations: {
          take: 1,
          orderBy: [{ receivedAt: 'desc' }, { id: 'desc' }],
          select: { id: true, amountAmd: true, receivedAt: true },
        },
      },
    })
    return {
      items: users.map(user => ({
        ...user,
        editable: user.id !== actor.id && !(user.role === 'ADMIN' && managedAdminNames.includes(user.name)),
      })),
    }
  }
  if(event.method !== 'PUT') throw createError({statusCode:405})
  const input=await readValidatedBody(event,z.object({id:z.string(),role:z.enum(['ADMIN','EDITOR','USER']),disabled:z.boolean()}).parse)
  if(input.id===actor.id) throw createError({statusCode:400,statusMessage:'Սեփական իրավունքները փոխել չի թույլատրվում'})
  await db.$transaction(async tx => {
    const { count } = await tx.user.updateMany({
      where: { id: input.id, NOT: { role: 'ADMIN', name: { in: managedAdminNames } } },
      data: { role: input.role, disabled: input.disabled },
    })
    if (!count) {
      const target = await tx.user.findUnique({ where: { id: input.id }, select: { id: true } })
      if (!target) throw createError({ statusCode: 404 })
      throw createError({ statusCode: 403, statusMessage: 'Այս ադմինիստրատորի իրավունքները փոխել չի թույլատրվում' })
    }
    await tx.session.deleteMany({ where: { userId: input.id } })
    await tx.auditLog.create({ data: { userId: actor.id, action: 'user-update', target: input.id } })
  })
  return {ok:true}
})
