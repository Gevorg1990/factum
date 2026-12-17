// Reading coordinates on the immutable edition photo, in source pixels.
// A new CMS image gets a new URL, so it never inherits the old photo's framing.
type Board = readonly [number, number, number, number, number, number, number, number, number, number]
const boards: Record<string, Board> = {
  '79304fda-8dcc-42c1-a8ac-8b4a1a05a9e3.webp': [300, 300, 46, 27, 210, 23, 209, 275, 48, 262], // armenian-artist
  '09adc8ed-60ac-45a7-97ae-952acd69c3de.webp': [300, 406, 66, 19, 279, 32, 277, 366, 68, 388], // armenian-history-raffi-khamsa
  '98f84e25-5cd2-4a52-87ce-7ac150add47b.webp': [400, 400, 58, 0, 341, 0, 341, 400, 58, 400], // armenian-muratsan-gevorg-marzpetuni
  'd0f8eb64-9060-43fc-8b51-dc11b6e19202.webp': [277, 358, 37, 10, 257, 10, 257, 330, 37, 330], // armenian-raffi-davit-bek
  'd7bb709d-dece-48a3-b189-ea59d076eda1.webp': [300, 300, 73, 33, 230, 19, 230, 281, 73, 265], // armenian-sf-doyle-lost-world
  '2e731163-1c49-4e51-b745-5115a4f2c3d8.webp': [300, 300, 71, 32, 231, 18, 230, 282, 71, 266], // armenian-sherlock-holmes-three-students
  '6223e998-ca4b-4b56-b521-3de9ab98d1a1.webp': [440, 339, 234, 0, 440, 0, 440, 339, 234, 339], // armenian-swift-gullivers-travels
  'fed6f7ec-5b81-4cab-9e1a-2125fafb98a5.webp': [270, 270, 47, 0, 231, 0, 231, 270, 47, 270], // book-767e6c4c
  '0579dcfa-bd84-47d5-bc52-98e615d26aab.webp': [300, 300, 46, 27, 210, 23, 209, 275, 48, 262], // book-christie-million-dollar-bonds
  'bf22d7b0-a64c-4c6f-a4df-b171fa7d9147.webp': [440, 440, 90, 41, 334, 34, 332, 407, 94, 387], // book-sevak-karapner
  '746a882e-d8a6-4113-ba93-f10da14960b9.webp': [440, 587, 3, 0, 419, 0, 437, 587, 2, 587], // book-shirvanzade-hrdeh-navtagortsaranum
  'd92e14c3-4ad0-468e-84af-2e8c391fa231.webp': [440, 623, 65, 43, 408, 43, 408, 547, 65, 547], // book-tkach-hekiataterapia
  'd0b61fb4-5e75-4e38-94f5-0762f24cb9f9.webp': [440, 440, 111, 6, 368, 9, 366, 433, 111, 435], // book-tolkien-hobit
  '58f13853-224c-4093-b739-f0e50255dc42.webp': [440, 440, 67, 40, 309, 33, 307, 405, 70, 385], // book-verse-nalbandyan-azatutyun
  '91c43fd6-7e99-49b9-80d9-359d0d06838d.webp': [440, 525, 117, 0, 440, 0, 440, 525, 117, 525], // book-verse-nekrasov-sermnatsanner
  '5254746c-6a4a-4f93-a523-c486c5b12b57.webp': [225, 225, 39, 0, 186, 0, 186, 225, 39, 225], // book-verse-siamanto-arshaluys
  '0130248a-5264-442e-8699-7533a22ba82b.webp': [270, 270, 36, 0, 226, 0, 226, 270, 36, 270], // gikor
  'bc53eba3-995f-4f73-80c9-c3864050810f.webp': [270, 270, 38, 7, 215, 2, 214, 265, 41, 250], // qaj-nazar
  'd2927607-2721-403e-b535-b64dd3eef114.webp': [270, 270, 44, 0, 226, 0, 226, 270, 44, 270], // sasuntsi-davit
}

// The bundled editions use the same scans as the corresponding CMS uploads.
const localEditions = new Map([
  ['/images/library/gikor-hy.webp','0130248a-5264-442e-8699-7533a22ba82b.webp'],
  ['/images/library/qaj-nazar-hy.webp','bc53eba3-995f-4f73-80c9-c3864050810f.webp'],
  ['/images/library/sasuntsi-davit-hy.webp','d2927607-2721-403e-b535-b64dd3eef114.webp'],
])

export type Projection = readonly [number,number,number,number,number,number,number,number,number]

// Map the unit square to the front board (clockwise from top left). A simple
// rectangular crop would leave the page block visible on angled shop photos.
export function coverProjection(url?: string): Projection | undefined {
  if (!url) return
  const path = url.split(/[?#]/, 1)[0]!
  const key = localEditions.get(path) ?? path.slice(path.lastIndexOf('/') + 1)
  if (!Object.hasOwn(boards, key)) return
  const [w,h,x0,y0,x1,y1,x2,y2,x3,y3] = boards[key]!
  const ax=x1-x2, bx=x3-x2, cx=x0-x1+x2-x3
  const ay=y1-y2, by=y3-y2, cy=y0-y1+y2-y3
  const det=ax*by-bx*ay
  const g=(cx*by-bx*cy)/det, k=(ax*cy-cx*ay)/det
  return [
    ((1+g)*x1-x0)/w, ((1+k)*x3-x0)/w, x0/w,
    ((1+g)*y1-y0)/h, ((1+k)*y3-y0)/h, y0/h,
    g, k, 1
  ]
}

// CSS moves source pixels to the frame, the inverse of the shelf's UV lookup.
export function frontTransform(matrix: Projection, w: number, h: number) {
  const [a,b,c,d,e,f,g,k] = matrix
  const s = a*e-b*d
  return 'matrix3d(' + [
    (e-f*k)/s,(f*g-d)*h/(w*s),0,(d*k-e*g)/(w*s),
    (c*k-b)*w/(h*s),(a-c*g)/s,0,(b*g-a*k)/(h*s),
    0,0,1,0,(b*f-c*e)*w/s,(c*d-a*f)*h/s,0,1
  ].join(',') + ')'
}
