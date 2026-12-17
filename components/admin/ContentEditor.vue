<script setup lang="ts">
import { Archive, ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, ChevronRight, Eye, FileText, Globe2, Info, LoaderCircle, Plus, Save, ShieldCheck, Trash2, X } from 'lucide-vue-next'
import { millionSlots } from '~/shared/millionStages'
import { contentSections, contentUrl, editorTemplates, editorRecord, prepareContent, type CmsKind } from '~/shared/cmsEditor'
import {galleryDefaultSlot,galleryIsSculpture,galleryWallPercent} from '~/utils/art/galleryLayout'
import {galleryEditorLayout,type GalleryEditorArtwork,type GalleryEditorSlot} from '~/utils/art/galleryEditorLayout'
import { cmsSpeechKinds } from '~/utils/cmsSpeech'
const props=defineProps<{record:any}>()
const emit=defineEmits(['close','saved','dirty','deleted'])
const {user}=useAuth()
const pendingUploads=useState('cms-pending-uploads',()=>0)
const deleteDialog=ref<HTMLDialogElement>(),deleteTitle=ref(''),deleting=ref(false),deleteError=ref('')
const savedTitle=computed(()=>String(props.record.title||''))
const form=ref<any>(editorRecord(props.record))
const changed=ref(false),step=ref(1),saving=ref(false),feedback=ref(''),error=ref(''),fieldErrors=ref<{path:string;label:string;message:string}[]>([])
const action=ref('save'),formElement=ref<HTMLFormElement>()
const section=computed(()=>contentSections.find(x=>x.kind===form.value.kind)!)
const dirty=computed(()=>pendingUploads.value>0||changed.value)
watch(form,()=>{changed.value=true},{deep:true,flush:'sync'})
watch(dirty,value=>emit('dirty',value),{immediate:true})
const kind=computed<CmsKind>(()=>form.value.kind)
const speechExportAvailable = computed(() => cmsSpeechKinds.some(value => value === kind.value))
const showSpeechExport = ref(false)
type ExistingArtist={creator:string;creatorInfo:string;creatorPortrait:string;creatorPortraitCredit:string;creatorPortraitSource:string}
const existingArtists=ref<ExistingArtist[]>([])
const occupiedGallerySlots=ref<GalleryEditorSlot[]>([])
const galleryLayoutLoaded=ref(false)
const galleryLayoutError=ref(false)
let artistTimer:ReturnType<typeof setTimeout>|undefined
let artistSearchVersion=0
const defaultArtworkSlot=computed(()=>galleryDefaultSlot(form.value.key))
const artworkSlot=computed<number|undefined>({
 get:()=>form.value.data.gallerySlot??defaultArtworkSlot.value,
 set:slot=>{form.value.data.gallerySlot=slot},
})
const galleryMap=computed(()=>galleryEditorLayout(occupiedGallerySlots.value,form.value.key,artworkSlot.value))
async function loadWallArtworks(keys:string[]){
 const result=await $fetch<{artworks:GalleryEditorArtwork[]}>('/api/admin/art-layout',{query:{keys}})
 return result.artworks
}
const artworkDefaultPercent=computed(()=>galleryWallPercent({
 id:form.value.key,displaySize:form.value.data.displaySize,
}))
async function loadGalleryLayout(){
 try{
  const result=await $fetch<{occupied:GalleryEditorSlot[]}>('/api/admin/art-layout')
  occupiedGallerySlots.value=result.occupied
  galleryLayoutLoaded.value=true
  galleryLayoutError.value=false
 }
 catch{galleryLayoutError.value=true}
}
function chooseArtist(artist:ExistingArtist){
 Object.assign(form.value.data,{creator:artist.creator,creatorInfo:artist.creatorInfo,creatorPortrait:artist.creatorPortrait,creatorPortraitCredit:artist.creatorPortraitCredit,creatorPortraitSource:artist.creatorPortraitSource})
 existingArtists.value=[]
}
watch(()=>form.value.data.creator,(name:string)=>{
 if(kind.value!=='ARTWORK')return
 clearTimeout(artistTimer)
 const version=++artistSearchVersion
 existingArtists.value=[]
 if(name?.trim().length<2)return
 artistTimer=setTimeout(async()=>{
  try{const response=await $fetch<{items:ExistingArtist[]}>('/api/admin/artists',{query:{q:name.trim()}});if(version===artistSearchVersion)existingArtists.value=response.items}
  catch{if(version===artistSearchVersion)existingArtists.value=[]}
 },250)
})
onMounted(()=>{if(kind.value==='ARTWORK')loadGalleryLayout()})
onUnmounted(()=>{clearTimeout(artistTimer);artistSearchVersion++})
const rootTitleLabel=computed(()=>kind.value==='PERSON'||kind.value==='AUTHOR'?'Անուն, ազգանուն':kind.value==='CATEGORY'?'Բաժնի անվանում':kind.value==='MONUMENT'?'Հուշարձանի անվանում':kind.value==='GAME'?(form.value.data.mode==='genius'?'Պնդումը':'Հարցը'):'Վերնագիր')
const rootTitlePlaceholder=computed(()=>({ARTICLE:'Օրինակ՝ Ինչպե՞ս են առաջանում ամպերը',FACT:'Օրինակ՝ Հետաքրքիր փաստ ջրի մասին',PERSON:'Օրինակ՝ Անուն Ազգանուն',CATEGORY:'Օրինակ՝ Աշխարհագրություն',GAME:'Գրիր ամբողջական հարցը…'} as Record<string,string>)[kind.value]||'Գրիր հասկանալի և հակիրճ անվանում')
const hiddenKeys=computed(()=>['id','slug',...(kind.value==='BOOK'?['source','textLicense','coverCredit','coverSource','coverLicense','edition','rightsConfirmed','audioRecordings','audioChapters']:[]),...(kind.value==='ARTWORK'?['room','creator','gallerySlot','displaySize','wallPercent','creatorPortraitCredit','creatorPortraitSource']:[]),...(kind.value==='CATEGORY'?['img','cardVideoPoster']:[]),...(['PERSON','AUTHOR','CATEGORY','MONUMENT'].includes(kind.value)?['name']:[]),...(['GEO_ENTRY','GEO_CATEGORY','BOOK','ARTICLE','FACT','EVENT','WORK','ARTWORK','PAGE','VIDEO','SETTING'].includes(kind.value)?['title']:[]),...(kind.value==='GAME'?['mode','question','statement','slot','variant','stage']:[]),...(kind.value==='PERSON'?['audioRecordings','portraitTitle','portraitLanguage','portraitFrame','portraitOriginal','portraitCredit','biographyDocument','workInformation']:[])])
const requiredFields=computed(()=>({GEO_ENTRY:['area','category','detail','source',...(form.value.data.area==='world-facts'?['answer']:form.value.data.area==='records'?['measure','location']:[])],GEO_CATEGORY:['area'],BOOK:['author','topic','description',...(form.value.data.editionUrl?'editionUrl':'text')],ARTWORK:['creator','creatorInfo','date','medium','description','image'],ARTICLE:['subject','answer','detail'],FACT:['category','text'],PERSON:['years','role','bio'],EVENT:['year','era'],GAME:['explanation'],MONUMENT:['personId','city','location','name','url'],WORK:['personId','description'],PAGE:['text'],VIDEO:['url'],SETTING:['text']} as Record<string,string[]>)[kind.value]||[])
const optionalFields=computed(()=>{
 const definitions:Record<string,{key:string;label:string;value:any}[]>={
 ARTICLE:[{key:'image',label:'Հոդվածի նկար',value:''},{key:'source',label:'Տեղեկության աղբյուր',value:{name:'',url:''}}],
 CATEGORY:[{key:'image',label:'Բաժնի նկար',value:''},{key:'cardVideo',label:'Բաժնի քարտի տեսանյութ',value:''}],
 FACT:[{key:'source',label:'Տեղեկության աղբյուր',value:{name:'',url:''}}],
 PERSON:[{key:'source',label:'Տեղեկության աղբյուր',value:{name:'',url:''}}],
 MONUMENT:[{key:'openedYear',label:'Բացման տարի',value:undefined},{key:'openedDate',label:'Բացման ամսաթիվ',value:''},{key:'installedYear',label:'Տեղադրման տարի',value:undefined},{key:'sculptor',label:'Քանդակագործ',value:''},{key:'architect',label:'Ճարտարապետ',value:''}],
 }
 return (definitions[kind.value]||[]).filter(x=>!Object.prototype.hasOwnProperty.call(form.value.data,x.key))
})
const preview=computed(()=>prepareContent(form.value))
const previewText=computed(()=>{const d=preview.value.data;const value=d.detail||d.text||d.bio||d.description||d.explanation||d.details?.intro||'';return kind.value==='BOOK'?String(value).slice(0,900)+(String(value).length>900?'…':''):value})
const previewImage=computed(()=>{const d=preview.value.data;return d.cover||d.portrait||d.preview||(typeof d.image==='string'?d.image:d.image?.src)||''})
const link=computed(()=>form.value.id?contentUrl(form.value):'')
const statusLabels:Record<string,string>={DRAFT:'Սևագիր',PUBLISHED:'Հրապարակված',ARCHIVED:'Արխիվացված'}
function setGameMode(event:Event){const mode=(event.target as HTMLSelectElement).value;if(form.value.data.mode===mode)return;if((form.value.data.answers?.some((x:string)=>x.trim())||form.value.data.explanation)&&!confirm('Խաղի տեսակը փոխելիս պատասխանների դաշտերը կփոխարինվեն։ Շարունակե՞լ։')){(event.target as HTMLSelectElement).value=form.value.data.mode;return}form.value.data=mode==='genius'?{mode,difficulty:form.value.data.difficulty||'easy',statement:'',correct:true,explanation:'',topic:''}:{...structuredClone(editorTemplates.GAME),mode,difficulty:form.value.data.difficulty||'easy'}}
function setDestination(event:Event){const value=(event.target as HTMLSelectElement).value;form.value.key=value==='custom'?`page-${crypto.randomUUID().slice(0,8)}`:value}
function addOptional(item:{key:string;value:any}){form.value.data[item.key]=item.value===undefined?undefined:structuredClone(item.value)}
function next(){if(!formElement.value?.reportValidity())return;step.value=2;error.value='';feedback.value='';window.scrollTo({top:100,behavior:'smooth'})}
async function save(){
 if(pendingUploads.value)return
 if(!formElement.value?.reportValidity())return
 if(action.value==='archive'&&!confirm('Նյութը կհեռացվի կայքից, բայց կպահպանվի CMS-ում։ Արխիվացնե՞լ։'))return
 saving.value=true;error.value='';feedback.value='';fieldErrors.value=[]
 try{
  const payload=prepareContent(form.value)
  const request={...payload,action:action.value}
  const json=JSON.stringify(request)
  const largeBook=kind.value==='BOOK'&&new TextEncoder().encode(json).length>500_000&&typeof CompressionStream!=='undefined'
  const body=largeBook?await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'))).blob():request
  const record=await $fetch<any>('/api/admin/content',{method:form.value.id?'PUT':'POST',query:form.value.id?{id:form.value.id}:{},body,headers:largeBook?{'content-type':'application/octet-stream','x-factum-payload':'gzip-json'}:{}})
  form.value=record;changed.value=false
  if(kind.value==='ARTWORK')await loadGalleryLayout()
  feedback.value=action.value==='publish'?'Նյութը հրապարակված է։ Կայքում փոփոխությունը կարող է երևալ մինչև 30 վայրկյանում։':action.value==='archive'?'Նյութը տեղափոխված է արխիվ և այլևս չի երևում կայքում։':'Սևագիրը պահպանված է։ Այն կարող ես շարունակել խմբագրել ավելի ուշ։'
  emit('saved',record)
 }catch(e:any){error.value=e.data?.statusMessage||e.data?.message||(e.statusCode===413?'Գրքի տվյալները չափազանց մեծ են փոխանցելու համար։':e.message||'Չհաջողվեց պահպանել։ Ստուգիր կապը և փորձիր կրկին։');fieldErrors.value=e.data?.data?.fields||[];if(fieldErrors.value.length)step.value=1}finally{saving.value=false}
}
function openDelete(){deleteTitle.value='';deleteError.value='';deleteDialog.value?.showModal()}
async function permanentlyDelete(){
 if(deleting.value||deleteTitle.value!==savedTitle.value)return
 deleting.value=true;deleteError.value=''
 try{
  await $fetch('/api/admin/content',{method:'DELETE',query:{id:form.value.id,permanent:'true'},body:{title:deleteTitle.value,version:props.record.version}})
  emit('dirty',false);deleteDialog.value?.close();emit('deleted')
 }catch(e:any){deleteError.value=e.data?.statusMessage||'Չհաջողվեց ջնջել։ Փորձիր կրկին։'}finally{deleting.value=false}
}
function submit(actionName:string){action.value=actionName;formElement.value?.requestSubmit()}
</script>
<template>
  <section class="content-editor">
    <header class="editor-heading"><button type="button" class="back-button" :disabled="saving||pendingUploads>0" @click="emit('close')"><ArrowLeft :size="16"/>Վերադառնալ ցանկին</button><div class="editor-state"><span v-if="dirty" class="unsaved"><span/>Չպահպանված փոփոխություններ</span><span v-else-if="form.id" class="saved"><Check :size="14"/>Պահպանված է</span></div></header>
    <div class="editor-title-row"><div><p class="editor-eyebrow">{{section.label}}</p><h1>{{form.id?'Խմբագրել նյութը':`Ավելացնել ${section.singular}`}}</h1></div><span class="status-badge" :class="form.status?.toLowerCase()">{{statusLabels[form.status]||'Նոր նյութ'}}</span></div>
    <div class="editor-steps"><button type="button" :class="{active:step===1}" @click="step=1"><span>1</span><div><strong>Լրացրու նյութը</strong><small>Տեքստ, բաժին և նկարներ</small></div></button><ChevronRight :size="17"/><button type="button" :class="{active:step===2}" @click="next"><span>2</span><div><strong>Ստուգիր և հրապարակիր</strong><small>Նախադիտում և վերջնական ստուգում</small></div></button></div>
    <p v-if="feedback" class="editor-feedback" role="status"><CheckCircle2 :size="20"/><span>{{feedback}} <a v-if="form.status!=='ARCHIVED'&&(form.publishedAt||form.publishedData)&&link" :href="link" target="_blank" rel="noopener">Դիտել կայքում ↗</a></span></p>
    <div v-if="error" class="editor-error" role="alert"><strong>{{error}}</strong><ul v-if="fieldErrors.length"><li v-for="item in fieldErrors" :key="item.path">{{item.label}} · {{item.message}}</li></ul><button v-if="fieldErrors.length" type="button" @click="step=1">Վերադառնալ դաշտերին</button></div>
    <form ref="formElement" class="editor-layout" @submit.prevent="save">
      <div class="editor-main">
        <div v-show="step===1" class="editor-fields">
          <section class="editor-panel"><div class="panel-heading"><span class="panel-number">01</span><div><h2>Հիմնական տեղեկություններ</h2><p>Աստղանիշով դաշտերն անհրաժեշտ են նյութը լրացնելու համար։</p></div></div>
            <div v-if="kind==='GAME'" class="editor-field"><label for="editor-game">Ո՞ր խաղի համար է հարցը</label><select id="editor-game" :value="form.data.mode" @change="setGameMode"><option value="million">Միլիոնատեր</option><option value="genius">Ճիշտ / սխալ</option><option value="logic">Տրամաբանություն</option></select></div>
            <div v-if="kind==='GAME'&&form.data.mode==='million'" class="editor-field"><label for="million-slot">Ո՞ր հարցի բանկում ավելացնել <span>*</span></label><select id="million-slot" v-model="form.data.slot" required><option v-for="slot in millionSlots" :key="slot.value" :value="slot.value">{{slot.label}}</option></select><p>Այս հարցը կընտրվի միայն նշված հարցահամարի համար։ Նույն բանկում կարող ես ավելացնել բազմաթիվ հարցեր։ «Փոխել հարցը» օգնությունն էլ կընտրի նույն բանկից։</p></div><div class="editor-field"><label for="editor-title">{{rootTitleLabel}} <span>*</span></label><textarea v-if="kind==='GAME'" id="editor-title" v-model="form.title" rows="3" required maxlength="500" :placeholder="rootTitlePlaceholder"/><input v-else id="editor-title" v-model="form.title" required maxlength="500" :placeholder="rootTitlePlaceholder"></div>
            <div v-if="kind==='PAGE'" class="editor-field"><label for="page-destination">Որտե՞ղ ցուցադրել</label><select id="page-destination" :value="['about','support'].includes(form.key)?form.key:'custom'" :disabled="!!form.id" @change="setDestination"><option value="about">«Մեր մասին» էջում</option><option value="support">«Աջակցիր COGNITIO-ին» էջում</option><option value="custom">Առանձին նոր էջ</option></select></div>
            <div v-if="kind==='SETTING'&&!form.id" class="editor-field"><label for="setting-destination">Որտե՞ղ օգտագործել տեքստը</label><select id="setting-destination" v-model="form.key"><option value="footer">Կայքի ներքևի ստորագրություն</option></select><p>Այս տեքստը կերևա կայքի բոլոր էջերի ներքևում։</p></div>
          </section>
          <LazyAdminBookRecordingField v-if="kind === 'PERSON'" v-model="form.data.audioRecordings" :biography="{ title: form.title, data: form.data }" :disabled="saving" />
          <section class="editor-panel"><div class="panel-heading"><span class="panel-number">02</span><div><h2>Նյութի բովանդակությունը</h2><p>Լրացրու տեքստը, ընտրիր համապատասխան թեման և ավելացրու նկար։</p></div></div>
            <div v-if="kind==='ARTWORK'" class="artwork-settings">
              <div class="artwork-setting"><label for="artwork-creator">Նկարի հեղինակ <span>*</span></label><input id="artwork-creator" v-model="form.data.creator" required maxlength="5000" autocomplete="off" placeholder="Գրիր կամ ընտրիր արդեն օգտագործված հեղինակին"><div v-if="existingArtists.length" class="artist-suggestions"><button v-for="artist in existingArtists" :key="artist.creator" type="button" @click="chooseArtist(artist)">{{artist.creator}} <small>Օգտագործել պահպանված դիմանկարն ու տվյալները</small></button></div><p>Ընտրիր արդեն օգտագործված հեղինակին՝ դիմանկարը և նրա մասին տեղեկությունը կրկին չլրացնելու համար։</p></div>
              <div v-if="!galleryIsSculpture(form.key)" class="artwork-setting">
                <label for="artwork-size">Պատի լայնության տոկոսը</label>
                <input id="artwork-size" v-model.number="form.data.wallPercent" type="number" min="1" max="100" step="1" :placeholder="String(artworkDefaultPercent)" aria-describedby="artwork-size-hint">
                <p id="artwork-size-hint">Օրինակ՝ 40 նշանակում է պատի հասանելի լայնության մինչև 40%։ Եթե նույն պատի նկարները միասին չեն տեղավորվում, դրանք համաչափ փոքրանում են։</p>
              </div>
              <div v-if="!galleryIsSculpture(form.key)" class="artwork-setting">
                <strong class="artwork-placement-heading">Պատը 3D սրահում</strong>
                <LazyAdminGalleryWallPicker v-if="galleryLayoutLoaded" v-model="artworkSlot" :rooms="galleryMap.rooms" :walls="galleryMap.walls" :image="form.data.image" :wall-percent="Number(form.data.wallPercent)||artworkDefaultPercent" :load-artworks="loadWallArtworks"/>
                <p v-else-if="!galleryLayoutError" role="status">Բեռնվում է սրահների քարտեզը…</p>
                <label for="artwork-slot">Պատերի ամբողջ ցանկը</label>
                <select id="artwork-slot" v-model="artworkSlot">
                  <option v-if="defaultArtworkSlot===undefined" :value="undefined">Ավտոմատ ընտրել ազատ տեղով պատը</option>
                  <option v-for="wall in galleryLayoutLoaded?galleryMap.walls:[]" :key="wall.slot" :value="wall.slot" :disabled="!wall.available">{{wall.label}}{{wall.available?'':' · ազատ տեղ չկա'}}</option>
                  <option v-if="!galleryLayoutLoaded&&artworkSlot!==undefined" :value="artworkSlot">Պահպանված պատը</option>
                </select>
                <p v-if="galleryLayoutError" class="artwork-setting-error">Պատերի ցանկը չբեռնվեց։ Փորձիր նորից էջը բացել։</p>
              </div>
            </div>
            <AdminFields v-model="form.data" :kind="kind" :hidden-keys="hiddenKeys" :required-fields="requiredFields" :disabled-fields="form.id?['index','personId',...(kind==='GEO_CATEGORY'?['area']:[])]:[]"/><div v-if="optionalFields.length" class="optional-fields"><p>Կարող ես նաև ավելացնել</p><button v-for="item in optionalFields" :key="item.key" type="button" @click="addOptional(item)"><Plus :size="14"/>{{item.label}}</button></div></section>
          <section v-if="kind==='ARTICLE'" class="editor-panel"><div class="panel-heading"><span class="panel-number">03</span><div><h2>Հեղինակ</h2><p>Լրացրու, եթե ցանկանում ես նշել նյութի հեղինակին։</p></div></div><AdminReferenceField v-model="form.authorId" kind="AUTHOR" value-key="id" placeholder="Առանց նշված հեղինակի"/></section>
          <LazyAdminBookRecordingField v-if="kind === 'BOOK' && !form.data.editionUrl" v-model="form.data.audioRecordings" />
          <LazyAdminBookAudioChapters v-if="kind === 'BOOK' && !form.data.editionUrl" v-model="form.data.audioChapters" :book-text="form.data.text" />
          <details v-if="speechExportAvailable" class="technical-details" @toggle="showSpeechExport ||= ($event.target as HTMLDetailsElement).open">
            <summary>Պատրաստել ձայնային ընթերցում (MP3)</summary>
            <LazyAdminSpeechExport v-if="showSpeechExport" :kind="kind" :title="form.title" :data="form.data" />
          </details>
          <details class="technical-details"><summary>Լրացուցիչ կարգավորումներ</summary><div><label>Նյութի հասցեի նշում<input v-model="form.key" :disabled="!!form.id||kind==='EVENT'||kind==='WORK'" maxlength="200" required></label><p>Ստեղծվում է ինքնաշխատ։ Փոփոխելը պարտադիր չէ։ Գործող նյութի հասցեն չի փոխվում, որպեսզի հին հղումները պահպանվեն։</p><label>Ներքին ամփոփում<textarea v-model="form.summary" rows="2" maxlength="5000"/></label><p>Սա խմբագրի նշումն է․ հանրային տեքստը լրացրու հիմնական բովանդակության դաշտերում։</p></div></details>
        </div>
        <section v-if="step===2" class="editor-panel preview-panel"><div class="panel-heading"><span class="panel-number"><Eye :size="19"/></span><div><h2>Նախադիտում</h2><p>Ստուգիր բովանդակությունը։ Այստեղ ներկայացված է ընդհանուր նախադիտում․ կայքի իրական էջի դասավորությունը կարող է տարբերվել։</p></div></div><article class="article-preview"><p class="preview-label">COGNITIO · {{section.label}}</p><PersonPortrait v-if="kind==='PERSON' && previewImage" :person="preview.data" /><img v-else-if="previewImage" :src="previewImage" :alt="form.title" loading="lazy"><h2>{{form.title||'Նյութի վերնագիրը'}}</h2><p v-if="kind==='GEO_ENTRY'&&preview.data.measure" class="preview-lead">{{preview.data.measure}} · {{preview.data.location}}</p><p v-if="preview.data.answer" class="preview-lead">{{preview.data.answer}}</p><p class="preview-text">{{previewText||'Այստեղ կհայտնվի քո լրացրած տեքստը։'}}</p><section v-for="(block,i) in preview.data.sections||preview.data.biographySections||preview.data.details?.sections||[]" :key="i"><h3>{{block.title||block.heading}}</h3><p>{{block.text||block.body}}</p></section><p v-if="preview.data.example" class="preview-example"><strong>Օրինակ</strong>{{preview.data.example}}</p><ul v-if="preview.data.answers"><li v-for="(answer,i) in preview.data.answers" :key="i" :class="{correct:preview.data.correct===i}"><Check v-if="preview.data.correct===i" :size="16"/>{{answer||`Տարբերակ ${i+1}`}}</li></ul><p v-if="typeof preview.data.correct==='boolean'">Ճիշտ պատասխանը՝ {{preview.data.correct?'Ճիշտ է':'Սխալ է'}}</p><a v-if="preview.data.source?.url" :href="preview.data.source.url" target="_blank" rel="noopener noreferrer">Աղբյուր՝ {{preview.data.source.name||preview.data.source.url}} ↗</a></article><button type="button" class="editor-secondary" @click="step=1"><ArrowLeft :size="15"/>Վերադառնալ խմբագրմանը</button></section>
      </div>
      <aside class="editor-sidebar">
        <section class="editor-panel publish-panel"><div class="publish-icon"><Globe2 :size="23"/></div><h2>Պատրա՞ստ է քո նյութը</h2><p>Պահպանիր որպես սևագիր կամ նախադիտումից հետո հրապարակիր կայքում։</p><div class="publish-checklist"><span><Check :size="14"/>Ստուգիր անվանումն ու տեքստը</span><span><Check :size="14"/>Համոզվիր, որ աղբյուրը ճիշտ է</span><span><Check :size="14"/>Ստուգիր նկարի օգտագործման իրավունքը</span></div><button v-if="step===1" type="button" class="editor-primary" :disabled="saving||pendingUploads>0" @click="next"><Eye :size="17"/>Նախադիտել նյութը<ArrowRight :size="16"/></button><button v-else type="button" class="editor-primary" :disabled="saving||pendingUploads>0" @click="submit('publish')"><LoaderCircle v-if="saving" class="spinning" :size="17"/><Globe2 v-else :size="17"/>{{saving?'Պահպանվում է…':'Հրապարակել կայքում'}}</button><button type="button" class="editor-secondary" :disabled="saving||pendingUploads>0" @click="submit('save')"><Save :size="16"/>Պահպանել սևագիր</button><a v-if="form.status!=='ARCHIVED'&&(form.publishedAt||form.publishedData)&&link" class="view-live" :href="link" target="_blank" rel="noopener">Դիտել հրապարակված էջը ↗</a><button v-if="form.id&&form.status!=='ARCHIVED'" type="button" class="archive-button" :disabled="saving||pendingUploads>0" @click="submit('archive')"><Archive :size="14"/>Տեղափոխել արխիվ</button><button v-if="form.id&&user?.role==='ADMIN'" type="button" class="permanent-delete-button" :disabled="saving||pendingUploads>0" @click="openDelete"><Trash2 :size="14"/>Ջնջել անվերադարձ</button><p class="publish-footnote"><ShieldCheck :size="14"/>Սևագիրը չի ցուցադրվում այցելուներին։ Հրապարակված նյութի փոփոխությունները տեսանելի կդառնան նորից հրապարակելուց հետո։</p></section>
        <section v-if="kind==='PERSON'||kind==='MONUMENT'" class="editor-note"><Info :size="18"/><div><h3>Ստուգված տեղեկություններ</h3><p>Կենսագրություն կամ դիմանկար ավելացնելիս ստուգիր նաև այդ մարդուն նվիրված հուշարձանները։ Յուրաքանչյուր հուշարձանի համար նշիր աղբյուրը, իրական վայրի լուսանկարը և նկարի արտոնագիրը։ Անորոշ տարեթիվ կամ հեղինակ մի լրացրու։</p></div></section>
        <section v-if="kind==='WORK'" class="editor-note"><Info :size="18"/><div><h3>Պահպանիր հերթականությունը</h3><p>Սկզբում մարդու էջում ավելացրու ստեղծագործության անվանումը։ Այստեղ լրացրու նույն անվանումը և դրա համարը։ Գործող ստեղծագործությունների տեղերը մի փոխիր։</p></div></section>
        <section v-if="kind==='GAME'" class="editor-note"><Info :size="18"/><div><h3>Հարցերի քանակը</h3><p>Միլիոնատերի յուրաքանչյուր բարդության համար պետք է առնվազն 30 հրապարակված հարց, մյուս երկու խաղերի համար՝ առնվազն 10։</p></div></section>
      </aside>
    </form>
    <dialog ref="deleteDialog" class="delete-dialog" aria-labelledby="permanent-delete-title" @cancel="deleting&&$event.preventDefault()">
      <form @submit.prevent="permanentlyDelete">
        <span class="delete-symbol"><Trash2 :size="24"/></span>
        <h2 id="permanent-delete-title">Ջնջե՞լ նյութն անվերադարձ</h2>
        <p>Նյութը, դրա սևագիրն ու հրապարակված տարբերակը ամբողջությամբ կհեռացվեն բազայից։ CMS-ից վերականգնել հնարավոր չի լինի։ Նկարի ֆայլերն ու առանձին կապված նյութերը չեն ջնջվի։</p>
        <label for="permanent-delete-confirm">Հաստատելու համար գրիր նյութի ամբողջական անվանումը․<strong>{{savedTitle}}</strong></label>
        <input id="permanent-delete-confirm" v-model="deleteTitle" autofocus required autocomplete="off" :disabled="deleting" :placeholder="savedTitle">
        <p v-if="deleteError" class="delete-error" role="alert">{{deleteError}}</p>
        <div class="delete-dialog-actions"><button type="button" class="editor-secondary" :disabled="deleting" @click="deleteDialog?.close()">Չեղարկել</button><button type="submit" class="delete-confirm" :disabled="deleting||deleteTitle!==savedTitle"><LoaderCircle v-if="deleting" :size="15" class="spinning"/><Trash2 v-else :size="15"/>{{deleting?'Ջնջվում է…':'Ջնջել անվերադարձ'}}</button></div>
      </form>
    </dialog>
  </section>
