import assert from 'node:assert/strict'
import { test } from 'node:test'
import { articleSearchHead, searchExcerpt } from '../utils/searchMeta'
import { searchSitemap, sitemapBatch, type SearchEntry } from '../server/utils/searchSitemap'
import { clearPublishedPages, publishedPage } from '../server/utils/publishedPages'

const origin = 'https://cognitio.am'
test('Armenian excerpts keep sentence endings, collapse whitespace and avoid cutting words', () => {
  assert.equal(searchExcerpt('  Երկու   բառ։\n',' Երրորդ։'), 'Երկու բառ։ Երրորդ։')
  const sentence = 'Գիտություն և արվեստ '.repeat(5).trim() + '։'
  assert.equal(searchExcerpt(sentence, 'երկար '.repeat(70)), sentence)
  const fragment = searchExcerpt('տիեզերք '.repeat(100))
  assert.match(fragment, /տիեզերք…$/)
  assert.ok(fragment.length <= 170)
})

test('Article data matches the text and cannot break out of its JSON script', () => {
  const question = {id:'c1',title:'Ի՞նչ է ատոմը',answer:'Մասնիկ։',detail:'Ավելին </script><script>'}
  const head = articleSearchHead(question,'Քիմիա',origin)
  const raw = head.script[0].textContent
  assert.ok(!raw.includes('<'))
  const data = JSON.parse(raw)
  assert.equal(data['@type'], 'Article')
  assert.equal(data.headline, question.title)
  assert.equal(data.description, head.meta.find(m => m.name === 'description')?.content)
  assert.equal(data.image, origin + '/images/physics-art.jpg')
  assert.equal(data.mainEntityOfPage, origin + '/articles/c1')
  const image = origin + '/factum/articles/chemistry-1.webp'
  const illustrated = articleSearchHead({...question, image},'Քիմիա',origin)
  assert.equal(JSON.parse(illustrated.script[0].textContent).image, image)
  for (const path of ['/images/../draft.jpg', origin + '.example.com/factum/img.webp']) {
    const other = articleSearchHead({...question,image:path},'Քիմիա',origin)
    assert.equal(JSON.parse(other.script[0].textContent).image, undefined)
  }
  const hidden = articleSearchHead({...question, listed:false, image:'//example.org/photo.jpg'},'Քիմիա',origin)
  assert.ok(hidden.meta.some(m => m.name === 'robots' && m.content.includes('noindex')))
  assert.equal(JSON.parse(hidden.script[0].textContent).image, undefined)
})

const row: SearchEntry = {kind:'ARTICLE',key:'article-1',publishedAt:new Date('2026-01-14T07:30:00Z'),total:1}
test('Sitemap contains canonical content, excludes private routes and only dates actual publications', () => {
  const map = searchSitemap([row, {...row,kind:'CATEGORY',key:'chemistry'}, {...row,kind:'PERSON',key:'Անի'},
    ...['../admin','bad?x=1','%2e','bad#anchor','<unsafe>','a&b','//example.org'].map(key => ({...row,key}))])!
  assert.ok(map.includes('<loc>' + origin + '/articles/article-1</loc><lastmod>2026-01-14T07:30:00.000Z</lastmod>'))
  assert.ok(map.includes('/subjects/chemistry</loc></url>'))
  assert.ok(map.includes('/people/' + encodeURIComponent('Անի') + '</loc>'))
  assert.doesNotMatch(map,/\/(?:login|admin|profile|owner|search|api|games\/results)|bad|unsafe|example\.org|a&b/)
  assert.equal(map.match(/<loc>[^<]*\/articles\//g)?.length, 1)
  assert.equal(searchSitemap([row],1), null)
})

test('Large sitemaps split without duplicating static pages', () => {
  const rows = [{...row,total:sitemapBatch + 1}]
  const index = searchSitemap(rows)!
  assert.ok(index.includes('<sitemapindex '))
  assert.equal(index.match(/<sitemap>/g)?.length, 2)
  assert.ok(searchSitemap(rows,1)?.includes('/library</loc>'))
  assert.ok(!searchSitemap(rows,2)?.includes('/library</loc>'))
  assert.equal(searchSitemap(rows,3),null)
})

test('Sitemap cache is cleared on publication and never keyed by arbitrary query values', async () => {
  let calls = 0
  const read = async () => ++calls
  clearPublishedPages()
  assert.equal(await publishedPage('sitemap',{},read),1)
  assert.equal(await publishedPage('sitemap',{},read),1)
  clearPublishedPages()
  assert.equal(await publishedPage('sitemap',{},read),2)
  assert.equal(await publishedPage('sitemap',{part:'1'},read),3)
  assert.equal(await publishedPage('sitemap',{part:'1'},read),4)
})
