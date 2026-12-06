import { z } from 'zod'

export const creatorPersonIdSchema = z.string().trim().max(200).optional()

export interface PersonCatalogWork {
  id: string
  title: string
}

export interface PersonCatalogPage {
  artworks: PersonCatalogWork[]
  books: PersonCatalogWork[]
  hasMore: boolean
}
