<script setup lang="ts">
import {ArrowLeft,Award,BookOpen,Compass,Flame,Hourglass,Lock,Map,Orbit,Sparkles,Trophy,X} from 'lucide-vue-next'
import type {ChamberAnchor,ChamberInscription,ChamberObject,ChamberAction,ChamberReflectionSource} from '~/utils/library/chamberScene'
import {chamberDay,chestRiddles,journal,orbRiddles} from '~/data/library/chamber'
import {useChamberProgress} from '~/utils/library/chamberProgress'

const props=defineProps<{anchors:readonly ChamberAnchor[];inscription?:ChamberInscription;fallback?:boolean;mobile?:boolean;cameraStream?:MediaStream;introReady?:boolean;archiveOnEntry?:boolean}>()
const emit=defineEmits<{leave:[];reveal:[opened:boolean];locks:[count:number];surge:[active:boolean];explore:[];legacy:[];reflection:[source:ChamberReflectionSource|null];cameraStop:[];archive:[active:boolean];roomReady:[]}>()
const {has,grant}=useChamberProgress()
const {user}=useAuth()
const modelBase=useRuntimeConfig().app.baseURL
const panel=ref<ChamberAction>()
const area=ref<HTMLElement>(),panelHeading=ref<HTMLElement>()
const expandedMap=ref(false),archive=ref(Boolean(props.archiveOnEntry))
const introName=computed(()=>user.value?.name.trim())
const introLines=computed(()=>{
 const name=introName.value
 return [
  `${name ? `Հարգելի՛ ${name}, ` : ''}Դուք հաղթահարեցիք բոլոր առաջադրանքները և հասաք գաղտնի սենյակ։`,
  'Հրաշքը հիմա սենյակում է։ Ուշադիր փնտրիր։',
 ] as const
})
const introLineDuration=5000
const cameraStartDelay=5000
const introStep=ref(-1)
let introTimer:ReturnType<typeof setTimeout>|undefined
let cameraTimer:ReturnType<typeof setTimeout>|undefined
function showIntro(step:number){
 introStep.value=step
 introTimer=setTimeout(()=>{
  if(step+1<introLines.value.length){showIntro(step+1);return}
  introStep.value=-1
  if(props.cameraStream&&!props.fallback&&!archive.value){
   cameraTimer=setTimeout(()=>{void startReflection()},cameraStartDelay)
  }
 },introLineDuration)
}
function endIntro(){clearTimeout(introTimer);introStep.value=-1}
function toggleArchiveList(){
 endIntro()
 stopReflection()
 archive.value=true
 emit('archive',true)
 expandedMap.value=!expandedMap.value
}
const preview=ref<HTMLVideoElement>()
type MirrorForeground = typeof import('~/utils/library/mirrorForeground')
type PreparedMirror = {
 segmenter: Awaited<ReturnType<MirrorForeground['loadMirrorSegmenter']>>
 prepareForeground: MirrorForeground['prepareMirrorForeground']
}
let pendingMirror:Promise<PreparedMirror|undefined>|undefined
let processor:ReturnType<MirrorForeground['prepareMirrorForeground']>|undefined
let reflectionRun=0
function warmMirror(){
 return pendingMirror ??= import('~/utils/library/mirrorForeground')
  .then(async ({loadMirrorSegmenter,prepareMirrorForeground})=>({
   segmenter:await loadMirrorSegmenter(`${modelBase}vendor/mirror/selfie-multiclass-v1.tflite`),
   prepareForeground:prepareMirrorForeground,
  }))
  .catch(error=>{
   if(import.meta.dev)console.warn('Could not load the local reflection model',error)
   return undefined
  })
}
function stopReflection(){
 clearReflection()
 if(props.cameraStream)emit('cameraStop')
}
function clearReflection(){
 clearTimeout(cameraTimer)
 cameraTimer=undefined
 reflectionRun++
 const warming=pendingMirror
 pendingMirror=undefined
 void warming?.then(mirror=>mirror?.segmenter.close())
 if(preview.value)preview.value.srcObject=null
 processor?.stop()
 processor=undefined
 emit('reflection',null)
}
async function startReflection(){
 const video=preview.value
 const stream=props.cameraStream
 if(!stream)return
 if(!video||props.fallback||document.hidden){
  stopReflection()
  return
 }
 const run=++reflectionRun
 try{
  stream.getVideoTracks().forEach(track=>{track.enabled=true})
  video.srcObject=stream
  await video.play()
 }catch(error){
  if(run===reflectionRun){
   if(import.meta.dev)console.warn('Could not start the local reflection',error)
   stopReflection()
  }
  return
 }
 if(run!==reflectionRun)return
 emit('reflection',video)
 if(props.mobile)return
 const mirror=await warmMirror()
 if(run!==reflectionRun)return
 pendingMirror=undefined
 if(!mirror)return
 try{
  processor=mirror.prepareForeground(video,mirror.segmenter)
 }catch(error){
  mirror.segmenter.close()
  if(import.meta.dev)console.warn('Could not prepare the local reflection filter',error)
  return
 }
 processor.start(
  canvas=>emit('reflection',canvas),
  ()=>{if(run===reflectionRun)emit('reflection',video)},
 )
}

