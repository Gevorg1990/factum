<script setup lang="ts">
import {Volume2,Play,Pause,RotateCcw,LocateFixed} from 'lucide-vue-next'
import {audioTime,parseBookAudioPosition,poemAudioTitle} from '~/utils/library/audio'
import type {BiographyVoice} from '~/utils/biographySpeech'
import type {BookAudioChapter,BookRecordings} from '~/shared/bookRecordings'

const props=defineProps<{bookId:string;poemTitle?:string}>()
const emit=defineEmits<{locate:[part:number,fraction:number,wholeBook?:boolean]}>()
const player=shallowRef<HTMLAudioElement>()
const voice=ref<BiographyVoice>('male'),speed=ref(1)
const state=ref<'idle'|'loading'|'reading'|'paused'|'finished'>('idle')
const available=ref<boolean|null>(null),error=ref(''),storageError=ref(false)
const streaming=ref(false)
const part=ref(0),seconds=ref(0),elapsed=ref(0),duration=ref(0)
const count=ref(0),estimatedSeconds=ref(0),hasPosition=ref(false)
const recordings=shallowRef<BookRecordings>({})
const audioChapters=shallowRef<BookAudioChapter[]>([])
const hasChapters=computed(()=>audioChapters.value.length>0)
const currentChapter=computed(()=>audioChapters.value[Math.min(part.value,audioChapters.value.length-1)])
const currentRecordings=computed(()=>currentChapter.value?.recordings||recordings.value)
const recordingVoices=computed(()=>(['male','female'] as const).filter(option=>currentRecordings.value[option]))
const activeVoice=computed(()=>recordingVoices.value.length&&!currentRecordings.value[voice.value]?recordingVoices.value[0]!:voice.value)
const recordingUrl=computed(()=>currentRecordings.value[activeVoice.value])
const playbackCount=computed(()=>hasChapters.value?audioChapters.value.length:recordingUrl.value?1:count.value)
const displayedTotal=computed(()=>state.value==='finished'?elapsed.value:recordingUrl.value&&duration.value?duration.value:Math.max(estimatedSeconds.value,Math.ceil(elapsed.value)+1))
const completion=computed(()=>state.value==='finished'?100:Math.min(99,displayedTotal.value?elapsed.value/displayedTotal.value*100:0))
const endpoint=computed(()=>`/api/library/${encodeURIComponent(props.bookId)}/speech`)
const storageKey=computed(()=>`factum-library-audio:${props.bookId}${hasChapters.value?':chapters'+(props.poemTitle?':'+currentChapter.value?.id:''):recordingVoices.value.length?':recording':''}`)
let baseElapsed=0,generation=0,lastSaved=0,audioUrl=''
let request:AbortController|undefined
let prepared:{part:number;controller:AbortController;audio:Promise<Blob|null>}|undefined
let preparedStream:{part:number;audio:HTMLAudioElement}|undefined
let statusRequest:Promise<boolean>|undefined

