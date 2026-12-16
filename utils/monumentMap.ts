import type { PersonMonument } from '../data/personMonuments'

export function monumentMapUrl(monument: PersonMonument): string {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${monument.name}, ${monument.city}, ${monument.location}`)
}