watch(()=>props.introReady,ready=>{
 if(!ready||archive.value)return
 introTimer=setTimeout(()=>showIntro(0),3000)
 if(!props.cameraStream)return
 if(props.fallback){stopReflection();return}
 if(!props.mobile)void warmMirror()
},{flush:'post'})
watch(()=>props.cameraStream,stream=>{if(!stream)clearReflection()},{flush:'sync'})
function leave(){endIntro();stopReflection();emit('leave')}
function escape(){
 if(panel.value)close()
 else leave()
}

let pulseTimer:ReturnType<typeof setTimeout>|undefined
let awardTimer:ReturnType<typeof setTimeout>|undefined
const toast=ref('')
const page=ref(0),turn=ref(0),orb=ref(0),chest=ref(0)
const now=ref(Date.now())
const daily=computed(()=>chamberDay(now.value))
const remaining=computed(()=>[Math.floor(daily.value.remaining/3600),Math.floor(daily.value.remaining%3600/60),daily.value.remaining%60].map(n=>String(n).padStart(2,'0')).join(':'))
const answer=ref<number>(),dailyAnswer=ref(false)
const chestCount=computed(()=>chestRiddles.filter((_,i)=>has('chest:'+i)).length)
const orbCount=computed(()=>orbRiddles.filter((_,i)=>has('orb:'+i)).length)
const revealed=computed(()=>has('passage'))
const question=computed(()=>panel.value==='chest'?chestRiddles[chest.value]:orbRiddles[orb.value])
const answered=computed(()=>panel.value==='chest'?has('chest:'+chest.value):has('orb:'+orb.value))
const sealEntries:ChamberObject[]=[]
const stations=[
 {id:'journal',name:'Գաղտնի մատյան',icon:BookOpen},
 {id:'hourglass',name:'Ժամանակի ավազե ժամացույց',icon:Hourglass},
 {id:'orb',name:'Գիտելիքի գունդ',icon:Orbit},
 {id:'chest',name:'Առեղծվածային սնդուկ',icon:Lock},
] as const
const symbols={moon:'☾',star:'✦',sun:'☉'}
const achievements=[
 {id:'seeker',title:'Գաղտնիքի որոնող',icon:Compass,earned:()=>has('welcome')},
 {id:'master',title:'Առեղծվածների վարպետ',icon:Trophy,earned:()=>chestCount.value===7},
 {id:'guardian',title:'Գիտելիքի պահապան',icon:Flame,earned:()=>orbCount.value===orbRiddles.length},
 {id:'wisdom',title:'Իմաստության տիրապետող',icon:Sparkles,earned:()=>has('passage')},
 {id:'chosen',title:'Մատյանի ընտրյալ',icon:BookOpen,earned:()=>journal.every((_,i)=>has('read:'+i))},
] as const
const title=computed(()=>stations.find(item=>item.id===panel.value)?.name
 ?? (panel.value==='awards'?'Կնիքների մատյան':panel.value==='passage'?'Լռության պահոց':'Կնիքն արթնացավ'))
