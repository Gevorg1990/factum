import assert from 'node:assert/strict'
import { test } from 'node:test'
import { coverProjection, frontTransform } from '../utils/library/bookFront'

const edition = 'https://example.org/library/bf22d7b0-a64c-4c6f-a4df-b171fa7d9147.webp'

test('Karapner uses the four front corners on the shelf and in different card sizes', () => {
  const projection = coverProjection(edition)!
  const [a,b,c,d,e,f,g,k] = projection
  for (const [width,height] of [[108,154],[55,82],[90,130],[54,78],[70,100]]) {
    const css = frontTransform(projection, width!, height!).slice(9,-1).split(',').map(Number)
    const close = (x:number,y:number) => assert.ok(Math.abs(x-y) < 1e-6, x+' != '+y)
    for (const [u,v,x,y] of [[0,0,90,41],[1,0,334,34],[1,1,332,407],[0,1,94,387]] as const) {
      const w = 1 + u*g + v*k
      close(440*(a*u+b*v+c)/w, x)
      close(440*(d*u+e*v+f)/w, y)
      const px = width!*x/440, py = height!*y/440
      const z = css[3]!*px + css[7]!*py + 1
      close((css[0]!*px + css[4]!*py + css[12]!)/z, u*width!)
      close((css[1]!*px + css[5]!*py + css[13]!)/z, v*height!)
    }
  }
})

test('only the matching edition gets a correction, even after a CMS replacement', () => {
  assert.deepEqual(coverProjection(edition+'?w=50#top'), coverProjection(edition))
  for (const url of [undefined, '', 'toString', edition+'.new', '/replacement.webp?old='+edition]) {
    assert.equal(coverProjection(url), undefined)
  }
})
