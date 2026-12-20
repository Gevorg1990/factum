import nodemailer, { type SendMailOptions } from 'nodemailer'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { renderSupportThankYouEmail, SUPPORT_EMAIL_ARTWORK } from './supportThankYouEmail'

export const mailbox = 'info@cognitio.am'
export const siteOrigin = 'https://cognitio.am'
const sender = { name:'COGNITIO', address:mailbox }

const transport = nodemailer.createTransport({
  sendmail:true, newline:'unix', path:'/usr/sbin/sendmail',
  disableFileAccess:true, disableUrlAccess:true,
})
export function signedMail(content:SendMailOptions, privateKey:string):SendMailOptions {
  if(!privateKey.trim())throw Error('No DKIM signing key')
  return { ...content, from:sender, disableFileAccess:true, disableUrlAccess:true,
    dkim:{domainName:'cognitio.am',keySelector:'site202612',privateKey} }
}
export async function dispatchMail(content: SendMailOptions) {
  const file=process.env.COGNITIO_DKIM_FILE
  if (!process.env.FACTUM_RELEASE_DIR || !file) throw Error('Mail transport is not configured')
  return transport.sendMail(signedMail(content,await readFile(file,'utf8')))
}
export function activationMessage(email:string, token:string, code:string): SendMailOptions {
  if (!/^[a-f0-9]{64}$/.test(token) || !/^\d{6}$/.test(code)) throw Error('Invalid activation data')
  const link = siteOrigin + '/login#activate=' + token
  const subject = 'Ակտիվացրու քո հաշիվը · COGNITIO'
  const intro = 'Հաստատիր էլ․ հասցեդ՝ գրանցումն ավարտելու համար։'
  const hint = 'Հղումն ու կոդը գործում են 15 րոպե և մեկ անգամ։ Եթե դու չես սկսել գրանցումը, անտեսիր այս նամակը։ Կոդը ոչ մեկին մի փոխանցիր։'
  const html = `<!doctype html><html lang="hy"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
  <body style="margin:0;padding:24px 12px;background:#071223;font-family:Arial,sans-serif">
    <div style="max-width:490px;margin:auto;padding:28px;background:#0e1e34;border:1px solid #324964;border-radius:18px;color:#f5f6fc">
      <div style="font-size:17px;letter-spacing:4px;color:#ffda92;font-weight:bold">COGNITIO</div>
      <h1 style="font-size:23px;line-height:1.5;margin:22px 0 8px">Բարի գալուստ</h1>
      <p style="line-height:1.65">${intro}</p>
      <a href="${link}" style="display:inline-block;background:#f6c773;color:#101d31;font-weight:bold;padding:14px 20px;border-radius:10px;margin:8px 0;text-decoration:none">Ակտիվացնել հաշիվը</a>
      <p style="line-height:1.6">Կամ գրանցման էջում մուտքագրիր այս կոդը</p>
      <div style="color:#ffda92;font-size:30px;letter-spacing:6px;font-weight:bold">${code}</div>
      <p style="color:#c4d1e5;font-size:13px;line-height:1.7;margin-top:24px">${hint}</p>
    </div>
  </body></html>`
  return {to:email, subject, html, text:[intro,link,'Հաստատման կոդը՝ '+code,hint].join('\n\n')}
}
export async function thankYouMessage(donation:{id:string;email:string;name:string;amountAmd:number;receivedAt:Date}, root:string): Promise<SendMailOptions> {
  const message = renderSupportThankYouEmail({
    donorName:donation.name, amount:donation.amountAmd, date:donation.receivedAt.toISOString(), siteUrl:siteOrigin,
  })
  const attachments = await Promise.all(Object.values(SUPPORT_EMAIL_ARTWORK).map(async ({path,cid}) => ({
    cid, filename:path.split('/').pop(), content:await readFile(join(root,'public',path)), contentDisposition:'inline' as const,
  })))
  return { ...message, to:donation.email, attachments }
}