const listed= computed(()=>archive.value&&(props.fallback||expandedMap.value))
const prepared=ref(false)
let interval:ReturnType<typeof setInterval>|undefined
onMounted(()=>{
 prepared.value=true
 grant('welcome')
 if(!archive.value)emit('roomReady')
 interval=setInterval(()=>{if(panel.value==='hourglass')now.value=Date.now()},1000)
})
onBeforeUnmount(()=>{
 endIntro()
 clearReflection()
 clearInterval(interval);clearTimeout(pulseTimer);clearTimeout(awardTimer)
 emit('surge',false)
})
watch(chestCount,count=>emit('locks',count),{immediate:true})
watch(revealed,opened=>emit('reveal',opened),{immediate:true})
watchEffect(()=>{
 if(!prepared.value)return
 const newly=achievements.filter(item=>item.earned()&&grant('award:'+item.id))
 if(newly.length){
  const names=newly.map(item=>item.title).join(' · ')
  toast.value=names;clearTimeout(awardTimer)
  awardTimer=setTimeout(()=>{toast.value=''},5000)
 }
})
function movePage(index:number){
 if(index<0||index>=journal.length)return
 page.value=index;turn.value++
 const entry=journal[index]!
 if(!entry.requires||has(entry.requires))grant('read:'+index)
}
function open(object:ChamberAction){
 stopReflection()
 endIntro()
 expandedMap.value=false
 panel.value=object;answer.value=undefined;dailyAnswer.value=false
 if(object==='journal')movePage(page.value)
 if(object==='hourglass'){
  now.value=Date.now();grant('daily')
 }
 if(object==='orb'){
  orb.value=Math.max(0,orbRiddles.findIndex((_,i)=>!has('orb:'+i)))
 }
 if(object==='chest')chest.value=Math.max(0,chestRiddles.findIndex((_,i)=>!has('chest:'+i)))
 void nextTick(()=>panelHeading.value?.focus({preventScroll:true}))
}
function close(){
 panel.value=undefined
 void nextTick(()=>area.value?.focus({preventScroll:true}))
}
function activate(id:ChamberObject){
 if(id==='moon'||id==='star'||id==='sun'){
  if(!(has('clue:book')&&has('clue:article')&&has('clue:history')))return
  const order=['moon','star','sun']
  if(id!==order[sealEntries.length]){sealEntries.length=0;if(id==='moon')sealEntries.push(id);return}
  sealEntries.push(id)
  if(sealEntries.length===order.length&&grant('passage')){
   emit('reveal',true);emit('explore')
  }
  return
 }
 open(id)
}
function submit(index:number){
 if(answered.value||!question.value)return
 answer.value=index
 if(index!==question.value.answer)return
 if(panel.value==='orb'){
  if(grant('orb:'+orb.value)){
   emit('surge',true);clearTimeout(pulseTimer)
   pulseTimer=setTimeout(()=>emit('surge',false),900)
  }
 }else if(panel.value==='chest')grant('chest:'+chest.value)
}
function nextQuestion(){
 if(!answered.value)return
 answer.value=undefined
 if(panel.value==='orb')orb.value=(orb.value+1)%orbRiddles.length
 else if(chest.value<chestRiddles.length-1)chest.value++
 else open('relic')
}
function downloadSeal(){
 const canvas=document.createElement('canvas');canvas.width=720;canvas.height=720
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const background=ctx.createRadialGradient(360,330,12,360,360,509)
 background.addColorStop(0,'#4f2e3e');background.addColorStop(1,'#10121a')
 ctx.fillStyle=background;ctx.fillRect(0,0,720,720)
 for(const r of [258,234,183]){ctx.beginPath();ctx.arc(360,360,r,0,2*Math.PI);ctx.strokeStyle='#dcb874';ctx.lineWidth=r===234?1:3;ctx.stroke()}
 for(let i=0;i<24;i++){
  const angle=i*Math.PI/12;ctx.beginPath()
  ctx.moveTo(360+190*Math.cos(angle),360+190*Math.sin(angle));ctx.lineTo(360+211*Math.cos(angle),360+211*Math.sin(angle));ctx.stroke()
 }
 ctx.fillStyle='#f7d194';ctx.beginPath()
 for(let i=0;i<16;i++){
  const angle=i*Math.PI/8, r=i%2?43:i%4?105:146
  ctx.lineTo(360+r*Math.cos(angle),360+r*Math.sin(angle))
 }
 ctx.closePath();ctx.fill()
 const link=document.createElement('a');link.href=canvas.toDataURL('image/png');link.download='cognitio-seven-locks.png';link.click()
}
defineExpose({open})
</script>

