export const galleryPlants = {
  west: { name: 'Բաղեղ և կլեմատիս', rotation: 0 },
  north: { name: 'Աստղային հասմիկ', rotation: -Math.PI / 2 },
  east: { name: 'Բուգենվիլիա', rotation: Math.PI },
  south: { name: 'Մագլցող վարդ', rotation: Math.PI / 2 },
} as const

export type GalleryPlantDirection = keyof typeof galleryPlants
export const galleryPlantDirections = ['west', 'north', 'east', 'south'] as const satisfies readonly GalleryPlantDirection[]
export const galleryPlantSightlineX = 1.9
