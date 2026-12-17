import type { CmsKind } from './cmsEditor'

export const unassignedMedia = 'unassigned'
export const cmsMediaSorts = ['recent', 'name'] as const
export type CmsMediaSort = typeof cmsMediaSorts[number]

export type CmsMediaItem = {
  id: string
  url: string
  alt: string
  credit: string
  license: string
  sourceUrl: string
  sections: CmsKind[]
}

export const imageFields = new Set(['cover', 'portrait', 'creatorPortrait', 'image', 'heroImage', 'src', 'preview'])
