export type CmsDonation = { id: string; amountAmd: number; receivedAt: string }

export const armenianTime = new Intl.DateTimeFormat('hy-AM', {
  timeZone: 'Asia/Yerevan', dateStyle: 'short', timeStyle: 'short',
})
const dram = new Intl.NumberFormat('hy-AM')
export const donationAmount = (amount: number) => `${dram.format(amount)} ֏`
