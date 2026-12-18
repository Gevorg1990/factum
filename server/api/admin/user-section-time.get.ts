import { z } from 'zod'
import { requireUser } from '../../utils/auth'
import { db } from '../../utils/db'

const query = z.object({ userId: z.string().min(1).max(128) })

export default defineEventHandler(async event => {
  await requireUser(event, ['ADMIN'])
  const { userId } = await getValidatedQuery(event, query.parse)
  const rows = await db.userSectionTime.findMany({
    where: { userId },
    select: { section: true, milliseconds: true },
    orderBy: [{ milliseconds: 'desc' }, { section: 'asc' }],
  })
  return { items: rows.map(row => ({ section: row.section, seconds: Number(row.milliseconds / BigInt(1000)) })) }
})
