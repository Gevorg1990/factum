import {test} from 'node:test'
import assert from 'node:assert/strict'
import {effectScope,nextTick,reactive} from 'vue'
import {useCoverDisplay} from '../utils/library/coverDisplay'
import {createRoomImages,wallImage} from '../utils/art/roomImages'
import {imageVariant} from '../utils/imageSources'
import {createHallPages,hallPageSize,libraryPageSize} from '../utils/library/hallPages'
import {clearPublishedPages,publishedPage} from '../server/utils/publishedPages'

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

test('the current hall opens without a second browser request and keeps page sizes bounded',async()=>{
  const size=libraryPageSize(true,String(hallPageSize))
  assert.equal(size,384)
  assert.equal(libraryPageSize(true,undefined),128)
  assert.equal(libraryPageSize(true,'99999'),128)
  assert.equal(libraryPageSize(false,String(size)),48)
  const first=Math.min(size,268)
  const pager=createHallPages(268,first)
  let calls=0
  const page=await pager.collect(async()=>{ calls++;return {items:[],hasMore:false} },new AbortController().signal)
  assert.equal(page.complete,true)
  assert.equal(calls,0)
})

test('catalogue requests overlap, keep partial results and retry only missing pages',async()=>{
  const pager=createHallPages(268,128)
  const calls:number[]=[]
  let rejectPage!:(reason:Error)=>void
  const controller=new AbortController()
  const pending=pager.collect<number>(async page=>{
    calls.push(page)
    if(page===2)return new Promise<never>((_,reject)=>{rejectPage=reject})
    return {items:[257,268],hasMore:false}
  },controller.signal)
  assert.deepEqual(calls,[2,3])
  rejectPage(Error('timeout'))
  assert.deepEqual(await pending,{items:[257,268],complete:false})
  assert.deepEqual(await pager.collect(async page=>{
    calls.push(page)
    return {items:[129,256],hasMore:true}
  },controller.signal),{items:[129,256],complete:true})
  assert.deepEqual(calls,[2,3,2])
})

test('growing catalogues fetch at most two pages at once and stop after navigation',async()=>{
  const controller=new AbortController()
  const calls:number[]=[]
  const pager=createHallPages(4000,128)
  let done!:()=>void
  const pair=new Promise<void>(resolve=>{done=resolve})
  const pending=pager.collect(async page=>{
    calls.push(page)
    if(page===2)await pair
    return {items:[page],hasMore:true}
  },controller.signal)
  await Promise.resolve()
  assert.deepEqual(calls,[2,3])
  controller.abort()
  done()
  assert.deepEqual(await pending,{items:[2,3],complete:false})
})

test('the shared hall cache is bounded and never includes book searches',async()=>{
  clearPublishedPages()
  let reads=0
  const query={view:'hall',limit:String(hallPageSize)}
  const fetchPage=(page:string,extra={})=>publishedPage('library',{...query,page,...extra},async()=>++reads)
  assert.equal(await publishedPage('library',query,async()=>++reads),await publishedPage('library',query,async()=>++reads))
  for(const page of ['2','3']){
    assert.equal(await fetchPage(page),await fetchPage(page))
    assert.notEqual(await fetchPage(page,{q:'Գիքոր'}),await fetchPage(page,{q:'Գիքոր'}))
  }
  assert.notEqual(await fetchPage('4'),await fetchPage('4'))
  const old=await fetchPage('2')
  clearPublishedPages()
  assert.notEqual(await fetchPage('2'),old)
  clearPublishedPages()
})
