import { setResponseHeader, type H3Event } from 'h3'
import { formatSupportAmount } from '../../shared/supportPreview'

export const SUPPORT_EMAIL_ARTWORK = {
  brand: { path: '/images/optimized/support-email-brand.png', cid: 'cognitio-email-brand' },
  heart: { path: '/images/optimized/support-email-heart.png', cid: 'cognitio-email-heart' },
  horizon: { path: '/images/optimized/support-email-horizon.jpg', cid: 'cognitio-email-horizon' },
  sky: { path: '/images/optimized/support-email-sky.jpg', cid: 'cognitio-email-sky' },
}

const dateFormatter = new Intl.DateTimeFormat('hy-AM', {
  day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Yerevan',
})

type SupportThankYou = {
  donorName: string
  amount: number
  date: string
  preview?: boolean
  siteUrl?: string
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]!)
}

function homeLink(siteUrl?: string, preview = false) {
  if (siteUrl) {
    try {
      const url = new URL(siteUrl)
      if ((url.protocol === 'https:' || (preview && url.protocol === 'http:')) && !url.username && !url.password) {
        return new URL('/', url).href
      }
    } catch {
      // The on-site preview can still link to its own homepage.
    }
  }
  return preview ? '/' : ''
}

export function renderSupportThankYouEmail({ donorName, amount, date, preview, siteUrl }: SupportThankYou) {
  const subject = 'Շնորհակալություն աջակցության համար · COGNITIO'
  const greeting = `Հարգելի՛ ${donorName},`
  const supportAmount = formatSupportAmount(amount)
  const supportDate = dateFormatter.format(new Date(date))
  const title = 'Շնորհակալություն Ձեր աջակցության համար։'
  const headline = 'Շնորհակալ ենք, որ աջակցում էք COGNITIO-ի զարգացմանը։'
  const message = 'Ձեր աջակցությունն օգնում է ստեղծել նոր հայերեն հոդվածներ, գրքերն ավելի հասանելի դարձնել և զարգացնել կրթական խաղերը։'
  const siteHref = homeLink(siteUrl, preview)
  const imageUrl = ({ path, cid }: { path: string; cid: string }) => {
    if (preview) return path
    return siteHref ? new URL(path, siteHref).href : `cid:${cid}`
  }
  const homeLabel = 'Վերադառնալ կայք'

  const text = [
    title, greeting, headline, message, `${supportAmount} · ${supportDate}`, 'Երախտագիտությամբ՝ COGNITIO-ի թիմ',
    ...(siteHref ? [`${homeLabel}՝ ${siteHref}`] : []),
  ].join('\n\n')
  const html = `<!doctype html>
<html lang="hy">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${subject}</title>
  <style>
    .email-horizon-art { mask-image: linear-gradient(180deg, transparent, #000 26%) }
    @media only screen and (max-width: 520px) {
      .email-outer { padding: 16px 10px !important }
      .email-section { padding: 8px 16px 18px !important }
      .email-title { font-size: 24px !important }
      .email-stat { padding: 10px !important }
      .email-stat-label { font-size: 12px !important }
    }
  </style>
</head>
<body style="margin:0;background-color:#080f20;font-family:Arial,sans-serif;color:#f5f1e9">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#080f20" style="background-color:#080f20">
    <tr><td align="center" class="email-outer" style="padding:24px 16px">
      <table role="presentation" class="email-card" width="100%" cellspacing="0" cellpadding="0" bgcolor="#0a1628" style="
        max-width:600px;background-color:#0a1628;border:1px solid #435774;border-radius:12px;overflow:hidden;
        background-image:linear-gradient(180deg,rgba(8,17,31,.26),rgba(10,22,40,.85) 44%,rgba(10,22,40,.88) 70%,rgba(8,17,31,.54)),url('${imageUrl(SUPPORT_EMAIL_ARTWORK.sky)}');
        background-position:center;background-repeat:no-repeat;background-size:cover">
        <tr><td align="center" style="padding:8px 12px 4px">
          <img src="${imageUrl(SUPPORT_EMAIL_ARTWORK.brand)}" alt="COGNITIO" width="320" style="display:block;width:100%;max-width:320px;height:auto;color:#f5f1e9;font-size:26px;font-weight:bold">
        </td></tr>
        <tr><td>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
            <tr><td align="center">
              <img src="${imageUrl(SUPPORT_EMAIL_ARTWORK.heart)}" alt="" width="90" style="display:block;width:90px;max-width:100%;height:auto;margin:0 auto 7px;border:0">
              <h1 class="email-title" style="margin:0 12px 16px;color:#f5f5fa;font-size:29px;line-height:1.25">Շնորհակալություն<br>Ձեր աջակցության համար։</h1>
              <div aria-hidden="true" style="width:56%;height:2px;background-color:#b89560;background-image:linear-gradient(90deg,#0b1729,#ffdb95,#0b1729);margin:0 auto 12px"></div>
            </td></tr>
            <tr><td class="email-section" style="padding:8px 27px 18px">
              <p style="margin:0 0 10px;color:#e2e8f2;font-size:16px;line-height:1.55;overflow-wrap:anywhere">Հարգելի՛ <strong style="color:#ffce77">${escapeHtml(donorName)}</strong>,</p>
              <p style="margin:0 0 18px;color:#e2e8f2;text-align:center;font-size:15px;line-height:1.6">${headline}<br>${message}</p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#101f34" style="background:#101f34;border:1px solid #3f5773;border-radius:8px">
                <tr>
                  <td class="email-stat" width="55%" valign="top" style="padding:12px 16px;border-right:1px solid #3f5773">
                    <p class="email-stat-label" style="margin:0 0 4px;color:#e2e8f2;font-size:14px;line-height:1.4">Հանգանակության գումար</p>
                    <p style="margin:0;color:#ffce77;font-size:23px;line-height:1.25;font-weight:bold">${supportAmount}</p>
                  </td>
                  <td class="email-stat" width="45%" valign="top" style="padding:12px 16px">
                    <p class="email-stat-label" style="margin:0 0 4px;color:#e2e8f2;font-size:14px;line-height:1.4">Ամսաթիվ</p>
                    <p style="margin:0;color:#f5f5fa;font-size:15px;line-height:1.5">${supportDate}</p>
                  </td>
                </tr>
              </table>
              ${siteHref ? `<p style="margin:18px 0 0;text-align:center">
                <a href="${escapeHtml(siteHref)}" style="display:inline-block;padding:11px 30px;background-color:#f4b859;background-image:linear-gradient(#ffdc91,#e6a13c);border:1px solid #ffda8e;border-radius:28px;color:#111723;font-size:16px;line-height:1.35;font-weight:bold;text-decoration:none">${homeLabel} <span aria-hidden="true">→</span></a>
              </p>` : ''}
            </td></tr>
            <tr><td>
              <img class="email-horizon-art" src="${imageUrl(SUPPORT_EMAIL_ARTWORK.horizon)}" alt="" width="598" style="display:block;width:100%;max-width:598px;height:auto;border:0">
            </td></tr>
          </table>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`

  return { subject, html, text }
}

export function showSupportThankYouPreview(event: H3Event, donation: Omit<SupportThankYou, 'preview'>) {
  setResponseHeader(event, 'Content-Type', 'text/html; charset=utf-8')
  setResponseHeader(event, 'Content-Disposition', 'inline')
  setResponseHeader(event, 'Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; frame-ancestors 'none'; base-uri 'none'")
  return renderSupportThankYouEmail({ ...donation, preview: true }).html
}
