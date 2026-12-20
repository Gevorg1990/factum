import assert from 'node:assert/strict'
import {test} from 'node:test'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises'
import {setTimeout as delay} from 'node:timers/promises'
import sharp from 'sharp'
import {galleryThumbnails} from '../server/utils/galleryThumbnails'
import {hostOrigin,previousOrigin} from '../server/utils/hostMedia'

test('only local gallery WebPs get small previews, with the original aspect ratio and full image preserved',async t=>{
  const root=await mkdtemp(join(tmpdir(),'gallery-thumbs-'))
  const env={...process.env}
  t.after(async()=>{
    for (const key of ['FACTUM_MEDIA_DIR','FACTUM_RELEASE_DIR']) {
      if (env[key]===undefined) delete process.env[key]
      else process.env[key]=env[key]
    }
    await rm(root,{recursive:true,force:true})
  })
  process.env.FACTUM_MEDIA_DIR=join(root,'media')
  process.env.FACTUM_RELEASE_DIR=join(root,'release')
  const art=join(root,'release/public/images/art'),cms=join(root,'media/factum')
  await Promise.all([art,cms].map(dir=>mkdir(dir,{recursive:true})))
  const bytes=await sharp({create:{width:400,height:200,channels:3,background:'#12abcd'}}).webp().toBuffer()
  await Promise.all([art,cms].map(dir=>writeFile(join(dir,'test.webp'),bytes)))
  const urls=['/images/art/test.webp',hostOrigin+'/factum/test.webp',previousOrigin+'/factum/test.webp',
    'https://outside.test/factum/test.webp','/images/art/../art/test.webp','/factum/test.webp?query','/factum/missing.webp']
  const source=urls.map(image=>({image}))
  const read=()=>galleryThumbnails(source) as Promise<Array<{image:string;wallPreview?:string}>>
  let result=await read()
  for(let i=0;i<20&&!result.slice(0,3).every(row=>row.wallPreview);i++){
    await delay(25)
    result=await read()
  }
  assert.deepEqual(result.map(row=>row.image),urls)
  for (const row of result.slice(0,3)){
    assert.match(row.wallPreview!,/^data:image\/webp;base64,/)
    const data=Buffer.from(row.wallPreview!.split(',')[1]!,'base64')
    const meta=await sharp(data).metadata()
    assert.deepEqual([meta.width,meta.height],[64,32])
    assert.ok(data.length<=4096)
  }
  assert.deepEqual(result.slice(3),source.slice(3))
  assert.deepEqual(source,urls.map(image=>({image})))
})
