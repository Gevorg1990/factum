export const SUPPORT_PREVIEW_KEY_PREFIX = 'support-preview:'
export const SUPPORT_CARD_DISPLAY_KEY = 'support-card-display'
export const supportCardDisplays = ['latest', 'named', 'named-with-photo', 'anonymous'] as const
export type SupportCardDisplay = typeof supportCardDisplays[number]
export const SUPPORT_PREVIEW_LEADING_AMOUNT = BigInt(50_000)

export type SupportPreviewSummary = {
  total: string
  count: number
  date: string | null
  anonymous: boolean
  showPhoto: boolean
  display: SupportCardDisplay
}

export type SupportPreviewInput = {
  amount: number
  anonymous: boolean
  showPhoto: boolean
}

export const SUPPORT_PREVIEW_HISTORY_SIZE = 10

export type SupportPreviewHistoryPage = {
  page: number
  pageCount: number
  items: { id: string; amount: number; anonymous: boolean; date: string }[]
}

const numberFormat = new Intl.NumberFormat('en-US')

export function formatSupportAmount(amount: number | bigint) {
  return `${numberFormat.format(amount)} ֏`
}

const supporterMonths = ['հնվ.', 'փտր.', 'մրտ.', 'ապր.', 'մյս.', 'հնս.', 'հլս.', 'օգս.', 'սեպ.', 'հոկ.', 'նոյ.', 'դեկ.']
const supporterDateFormat = new Intl.DateTimeFormat('en-US', {
  day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'Asia/Yerevan',
})

export function formatSupportDate(date: string) {
  const parts = supporterDateFormat.formatToParts(new Date(date))
  const { day, month, year } = Object.fromEntries(parts.map(({ type, value }) => [type, value]))
  return `${day} ${supporterMonths[Number(month) - 1]}, ${year}`
}

export function supportPaymentUrl(value: string) {
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href
  } catch {
    return ''
  }
  return ''
}
