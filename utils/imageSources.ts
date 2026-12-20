import type { Person } from '~/data/personTypes'

type Display = 'tile'|'card'|'small'|'article'
type ImageWidth = 160|320|480|640|960
const localWebp = /^(?:https:\/\/cognitio\.am)?\/(?:factum|images)\/(?:[\w-]+\/)*[\w-]+\.webp$/

// Fixed-size UI and WebGL textures use the same cache entries as responsive images.
export function imageVariant(url:string,width:ImageWidth) {
  return localWebp.test(url) ? url+'?cw='+width : url
}

const widths:Record<Display,ImageWidth[]> = {
  tile: [160,320,480],
  card: [320,480,640,960],
  small: [160,320],
  article: [480,640,960],
}

// Larger article and portrait views retain the original as the high-DPI source.
export function imageSources(url:string|undefined,display:Display='card') {
  if(!url || !localWebp.test(url))return
  const choices=widths[display].map(width=>url+'?cw='+width+' '+width+'w')
  if(display==='article')choices.push(url+' 1600w')
  return choices.join(', ')
}

// A scanned page may have only a small area occupied by the face. Account for
// the crop when selecting the resolution, without changing its coordinates.
export function portraitImageHints(person:Pick<Person,'portrait'|'portraitFrame'>, size:'small'|'large'|'biography'='large') {
  if (size==='biography') return {}
  const frame=person.portraitFrame
  if (frame && frame.src===person.portrait && Array.isArray(frame.bounds)) {
    const [w,h,left,top,right,bottom]=frame.bounds
    if (left>=0 && right>left && right<=w && top>=0 && bottom>top && bottom<=h) {
      const pixels=Math.ceil(Math.min((size==='small'?76:480)*w/(right-left),(size==='small'?88:280)*w/(bottom-top)))
      if (pixels>960) return {}
      return {srcset:imageSources(person.portrait,pixels>480?'article':'card'), sizes:pixels+'px'}
    }
  }
  return {srcset:imageSources(person.portrait,size==='small'?'small':'card'),
    sizes:size==='small'?'76px':'(max-width:639px) 90vw, (max-width:1023px) 46vw, 320px'}
}
