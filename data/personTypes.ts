export type PersonCategory = 'Գրականություն' | 'Մշակույթ և պատմություն' | 'Կերպարվեստ և ճարտարապետություն' | 'Երաժշտություն' | 'Կինո և թատրոն' | 'Գիտություն և տեխնոլոգիա' | 'Սպորտ' | 'Պետական և ռազմական գործիչներ' | 'Գործարարներ և բարերարներ' | 'Բժշկություն' | 'Լեզվաբանություն' | 'Լուսանկարչություն' | 'Պարարվեստ' | 'Հնագիտություն' | 'Տպագրություն'
export interface PersonWork { description: string; significance: string; type?: string; date?: string; group?: string; sources?: { name: string; url: string }[] }
export interface Person {
  id: string
  name: string
  years: string
  role: string
  bio: string
  works: string[]
  isArmenian?: boolean
  category?: PersonCategory
  sources?: { name: string; url: string }[]
  source?: { name: string; url: string }
  portrait?: string
  portraitNote?: string
  portraitOriginal?: { forPortrait: string; src: string; bounds?: NonNullable<Person['portraitFrame']>['bounds'] }
  portraitFrame?: { src: string; bounds: [number, number, number, number, number, number] }
  portraitCredit?: { label: string; url: string }
  portraitTitle?: string
  portraitLanguage?: 'hy' | 'en'
  biographySections?: { title: string; text: string }[]
  timeline?: { date: string; text: string }[]
  audioRecordings?: import('../shared/bookRecordings').VoiceRecordings
  biographyDocument?: { name: string; url: string }
  workInformation?: Record<string, PersonWork>
}
