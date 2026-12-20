import {test} from 'node:test'
import assert from 'node:assert/strict'
import {effectScope,nextTick,reactive} from 'vue'
import {useCoverDisplay} from '../utils/library/coverDisplay'
import {createRoomImages,wallImage} from '../utils/art/roomImages'
import {imageVariant} from '../utils/imageSources'

const cover='https://cognitio.am/factum/books/book-a.webp'
const preview='data:image/webp;base64,preview'

test('rapid hovers paint only inline previews, cancel stale timers and upgrade just the settled book',async t=>{
  t.mock.timers.enable({apis:['setTimeout']})
  const scope=effectScope()
  const props=reactive({mode:'hover' as const,src:cover,preview})
  const display=scope.run(()=>useCoverDisplay(props))!
  assert.equal(display.detail.value,undefined)
  for(let i=0;i<30;i++){
    t.mock.timers.tick(45)
    props.src='/images/library/book-'+i+'.webp'
    await nextTick()
    assert.equal(display.detail.value,undefined)
  }
  t.mock.timers.tick(110)
  assert.equal(display.detail.value,props.src+'?cw=160')
  display.ready.value=true
  props.src=cover
  await nextTick()
  assert.equal(display.ready.value,false)
  scope.stop()
  t.mock.timers.tick(300)
  assert.equal(display.detail.value,undefined)
})

test('selection, missing previews and failed upgrades have immediate fallbacks',()=>{
  const scope=effectScope()
  scope.run(()=>{
    const selected=useCoverDisplay({mode:'panel',src:cover,preview})
    assert.equal(selected.detail.value,cover+'?cw=320')
    selected.failed()
    assert.equal(selected.detail.value,cover)
    selected.failed()
    assert.equal(selected.detail.value,undefined)
    assert.equal(selected.ready.value,false)
    assert.equal(useCoverDisplay({mode:'hover',src:cover}).detail.value,cover+'?cw=160')
    assert.equal(useCoverDisplay({src:cover}).detail.value,cover)
    for(const src of ['/factum/file.mp4','/images/photo.webp?sig=abc','https://other.test/images/art.webp']){
      assert.equal(imageVariant(src,160),src)
    }
  })
  scope.stop()
})

test('the first successful painting opens its room while slower artwork continues independently',{timeout:2000},async()=>{
  const rooms=createRoomImages()
  const painted:string[]=[]
  let finish!:()=>void
  rooms.add(3,async()=>{throw Error('failed')})
  rooms.add(3,async()=>{
    await new Promise<void>(resolve=>{finish=resolve})
    painted.push('slow')
  })
  rooms.add(3,async()=>{painted.push('first')})
  rooms.add(5,async()=>{painted.push('distant')})
  const opened=rooms.load(3)
  assert.equal(opened,rooms.load(3))
  await opened
  assert.deepEqual(painted,['first'])
  assert.equal(rooms.has(5),false)
  finish()
  await Promise.resolve()
  assert.deepEqual(painted,['first','slow'])
  await rooms.load(0)
})

test('wall textures use bounded sizes and retry a failed local resize with the original',async()=>{
  const src='/images/art/work.webp'
  const calls:string[]=[]
  assert.equal(await wallImage(src,true,async url=>url),src+'?cw=640')
  assert.equal(await wallImage(src,false,async url=>{
    calls.push(url)
    if(url!==src)throw Error('resize offline')
    return url
  }),src)
  assert.deepEqual(calls,[src+'?cw=960',src])
  const external='https://museum.test/art.webp'
  assert.equal(await wallImage(external,false,async url=>url),external)
})
