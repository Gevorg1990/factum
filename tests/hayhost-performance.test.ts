import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gunzipSync } from 'node:zlib'
import { canEncodeHtml, encodePage } from '../server/utils/pageEncoding'
import { publishedPage, clearPublishedPages } from '../server/utils/publishedPages'
import { imageSources, portraitImageHints } from '../utils/imageSources'

test('Image hints leave external and unsupported URLs alone',()=>{
  assert.equal(imageSources('https://example.org/art.webp'),undefined)
  assert.equal(imageSources('/factum/book.webp?key=123'),undefined)
  assert.equal(imageSources('/factum/a.mp4'),undefined)
  assert.match(imageSources('https://cognitio.am/factum/photo.webp','small')!,/\?cw=160 160w, .*\?cw=320 320w$/)
})
test('Portrait sizes allow for cropping and preserve the original biography',()=>{
  const src='/factum/photo.webp'
  const person={portrait:src,portraitFrame:{src,bounds:[1200,1500,100,100,900,1100] as [number,number,number,number,number,number]}}
  assert.equal(portraitImageHints(person).sizes,'336px')
  assert.deepEqual(portraitImageHints(person,'biography'),{})
  assert.equal(portraitImageHints({portrait:src},'small').sizes,'76px')
})

test('Only the final HTTP page can be gzipped, never an internal error render',()=>{
  const page = {method:'GET', path:'/subjects', node:{req:{}}}
  const internal = {...page, node:{req:{__unenv__:{}}}}
  assert.equal(canEncodeHtml(page),true)
  assert.equal(canEncodeHtml(internal),false)
  assert.equal(canEncodeHtml({...internal,path:'/__nuxt_error?statusCode=404'},200),false)
  assert.equal(canEncodeHtml(page,404),false)
  assert.equal(canEncodeHtml({...page,method:'HEAD'}),false)
  for (const path of ['/__nuxt_error?statusCode=404','/admin','/profile','/api/content','/login?code=x','/login?token=x']) {
    assert.equal(canEncodeHtml({...page,path}),false)
  }
})

test('HTML compression preserves Armenian content and respects the client',async()=>{
  const html = '<h1>Գիտելիքի աշխարհ</h1>'.repeat(300)
  const headers:Record<string,string> = {vary:'Origin'}
  const body = await encodePage(html,'br, gzip, deflate',headers)
  assert.ok(Buffer.isBuffer(body))
  assert.equal(gunzipSync(body).toString(),html)
  assert.equal(headers['content-length'],String(body.length))
  assert.equal(headers['content-encoding'],'gzip')
  assert.equal(headers.vary,'Origin, Accept-Encoding')
  for (const encoding of ['br', '', 'gzip;q=0, *','gzip; q=0.000']) {
    assert.equal(await encodePage(html,encoding,{}),html)
  }
  assert.equal(await encodePage('Բարև','gzip',{}),'Բարև')
  assert.equal(await encodePage(html,'gzip',{'content-encoding':'br'}),html)
})
test('Only exact published requests share data, and a CMS change invalidates it',async()=>{
  clearPublishedPages()
  let calls=0
  const read=async()=>++calls
  const first={kind:'CATEGORY',limit:'100'}
  assert.deepEqual(await Promise.all([
    publishedPage('content',first,read),
    publishedPage('content',{limit:'100',kind:'CATEGORY'},read)
  ]),[1,1])
  for (const change of [{q:'x'},{page:'2'},{key:'test'},{kind:['CATEGORY']},{view:'preview'}]) {
    const query={...first,...change}
    assert.notEqual(await publishedPage('content',query,read),await publishedPage('content',query,read))
  }
  assert.equal(await publishedPage('content',first,read),1)
  clearPublishedPages()
  assert.notEqual(await publishedPage('content',first,read),1)
})
test('Failed lookups can be retried immediately',async()=>{
  const query={view:'hall'}
  await assert.rejects(publishedPage('library',query,async()=>{throw Error('offline')}))
  assert.equal(await publishedPage('library',query,async()=>42),42)
  clearPublishedPages()
})