function save(force=false){
 if(!force&&Date.now()-lastSaved<3000)return
 lastSaved=Date.now()
 try{
  localStorage.setItem(storageKey.value,JSON.stringify({
   part:part.value,seconds:seconds.value,elapsed:elapsed.value,voice:voice.value,updatedAt:Date.now(),
   ...(hasChapters.value?{chapterId:audioChapters.value[part.value]?.id,finished:part.value>=playbackCount.value}:{}),
  }))
  hasPosition.value=elapsed.value>0||part.value>0;storageError.value=false
 }catch{storageError.value=true}
}
function progress(){
 if(!audioUrl||state.value==='loading'||!player.value||player.value.muted||player.value.seeking||!Number.isFinite(player.value.currentTime))return
 seconds.value=player.value.currentTime
 elapsed.value=baseElapsed+seconds.value
 save()
}
function clearAudio(audio?:HTMLAudioElement){
 if(!audio)return
 audio.onloadedmetadata=null;audio.ondurationchange=null;audio.ontimeupdate=null;audio.onended=null;audio.onerror=null
 audio.onprogress=null;audio.onseeked=null
 audio.pause();audio.removeAttribute('src');audio.load()
}
function release(){
 const previousUrl=audioUrl;audioUrl=''
 clearAudio(player.value);player.value=undefined
 if(previousUrl.startsWith('blob:'))URL.revokeObjectURL(previousUrl)
 duration.value=0
}
function stop(){
 progress();save(true);generation++;request?.abort();request=undefined;prepared?.controller.abort();prepared=undefined
 clearAudio(preparedStream?.audio);preparedStream=undefined;release();state.value='idle'
}
function restorePosition(){
 try{
  const raw=localStorage.getItem(storageKey.value)
  if(!raw)return false
  const stored=JSON.parse(raw)
  const saved=parseBookAudioPosition(stored)
  if(hasChapters.value){
   const chapterIndex=audioChapters.value.findIndex(chapter=>chapter.id===stored?.chapterId)
   if(stored?.finished===true){part.value=playbackCount.value;state.value='finished'}
   else if(chapterIndex<0)return false
   else part.value=chapterIndex
   seconds.value=saved.seconds;elapsed.value=saved.elapsed
   baseElapsed=saved.elapsed-saved.seconds;voice.value=saved.voice
   hasPosition.value=seconds.value>0||part.value>0
   return true
  }
  part.value=saved.part;seconds.value=saved.seconds;elapsed.value=saved.elapsed
  baseElapsed=saved.elapsed-saved.seconds;voice.value=saved.voice
  hasPosition.value=saved.updatedAt>0&&(saved.elapsed>0||saved.part>0)
  return true
 }catch{storageError.value=true;return false}
}
function status(){
 if(!statusRequest)statusRequest=$fetch<{available:boolean;streaming?:boolean;chunks:number;estimatedSeconds:number;recordings?:BookRecordings;audioChapters?:BookAudioChapter[]}>(endpoint.value).then(result=>{
  const previousKey=storageKey.value
  const poem=props.poemTitle&&poemAudioTitle(props.poemTitle)
  recordings.value=poem?{}:result.recordings||{}
  audioChapters.value=(result.audioChapters||[]).filter(chapter=>!poem||poemAudioTitle(chapter.title)===poem)
  if(poem&&!hasChapters.value){available.value=false;return false}
  if(previousKey!==storageKey.value&&hasChapters.value){
   if(!restorePosition()){part.value=0;seconds.value=0;elapsed.value=0;baseElapsed=0;hasPosition.value=false}
  }else if(previousKey!==storageKey.value&&recordingVoices.value.length){
   if(!restorePosition()){part.value=0;seconds.value=elapsed.value;baseElapsed=0}
   voice.value=activeVoice.value
  }
  available.value=result.available;streaming.value=result.streaming===true;count.value=result.chunks;estimatedSeconds.value=result.estimatedSeconds
  return result.available&&playbackCount.value>0
 }).finally(()=>{statusRequest=undefined})
 return statusRequest
}
async function fetchPart(index:number,signal:AbortSignal){
 const response=await fetch(endpoint.value,{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({part:index,voice:voice.value})})
 if(!response.ok){if(response.status===503)available.value=false;throw new Error('Speech unavailable')}
 return response.blob()
}
function streamUrl(index:number){
 return `${endpoint.value}-stream?${new URLSearchParams({part:String(index),voice:voice.value})}`
}
function prepareNext(token:number){
 if(token!==generation||recordingUrl.value||hasChapters.value||part.value+1>=playbackCount.value||prepared||preparedStream)return
 if(streaming.value){
  const next=part.value+1,audio=new Audio()
  preparedStream={part:next,audio}
  audio.preload='auto';audio.src=streamUrl(next)
  return
 }
 const controller=new AbortController(),next=part.value+1
 prepared={part:next,controller,audio:fetchPart(next,controller.signal).catch(()=>null)}
}
async function playPart(token:number){
 if(token!==generation)return
 state.value='loading'
 try{
  let audio:HTMLAudioElement|undefined
  let url:string
  if(recordingUrl.value){
   url=recordingUrl.value
  }else if(streaming.value){
   url=streamUrl(part.value)
   if(preparedStream?.part===part.value){const next=preparedStream;preparedStream=undefined;if(!next.audio.error)audio=next.audio;else clearAudio(next.audio)}
  }else{
   let blob:Blob|null=null
   if(prepared?.part===part.value){const next=prepared;prepared=undefined;request=next.controller;blob=await next.audio}
   if(token!==generation)return
   if(!blob){request=new AbortController();blob=await fetchPart(part.value,request.signal)}
   if(token!==generation)return
   url=URL.createObjectURL(blob)
  }
  release();audioUrl=url;audio??=new Audio();player.value=audio
  audio.playbackRate=speed.value;audio.preservesPitch=true
  let resumeAt=seconds.value
  audio.muted=resumeAt>0
  function finishResume(){
   if(!audio||audio.seeking||audio.currentTime+.05<resumeAt)return
   resumeAt=0;audio.muted=false
  }
  function updateDuration(){
   if(!audio||token!==generation)return
   duration.value=Number.isFinite(audio.duration)?audio.duration:0
   if(resumeAt>0&&audio.readyState>=1&&!audio.seeking){
    if(duration.value)resumeAt=Math.min(resumeAt,Math.max(0,duration.value-.1))
    if(!streaming.value||duration.value||(audio.seekable.length&&audio.seekable.end(audio.seekable.length-1)>=resumeAt)){
     audio.currentTime=resumeAt
     finishResume()
    }
   }
  }
  audio.onloadedmetadata=updateDuration;audio.ondurationchange=updateDuration;audio.onprogress=updateDuration
  audio.onseeked=finishResume
  audio.ontimeupdate=()=>{if(resumeAt)finishResume();progress()}
  audio.onended=ended
  audio.onerror=()=>{if(token===generation&&state.value==='reading'){stop();error.value='Ձայնը ընդհատվեց։ Փորձիր շարունակել պահված տեղից։'}}
  if(!audio.src){if(recordingUrl.value)audio.preload='none';audio.src=audioUrl}
  updateDuration()
  try{await audio.play();if(token===generation){state.value='reading';prepareNext(token)}}
  catch(failure){if(token!==generation)return;if(failure instanceof DOMException&&failure.name==='NotAllowedError'){state.value='paused';error.value='Ձայնը պատրաստ է։ Սեղմիր «Շարունակել»։'}else throw failure}
 }catch{
  if(token!==generation)return
  stop();error.value=available.value===false?'Ձայնային ծառայությունը դեռ միացված չէ։':'Չհաջողվեց բեռնել գրքի ձայնը։ Փորձիր կրկին։'
 }
}
async function play(){
 error.value=''
 if(available.value===false){error.value='Ձայնային ծառայությունը դեռ միացված չէ։';return}
 if(state.value==='paused'&&audioUrl&&player.value){
  const token=generation
  state.value='loading'
  try{await player.value.play();if(token===generation){state.value='reading';prepareNext(token)}}
  catch{if(token===generation){state.value='paused';error.value='Չհաջողվեց շարունակել լսումը։'}}
  return
 }
 const token=++generation
 state.value='loading'
 try{if(available.value===null&&!(await status())){state.value='idle';error.value='Ձայնային ծառայությունը դեռ միացված չէ։';return}if(token!==generation)return;if(part.value>=playbackCount.value){part.value=0;seconds.value=0;elapsed.value=0;baseElapsed=0}await playPart(token)}
 catch{if(token===generation){state.value='idle';error.value='Չհաջողվեց սկսել գրքի լսումը։'}}
}
function pause(){progress();player.value?.pause();state.value='paused';save(true)}
function changeVoice(nextVoice:BiographyVoice){
 if(nextVoice===activeVoice.value||(recordingVoices.value.length&&!currentRecordings.value[nextVoice]))return
 const previousState=state.value
 stop()
 voice.value=nextVoice
 error.value=''
 save(true)
 if(previousState==='reading'||previousState==='loading')void play()
 else if(previousState==='paused'||previousState==='finished')state.value=previousState
}
function changeChapter(event:Event){
 const selected=(event.target as HTMLSelectElement).value
 const index=audioChapters.value.findIndex(chapter=>chapter.id===selected)
 if(index<0||index===part.value)return
 const previousState=state.value
 stop();part.value=index;seconds.value=0;elapsed.value=0;baseElapsed=0;error.value='';save(true)
 if(previousState==='reading'||previousState==='loading')void play()
 else if(previousState==='paused')state.value='paused'
}
function ended(){
 const finishedDuration=Number.isFinite(player.value?.duration)?player.value!.duration:player.value?.currentTime??seconds.value
 baseElapsed+=finishedDuration;elapsed.value=baseElapsed;seconds.value=0;part.value++
 save(true)
 if(part.value>=playbackCount.value){generation++;prepared?.controller.abort();prepared=undefined;release();state.value='finished';save(true)}
 else void playPart(generation)
}
function locate(){
 progress()
 if(recordingUrl.value){
  emit('locate',0,state.value==='finished'?1:Math.min(1,(seconds.value||elapsed.value)/(duration.value||estimatedSeconds.value||1)),true)
  return
 }
 if(state.value==='finished'||(count.value>0&&part.value>=count.value)){emit('locate',count.value-1,1);return}
 const position=seconds.value
 const length=duration.value||player.value?.duration||0
 emit('locate',part.value,length>0?position/length:0)
}
function restart(){
 stop();part.value=0;seconds.value=0;elapsed.value=0;baseElapsed=0;state.value='idle';save(true);void play()
}
watch(speed,value=>{if(player.value){player.value.playbackRate=value;player.value.preservesPitch=true}})
onMounted(()=>{
 restorePosition()
 window.addEventListener('pagehide',onPageHide)
 void status().then(ready=>{if(!ready)error.value='Ձայնային ծառայությունը դեռ միացված չէ։'}).catch(()=>{})
})
function onPageHide(){progress();save(true)}
onBeforeUnmount(()=>{window.removeEventListener('pagehide',onPageHide);stop()})
</script>

