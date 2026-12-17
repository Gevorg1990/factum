import { coverProjection } from './bookFront'

// Find a dominant area of paint rather than averaging bright type and dark
// borders into the cover. Use the same projected region as the front board.
export function bindingColor(pixels: Uint8ClampedArray, width: number, height: number, cover: string, id: string) {
  const projection = coverProjection(cover)
  const colors = new Map<number, { r: number; g: number; b: number; weight: number }>()
  for (let y=0; y<16; y++) {
    for (let x=0; x<12; x++) {
      const u = .08 + .84 * (x+.5)/12, v = .06 + .88 * (y+.5)/16
      let px = id==='origin-species' ? .5+u*.5 : u, py = v
      if (projection) {
        const [a,b,c,d,e,f,g,h] = projection
        const z = g*u + h*v + 1
        px = (a*u + b*v + c)/z
        py = (d*u + e*v + f)/z
      }
      const i=4*(Math.floor(py*height)*width + Math.floor(px*width))
      if (!(pixels[i+3]! >= 160)) continue
      const r=pixels[i]!, g=pixels[i+1]!, b=pixels[i+2]!
      const bin=(r>>5)*64 + (g>>5)*8 + (b>>5)
      const color=colors.get(bin) || {r:0,g:0,b:0,weight:0}
      const saturation=Math.max(r,g,b)-Math.min(r,g,b)
      const border=x===0 || y===0 || x===11 || y===15
      const weight=(border ? 1.5 : 1) * (1+saturation/160)
      color.r+=r*weight; color.g+=g*weight; color.b+=b*weight; color.weight+=weight
      colors.set(bin,color)
    }
  }
  let dominant: { r: number; g: number; b: number; weight: number } | undefined
  for (const color of colors.values()) if (!dominant || dominant.weight < color.weight) dominant=color
  if (!dominant) return
  const {r,g,b,weight}=dominant
  return '#'+[r,g,b].map(n=>Math.round(n/weight).toString(16).padStart(2,'0')).join('')
}

// Reuse one small canvas. No rear textures, extra cover requests or per-frame sampling.
export function createCoverSampler() {
  let context: CanvasRenderingContext2D | null = null
  return (image: CanvasImageSource, cover: string, id: string) => {
    try {
      if (!context) {
        const canvas=document.createElement('canvas')
        canvas.width=24;canvas.height=32
        context=canvas.getContext('2d',{willReadFrequently:true})
      }
      if (!context) return
      context.clearRect(0,0,24,32)
      context.drawImage(image,0,0,24,32)
      return bindingColor(context.getImageData(0,0,24,32).data,24,32,cover,id)
    } catch {
      // Cross-origin images without read access retain the catalog color.
      context=null
    }
  }
}

export function spineInk(color: string) {
  const [r,g,b] = [1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255)
    .map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
  return .2126*r! + .7152*g! + .0722*b! > .18 ? '#0b1117' : '#fff9ed'
}
