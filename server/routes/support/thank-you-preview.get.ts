import { showSupportThankYouPreview } from '../../utils/supportThankYouEmail'

export default defineEventHandler(event => {
  if (process.env.NODE_ENV !== 'development') throw createError({ statusCode: 404 })

  return showSupportThankYouPreview(event, {
    donorName: 'Անի Մանուկյան',
    amount: 5000,
    date: '2026-11-29T14:00:00Z',
  })
})
