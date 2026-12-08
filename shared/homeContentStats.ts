export const homeStatsDefaults = {
  homeFreeAccess: '100%',
  homeLanguageCount: '3 լեզու',
  homeLanguagePlan: 'նախատեսված՝ Հայերեն / English / Русский',
}

export interface HomeContentStats {
  articles: number
  questions: number
  games: number
  books: number
  artworks: number
  homeFreeAccess: string
  homeLanguageCount: string
  homeLanguagePlan: string
}