<template>
 <section ref="area" class="chamber-world" :class="{'chamber-fallback':fallback,'white-mirrors':!archive&&!fallback}" tabindex="-1" aria-label="Գրքերի գաղտնի սենյակ" @keydown.esc.stop="escape">
  <video v-if="cameraStream" ref="preview" class="reflection-video" muted playsinline aria-hidden="true"/>
  <div v-if="!panel" class="chamber-tools">
   <button v-if="archive" type="button" aria-label="Կնիքների մատյան" @click="open('awards')"><Award :size="19"/></button>
   <button v-if="archive&&!fallback" type="button" aria-label="Սենյակի առարկաները" :aria-expanded="expandedMap" @click="toggleArchiveList"><Map :size="19"/></button>
   <button type="button" class="leave" @click="leave"><ArrowLeft :size="17"/>Դուրս գալ սենյակից</button>
  </div>
  <div v-if="!archive" class="chamber-intro" role="status" aria-atomic="true">
   <p v-if="introStep>=0" :key="introStep" :class="{'sr-only':!inscription&&!fallback}"
    :style="inscription?{left:inscription.x+'%',top:inscription.y+'%',width:inscription.width+'%'}:undefined">{{introLines[introStep]}}</p>
  </div>
  <template v-if="!panel">
   <button v-for="anchor in anchors" :key="anchor.id" type="button" class="chamber-anchor" :class="{seal:anchor.id in symbols}" :style="{left:anchor.x+'%',top:anchor.y+'%'}" :aria-label="stations.find(item=>item.id===anchor.id)?.name||symbols[anchor.id as keyof typeof symbols]" @click="activate(anchor.id)">
    <span v-if="anchor.id in symbols">{{symbols[anchor.id as keyof typeof symbols]}}</span>
    <template v-else><i aria-hidden="true"/><span class="anchor-label">{{stations.find(item=>item.id===anchor.id)?.name}}</span></template>
   </button>
   <nav v-if="listed" class="chamber-list" aria-label="Սենյակի առարկաները">
    <button v-for="station in stations" :key="station.id" type="button" @click="open(station.id)"><component :is="station.icon" :size="19"/>{{station.name}}</button>
    <button type="button" @click="emit('legacy')">Դիտել սեղանի առարկաները</button>
    <template v-if="fallback&&!revealed"><button v-for="(symbol,id) in symbols" :key="id" type="button" @click="activate(id)">{{symbol}}</button></template>
   </nav>
   <button v-if="revealed" type="button" class="open-alcove" @click="emit('explore')"><Sparkles :size="17"/>Լռության պահոց</button>
  </template>
  <Transition name="chamber-inspect" mode="out-in" @before-leave="element=>element.setAttribute('inert','')">
   <article v-if="panel" :key="panel" class="chamber-desk" :class="['inspect-'+panel,{pulse:panel==='orb'&&answered}]" :aria-label="title">
    <header><h2 ref="panelHeading" tabindex="-1">{{title}}</h2><button type="button" aria-label="Փակել դիտումը" @click="close"><X :size="20"/></button></header>
    <template v-if="panel==='journal'">
     <div :key="turn" class="journal-leaf">
      <h3>{{journal[page]?.title}}</h3>
      <template v-if="!journal[page]?.requires||has(journal[page]!.requires!)">
       <p>{{journal[page]?.text}}</p>
       <p v-if="page===0" class="margin-note">Լուսանցքում մեկի գրառումն է․ «Այս գիշեր երեք բաց էջ թողեցի։ Գիքորի պատմությունը, ատոմի մասին հոդվածը և այն տարին, երբ ստեղծվեցին հայոց գրերը»։</p>
       <a :href="journal[page]?.source.href" target="_blank" rel="noopener noreferrer">{{journal[page]?.source.name}} ↗</a>
      </template>
      <div v-else class="book-seal"><Lock :size="27"/><p>{{journal[page]?.hint}}</p></div>
     </div>
     <footer class="journal-nav"><button type="button" :disabled="page===0" @click="movePage(page-1)">Նախորդ էջը</button><span>{{page+1}} / {{journal.length}}</span><button type="button" :disabled="page===journal.length-1" @click="movePage(page+1)">Հաջորդ էջը</button></footer>
    </template>
    <template v-else-if="panel==='hourglass'">
     <p class="daily-clock">Հաջորդ բացահայտմանը մնացել է <time>{{remaining}}</time><small>Փոխվում է Երևանի կեսգիշերին։</small></p>
     <h3>{{daily.discovery.title}}</h3><p>{{daily.discovery.text}}</p>
     <a v-if="daily.discovery.source" :href="daily.discovery.source.href" target="_blank" rel="noopener noreferrer">{{daily.discovery.source.name}} ↗</a>
     <button v-else type="button" :aria-expanded="dailyAnswer" @click="dailyAnswer=!dailyAnswer">{{dailyAnswer?'Թաքցնել պատասխանը':'Տեսնել պատասխանը'}}</button>
     <p v-if="dailyAnswer&&daily.discovery.answer">{{daily.discovery.answer}}</p>
    </template>
    <template v-else-if="panel==='orb'||panel==='chest'">
     <div v-if="panel==='chest'" class="chest-locks" :aria-label="`Բացված փականներ՝ ${chestCount} յոթից`">
      <span v-for="i in 7" :key="i" :class="{lit:i<=chestCount}"><Lock :size="17" aria-hidden="true"/></span>
     </div>
     <p v-else class="points">Միավորներ՝ {{orbCount*10}}</p>
     <template v-if="panel==='chest'&&chestCount===7&&answer===undefined">
      <button type="button" @click="open('relic')">Տեսնել պարգևը</button>
     </template>
     <template v-else-if="question">
      <h3>{{question.title}}</h3><p>{{question.prompt}}</p>
      <div class="question-options">
       <button v-for="(choice,index) in question.choices" :key="choice" type="button" :class="{correct:answered&&index===question.answer,wrong:answer===index&&!answered}" :disabled="answered" @click="submit(index)">{{choice}}</button>
      </div>
      <p v-if="answer!==undefined&&!answered" role="status">Այս պատասխանը չհամապատասխանեց։ Փորձիր նորից։</p>
      <div v-if="answered" class="proof" role="status">
       <p>{{question.why}}</p>
       <a v-if="question.source" :href="question.source.href" target="_blank" rel="noopener noreferrer">{{question.source.name}} ↗</a>
       <button type="button" @click="nextQuestion">{{panel==='orb'?'Հաջորդ հարցը':chest===6?'Տեսնել պարգևը':'Հաջորդ փականը'}}</button>
      </div>
     </template>
    </template>
    <template v-else-if="panel==='awards'">
     <ul class="award-ledger">
      <li v-for="item in achievements" :key="item.id" :class="{lit:has('award:'+item.id)}"><component :is="has('award:'+item.id)?item.icon:Lock" :size="21"/>{{has('award:'+item.id)?item.title:'Կողպված կոչում'}}</li>
     </ul>
    </template>
    <div v-else-if="panel==='relic'&&chestCount===7" class="chamber-reward">
     <Sparkles :size="74" aria-hidden="true"/>
     <h3>Յոթ փականների կնիք</h3>
     <p>Քեզ է պատկանում սնդուկի գաղտնի կնիքը։ Պահիր այն որպես յոթ փորձությունների հուշ։</p>
     <button type="button" @click="downloadSeal">Ներբեռնել կնիքը</button>
    </div>
    <div v-else-if="panel==='passage'&&revealed" class="chamber-reward">
     <Sparkles :size="52" aria-hidden="true"/>
     <p>Երեք հետք՝ տարբեր պատմություններից, բերեցին նույն լուռ սենյակը։</p>
     <p>Հաջորդ ուղին սկսվում է այնտեղ, որտեղ դեռ հարց ունես։</p>
    </div>
   </article>
  </Transition>
  <div v-if="toast&&(archive||fallback)" :key="toast" class="chamber-award" role="status"><Award :size="24"/><span>{{toast}}</span></div>
 </section>
