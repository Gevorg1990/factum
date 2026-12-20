type Display = 'tile'|'card'|'small'|'article'
const widths:Record<Display,number[]> = {
  tile: [160,320,480],
  card: [320,480,640,960],
  small: [160,320],
  article: [480,640,960],
}

// Larger article and portrait views retain the original as the high-DPI source.
export function imageSources(url:string|undefined,display:Display='card') {
  if(!url || !/^(?:https:\/\/cognitio\.am)?\/(?:factum|images)\/(?:[\w-]+\/)*[\w-]+\.webp$/.test(url))return
  const choices=widths[display].map(width=>url+'?cw='+width+' '+width+'w')
  if(display==='article')choices.push(url+' 1600w')
  return choices.join(', ')
}
