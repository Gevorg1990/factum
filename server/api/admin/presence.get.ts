import { presenceWindowSeconds } from '~/shared/sitePresence'
import { requireUser } from '../../utils/auth'
import { db } from '../../utils/db'

export default defineEventHandler(async event => {
  await requireUser(event, ['ADMIN'])
  const where = { seenAt: { gte: new Date(Date.now() - presenceWindowSeconds * 1_000) }, user: { disabled: false } }
  const [total, items] = await db.$transaction([
    db.userPresence.count({ where }),
    db.userPresence.findMany({
      where,
      orderBy: [{ seenAt: 'desc' }, { userId: 'asc' }],
      take: 25,
      select: { userId: true, section: true, seenAt: true, user: { select: { name: true } } },
    }),
  ], { isolationLevel: 'RepeatableRead' })
  return { total, items }
})