</template>

<style scoped>
.reflection-video{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
.chamber-world{position:absolute;inset:0;z-index:5;pointer-events:none;color:#f3e2c6;font-size:clamp(.83rem,1.6vw,1rem);outline:none}
.chamber-world button,.chamber-list,.chamber-desk{pointer-events:auto}.chamber-world button{min-height:44px;padding:7px 13px;cursor:pointer;line-height:1.28;border:1px solid #cda35b80;border-radius:8px;color:#f8e5b8;background:#231a1df5}.chamber-world button:hover,.chamber-world button:focus-visible{background:#483027;outline:1px solid #ecc576;outline-offset:2px}.chamber-world button:disabled{opacity:.6;cursor:default}
.chamber-tools{position:absolute;right:clamp(9px,2vw,23px);top:clamp(12px,2vw,22px);display:flex;gap:6px;align-items:center}.chamber-tools button{display:flex;align-items:center;gap:6px;min-width:44px;justify-content:center;padding-inline:9px}.chamber-tools .leave{background:#16191ef0}
.chamber-world .chamber-anchor{position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;width:44px;height:44px;padding:0;background:transparent;border-color:transparent;color:#f8d08b}.chamber-anchor i{display:block;width:13px;height:13px;border-radius:50%;background:#ffda8d;box-shadow:0 0 0 4px #211612bb,0 0 15px 5px #ffd0767a}.chamber-anchor:hover .anchor-label,.chamber-anchor:focus-visible .anchor-label{opacity:1}.anchor-label{position:absolute;left:50%;top:35px;transform:translateX(-50%);white-space:nowrap;opacity:0;background:#170f13f5;border:1px solid #b28950;padding:5px 8px;border-radius:6px;pointer-events:none}.chamber-world .seal{color:#d2a25ba0;font-size:17px;min-height:38px}.chamber-world .seal:hover{color:#ffe4aa}
.chamber-intro{position:absolute;inset:0;text-align:center;color:#41413d;line-height:1.42;pointer-events:none;z-index:2}
.chamber-intro p:not(.sr-only){position:absolute;left:50%;top:50%;width:84%;max-width:min(88%,820px);margin:0;transform:translate(-50%,-50%);font-size:clamp(16px,2.45vw,32px);font-weight:650;overflow-wrap:anywhere;text-shadow:0 1px 0 #fff9;animation:intro-fade 5s ease-in-out both}
@keyframes intro-fade{0%,100%{opacity:0}28%,72%{opacity:1}}

.chamber-list{position:absolute;right:12px;top:68px;max-width:min(90vw,290px);padding:8px;background:#181218f2;border:1px solid #c7985d80;border-radius:9px;display:flex;flex-direction:column;gap:5px;z-index:2}.chamber-list button{display:flex;align-items:center;gap:9px;text-align:left}
.chamber-world .open-alcove{position:absolute;bottom:12px;left:12px;display:flex;align-items:center;gap:6px}
.chamber-desk{position:absolute;bottom:10px;right:10px;width:min(480px,calc(100% - 20px));max-height:calc(100% - 26px);overflow:auto;overscroll-behavior:contain;padding:clamp(13px,2.4vw,23px);border:1px solid #b88e51a6;border-radius:13px;background:radial-gradient(ellipse at 50% 0,#3b2829,#191219 74%);box-shadow:0 12px 37px #0009;color:#f3e2c6;scrollbar-width:thin}.chamber-desk header{display:flex;gap:9px;justify-content:space-between;align-items:center;margin-bottom:12px}.chamber-desk h2{font-size:clamp(1.13rem,2vw,1.55rem);color:#f9d79a}.chamber-desk h3{font-size:1.1em;color:#ffe6ba}.chamber-desk p{margin:7px 0 10px;line-height:1.55}.chamber-desk a{color:#ffdda2;text-decoration:underline;text-underline-offset:3px}
.journal-leaf{background:radial-gradient(ellipse at 56% 32%,#f7e1b4,#c79f60);color:#34241f;padding:16px;min-height:170px;border-radius:2px 10px 10px 2px;border-left:7px double #8d603f;transform-origin:left;animation:turn-leaf .28s ease-out}.journal-leaf a,.journal-leaf h3{color:#46271c}.margin-note{font-style:italic;font-size:.84em;color:#69432d}.book-seal{padding:12px 0;text-align:center}.book-seal svg{margin:auto}.journal-nav{display:flex;justify-content:space-between;gap:6px;align-items:center;margin-top:11px}
.daily-clock time{display:block;font-size:1.55em;font-variant-numeric:tabular-nums;font-weight:700;color:#ffe0a4}.daily-clock small{display:block;color:#dfc9a8}
.question-options{display:grid;gap:7px}.question-options button{text-align:left}.question-options .correct{color:#d6ffe4;border-color:#85cb99;background:#1f392c;opacity:1}.question-options .wrong{border-color:#de877d}.proof button{display:block;margin-top:8px}
.chest-locks{display:flex;gap:5px;margin:5px 0 12px;flex-wrap:wrap}.chest-locks span{padding:5px;border:1px solid #725938;border-radius:4px;color:#b19575}.chest-locks .lit{background:#7b532f;color:#ffe1a0;animation:lock-snap .38s both}.points{color:#aee0c9}
.inspect-orb.pulse{animation:orb-pulse .9s both}
.award-ledger{display:flex;flex-direction:column;gap:9px;list-style:none;padding:0}.award-ledger li{display:flex;gap:9px;align-items:center;color:#c7ae99}.award-ledger .lit,.chamber-reward{color:#ffe0a3}.chamber-reward{text-align:center}.chamber-reward svg{margin:12px auto;filter:drop-shadow(0 0 12px #d39645);animation:lock-snap .6s}
.chamber-award{position:absolute;left:50%;top:16%;transform:translateX(-50%);min-width:min(244px,94%);color:#ffe3a7;background:#2f2018;border:1px solid #d8a95e;border-radius:12px;padding:10px 14px;display:flex;gap:9px;align-items:center;justify-content:center;animation:welcome-in .5s both;z-index:4}
.chamber-inspect-enter-active,.chamber-inspect-leave-active{transition:opacity .2s,transform .2s}.chamber-inspect-enter-from,.chamber-inspect-leave-to{opacity:0;transform:translateY(9px)}
.chamber-fallback{background:radial-gradient(ellipse at 50% 60%,#64432b,#18121c 80%)}.chamber-fallback .chamber-list{right:50%;transform:translateX(50%);width:min(290px,90%);top:17%}.chamber-fallback .open-alcove{bottom:5px}
@keyframes welcome-in{from{opacity:0;translate:0 10px}}@keyframes turn-leaf{from{transform:perspective(750px) rotateY(-22deg);opacity:.65}}@keyframes lock-snap{50%{transform:scale(1.14);filter:brightness(1.6)}}@keyframes orb-pulse{40%{box-shadow:0 0 40px #73d6bdb0}}
@media(max-width:520px){.chamber-tools{top:43px}.chamber-list{top:93px}.anchor-label{display:none}.chamber-desk{max-height:min(78%,74dvh)}.chamber-world .chamber-anchor{width:40px}.chamber-world .seal{min-height:44px}}
.white-mirrors .chamber-tools button{background:#fffffff2;color:#21313a;border-color:#64767f70}
.white-mirrors .chamber-tools{z-index:1;top:max(clamp(12px,2vw,22px),env(safe-area-inset-top));right:max(clamp(9px,2vw,23px),env(safe-area-inset-right))}
.white-mirrors .chamber-tools button:hover{background:#e9f1f3;outline-color:#314c58}
@media(max-width:380px){.chamber-tools{max-width:calc(100% - 18px);flex-wrap:wrap;justify-content:flex-end}.chamber-list{top:136px}}
@media(prefers-reduced-motion:reduce){.chamber-world *{animation:none!important;transition:none!important}}
</style>
