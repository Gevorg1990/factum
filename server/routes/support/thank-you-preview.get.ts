import { renderSupportThankYouEmail } from '../../utils/supportThankYouEmail'

export default defineEventHandler(event => {
  if (process.env.NODE_ENV !== 'development') throw createError({ statusCode: 404 })

  return showSupportThankYouPreview(event, {
    donorName: 'Անի Մանուկյան',
    amount: 5000,
    date: '2026-11-29T14:00:00Z',
  })
})

function showSupportThankYouPreview(event: import('h3').H3Event, donation: Parameters<typeof renderSupportThankYouEmail>[0]) {
  setResponseHeader(event, 'Content-Type', 'text/html; charset=utf-8')
  setResponseHeader(event, 'Content-Disposition', 'inline')
  setResponseHeader(event, 'Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'")
  return renderSupportThankYouEmail({ ...donation, preview: true }).html
}
