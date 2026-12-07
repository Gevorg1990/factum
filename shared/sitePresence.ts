export const presenceSections = {
  home: 'Գլխավոր էջ',
  library: 'Գրադարան',
  art: 'Պատկերասրահ',
  people: 'Հայտնի մարդիկ և նրանց գործերը',
  bible: 'Աստվածաշունչ',
  history: 'Հայոց պատմություն',
  subjects: 'Հանրագիտարան',
  globe: 'Երկրագունդ',
  games: 'Խաղեր',
  articles: 'Հոդվածներ',
  facts: 'Փաստեր',
  videos: 'Տեսանյութեր',
  search: 'Որոնում',
  profile: 'Անձնական էջ',
  support: 'Աջակցություն',
  other: 'Կայքի այլ բաժին',
} as const

export type PresenceSection = keyof typeof presenceSections
export const presenceWindowSeconds = 90

export function sectionForPath(path: string): PresenceSection | null {
  const segment = path.split('/')[1] || 'home'
  if (segment === 'admin' || segment === 'login') return null
  if (segment === 'works') return 'people'
  if (segment === 'periodic-table') return 'subjects'
  return Object.hasOwn(presenceSections, segment) ? segment as PresenceSection : 'other'
}
