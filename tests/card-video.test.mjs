import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url),ts=require('typescript'),{parse,compileScript}=require('@vue/compiler-sfc')
const vueUrl=new URL('file://'+require.resolve('vue')).href
const {nextTick}=await import(vueUrl)
const previewJS=ts.transpileModule(readFileSync(new URL('../utils/cardPreview.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const previewURL='data:text/javascript;base64,'+Buffer.from(previewJS).toString('base64')
const {previewHeader}=await import(previewURL)
const {descriptor}=parse(readFileSync(new URL('../components/CardVideo.vue',import.meta.url),'utf8'))
const source=compileScript(descriptor,{id:'card-video-test'}).content.replaceAll("from 'vue'",`from '${vueUrl}'`).replaceAll('../utils/cardPreview',previewURL)
const code=`import {ref,nextTick} from '${vueUrl}';const onMounted=fn=>globalThis.__cardVideo.mounted.push(fn);const onBeforeUnmount=fn=>globalThis.__cardVideo.unmounted.push(fn);`+source
const js=ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const component=(await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'))).default

function setup(t,deferred=false,options={}){
 const old={window:globalThis.window,document:globalThis.document,IntersectionObserver:globalThis.IntersectionObserver}
 const mounted=[],unmounted=[],plays=[]
 let observe
 globalThis.__cardVideo={mounted,unmounted}
 globalThis.window={IntersectionObserver:true,matchMedia:query=>({matches:query.includes('hover: hover')?!options.touch:!!options.reducedMotion,addEventListener(){},removeEventListener(){}})}
 globalThis.document={hidden:false,addEventListener(){},removeEventListener(){}}
 globalThis.IntersectionObserver=class{constructor(fn){observe=fn}observe(){}disconnect(){}}
 const listeners=new Map()
 const card={matches:selector=>selector===':hover'?!!options.initialHover:!!options.keyboardFocus,addEventListener(name,fn){listeners.set(name,fn)},removeEventListener(){},contains(){return false}}
 const video={src:'',currentTime:0,closest:()=>card,getAttribute(){return this.src},removeAttribute(){this.src=''},load(){this.currentTime=0},paused:true,pause(){this.paused=true},play(){this.paused=false;
  let resolve,reject
  const promise=deferred?new Promise((yes,no)=>{resolve=yes;reject=no}):Promise.resolve()
  plays.push({resolve,reject});return promise
 }}
 const reader=component.setup({src:options.src??'/videos/test.mp4',poster:'/images/test.jpg'},{expose(){}})
 reader.video.value=video
 mounted.forEach(fn=>fn())
 if (!options.deferObserver) observe([{isIntersecting:true,intersectionRatio:1}])
 t.after(()=>{unmounted.forEach(fn=>fn());Object.assign(globalThis,old);delete globalThis.__cardVideo})
 return {reader,video,plays,listeners,observe}
}

test('repeat hover resumes interrupted clips and loops previews while hovered',async t=>{
 const {reader,video,plays}=setup(t)
 assert.equal(plays.length,0)
 reader.pointerEnter({pointerType:'mouse'});await nextTick()
 video.currentTime=1.8
 reader.pointerLeave()
 reader.pointerEnter({pointerType:'mouse'});await nextTick()
 assert.equal(video.currentTime,1.8)
 assert.equal(plays.length,2)
 video.currentTime=4
 reader.finishPlayback()
 assert.equal(video.currentTime,4)
 reader.pointerLeave()
 assert.equal(video.currentTime,4)
 assert.equal(video.src,'/videos/test.mp4')
 assert.equal(video.paused,true)
 reader.pointerEnter({pointerType:'mouse'});await nextTick()
 assert.equal(video.currentTime,4) // A looping clip resumes its paused position.
 assert.equal(reader.completed.value,false)
 assert.equal(video.src,'/videos/test.mp4')
 assert.equal(plays.length,3)
 video.currentTime=6
 reader.finishPlayback()
 assert.equal(video.currentTime,6)
 reader.pointerLeave()
 reader.pointerEnter({pointerType:'mouse'});await nextTick()
 assert.equal(video.src,'/videos/test.mp4')
 assert.equal(plays.length,4)
 assert.match(descriptor.template.content,/<video[^>]*\bloop\b/)
})

test('looping preview keeps playing while hovered and pauses after pointer leaves',async t=>{
 const {reader,video}=setup(t)
 let drawn=0, reveal
 video.videoWidth=640;video.videoHeight=360
 reader.replayFrame.value={width:0,height:0,offsetWidth:640,getContext:()=>({drawImage(){drawn++}})}
 video.requestVideoFrameCallback=fn=>{reveal=fn;return 1}
 video.cancelVideoFrameCallback=()=>{}
 reader.pointerEnter({pointerType:'mouse'});await nextTick()
 video.currentTime=6;reader.finishPlayback();reader.pointerLeave()
 assert.equal(video.currentTime,6)
 reader.pointerEnter({pointerType:'mouse'})
 assert.equal(reader.holdingLastFrame.value,false)
 assert.equal(video.currentTime,6)
 assert.equal(video.src,'/videos/test.mp4')
 assert.equal(!video.paused,true)
 reader.pointerLeave()
 assert.equal(video.paused,true)
})

test('an old interrupted play promise cannot hide the new hover preview',async t=>{
 const {reader,video,plays}=setup(t,true)
 reader.pointerEnter({pointerType:'mouse'})
 reader.pointerLeave()
 reader.pointerEnter({pointerType:'mouse'})
 plays[1].resolve();await nextTick();await nextTick()
 assert.equal(!video.paused,true)
 plays[0].reject(new Error('interrupted by pause'));await nextTick();await nextTick()
 assert.equal(!video.paused,true)
})

test('intentional hover starts muted playback even before visibility observation and with reduced motion', async t => {
 const {reader,video,plays}=setup(t,false,{deferObserver:true,reducedMotion:true})
 assert.equal(plays.length,0)
 assert.equal(video.src,'')
 reader.pointerEnter({pointerType:'mouse'});await nextTick()
 assert.equal(plays.length,1)
 assert.equal(video.muted,true)
 assert.equal(video.defaultMuted,true)
 assert.equal(video.playsInline,true)
 assert.equal(!video.paused,true)
 reader.pointerLeave();await nextTick()
 assert.equal(!video.paused,false)
})
test('a card already hovered during hydration starts its preview', async t => {
 const {reader,video,plays}=setup(t,false,{initialHover:true,deferObserver:true})
 await nextTick()
 assert.equal(plays.length,1)
 assert.equal(!video.paused,true)
})

test('the first touch can follow the card link without loading its video', async t => {
 const {video,plays,listeners}=setup(t,false,{touch:true,initialHover:true,keyboardFocus:true})
 listeners.get('pointerenter')({pointerType:'touch'})
 listeners.get('focusin')()
 await nextTick()
 assert.equal(listeners.has('click'),false)
 assert.equal(plays.length,0)
 assert.equal(video.src,'')
})

test('desktop keyboard focus still starts the preview', async t => {
 const {video,listeners}=setup(t,false,{keyboardFocus:true})
 listeners.get('focusin')()
 await nextTick()
 assert.equal(video.src,'/videos/test.mp4')
})

test('fast pointer crossings cancel only previews that have not received metadata', t=>{
 const {reader,video}=setup(t)
 video.readyState=0
 assert.equal(video.src,'')
 reader.pointerEnter({pointerType:'mouse'})
 assert.equal(video.preload,'auto')
 reader.pointerLeave()
 assert.equal(video.src,'')
 assert.equal(video.preload,'none')
 reader.showFirstFrame()
 assert.equal(reader.posterVisible.value,true)
 reader.pointerEnter({pointerType:'mouse'})
 video.readyState=1
 reader.showFirstFrame()
 assert.equal(reader.posterVisible.value,true)
 reader.pointerLeave()
 assert.equal(video.src,'/videos/test.mp4')
})

test('the first decoded frame can replace the poster before playing, only while engaged',t=>{
 const {reader,video}=setup(t)
 assert.match(descriptor.template.content, /@loadeddata="showFirstFrame"/)
 reader.pointerEnter({pointerType:'mouse'})
 video.readyState=2
 reader.pointerLeave()
 reader.showFirstFrame()
 assert.equal(reader.posterVisible.value,true)
 reader.pointerEnter({pointerType:'mouse'})
 reader.showFirstFrame()
 assert.equal(reader.posterVisible.value,false)
})

test('the poster dissolves over the decoded video without changing its crop', () => {
 const style=descriptor.styles.map(s=>s.content).join(' ')
 assert.match(descriptor.template.content, /<Transition name="poster">\s*<img v-if="posterVisible"/)
 assert.match(style, /\.poster-leave-active\s*\{\s*transition: opacity [\d.]+m?s ease-in-out;/)
 assert.match(style, /\.poster-leave-to\s*\{\s*opacity: 0;/)
 assert.match(style, /prefers-reduced-motion: reduce[^}]*\.poster-leave-active[^}]*transition: none/)
})

test('the card shows a poster image before the video loads', () => {
 assert.match(descriptor.template.content, /<img[^>]*:src="poster"/)
 assert.match(descriptor.template.content, /preload="none"/)
 assert.doesNotMatch(descriptor.template.content, /<video[^>]*\s:?(?:src)=/)
})

const clip='/factum/previews/p1-640015-30100-test.mp4'
test('only explicitly marked small first fragments qualify for prefetch',()=>{
 assert.deepEqual(previewHeader(clip),{bytes:30100,mime:'video/mp4; codecs="avc1.640015"'})
 for(const bad of ['/previews/legacy.mp4',clip.replace('30100','65537'),clip.replace('30100','1'),clip.replace('640015','invalid')])
  assert.equal(previewHeader(bad),undefined)
})

for(const mode of ['desktop','touch','saveData','2g','hidden','quick scroll']){
 test('preview range loading on '+mode,async t=>{
  const {observe,video,plays}=setup(t,false,{src:clip+mode,touch:mode==='touch',deferObserver:true})
  window.MediaSource={isTypeSupported:()=>true}
  const calls=[]
  t.mock.method(globalThis,'fetch',async(src,opts)=>{
   calls.push([src,opts.headers.Range,opts.priority])
   return new Response(new Uint8Array(30100),{status:206})
  })
  const original=Object.getOwnPropertyDescriptor(navigator,'connection')
  Object.defineProperty(navigator,'connection',{configurable:true,value:{saveData:mode==='saveData',effectiveType:mode}})
  t.after(()=>{if(original)Object.defineProperty(navigator,'connection',original);else delete navigator.connection})
  document.hidden=mode==='hidden'
  observe([{isIntersecting:true,intersectionRatio:1}])
  if(mode==='quick scroll')observe([{isIntersecting:false,intersectionRatio:0}])
  await new Promise(resolve=>setTimeout(resolve,170))
  assert.deepEqual(calls,mode==='desktop'?[[clip+mode,'bytes=0-30099','low']]:[])
  assert.equal(plays.length,0)
  assert.equal(video.src,'')
 })
}

test('the poster and preview share one fixed crop without hover zoom',()=>{
 const css=descriptor.styles.map(s=>s.content).join('\n')
 assert.match(css,/:is\(img, video, canvas\).*object-fit: cover; object-position: inherit;/)
 assert.doesNotMatch(css,/\bscale\s*\(|\bscale\s*:/)
})