<template>
 <section class="book-audio" aria-label="Գրքի ձայնային ընթերցում">
  <div class="audio-heading"><Volume2 :size="18" aria-hidden="true"/><strong>Լսել գիրքը</strong></div>
  <div v-if="recordingVoices.length" class="audio-settings"><VoiceChoice :model-value="activeVoice" :name="`book-audio-${bookId}`" :voices="recordingVoices" @update:model-value="changeVoice"/><label>Արագություն <select v-model.number="speed" aria-label="Լսելու արագություն"><option v-for="value in [0.8,1,1.25,1.5,1.75,2]" :key="value" :value="value">{{value}}×</option></select></label></div>
  <label v-if="hasChapters&&!poemTitle" class="audio-chapter">Գլուխ
   <select :value="currentChapter?.id" aria-label="Ընտրել գլուխ" @change="changeChapter">
    <option v-for="(chapter,index) in audioChapters" :key="chapter.id" :value="chapter.id">{{index+1}}. {{chapter.title}}</option>
   </select>
  </label>
  <div v-if="recordingVoices.length" class="audio-actions"><button type="button" :disabled="state==='loading'||available===false" @click="state==='reading'?pause():play()"><Pause v-if="state==='reading'" :size="16"/><Play v-else :size="16"/>{{state==='loading'?'Պատրաստվում է…':state==='reading'?'Դադար տալ':state==='paused'?'Շարունակել':state==='finished'?'Կրկին լսել':hasPosition?'Շարունակել լսումը':'Սկսել լսել'}}</button><button v-if="!hasChapters" type="button" :disabled="!hasPosition&&state!=='reading'&&state!=='paused'&&state!=='finished'" title="Տեղը մոտավոր է․ ձայնը բառերի ժամանակները չի փոխանցում" @click="locate"><LocateFixed :size="15"/>Տեսնել լսած հատվածը</button><button type="button" :disabled="state==='loading'" @click="restart"><RotateCcw :size="15"/>Սկզբից</button></div>
  <div v-if="hasChapters" class="audio-clock"><span>{{state==='finished'?'Վերջին գլուխ':'Ընթացիկ գլուխ'}}</span><strong role="timer">{{audioTime(seconds)}}</strong><span v-if="duration">/ {{audioTime(duration)}}</span></div>
  <template v-else>
  <div class="audio-clock"><span>Լսված է</span><strong role="timer">{{audioTime(elapsed)}}</strong><span v-if="estimatedSeconds">/ {{state==='finished'||(recordingUrl&&duration)?'Ընդհանուր՝ ':'Մոտավոր ամբողջ տևողությունը՝ '}}{{audioTime(displayedTotal)}}</span></div>
  <div v-if="estimatedSeconds" class="audio-progress-meta"><span>Լսման առաջընթաց</span><span>{{Math.floor(completion)}}%</span></div>
  <progress v-if="estimatedSeconds" class="audio-total-progress" :value="completion" max="100" :aria-label="`Լսված է գրքի մոտ ${Math.floor(completion)} տոկոսը`"/>
  <p v-if="estimatedSeconds&&state!=='finished'&&!(recordingUrl&&duration)" class="audio-estimate">Ամբողջ տևողությունը մոտավոր է։</p>
  </template>
  <p v-if="error||state!=='idle'" class="audio-position" role="status">{{error|| (state==='finished'?'Գիրքն ավարտված է։':state==='loading'?'Ձայնը պատրաստվում է…':state==='reading'?'Գիրքը հնչում է։':'Դադար է տրված։')}}</p>
  <p v-if="storageError" class="audio-warning" role="alert">Այս բրաուզերը չի թույլատրում պահպանել լսման տեղը։</p>
 </section>
