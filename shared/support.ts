const numberFormat = new Intl.NumberFormat('en-US')

export function formatSupportAmount(amount: number | bigint) {
  return `${numberFormat.format(amount)} ֏`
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