</template>
<style scoped>
.content-editor{min-width:0}.editor-heading,.editor-title-row{display:flex;align-items:center;justify-content:space-between;gap:16px}.editor-heading{margin-bottom:25px}.back-button{display:flex;align-items:center;gap:8px;color:#9fb2cc;font-size:11px}.editor-state{font-size:10px}.unsaved,.saved{display:flex;align-items:center;gap:6px}.unsaved{color:#e6c686}.unsaved>span{width:5px;height:5px;background:currentColor;border-radius:50%}.saved{color:#89bca6}.editor-eyebrow{font-size:10px;color:#d9b879;margin-bottom:7px}.editor-title-row h1{font-size:clamp(23px,2.5vw,31px);font-weight:800;line-height:1.5}.status-badge{padding:6px 11px;border:1px solid #d6b57540;border-radius:30px;background:#d6b57509;color:#dfc28e;font-size:10px;white-space:nowrap}.status-badge.published{color:#96d3b7;border-color:#77bd9b40;background:#77bd9b0a}.status-badge.archived{color:#9cacc2;border-color:#526882}.editor-steps{display:flex;align-items:center;gap:18px;margin:26px 0 24px;padding:17px 21px;border:1px solid #2a405b;background:#0c1b2e;border-radius:13px}.editor-steps>svg{color:#506886;flex-shrink:0}.editor-steps>button{display:flex;align-items:center;gap:12px;text-align:left;flex:1}.editor-steps button>span{display:grid;place-items:center;width:30px;height:30px;border:1px solid #344b66;border-radius:50%;font-size:12px;color:#7e95b3;flex-shrink:0}.editor-steps strong{font-size:11px;color:#91a5c0;display:block}.editor-steps small{font-size:9px;color:#687f9f;display:block;margin-top:5px}.editor-steps .active>span{color:#1a2639;background:#e7c789;border-color:#e7c789}.editor-steps .active strong{color:#f0d6a3}.editor-layout{display:grid;grid-template-columns:minmax(0,1fr) 285px;gap:22px;align-items:start}.editor-fields{display:grid;gap:20px}.editor-panel{padding:25px;border:1px solid #2b415c;border-radius:16px;background:linear-gradient(135deg,#101f33,#0a1729)}.panel-heading{display:flex;gap:12px;margin-bottom:25px}.panel-number{display:grid;place-items:center;width:32px;height:32px;background:#e4bd7010;border:1px solid #e4bd7029;border-radius:9px;color:#e4bd70;font-size:11px;flex-shrink:0}.panel-heading h2{font-size:14px;font-weight:750;line-height:1.5}.panel-heading p{font-size:10px;color:#869dbb;line-height:1.9;margin-top:6px}.editor-field{display:grid;gap:9px;margin-bottom:20px}.editor-field:last-child{margin-bottom:0}.editor-field>label,.technical-details label{font-size:12px;color:#d9e4f3;font-weight:600}.editor-field label>span{color:#e7c789}.editor-field input,.editor-field textarea,.editor-field select,.technical-details input,.technical-details textarea{width:100%;min-width:0;border:1px solid #304661;background:#071426;border-radius:10px;padding:13px 14px;color:#edf3fc;font:inherit;font-size:13px;line-height:1.8}.editor-field input:focus,.editor-field textarea:focus,.editor-field select:focus{outline:2px solid #e7c78944;border-color:#b6a17e;outline-offset:2px}.editor-field :disabled{opacity:.55}.editor-field input::placeholder,.editor-field textarea::placeholder{color:#627b9b;font-size:12px}.editor-field p{font-size:11px;color:#8da2be;line-height:1.9}.optional-fields{border-top:1px solid #2b415c;padding-top:20px;margin-top:25px;display:flex;flex-wrap:wrap;gap:9px}.optional-fields p{flex-basis:100%;font-size:10px;color:#8298b6;margin-bottom:4px}.optional-fields button{display:flex;align-items:center;gap:6px;padding:8px 10px;border:1px solid #3b4f69;border-radius:8px;font-size:10px;color:#c9d5e6}.technical-details{border:1px solid #283c54;border-radius:12px;padding:17px;color:#849ab6;font-size:11px}.technical-details summary{cursor:pointer}.technical-details>div{display:grid;gap:14px;margin-top:18px}.technical-details label{display:grid;gap:8px}.technical-details p{font-size:10px;line-height:1.9}.editor-sidebar{position:sticky;top:20px;display:grid;gap:18px}.publish-panel{padding:23px}.publish-icon{display:grid;place-items:center;width:46px;height:46px;border:1px solid #e3c18433;background:#e3c1840a;border-radius:13px;color:#e6c88c;margin-bottom:17px}.publish-panel h2{font-size:16px;font-weight:750;line-height:1.6}.publish-panel>p{font-size:11px;color:#8fa5c0;line-height:2;margin-top:10px}.publish-checklist{display:grid;gap:10px;margin:20px 0 25px;font-size:10px;color:#a0b2c9}.publish-checklist>span{display:flex;gap:7px;align-items:flex-start;line-height:1.8}.publish-checklist svg{flex-shrink:0;color:#b99f72;margin-top:2px}.editor-primary,.editor-secondary{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:13px 9px;border-radius:10px;font-size:11px;font-weight:700;line-height:1.7}.editor-primary{background:linear-gradient(110deg,#f1d6a1,#e5b45b);color:#172237;border:1px solid #efd29b;box-shadow:0 5px 17px #e5b45b12}.editor-secondary{border:1px solid #3a506c;background:#122238;color:#c1cfe0;margin-top:10px}.view-live{display:block;color:#e4c486;font-size:10px;text-align:center;padding:17px 0 6px}.archive-button{display:flex;gap:6px;align-items:center;justify-content:center;width:100%;font-size:10px;color:#92a2ba;margin-top:18px}.publish-panel>.publish-footnote{display:flex;gap:7px;font-size:9px;line-height:2.1;border-top:1px solid #2a3f58;padding-top:17px;margin-top:21px;color:#6f87a7}.publish-footnote svg{flex-shrink:0;margin-top:3px}.editor-note{display:flex;gap:10px;padding:17px;border:1px solid #b5986533;background:#b5986507;border-radius:13px}.editor-note>svg{color:#c4aa7d;flex-shrink:0}.editor-note h3{font-size:11px;color:#cfbc98;margin-bottom:7px}.editor-note p{font-size:10px;line-height:2;color:#8fa1bc}.editor-feedback{display:flex;align-items:flex-start;gap:10px;padding:17px 19px;border:1px solid #71b38e44;background:#71b38e0a;color:#a0d2b8;border-radius:12px;font-size:12px;line-height:1.9;margin-bottom:20px}.editor-feedback>svg{flex-shrink:0;margin-top:1px}.editor-feedback a{display:block;text-decoration:underline;margin-top:6px}.editor-error{padding:17px 19px;border:1px solid #e7979144;background:#e797910a;color:#edb1ab;border-radius:12px;font-size:12px;line-height:2;margin-bottom:20px}.editor-error ul{padding-left:20px;list-style:disc}.editor-error button{text-decoration:underline;margin-top:8px}.article-preview{padding:12px 0 20px}.preview-label{font-size:10px;letter-spacing:1px;color:#d6b77d;margin-bottom:19px}.article-preview>img{width:100%;max-height:280px;object-fit:contain;background:#071426;border-radius:13px;margin-bottom:24px}.article-preview>h2{font-size:27px;font-weight:800;line-height:1.6;margin-bottom:20px;overflow-wrap:anywhere}.preview-lead{font-size:15px;line-height:2.1;color:#d9c49e;margin-bottom:18px}.preview-text,.article-preview section p{font-size:13px;color:#b2c1d6;white-space:pre-wrap;line-height:2.2;overflow-wrap:anywhere}.article-preview section h3{font-size:16px;font-weight:750;margin:23px 0 10px}.preview-example{display:grid;gap:7px;padding:18px;margin-top:20px;border-left:2px solid #bd9d65;background:#e4c18408;font-size:12px;line-height:2;color:#aabbd1;white-space:pre-wrap}.preview-example strong{color:#e3c68f}.article-preview ul{display:grid;gap:10px;margin-top:20px}.article-preview li{display:flex;align-items:center;gap:9px;padding:12px;border:1px solid #304661;border-radius:9px;font-size:12px}.article-preview li.correct{color:#a6dbbe;border-color:#8bb69a66}.article-preview>a{display:block;font-size:11px;color:#e3c68f;margin-top:22px;overflow-wrap:anywhere}button:disabled{opacity:.5;cursor:wait}.spinning{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}@media(max-width:1100px){.editor-layout{grid-template-columns:minmax(0,1fr) 260px;gap:16px}.editor-panel{padding:20px}.editor-steps{padding:15px}.editor-steps small{display:none}}@media(max-width:850px){.editor-layout{grid-template-columns:1fr}.editor-sidebar{position:static}.publish-checklist{grid-template-columns:1fr}.editor-steps{gap:10px}.editor-steps strong{font-size:10px}.editor-steps button>span{width:27px;height:27px}.editor-heading{flex-wrap:wrap}.editor-title-row{align-items:flex-start}.editor-title-row h1{font-size:24px}.editor-state{font-size:9px}.article-preview>h2{font-size:23px}}@media(prefers-reduced-motion:reduce){.spinning{animation:none}}

.permanent-delete-button{display:flex;align-items:center;justify-content:center;gap:7px;color:#d99591;font-size:10px;padding:13px 10px;border:1px solid #c7776f33;border-radius:9px;margin-top:14px;width:100%}.permanent-delete-button:hover{background:#c7776f0d;border-color:#c7776f66}.delete-dialog{width:calc(100vw - 36px);max-width:530px;padding:30px;border:1px solid #8b5b5e;border-radius:20px;background:#101e31;color:#e2e9f4}.delete-dialog::backdrop{background:#020917c9;backdrop-filter:blur(5px)}.delete-symbol{display:grid;place-items:center;width:54px;height:54px;border-radius:15px;background:#c7776f12;border:1px solid #c7776f44;color:#df9b94;margin-bottom:22px}.delete-dialog h2{font-size:20px;font-weight:750;line-height:1.7}.delete-dialog p{font-size:11px;line-height:2.1;color:#97a8c0;margin-top:14px}.delete-dialog label{display:block;margin-top:23px;font-size:11px;line-height:1.9;color:#b7c6db}.delete-dialog strong{display:block;margin:10px 0;color:#e6c58f;font-weight:600;overflow-wrap:anywhere}.delete-dialog input{width:100%;border:1px solid #52617b;border-radius:9px;background:#081325;padding:12px;color:#edf2f8;font-size:12px}.delete-dialog input:focus{outline:2px solid #dfba7c;outline-offset:2px}.delete-dialog-actions{display:flex;justify-content:flex-end;gap:13px;margin-top:24px}.delete-confirm{display:flex;align-items:center;justify-content:center;gap:7px;font-size:11px;padding:12px 15px;background:#9d4547;border:1px solid #c7776f;border-radius:9px;color:#fff}.delete-confirm:disabled{opacity:.4;cursor:not-allowed}.delete-dialog .delete-error{color:#edaaa3}.delete-dialog .editor-secondary{margin:0;width:auto;padding:12px 15px}@media(max-width:480px){.delete-dialog{padding:23px}.delete-dialog-actions{flex-direction:column-reverse}.delete-dialog-actions button{width:100%}}
.artwork-settings{display:grid;gap:18px;margin-bottom:26px;padding:18px;border:1px solid #3b526d;border-radius:12px;background:#0b1b2e}.artwork-setting{display:grid;gap:8px}.artwork-setting>label{color:#dce6f3;font-size:12px;font-weight:650}.artwork-setting>label span{color:#ebc986}.artwork-setting>input,.artwork-setting>select{width:100%;min-width:0;padding:12px 14px;background:#071426;border:1px solid #304661;border-radius:10px;color:#edf3fc;font:inherit;font-size:13px}.artwork-setting :is(input,select):focus{outline:2px solid #ebc98655;outline-offset:2px;border-color:#b49d78}.artwork-setting p{font-size:11px;line-height:1.7;color:#8da2be}.artwork-setting .artwork-setting-error{color:#edaaa3}.artist-suggestions{display:grid;gap:4px;max-height:210px;overflow:auto;padding:5px;border:1px solid #405675;border-radius:9px;background:#071426}.artist-suggestions button{display:flex;flex-wrap:wrap;justify-content:space-between;gap:5px;padding:9px 11px;border-radius:6px;text-align:left;font-size:12px;color:#e8d5ae}.artist-suggestions button:hover,.artist-suggestions button:focus-visible{background:#253b54;outline:2px solid #e3c68f}.artist-suggestions small{color:#93a8bf;font-size:10px}
.artwork-placement-heading{color:#e4eefb;font-size:14px}
</style>