</template>

<style scoped>
.book-audio{margin:12px 24px 12px;padding:14px 16px;border:1px solid var(--reader-line);border-radius:12px;background:#bca16c0b;font-size:11px;color:var(--reader-text)}
.audio-heading,.audio-actions,.audio-settings{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.audio-heading{color:#d0ae73}.audio-heading strong{font-size:13px}
.audio-settings{justify-content:space-between;margin:12px 0}.audio-settings label{display:flex;align-items:center;gap:8px}.audio-settings select{padding:6px 8px;border:1px solid var(--reader-line);border-radius:7px;background:var(--reader-bg);color:var(--reader-text)}
.audio-chapter{display:grid;gap:5px;margin:0 0 10px}.audio-chapter select{min-width:0;width:100%;padding:6px 8px;border:1px solid var(--reader-line);border-radius:7px;background:var(--reader-bg);color:var(--reader-text)}
.audio-actions button{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:34px;padding:6px 9px;border:1px solid var(--reader-line);border-radius:7px;color:var(--reader-text)}.audio-actions button:first-child{border-color:#c7a568;background:#c7a56820;font-weight:700}.audio-actions button:hover:not(:disabled),.audio-actions button:focus-visible{border-color:#d9bd87}.audio-actions button:disabled{opacity:.45}
.audio-clock{display:flex;align-items:baseline;gap:12px;margin-top:12px;padding:12px 14px;border:1px solid var(--reader-line);border-radius:8px;color:var(--reader-muted)}.audio-clock strong{color:#eacb91;font-size:22px;font-variant-numeric:tabular-nums;letter-spacing:.04em;white-space:nowrap}.audio-clock>span:last-child{margin-left:auto}.audio-progress-meta{display:flex;justify-content:space-between;gap:12px;margin-top:10px;color:var(--reader-muted);font-size:10px}.audio-total-progress{display:block;width:100%;height:8px;margin-top:5px;border:0;border-radius:99px;overflow:hidden;appearance:none;background:#baa16c30}.audio-total-progress::-webkit-progress-bar{background:#baa16c30;border-radius:99px}.audio-total-progress::-webkit-progress-value{background:#d1ad70;border-radius:99px}.audio-total-progress::-moz-progress-bar{background:#d1ad70;border-radius:99px}.audio-estimate{margin-top:7px;color:var(--reader-muted);font-size:10px}.audio-position,.audio-warning{margin-top:9px;color:var(--reader-muted);line-height:1.5}.audio-warning{color:#e5ad8e}
@media(max-width:600px){
 .book-audio{margin:10px 12px 8px;padding:12px}
 .audio-actions{gap:6px}
 .audio-actions button{font-size:10px}
 .audio-clock{align-items:flex-start;flex-direction:column;gap:4px}
 .book-audio :deep(.voice-choice-options){gap:7px}
 .book-audio :deep(.voice-choice-option){width:78px;min-height:48px;padding:5px 7px;gap:3px;font-size:10px}
 .book-audio :deep(.voice-choice-avatar){font-size:17px}
 .book-audio :deep(.voice-choice-check){top:4px;right:4px;width:11px;height:11px}
}
</style>
