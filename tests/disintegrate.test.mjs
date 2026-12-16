import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {runInNewContext} from 'node:vm'
const require=createRequire(import.meta.url),ts=require('typescript')
const code=ts.transpileModule(readFileSync(new URL('../utils/disintegrate.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText
function setup({reduced=false,unsupported=false,legacyCanvas=false,fallback=false}={}) {
 const frames=new Map(),timers=new Map(),overlays=[]
 let id=0,draws=0
 const context={scale(){},beginPath(){},roundRect(){},fill(){},stroke(){},clearRect(){},save(){},restore(){},translate(){},rotate(){},drawImage(){draws++}}
 if(legacyCanvas){delete context.roundRect;context.rect=()=>{}}
 const document={documentElement:{classList:{contains:()=>false}},createElement(){return {style:{},setAttribute(){},getContext:()=>unsupported?null:context,remove(){this.removed=true}}},createTreeWalker:()=>({nextNode:()=>null}),createRange:()=>({}),body:{appendChild:el=>overlays.push(el)}}
 const scope={exports:{},document,NodeFilter:{SHOW_TEXT:4},window:{matchMedia:()=>({matches:reduced}),devicePixelRatio:2},getComputedStyle:()=>({borderRadius:'18',borderColor:'#fff'}),requestAnimationFrame(fn){const key=++id;frames.set(key,fn);return key},cancelAnimationFrame:key=>frames.delete(key),setTimeout(fn){const key=++id;timers.set(key,fn);return key},clearTimeout:key=>timers.delete(key)}
 runInNewContext(code,scope)
 const card={style:{opacity:'.9'},querySelectorAll:()=>[],getBoundingClientRect:()=>({left:20,top:40,width:360,height:240})}
 let finishFallback
 if(fallback) card.animate=()=>({finished:new Promise(resolve=>{finishFallback=resolve}),cancel(){}})
 return {effect:scope.exports.disintegrate(card),card,frames,timers,overlays,finishFallback:()=>finishFallback(),get draws(){return draws},frame(time){const [key,fn]=frames.entries().next().value;frames.delete(key);fn(time)}}
}
test('older canvas APIs still render particles',async()=>{
 const app=setup({legacyCanvas:true})
 app.frame(0);assert.ok(app.draws>0)
 app.effect.cancel();await app.effect.finished
})
test('missing canvas uses a short fade and always finishes',async()=>{
 const app=setup({unsupported:true,fallback:true})
 assert.equal(app.timers.size,1)
 app.finishFallback();await app.effect.finished
 assert.equal(app.timers.size,0)
 assert.equal(app.card.style.opacity,'.9')
})
test('card particles animate, stay bounded and clean up on completion',async()=>{
 const app=setup()
 assert.equal(app.card.style.opacity,'0')
 app.frame(0)
 assert.ok(app.draws>0 && app.draws<800)
 app.frame(1200)
 await app.effect.finished
 assert.equal(app.card.style.opacity,'.9')
 assert.equal(app.overlays[0].removed,true)
 assert.equal(app.frames.size,0)
 assert.equal(app.timers.size,0)
})
test('cancellation and stalled frames both finish removal and remove the overlay',async()=>{
 for(const timed of [false,true]){
  const app=setup()
  if(timed) [...app.timers.values()][0]()
  else {app.effect.cancel();app.effect.cancel()}
  await app.effect.finished
  assert.equal(app.overlays[0].removed,true)
  assert.equal(app.frames.size,0)
  assert.equal(app.card.style.opacity,'.9')
 }
})
test('explicit removal still animates when OS animations are disabled',async()=>{
 const app=setup({reduced:true})
 assert.equal(app.overlays.length,1)
 assert.equal(app.card.style.opacity,'0')
 app.frame(0)
 assert.ok(app.draws>0)
 app.frame(1200)
 await app.effect.finished
 assert.equal(app.overlays[0].removed,true)
 assert.equal(app.card.style.opacity,'.9')
})
test('unavailable canvas never blocks removal',async()=>{
 for(const options of [{unsupported:true}]){
  const app=setup(options)
  await app.effect.finished
  assert.equal(app.overlays.length,0)
  assert.equal(app.card.style.opacity,'.9')
  assert.equal(app.timers.size,0)
 }
})

test('profile removes a bookmark once after the effect, including navigation cancellation',async()=>{
 const {parse}=require('@vue/compiler-sfc'),{ref,computed}=require('vue')
 const source=parse(readFileSync(new URL('../pages/profile.vue',import.meta.url),'utf8')).descriptor.scriptSetup.content.replace(/^import .*$/gm,'')
 const js=ts.transpileModule(source+';globalThis.profile={removeEntry};',{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText
 for(const navigating of [false,true]){
  const cleanup=[],effects=[],removed=[]
  const saved=ref(['q1'])
  const scope={...require('vue'),onMounted(){},window:{removeEventListener(){}},gameRecordsEvent:'factum-test-records',exports:{},ref,computed,nextTick:()=>Promise.resolve(),onBeforeUnmount:fn=>cleanup.push(fn),useLibraryReading:()=>({records:ref({}),loadSaved(){}}),useProgress:()=>({saved,library:ref([]),removeSaved:id=>{removed.push(id);saved.value=[]}}),disintegrate(){let resolve;const finished=new Promise(done=>{resolve=done});const effect={finished,cancel:()=>resolve()};effects.push(effect);return effect},document:{querySelector:()=>null},allEncyclopediaQuestions:[],people:[],facts:[],timeline:[],bibleBooks:[],findMillionBookmark(){}}
  for(const icon of ['EncyclopediaSectionIcon','GameSectionIcon','SavedSectionIcon','BookOpen','Trophy','ScrollText','Sparkles','Users','Landmark','Bookmark','Gamepad2','ArrowUpRight','Trash2','Check'])scope[icon]={}
  runInNewContext(js,scope)
  const card={nextElementSibling:null,previousElementSibling:null}
  const event={currentTarget:{closest:()=>card}}
  const pending=scope.profile.removeEntry('q1',event)
  await scope.profile.removeEntry('q1',event)
  assert.equal(effects.length,1)
  assert.equal(removed.length,0)
  if(navigating)cleanup.forEach(fn=>fn())
  else effects[0].cancel()
  await pending
  assert.deepEqual(removed,['q1'])
 }
})
