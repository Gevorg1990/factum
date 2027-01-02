<script setup lang="ts">
import { Archive, ArrowDownToLine, ArrowLeft, ArrowRight, BookOpen, Check, CheckCircle2, ChevronRight, CircleHelp, ExternalLink, FilePenLine, FileText, FolderOpen, Gamepad2, Globe2, ImagePlus, Images, Info, Landmark, LayoutDashboard, LibraryBig, LoaderCircle, LogOut, MapPin, PenLine, Plus, Search, Settings2, ShieldCheck, Sparkles, UsersRound, Video, X } from 'lucide-vue-next'
import type { CmsDonation } from '~/shared/cmsDonations'
import { unassignedMedia, type CmsMediaItem, type CmsMediaSort } from '~/shared/cmsMedia'
import { millionSlots } from '~/shared/millionStages'
import {geographyAreas} from '~/shared/geographyCms'
import AdminContentEditor from '~/components/admin/ContentEditor.vue'
import { contentSections, fieldLabels, newContent, type CmsKind } from '~/shared/cmsEditor'
const { user, refresh, logout } = useAuth()
const allowed = computed(() => user.value?.role === 'ADMIN' || user.value?.role === 'EDITOR')
const ready = ref(false)
const active = ref<'overview'|'content'|'media'|'users'|'help'>('overview')
const kind = ref<CmsKind>('ARTICLE')
const overview = ref<any>(null)
const showVoiceQueue = ref(false)
const queueRunning = ref(false)
const selectedPeople = reactive(new Map<string, string>())
function togglePerson(item: { id: string; title: string }) {
  if (selectedPeople.has(item.id)) selectedPeople.delete(item.id)
  else selectedPeople.set(item.id, item.title)
}
function markRecorded(id: string) {
  const item = items.value.find(row => row.id === id)
  if (item) item.hasMp3 = true
}
const items = ref<any[]>([]), total = ref(0), page = ref(1), query = ref(''), status = ref('')
type ArticleSubject = { key:string; title:string }
const articleSubject = ref<ArticleSubject | null>(null)
const choosingSubject = computed(() => kind.value === 'ARTICLE' && !articleSubject.value)
const geographyArea=ref('')
const gameMode=ref('million'),gameDifficulty=ref('easy'),gameSlot=ref(0),banks=ref<{slot:number;total:number;published:number;drafts:number}[]>([])
const bankLoading=ref(false)
let bankRequest=0
async function loadBanks(){if(kind.value!=='GAME'||gameMode.value!=='million')return;const ticket=++bankRequest;bankLoading.value=true;try{const result=await $fetch<{items:typeof banks.value}>('/api/admin/million-banks',{query:{difficulty:gameDifficulty.value}});if(ticket===bankRequest)banks.value=result.items}catch(e){if(ticket===bankRequest)report(e)}finally{if(ticket===bankRequest)bankLoading.value=false}}
function chooseBank(slot:number){gameSlot.value=slot;page.value=1;query.value='';status.value='';void loadContent()}
function changeGameBank(){page.value=1;void loadContent()}
const loading = ref(false), saving = ref(false), notice = ref(''), error = ref('')
const editing = ref<any>(null), dirty = ref(false), editorInstance = ref(0)
type CmsUser = { id: string; name: string; email: string; role: 'ADMIN' | 'EDITOR' | 'USER'; disabled: boolean; editable: boolean; _count: { confirmedDonations: number }; confirmedDonations: CmsDonation[] }
const users = ref<CmsUser[]>([]), userPage = ref(1), userLoading = ref(false)
const media = ref<CmsMediaItem[]>([]), mediaTotal = ref(0), mediaPage = ref(1), mediaQuery = ref(''), mediaLoading = ref(false)
const mediaSection = ref<CmsKind | typeof unassignedMedia>('PERSON')
const mediaSort = ref<CmsMediaSort>('recent')
const mediaForm = ref({ url:'', alt:'', credit:'', license:'', sourceUrl:'', sections: [] as CmsKind[] }), editingMedia = ref<string|null>(null), showMediaForm = ref(false), mediaFormElement = ref<HTMLFormElement>()
const editingPortraitMedia = computed(() => mediaSection.value === 'PERSON' || mediaForm.value.sections.includes('PERSON'))
const mediaUploadSection = computed(() => {
  const current = mediaSection.value
  return current !== unassignedMedia && mediaForm.value.sections.includes(current) ? current : mediaForm.value.sections[0]
})
const confirmDialog = ref<HTMLDialogElement>(), pendingNavigation = ref<(()=>void)|null>(null)
const copied = ref('')
const icons:Record<string,any> = {BookOpen,Sparkles,UsersRound,Landmark,Gamepad2,Video,FolderOpen,PenLine,MapPin,LibraryBig,FileText,Settings2,Images}
const groups = [...new Set(contentSections.map(x=>x.group))]
const section = computed(()=>contentSections.find(x=>x.kind===kind.value)!)
const statusLabels:Record<string,string> = {DRAFT:'Սևագիր',PUBLISHED:'Հրապարակված',ARCHIVED:'Արխիվացված'}
const counts = computed(()=>{
 const result={all:0,published:0,drafts:0,archived:0}
 for(const row of overview.value?.groups||[]){result.all+=row._count._all;if(row.status==='PUBLISHED')result.published+=row._count._all;if(row.status==='DRAFT')result.drafts+=row._count._all;if(row.status==='ARCHIVED')result.archived+=row._count._all}
 return result
})
function sectionCount(value:CmsKind){return (overview.value?.groups||[]).filter((x:any)=>x.kind===value).reduce((sum:number,x:any)=>sum+x._count._all,0)}
function formatDate(value:string){return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Yerevan',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date(value)).replaceAll('/','.')}
function report(e:any){error.value=e.data?.statusMessage||'Չհաջողվեց բեռնել տվյալները։ Ստուգիր կապը և փորձիր կրկին։';notice.value=''}
function navigate(change:()=>void){
  if (queueRunning.value) { notice.value = 'Նախ կանգնեցրու MP3-ի հերթը կամ սպասիր ավարտին։'; return }
  if(dirty.value){pendingNavigation.value=change;confirmDialog.value?.showModal()}else change()}
function discard(){dirty.value=false;confirmDialog.value?.close();const change=pendingNavigation.value;pendingNavigation.value=null;change?.()}
function switchView(value:typeof active.value){navigate(()=>{articleSubject.value=null;page.value=1;query.value='';status.value='';active.value=value;editing.value=null;notice.value='';error.value='';if(value==='overview')void loadOverview();if(value==='media')void loadMedia();if(value==='users')void loadUsers()})}
function selectSection(value:CmsKind, subject:ArticleSubject | null=null){navigate(()=>{articleSubject.value=subject;kind.value=value;geographyArea.value='';active.value='content';editing.value=null;page.value=1;query.value='';status.value='';notice.value='';error.value='';void loadContent()})}
async function loadOverview(){try{overview.value=await $fetch('/api/admin/overview')}catch(e){report(e)}}
let listRequest=0
async function loadContent(){
  void loadBanks()
  const ticket=++listRequest
  loading.value=true
  error.value=''
  try {
    const result=await $fetch<any>('/api/admin/content',{query:{
      kind:choosingSubject.value?'CATEGORY':kind.value, page:page.value, q:query.value,
      ...(kind.value==='ARTICLE' && articleSubject.value?.key ? {subject:articleSubject.value.key} : {}),
      ...(kind.value.startsWith('GEO_')&&geographyArea.value?{area:geographyArea.value}:{}),
      ...(kind.value==='GAME'?{mode:gameMode.value,difficulty:gameDifficulty.value,...(gameMode.value==='million'?{slot:gameSlot.value}:{})}:{}),
      ...(status.value?{status:status.value}:{})
    }})
    if(ticket!==listRequest)return
    items.value=result.items
    total.value=result.total
  } catch(e) {
    if(ticket===listRequest){items.value=[];total.value=0;report(e)}
  } finally {
    if(ticket===listRequest)loading.value=false
  }
}
function create(value:CmsKind=kind.value){navigate(()=>{
  if(active.value!=='content' || kind.value!==value) articleSubject.value=null
  kind.value=value;active.value='content';editing.value=newContent(value)
  if(value==='ARTICLE' && articleSubject.value?.key) editing.value.data.subject=articleSubject.value.key
  if(value==='GAME'){editing.value.data.mode=gameMode.value;editing.value.data.difficulty=gameDifficulty.value;if(gameMode.value==='million')editing.value.data.slot=gameSlot.value;else if(gameMode.value==='genius')editing.value.data={mode:'genius',difficulty:gameDifficulty.value,statement:'',correct:true,explanation:'',topic:''}}editorInstance.value++;notice.value='';error.value='';window.scrollTo({top:90,behavior:'smooth'})})}
async function openEditor(id:string,value:CmsKind=kind.value){navigate(()=>{void fetchEditor(id,value)})}
async function fetchEditor(id:string,value:CmsKind){loading.value=true;error.value='';try{const record=await $fetch('/api/admin/content',{query:{id}});kind.value=value;active.value='content';editing.value=record;editorInstance.value++;window.scrollTo({top:90,behavior:'smooth'})}catch(e){report(e)}finally{loading.value=false}}
function closeEditor(){navigate(()=>{editing.value=null;dirty.value=false;void loadContent()})}
function retryEditor(){navigate(()=>{editorInstance.value++})}
function deleted(){dirty.value=false;editing.value=null;page.value=1;notice.value='Նյութն անվերադարձ ջնջված է։';void loadContent();void loadOverview()}
function saved(record:any){dirty.value=false;if(record.kind==='GAME'){gameMode.value=record.data.mode;gameDifficulty.value=record.data.difficulty;if(record.data.mode==='million')gameSlot.value=record.data.slot;void loadBanks()}editing.value=record;void loadOverview()}
async function loadUsers(){userLoading.value=true;error.value='';try{users.value=(await $fetch<{ items: CmsUser[] }>('/api/admin/users',{query:{page:userPage.value}})).items}catch(e){report(e)}finally{userLoading.value=false}}
async function updateUser(item:CmsUser){saving.value=true;error.value='';try{await $fetch('/api/admin/users',{method:'PUT',body:{id:item.id,role:item.role,disabled:item.disabled}});notice.value='Օգտատիրոջ իրավունքները պահպանված են։'}catch(e){report(e);await loadUsers()}finally{saving.value=false}}
let mediaRequest=0
let mediaSearchTimer: ReturnType<typeof setTimeout> | undefined
function searchMedia(){
  clearTimeout(mediaSearchTimer)
  if(active.value!=='media')return
  mediaPage.value=1
  void loadMedia()
}
watch(mediaQuery,()=>{
  clearTimeout(mediaSearchTimer)
  if(active.value==='media')mediaSearchTimer=setTimeout(searchMedia,280)
},{flush:'sync'})
onUnmounted(()=>clearTimeout(mediaSearchTimer))
async function loadMedia(){
  const request=++mediaRequest
  mediaLoading.value=true
  error.value=''
  try{
    const result=await $fetch<{items:CmsMediaItem[];total:number}>('/api/admin/media',{
      query:{page:mediaPage.value,q:mediaQuery.value.slice(0,160),section:mediaSection.value,sort:mediaSort.value},
    })
    if(request===mediaRequest){media.value=result.items;mediaTotal.value=result.total}
  }catch(e){if(request===mediaRequest&&active.value==='media')report(e)}finally{if(request===mediaRequest)mediaLoading.value=false}
}
function openSectionMedia(section: CmsKind) {
  mediaSection.value=section
  mediaPage.value=1
  mediaQuery.value=''
  showMediaForm.value=false
  switchView('media')
}
function changeMediaSection(){showMediaForm.value=false;searchMedia()}
function newMedia(){
  const section=mediaSection.value
  editingMedia.value=null
  mediaForm.value={url:'',alt:'',credit:'',license:'',sourceUrl:'',sections:section===unassignedMedia?[]:[section]}
  showMediaForm.value=true;notice.value='';error.value=''
}
function imageSelected(item:CmsMediaItem|null){
  if(!item||editingMedia.value)return
  editingMedia.value=item.id
  mediaForm.value.alt ||= item.alt
  mediaForm.value.credit ||= item.credit
  mediaForm.value.license ||= item.license
  mediaForm.value.sourceUrl ||= item.sourceUrl
  mediaForm.value.sections=[...new Set([...mediaForm.value.sections,...item.sections])]
}
function editMedia(item:CmsMediaItem){
  editingMedia.value=item.id
  mediaForm.value={url:item.url,alt:item.alt,credit:item.credit,license:item.license,sourceUrl:item.sourceUrl,sections:[...item.sections]}
  showMediaForm.value=true
  window.scrollTo({top:100,behavior:'smooth'})
}
async function saveMedia(){
  saving.value=true
  error.value=''
  try{
    await $fetch('/api/admin/media',{method:editingMedia.value?'PUT':'POST',query:editingMedia.value?{id:editingMedia.value}:{},body:mediaForm.value})
    showMediaForm.value=false
    notice.value='Նկարը պահպանված է ընտրված բաժիններում։'
    await loadMedia()
    void loadOverview()
  }catch(e){report(e)}finally{saving.value=false}
}
async function removeMedia(id:string){if(!confirm('Հեռացնե՞լ նկարը ցանկից։ Արդեն նյութերում օգտագործվող նկարի հղումը կշարունակի աշխատել։'))return;try{await $fetch('/api/admin/media',{method:'DELETE',query:{id}});await loadMedia();notice.value='Նկարը հեռացվեց մեդիայի ցանկից։'}catch(e){report(e)}}
async function copyImage(url:string){try{await navigator.clipboard.writeText(url);copied.value=url;setTimeout(()=>{if(copied.value===url)copied.value=''},2500)}catch{error.value='Հղումը չպատճենվեց։ Կարող ես այն ընտրել նկարի դաշտից։'}}
async function signOut(){navigate(()=>{void logout().then(()=>{void navigateTo('/login')}).catch(report)})}
function beforeUnload(event:BeforeUnloadEvent){if(dirty.value||queueRunning.value){event.preventDefault();event.returnValue=''}}
onBeforeRouteLeave(()=>queueRunning.value ? confirm('Էջից դուրս գալու դեպքում MP3-ի հերթը կդադարի։ Դո՞ւրս գալ։') : !dirty.value||confirm('Նյութում կան չպահպանված փոփոխություններ։ Դո՞ւրս գալ՝ առանց դրանք պահպանելու։'))
onMounted(async()=>{window.addEventListener('beforeunload',beforeUnload);try{await refresh();if(!allowed.value){await navigateTo('/login');return}await loadOverview()}catch(e){report(e)}finally{ready.value=true}})
onBeforeUnmount(()=>{listRequest++;window.removeEventListener('beforeunload',beforeUnload)})
useHead({title:'Կառավարման վահանակ — COGNITIO',meta:[{name:'robots',content:'noindex,nofollow'}]})
</script>

<template>
  <main class="cms-page">
    <template v-if="allowed">
      <div class="cms-frame">
        <aside class="cms-navigation">
          <div class="cms-brand"><span><Sparkles :size="20"/></span><div><strong>COGNITIO</strong><small>ԲՈՎԱՆԴԱԿՈՒԹՅԱՆ ԿԱՌԱՎԱՐՈՒՄ</small></div></div>
          <nav aria-label="Կառավարման բաժիններ">
            <button class="nav-item" :class="{selected:active==='overview'}" @click="switchView('overview')"><LayoutDashboard :size="18"/><span>Ընդհանուր պատկեր</span></button>
            <div v-for="group in groups" :key="group" class="nav-group"><p>{{group}}</p><button v-for="item in contentSections.filter(x=>x.group===group)" :key="item.kind" class="nav-item" :class="{selected:active==='content'&&kind===item.kind}" @click="selectSection(item.kind)"><component :is="icons[item.icon]" :size="17"/><span>{{item.label}}</span><small v-if="overview">{{sectionCount(item.kind)}}</small></button></div>
            <div class="nav-group"><p>Քո աշխատանքային միջավայրը</p><button class="nav-item" :class="{selected:active==='media'}" @click="switchView('media')"><Images :size="17"/><span>Նկարների պահոց</span><small v-if="overview">{{overview.media}}</small></button><button v-if="user?.role==='ADMIN'" class="nav-item" :class="{selected:active==='users'}" @click="switchView('users')"><ShieldCheck :size="17"/><span>Օգտատերեր</span></button><button class="nav-item" :class="{selected:active==='help'}" @click="switchView('help')"><CircleHelp :size="17"/><span>Ինչպե՞ս օգտվել</span></button></div>
          </nav>
          <div class="navigation-help"><span><BookOpen :size="18"/></span><p>Առաջի՞ն անգամ ես այստեղ։<button @click="switchView('help')">Տես նյութ ավելացնելու քայլերը <ArrowRight :size="12"/></button></p></div>
          <div class="cms-account"><span class="account-avatar">{{user?.name?.slice(0,1)}}</span><div><strong>{{user?.name}}</strong><small>{{user?.role==='ADMIN'?'Ադմինիստրատոր':'Խմբագիր'}}</small></div><button aria-label="Դուրս գալ հաշվից" title="Դուրս գալ" @click="signOut"><LogOut :size="17"/></button></div>
        </aside>

        <div class="cms-workspace">
          <header class="workspace-bar"><div class="breadcrumb"><span>Կառավարման վահանակ</span><ChevronRight :size="13"/><strong>{{active==='overview'?'Ընդհանուր պատկեր':active==='content'?section.label:active==='media'?'Նկարների պահոց':active==='users'?'Օգտատերեր':'Օգնություն'}}</strong></div><a href="/" target="_blank" rel="noopener" class="visit-site"><Globe2 :size="15"/>Դիտել կայքը<ExternalLink :size="12"/></a></header>
          <div class="workspace-content">
            <div v-if="notice" class="cms-notice" role="status"><CheckCircle2 :size="18"/><p>{{notice}}</p><button aria-label="Փակել հաղորդագրությունը" @click="notice=''"><X :size="16"/></button></div>
            <div v-if="error" class="cms-error" role="alert"><p>{{error}}</p><button @click="error=''" aria-label="Փակել սխալը"><X :size="16"/></button></div>

            <template v-if="active==='overview'">
              <header class="page-title"><div><p class="eyebrow">ՔՈ COGNITIO ԱՇԽԱՏԱՆՔԱՅԻՆ ՏԱՐԱԾՔԸ</p><h1>Բարի գալուստ, {{user?.name}}<span class="welcome-dot">✦</span></h1><p>Այստեղ կարող ես ավելացնել, խմբագրել և հրապարակել կայքի նյութերը։</p></div><button class="primary-button" @click="create('ARTICLE')"><Plus :size="17"/>Ավելացնել հոդված</button></header>
              <div class="overview-stats"><div class="stat-card"><span class="stat-icon"><FileText :size="20"/></span><p>Բոլոր նյութերը<strong>{{overview?counts.all.toLocaleString('hy-AM'):'—'}}</strong></p></div><div class="stat-card"><span class="stat-icon green"><Globe2 :size="20"/></span><p>Հրապարակված<strong>{{overview?counts.published.toLocaleString('hy-AM'):'—'}}</strong></p></div><div class="stat-card"><span class="stat-icon gold"><FilePenLine :size="20"/></span><p>Սևագրեր<strong>{{overview?counts.drafts.toLocaleString('hy-AM'):'—'}}</strong></p></div><div class="stat-card"><span class="stat-icon purple"><Images :size="20"/></span><p>Պահոցի նկարներ<strong>{{overview?overview.media:'—'}}</strong></p></div></div>
              <LazyAdminSitePresence v-if="user?.role === 'ADMIN'" />
              <section class="start-banner"><div class="start-symbol"><Sparkles :size="27"/></div><div><p class="eyebrow">ՍԿՍԻՐ ԱՅՍՏԵՂԻՑ</p><h2>Նոր տեղեկություն ավելացնենք կայք</h2><p>Ընտրիր նյութի տեսակը, լրացրու դաշտերը, ստուգիր և հրապարակիր։</p></div><button class="quiet-button" @click="switchView('help')">Տես քայլերը <ArrowRight :size="15"/></button></section>
              <div class="section-heading"><h2>Ի՞նչ ես ցանկանում ավելացնել</h2><span>Ընտրիր համապատասխան բաժինը</span></div>
              <div class="quick-create-grid"><button v-for="item in contentSections.filter(x=>x.group==='Հիմնական բովանդակություն')" :key="item.kind" class="quick-create-card" @click="create(item.kind)"><span class="quick-icon"><component :is="icons[item.icon]" :size="23"/></span><strong>{{item.label}}</strong><p>{{item.description}}</p><span class="quick-create-link">Ավելացնել {{item.singular}}<Plus :size="14"/></span></button></div>
              <section class="cms-panel recent-panel"><div class="panel-title"><div><h2>Վերջին փոփոխությունները</h2><p>Վերադարձիր այն նյութին, որի վրա վերջերս աշխատել ես։</p></div><FilePenLine :size="21"/></div><div v-if="!overview" class="loading-state"><LoaderCircle :size="20"/>Բեռնվում է…</div><p v-else-if="!overview.recent.length" class="empty-caption">Քո առաջին նյութը կարող ես ավելացնել վերևի բաժիններից։</p><button v-for="item in overview?.recent||[]" :key="item.id" class="recent-row" @click="openEditor(item.id,item.kind)"><span class="row-icon"><component :is="icons[contentSections.find(x=>x.kind===item.kind)?.icon||'FileText']" :size="18"/></span><span class="recent-title"><strong>{{item.title}}</strong><small>{{contentSections.find(x=>x.kind===item.kind)?.label}} · {{formatDate(item.updatedAt)}}</small></span><span class="status-badge" :class="item.status.toLowerCase()">{{statusLabels[item.status]}}</span><ChevronRight :size="15"/></button></section>
            </template>

            <template v-if="active==='content'">
              <NuxtErrorBoundary v-if="editing" :key="editorInstance">
                <AdminContentEditor :record="editing" @close="closeEditor" @saved="saved" @deleted="deleted" @dirty="dirty=$event"/>
                <template #error>
                  <section class="cms-panel empty-state" role="alert">
                    <h2>Չհաջողվեց բացել խմբագրիչը</h2>
                    <p>Նորից փորձիր բացել այս նյութը կամ վերադարձիր ցանկին։</p>
                    <div class="page-title-actions">
                      <button type="button" class="primary-button" @click="retryEditor">Փորձել կրկին</button>
                      <button type="button" class="secondary-button" @click="closeEditor">Վերադառնալ ցանկին</button>
                    </div>
                  </section>
                </template>
              </NuxtErrorBoundary>
              <template v-else>
                <header class="page-title"><div><p class="eyebrow">ԲՈՎԱՆԴԱԿՈՒԹՅՈՒՆ</p><h1>{{kind==='ARTICLE' ? (articleSubject?.title || 'Հանրագիտարանի բաժիններ') : section.label}}</h1><p>{{section.description}}</p></div><div class="page-title-actions">
                  <button class="secondary-button" @click="openSectionMedia(kind)"><Images :size="17"/>Բաժնի նկարները</button>
                  <button v-if="choosingSubject" class="primary-button" @click="selectSection('ARTICLE',{key:'',title:'Բոլոր հարցերը'})">Բոլոր հարցերը</button>
                  <button v-else class="primary-button" @click="create()"><Plus :size="17"/>Ավելացնել {{section.singular}}</button>
                </div></header>
                <section v-if="kind==='GAME'" class="game-banks cms-panel" aria-label="Խաղերի հարցաբանկեր">
                  <div class="bank-toolbar"><label>Խաղը<select v-model="gameMode" @change="changeGameBank"><option value="million">Միլիոնատեր</option><option value="genius">Ճիշտ / սխալ</option><option value="logic">Տրամաբանություն</option></select></label><label>Բարդությունը<select v-model="gameDifficulty" @change="changeGameBank"><option value="easy">Հեշտ</option><option value="medium">Միջին</option><option value="hard">Բարդ</option></select></label></div>
                  <template v-if="gameMode==='million'"><h2>Յուրաքանչյուր հարցն ունի իր առանձին բանկը</h2><p>Ընտրիր 1–15 հարցահամարներից մեկը։ Ավելացրու թեկուզ 40 հարց․ խաղը պատահական կընտրի մեկը, իսկ փոխարինողը՝ նույն բանկից։ Յուրաքանչյուր բանկում պետք է լինի առնվազն 2 հրապարակված հարց։</p><div class="bank-grid" :aria-busy="bankLoading"><button v-for="slot in millionSlots" :key="slot.value" :class="{selected:gameSlot===slot.value}" :aria-pressed="gameSlot===slot.value" @click="chooseBank(slot.value)"><strong>{{slot.value+1}}<small>{{slot.value===0?'-ին':'-րդ'}} հարց</small></strong><span v-if="bankLoading">Բեռնվում է…</span><span v-else>{{banks.find(bank=>bank.slot===slot.value)?.total||0}} հարց · {{banks.find(bank=>bank.slot===slot.value)?.published||0}} հրապարակված</span></button></div><div class="bank-selected"><strong>{{millionSlots[gameSlot]?.label}}</strong><span>Ստորև՝ միայն այս բանկի հարցերը</span><button @click="create('GAME')"><Plus :size="15"/>Ավելացնել այս բանկում</button></div></template>
                </section>
                <label v-if="kind.startsWith('GEO_')" class="geography-area-filter">Երկրագնդի բաժինը<select v-model="geographyArea" @change="page=1;loadContent()"><option value="">Բոլոր բաժինները</option><option v-for="area in geographyAreas" :key="area.id" :value="area.id">{{area.label}}</option></select></label>
                <template v-if="kind==='PERSON'">
                  <button class="quiet-button queue-toggle" :disabled="queueRunning" :aria-expanded="showVoiceQueue" @click="showVoiceQueue = !showVoiceQueue">Sonabo · MP3 հերթ {{ showVoiceQueue ? '▴' : '▾' }}</button>
                  <LazyAdminBiographyQueue v-if="showVoiceQueue" v-model:running="queueRunning" :selected="selectedPeople"
                    @remove="selectedPeople.delete($event)" @clear="selectedPeople.clear()" @saved="markRecorded" @refresh="loadContent()" />
                </template>
                <section v-if="choosingSubject" class="cms-panel game-banks">
                  <h2>Ընտրիր բաժինը՝ դրա հարցերը տեսնելու կամ նոր հարց ավելացնելու համար</h2>
                  <div v-if="loading" class="loading-state">Բաժինները բեռնվում են…</div>
                  <div v-else class="subject-grid">
                    <button v-for="item in items" :key="item.id" class="secondary-button" @click="selectSection('ARTICLE',item)">
                      <FolderOpen :size="17"/>{{item.title}}
                    </button>
                  </div>
                  <p v-if="!loading && !total && !error">Բաժիններ չկան։</p>
                  <footer v-if="total>25" class="pagination">
                    <button :disabled="page<=1||loading" @click="page--;loadContent()">Նախորդ</button>
                    <span>Էջ {{page}} / {{Math.ceil(total/25)}}</span>
                    <button :disabled="page*25>=total||loading" @click="page++;loadContent()">Հաջորդ</button>
                  </footer>
                </section>
                <template v-else>
                <button v-if="kind==='ARTICLE'" class="quiet-button" @click="selectSection('ARTICLE')"><ArrowLeft :size="15"/>Հանրագիտարանի բաժիններ</button>
                <div class="list-guidance"><Info :size="17"/><p>Բացիր նյութը՝ խմբագրելու համար։ <strong>Սևագիրը</strong> չի երևում այցելուներին, իսկ <strong>հրապարակված</strong> նյութը հասանելի է կայքում։</p></div>
                <section class="cms-panel content-list"><form class="list-tools" @submit.prevent="page=1;loadContent()"><div class="search-field"><Search :size="18"/><input v-model="query" type="search"  :placeholder="kind==='GAME' ? 'Որոնիր հարցի տեքստով կամ վերնագրով…' : 'Որոնիր նյութի վերնագրով…'" aria-label="Որոնել նյութերը"><button type="submit">Որոնել</button></div><select v-model="status" aria-label="Նյութի կարգավիճակ" @change="page=1;loadContent()"><option value="">Բոլոր նյութերը</option><option value="PUBLISHED">Հրապարակված</option><option value="DRAFT">Սևագրեր</option><option value="ARCHIVED">Արխիվացված</option></select></form>
                  <div class="list-summary"><span>{{total}} {{section.singular}}</span><span>Կարգավիճակ · Վերջին փոփոխություն</span></div>
                  <div v-if="loading" class="loading-state"><LoaderCircle :size="20"/>Նյութերը բեռնվում են…</div>
                  <div v-else-if="!items.length" class="empty-state"><span><component :is="icons[section.icon]" :size="30"/></span><h2>{{query||status?'Նյութ չի գտնվել':'Այս բաժնում դեռ նյութ չկա'}}</h2><p>{{query||status?'Փորձիր այլ բառ կամ փոխիր ընտրված կարգավիճակը։':'Սկսիր առաջին նյութից․ լրացրու դաշտերը և պահպանիր կամ հրապարակիր։'}}</p><button v-if="query||status" class="secondary-button" @click="query='';status='';page=1;loadContent()">Մաքրել որոնումը</button><button v-else class="primary-button" @click="create()"><Plus :size="16"/>Ավելացնել {{section.singular}}</button></div>
                  <div v-for="item in loading?[]:items" :key="item.id" class="selectable-row">
                    <input v-if="kind==='PERSON' && showVoiceQueue && item.status!=='ARCHIVED'" type="checkbox" :aria-label="'Ընտրել ' + item.title" :checked="selectedPeople.has(item.id)" :disabled="queueRunning" @change="togglePerson(item)" />
                    <button type="button" class="content-row" :disabled="queueRunning" @click="openEditor(item.id)"><span class="row-icon"><component :is="icons[section.icon]" :size="19"/></span><span class="content-row-title"><strong>{{item.title}}</strong><small v-if="item.hasMp3 === undefined">Բացել և խմբագրել</small></span>
                    <span class="row-statuses">
                      <span v-if="item.hasMp3 !== undefined" class="status-badge mp3-status" :class="{ attached: item.hasMp3 }">
                        {{ item.hasMp3 ? 'MP3 կցված է' : 'MP3 կցված չէ' }}
                      </span>
                      <span class="status-badge" :class="item.status.toLowerCase()">{{statusLabels[item.status]}}</span>
                    </span><time :datetime="item.updatedAt">{{formatDate(item.updatedAt)}}</time><span class="edit-row-button"><PenLine :size="15"/><span>Խմբագրել</span></span></button>
                    <button v-if="kind==='CATEGORY'" class="quiet-button" :aria-label="item.title+'․ բացել հարցերը'" @click="selectSection('ARTICLE',item)">Հարցեր <ArrowRight :size="14"/></button>
                  </div>
                  <footer class="pagination"><button :disabled="page<=1||loading" @click="page--;loadContent()"><ArrowLeft :size="14"/>Նախորդ</button><span>Էջ {{page}} / {{Math.max(1,Math.ceil(total/25))}}</span><button :disabled="page*25>=total||loading" @click="page++;loadContent()">Հաջորդ<ArrowRight :size="14"/></button></footer>
                </section>
                </template>
              </template>
            </template>

            <template v-if="active==='media'">
              <header class="page-title"><div><h1>Նկարների պահոց</h1><p>Ընտրիր բաժինը և որոնիր դրա նկարները։</p></div><button class="primary-button" @click="newMedia"><Plus :size="17"/>Ավելացնել նկար</button></header>
              <section v-if="showMediaForm" class="cms-panel media-form-panel"><div class="panel-title"><div><h2>{{editingMedia?'Խմբագրել նկարի տվյալները':'Նոր նկար'}}</h2><p>Ընտրիր կամ վերբեռնիր նկարը և նշիր՝ ինչ է պատկերված։</p></div><button @click="showMediaForm=false" aria-label="Փակել նկարի ձևը"><X :size="20"/></button></div><form ref="mediaFormElement" class="media-editor" @submit.prevent="saveMedia"><div><label class="input-label">Նկար <span>*</span></label><AdminImageField v-model="mediaForm.url" label="Նկարի նախադիտում" :section="mediaUploadSection" @selected="imageSelected"/><input v-model="mediaForm.url" class="media-url-check" required aria-label="Ընտրված նկարի հղումը" placeholder="Նկարի հղումը լրացվում է ընտրությունից հետո"></div><div class="media-metadata"><details class="media-section-options">
                <summary>Նկարի բաժինները <span>({{ mediaForm.sections.length }})</span></summary>
                <div class="media-section-choices"><label v-for="entry in contentSections" :key="entry.kind"><input v-model="mediaForm.sections" type="checkbox" :value="entry.kind">{{ entry.label }}</label></div>
              </details><label>Նկարի նկարագրություն <span>*</span><input v-model="mediaForm.alt" required maxlength="500" placeholder="Օրինակ՝ Արարատ լեռը մայրամուտին"><small>Այս տեքստը նաև օգնում է նկարը տեսնելու հնարավորություն չունեցող այցելուներին։</small></label><template v-if="!editingPortraitMedia"><label>Նկարի հեղինակ կամ աղբյուր<input v-model="mediaForm.credit" maxlength="500" placeholder="Լուսանկարչի անունը կամ աղբյուրը"></label><label>Օգտագործման արտոնագիր<input v-model="mediaForm.license" maxlength="500" placeholder="Օրինակ՝ սեփական լուսանկար կամ CC BY-SA 4.0"></label><label>Սկզբնական աղբյուրի հղում<input v-model="mediaForm.sourceUrl" type="url" placeholder="https://…"></label></template></div><div class="media-form-actions"><button type="button" class="secondary-button" @click="showMediaForm=false">Չեղարկել</button><button class="primary-button" :disabled="saving"><Check :size="16"/>{{saving?'Պահպանվում է…':'Պահպանել նկարը'}}</button></div></form></section>
              <form class="media-search" @submit.prevent="searchMedia">
                <label class="media-section-select">
                  <span><FolderOpen :size="15" aria-hidden="true"/>Նկարների բաժինը</span>
                  <select v-model="mediaSection" @change="changeMediaSection">
                    <option v-for="entry in contentSections" :key="entry.kind" :value="entry.kind">{{ entry.label }}</option>
                    <option :value="unassignedMedia">Առանց բաժնի</option>
                  </select>
                </label>
                <div class="media-search-control">
                  <label for="media-query">Որոնում</label>
                  <div class="search-field">
                    <Search :size="17" aria-hidden="true"/>
                    <input id="media-query" v-model="mediaQuery" type="search" maxlength="160" placeholder="Նկարագրություն կամ հղում" aria-label="Որոնել նկարները">
                    <button v-if="mediaQuery" type="button" class="media-clear" aria-label="Մաքրել նկարների որոնումը" @click="mediaQuery='';searchMedia()"><X :size="15" aria-hidden="true"/></button>
                    <button type="submit">Որոնել</button>
                  </div>
                </div>
                <label class="media-section-select media-sort">
                  Դասավորել
                  <select v-model="mediaSort" @change="searchMedia">
                    <option value="recent">Նորից հին</option>
                    <option value="name">Ըստ նկարագրության</option>
                  </select>
                </label>
                <span class="media-result-count" aria-live="polite">{{ mediaLoading ? '…' : mediaTotal }} նկար</span>
              </form><div v-if="mediaLoading" class="loading-state"><LoaderCircle :size="20"/>Նկարները բեռնվում են…</div><div v-else-if="!media.length" class="cms-panel empty-state"><span><Images :size="32"/></span><h2>{{mediaQuery.trim()?'Նկար չի գտնվել':'Այս բաժնում նկար չկա'}}</h2><p>Ավելացրու նոր նկար կամ ընտրիր այն անմիջապես նյութի խմբագրման ձևից։</p><button class="primary-button" @click="newMedia"><Plus :size="16"/>Ավելացնել նկար</button></div><div v-else class="media-grid"><figure v-for="item in media" :key="item.id" class="media-card"><div class="media-photo"><img :src="item.url" :alt="item.alt" loading="lazy" width="320" height="200"></div><figcaption><strong>{{item.alt}}</strong><p v-if="mediaSection !== 'PERSON' && !item.sections.includes('PERSON')">{{item.credit||'Հեղինակը նշված չէ'}}<span v-if="item.license"> · {{item.license}}</span></p><div class="media-card-actions"><button @click="editMedia(item)"><PenLine :size="14"/>Խմբագրել</button><button @click="copyImage(item.url)"><Check v-if="copied===item.url" :size="14"/><ExternalLink v-else :size="14"/>{{copied===item.url?'Պատճենված է':'Հղումը'}}</button></div><button v-if="user?.role==='ADMIN'" class="remove-media" @click="removeMedia(item.id)">Հեռացնել պահոցի ցանկից</button></figcaption></figure></div><footer class="pagination"><button :disabled="mediaPage<=1||mediaLoading" @click="mediaPage--;loadMedia()"><ArrowLeft :size="14"/>Նախորդ</button><span>Էջ {{mediaPage}} / {{Math.max(1,Math.ceil(mediaTotal/25))}}</span><button :disabled="mediaPage*25>=mediaTotal||mediaLoading" @click="mediaPage++;loadMedia()">Հաջորդ<ArrowRight :size="14"/></button></footer>
            </template>

            <template v-if="active==='users'&&user?.role==='ADMIN'">
              <header class="page-title"><div><p class="eyebrow">ՄԱՐԴԻԿ ԵՎ ԻՐԱՎՈՒՆՔՆԵՐ</p><h1>Օգտատերեր</h1><p>Ընտրիր՝ ով կարող է խմբագրել կայքը և ով է պարզապես օգտվում իր անձնական հաշվից։</p></div></header><div class="role-explainer"><p><strong>Ադմինիստրատոր</strong>Կառավարում է նյութերն ու օգտատերերին։</p><p><strong>Խմբագիր</strong>Ավելացնում, խմբագրում և հրապարակում է նյութեր։</p><p><strong>Օգտատեր</strong>Պահպանում է նյութեր իր «Իմ COGNITIO»-ում։</p></div>
              <section class="cms-panel user-list">
                <div v-if="userLoading" class="loading-state"><LoaderCircle :size="20"/>Բեռնվում է…</div>
                <article v-for="item in userLoading ? [] : users" :key="item.id" :aria-labelledby="`user-name-${item.id}`" class="user-account">
                  <div class="user-row">
                    <span class="account-avatar">{{ item.name?.slice(0, 1) }}</span>
                    <div class="user-identity">
                      <strong><span :id="`user-name-${item.id}`">{{ item.name }}</span><small v-if="item.id === user?.id">Սա դու ես</small></strong>
                      <span>{{ item.email }}</span>
                    </div>
                    <template v-if="item.editable">
                      <select v-model="item.role" :disabled="saving" :aria-label="`${item.name}․ դերը`">
                        <option value="ADMIN">Ադմինիստրատոր</option>
                        <option value="EDITOR">Խմբագիր</option>
                        <option value="USER">Օգտատեր</option>
                      </select>
                      <label class="block-user"><input v-model="item.disabled" type="checkbox" :disabled="saving">Արգելափակված</label>
                      <button class="secondary-button" :disabled="saving" @click="updateUser(item)">Պահպանել</button>
                    </template>
                    <span v-else class="user-role-label">Ադմինիստրատոր</span>
                  </div>
                  <LazyAdminUserDonations v-if="item.confirmedDonations[0]" :user-id="item.id" :count="item._count.confirmedDonations" :latest="item.confirmedDonations[0]" />
                  <LazyAdminUserSectionTime :user-id="item.id" />
                </article>
                <footer class="pagination"><button :disabled="userPage===1||userLoading" @click="userPage--;loadUsers()"><ArrowLeft :size="14"/>Նախորդ</button><span>Էջ {{userPage}}</span><button :disabled="users.length<25||userLoading" @click="userPage++;loadUsers()">Հաջորդ<ArrowRight :size="14"/></button></footer>
              </section>
            </template>

            <template v-if="active==='help'">
              <header class="page-title"><div><p class="eyebrow">ՔՈ ՓՈՔՐ ՈՒՂԵՑՈՒՅՑԸ</p><h1>Կայքը լրացնելը՝ պարզ քայլերով</h1><p>Ծրագրային կոդ գրել պետք չէ։ Ընտրիր բաժինը և լրացրու քեզ ծանոթ դաշտերը։</p></div></header><div class="help-steps"><article><span>01</span><h2>Ընտրիր նյութի տեսակը</h2><p>Ձախ ցանկից բացիր բաժինը։ Օրինակ՝ «Հոդվածներ»՝ հանրագիտարանի բաժինն ընտրելու համար, «Հետաքրքիր փաստեր»՝ կարճ փաստերի համար։ Սեղմիր «Ավելացնել»։</p></article><article><span>02</span><h2>Լրացրու տեղեկությունները</h2><p>Գրիր վերնագիրը, ընտրիր թեման և լրացրու տեքստը։ Անհրաժեշտ դաշտերը նշված են աստղանիշով։ Նկար ընտրելու համար սեղմիր նկարի դաշտի կոճակը։</p></article><article><span>03</span><h2>Ստուգիր և հրապարակիր</h2><p>Սեղմիր «Նախադիտել նյութը», ստուգիր տեքստն ու աղբյուրը, ապա՝ «Հրապարակել կայքում»։ Փոփոխությունը կայքում կարող է երևալ մինչև 30 վայրկյանում։</p></article></div><section class="cms-panel help-topics"><h2>Հաճախ պետք եկող տեղեկություններ</h2><details open><summary>Ո՞րն է սևագրի և հրապարակված նյութի տարբերությունը</summary><p>Սևագիրը քո աշխատանքային տարբերակն է, որը այցելուները չեն տեսնում։ Եթե խմբագրում ես արդեն հրապարակված նյութը և պահպանում սևագիր, կայքում մնում է դրա նախկին հրապարակված տարբերակը։ Նորը տեսանելի կլինի միայն «Հրապարակել կայքում» սեղմելուց հետո։</p></details><details><summary>Ինչպե՞ս փոխել գործող նյութը</summary><p>Բացիր համապատասխան բաժինը, որոնիր նյութը վերնագրով և սեղմիր դրա վրա։ Փոփոխիր դաշտերը, նախադիտիր և նորից հրապարակիր։ Եթե նյութը միաժամանակ ուրիշն էլ է փոփոխել, CMS-ը կզգուշացնի՝ փոփոխությունները չկորցնելու համար։</p></details><details><summary>Ինչպե՞ս ավելացնել խաղի հարց</summary><p>Բացիր «Խաղերի հարցեր» բաժինը և ընտրիր խաղն ու բարդությունը։ Լրացրու հարցը և պատասխանները։ Ճիշտ պատասխանը նշիր առաջարկվող տարբերակներից մեկի կողքին։ «Ճիշտ / սխալ» խաղում պարզապես նշիր՝ պնդումը ճիշտ է, թե սխալ։ Ավելացրու նաև բացատրություն։</p></details><details><summary>Ինչպե՞ս օգտագործել նկարները</summary><p>Նյութի նկարի դաշտից կարող ես ընտրել պահոցի նկարը, վերբեռնել նորը կամ տեղադրել արդեն հասանելի նկարի հղումը։ Եթե վերբեռնումը դեռ միացված չէ, CMS-ը այդ մասին կհայտնի․ այդ դեպքում կարող ես օգտագործել հղումը։ Նշիր նկարի հեղինակին և օգտագործման արտոնագիրը։</p></details><details><summary>Ինչպե՞ս անվերադարձ ջնջել նյութը</summary><p>Բացիր նյութը և ընտրիր «Ջնջել անվերադարձ»։ Հաստատման պատուհանում մուտքագրիր նյութի ամբողջական անվանումը։ Գործողությունը հասանելի է միայն ադմինիստրատորին և CMS-ից չի վերականգնվում։ Նկարների ֆայլերն ու առանձին կապված նյութերը պահպանվում են։ Ժամանակավոր հեռացման համար ընտրիր արխիվացումը։</p></details><details><summary>Ինչպե՞ս ժամանակավորապես հեռացնել նյութը</summary><p>Բացիր նյութը և սեղմիր «Տեղափոխել արխիվ»։ Այն կպահպանվի CMS-ում, բայց այլևս չի երևա կայքում։ Հետագայում այն կարող ես գտնել «Արխիվացված» ֆիլտրով և կրկին հրապարակել։</p></details><details><summary>Ինչպե՞ս լրացնել մարդու կենսագրությունը</summary><p>Բացիր «Հայտնի մարդիկ», գրիր անունը, կյանքի տարեթվերը և գործունեությունը, ավելացրու դիմանկարը։ Կենսագրությունը կարող ես բաժանել մասերի։ Ստուգիր նաև տվյալ մարդուն նվիրված հուշարձանները և դրանք առանձին ավելացրու «Հուշարձաններ» բաժնում՝ աղբյուրներով ու լուսանկարներով։ Գործող ստեղծագործությունների հերթականությունը մի փոխիր։</p></details><details><summary>Ինչպե՞ս խմբագրել «Մեր մասին» էջը</summary><p>Բացիր «Կայքի էջեր» բաժինը, ավելացրու նոր էջ և «Որտե՞ղ ցուցադրել» դաշտում ընտրիր «Մեր մասին»։ Նույն կերպ կարող ես լրացնել «Աջակցիր COGNITIO-ին» էջը։ Եթե այդ էջն արդեն ստեղծված է, խմբագրիր գործող նյութը։</p></details></section><button class="primary-button help-start" @click="create('ARTICLE')"><Plus :size="17"/>Ավելացնել առաջին հոդվածը</button>
            </template>
          </div>
        </div>
      </div>
      <dialog ref="confirmDialog" class="unsaved-dialog"><div><span class="dialog-symbol"><FilePenLine :size="28"/></span><h2>Փոփոխությունները դեռ չեն պահպանվել</h2><p>Եթե հիմա դուրս գաս, վերջին փոփոխությունները կկորչեն։ Կարող ես վերադառնալ նյութին և սեղմել «Պահպանել սևագիր»։</p><div><button class="primary-button" @click="confirmDialog?.close();pendingNavigation=null">Շարունակել խմբագրումը</button><button class="discard-button" @click="discard">Դուրս գալ առանց պահպանելու</button></div></div></dialog>
    </template>
    <div v-else class="cms-access-state"><span class="access-symbol"><ShieldCheck :size="30"/></span><h1>{{ready?'Մուտք գործիր կառավարման վահանակ':'Ստուգվում է մուտքի իրավունքը'}}</h1><p v-if="error" role="alert">{{error}}</p><NuxtLink v-if="ready" to="/login" class="primary-button">Մուտք գործել <ArrowRight :size="16"/></NuxtLink><LoaderCircle v-else class="spinning" :size="22"/></div>
  </main>
</template>

<style scoped>
.cms-page{background:radial-gradient(ellipse at 85% 0,#17325122,transparent 45%),#061020;min-height:calc(100vh - 73px);padding:25px 20px 40px}.cms-frame{max-width:1540px;margin:auto;display:grid;grid-template-columns:243px minmax(0,1fr);border:1px solid #263a52;border-radius:20px;overflow:clip;box-shadow:0 25px 80px #0002;background:#091526}.cms-navigation{display:flex;flex-direction:column;background:linear-gradient(180deg,#0e2035,#0a1729);border-right:1px solid #263c55;padding:25px 14px 18px}.cms-brand{display:flex;align-items:center;gap:10px;padding:0 12px 27px}.cms-brand>span{width:35px;height:35px;border:1px solid #dcb97640;border-radius:11px;display:grid;place-items:center;color:#e3c084;background:#dcb9760b}.cms-brand strong{font:800 19px Arial,sans-serif;letter-spacing:3px;color:#f6ead4}.cms-brand small{display:block;color:#7089a9;font-size:7px;letter-spacing:.5px;margin-top:7px}.cms-navigation nav{display:grid;gap:22px}.nav-group{display:grid;gap:3px}.nav-group>p{font-size:9px;color:#607d9f;padding:0 12px 9px;letter-spacing:.2px}.nav-item{display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border:1px solid transparent;border-radius:9px;text-align:left;color:#9bafc9;font-size:11px;transition:background .15s,color .15s}.nav-item>svg{flex-shrink:0;color:#6d89aa}.nav-item>span{flex:1}.nav-item>small{font:10px Arial,sans-serif;color:#607c9f}.nav-item:hover{background:#ffffff05;color:#dce7f6}.nav-item.selected{background:linear-gradient(110deg,#d9b5741c,#d9b57406);border-color:#d9b57435;color:#e9cb93}.nav-item.selected>svg{color:#e0bf81}.nav-item.selected>small{color:#bc9e6d}.navigation-help{display:flex;align-items:flex-start;gap:9px;margin:28px 5px 24px;padding:15px 10px;border:1px solid #2a415b;border-radius:11px;background:#13283f55}.navigation-help>span{color:#d4b67d}.navigation-help p{font-size:10px;color:#b0bfd4;line-height:1.8}.navigation-help button{display:flex;align-items:center;gap:5px;font-size:9px;color:#d8bc89;margin-top:7px}.cms-account{display:flex;align-items:center;gap:9px;border-top:1px solid #273d56;margin:auto 6px 0;padding-top:20px}.account-avatar{display:grid;place-items:center;flex-shrink:0;width:34px;height:34px;background:linear-gradient(135deg,#3a3e49,#1a2c43);border:1px solid #d9bb8138;border-radius:11px;color:#e2c48b;font-size:15px}.cms-account>div{flex:1;min-width:0}.cms-account strong{font-size:10px;color:#c3d0e2;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cms-account small{font-size:8px;color:#6f88a8;display:block;margin-top:5px}.cms-account button{color:#6f88a8;padding:6px}.cms-workspace{min-width:0}.workspace-bar{display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:69px;padding:18px 30px;border-bottom:1px solid #263c55;background:#0b192c99}.breadcrumb{display:flex;align-items:center;gap:9px;font-size:10px;color:#6982a2}.breadcrumb strong{color:#b2c3d9;font-weight:500}.visit-site{display:flex;align-items:center;gap:7px;font-size:10px;color:#d7bd8d;white-space:nowrap}.workspace-content{padding:32px;min-height:820px}.page-title{display:flex;align-items:center;justify-content:space-between;gap:22px;margin-bottom:27px}.eyebrow{font-size:8px;letter-spacing:1.5px;color:#9f8b6e;margin-bottom:10px}.page-title h1{font-size:clamp(23px,2.2vw,30px);font-weight:800;line-height:1.65;letter-spacing:-.5px}.welcome-dot{font-size:20px;color:#e9c580;margin-left:10px}.page-title>div>p:last-child{font-size:11px;line-height:2;color:#849bb9;margin-top:8px}.primary-button,.secondary-button,.quiet-button{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:12px 16px;border-radius:10px;font-size:11px;font-weight:650;line-height:1.7;white-space:nowrap}.primary-button{background:linear-gradient(110deg,#f1d6a1,#e5b45b);color:#172237;border:1px solid #efd29b;box-shadow:0 5px 17px #e5b45b12}.primary-button:hover{filter:brightness(1.06)}.secondary-button{background:#13263d;border:1px solid #354e6a;color:#b8c9df}.quiet-button{background:#e4bf7809;border:1px solid #d9b77838;color:#e2c48b}.overview-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin-bottom:25px}.stat-card{display:flex;align-items:center;gap:13px;padding:20px 17px;border:1px solid #293f59;border-radius:13px;background:linear-gradient(135deg,#122339,#0c1a2d)}.stat-icon{display:grid;place-items:center;width:41px;height:43px;border-radius:11px;background:#7eaee812;color:#8cb2db;flex-shrink:0}.stat-icon.green{background:#71ba9610;color:#8fc8aa}.stat-icon.gold{background:#d9b37110;color:#d9ba80}.stat-icon.purple{background:#b5a1d710;color:#b6a6d3}.stat-card p{font-size:9px;color:#849bb9}.stat-card strong{display:block;margin-top:8px;font:700 26px Arial,sans-serif;color:#e5ecf6}.start-banner{display:flex;gap:20px;align-items:center;padding:25px;border:1px solid #d9b77833;border-radius:15px;background:radial-gradient(ellipse at 0 0,#9c7f4c15,transparent 70%),linear-gradient(110deg,#152439,#0d1c30);margin-bottom:31px}.start-symbol{display:grid;place-items:center;width:62px;height:65px;border:1px solid #d9b77833;border-radius:18px;background:#d9b7780a;color:#e4c484;flex-shrink:0}.start-banner>div:nth-child(2){flex:1}.start-banner .eyebrow{font-size:8px;letter-spacing:1.2px;color:#d7ba86;margin-bottom:8px}.start-banner h2{font-size:18px;font-weight:750;line-height:1.8}.start-banner>div>p:last-child{font-size:10px;color:#8fa4bf;margin-top:7px;line-height:1.9}.section-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:17px}.section-heading h2{font-size:15px;font-weight:750}.section-heading>span{font-size:10px;color:#6f87a7}.quick-create-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:30px}.quick-create-card{display:flex;flex-direction:column;align-items:flex-start;text-align:left;padding:22px;border:1px solid #2a405a;border-radius:14px;background:linear-gradient(140deg,#0f2034,#0b192c);transition:border-color .2s,transform .2s}.quick-create-card:hover{border-color:#8b785b;transform:translateY(-2px)}.quick-icon{display:grid;place-items:center;width:43px;height:43px;border:1px solid #3a5068;background:#18304766;border-radius:12px;color:#b2c9df;margin-bottom:18px}.quick-create-card:nth-child(2) .quick-icon{color:#dfbf83;border-color:#d8b87940;background:#d8b8790c}.quick-create-card:nth-child(3) .quick-icon{color:#b5a6d6;background:#b5a6d60a;border-color:#b5a6d633}.quick-create-card strong{font-size:13px;font-weight:700}.quick-create-card p{font-size:10px;line-height:2;color:#7d95b3;margin:10px 0 20px}.quick-create-link{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;margin-top:auto;font-size:10px;color:#d7bb86}.cms-panel{border:1px solid #2a405a;border-radius:15px;background:linear-gradient(135deg,#0e1e32,#0a1729);overflow:hidden}.panel-title{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:23px 24px;border-bottom:1px solid #263c54}.panel-title h2{font-size:14px;font-weight:700}.panel-title p{font-size:10px;color:#7790af;margin-top:8px;line-height:1.8}.panel-title>svg{color:#607c9e}.recent-row{display:flex;align-items:center;gap:13px;width:100%;padding:17px 24px;text-align:left;border-bottom:1px solid #22364d}.recent-row:last-child{border-bottom:0}.recent-row:hover,.content-row:hover{background:#ffffff03}.row-icon{width:37px;height:37px;flex-shrink:0;display:grid;place-items:center;border:1px solid #2b435f;border-radius:10px;background:#10243b;color:#87a4c4}.recent-title,.content-row-title{flex:1;min-width:0}.recent-title strong,.content-row-title strong{display:block;font-size:11px;font-weight:550;color:#c5d3e6;line-height:1.9;overflow-wrap:anywhere}.recent-title small,.content-row-title small{font-size:9px;color:#657f9f;display:block;margin-top:4px}.recent-row>svg{color:#536e90;flex-shrink:0}.status-badge{font-size:9px;padding:5px 9px;border:1px solid #c6a66838;background:#c6a66809;color:#cfb27c;border-radius:30px;white-space:nowrap;flex-shrink:0}.status-badge.published{color:#8fc5a8;border-color:#72b38f38;background:#72b38f09}.status-badge.archived{color:#899db8;border-color:#7389a638;background:#7389a609}.list-guidance{display:flex;align-items:center;gap:10px;padding:14px 17px;margin-bottom:19px;border:1px solid #31506d;background:#1f466a12;border-radius:11px;color:#8da6c5;font-size:10px;line-height:2}.list-guidance>svg{flex-shrink:0}.list-guidance strong{font-weight:600;color:#c0d0e4}.list-tools{display:flex;align-items:center;gap:14px;padding:21px 23px;border-bottom:1px solid #263c54}.search-field{display:flex;align-items:center;gap:10px;flex:1;min-width:0;padding:5px 7px 5px 13px;border:1px solid #2d4561;background:#071426;border-radius:10px}.search-field>svg{color:#657f9f;flex-shrink:0}.search-field input{min-width:0;width:100%;border:0;outline:0;background:transparent;padding:9px 0;color:#d5e2f2;font-size:11px}.search-field input::placeholder{color:#617c9c}.search-field:focus-within{border-color:#ad976f}.search-field button{padding:8px 11px;background:#162c43;border:1px solid #304c68;border-radius:7px;color:#c7d4e5;font-size:10px}.list-tools select,.user-row select{padding:12px;background:#0b1b2f;border:1px solid #304963;border-radius:9px;font-size:10px;color:#b2c5dd;max-width:100%}.list-summary{display:flex;justify-content:space-between;gap:16px;padding:15px 24px;background:#06122255;font-size:9px;color:#6c87a9;border-bottom:1px solid #22364d}.content-row{display:flex;align-items:center;gap:15px;width:100%;padding:19px 24px;border-bottom:1px solid #22364d;text-align:left}.content-row time{font-size:9px;color:#6e87a7;min-width:92px;text-align:right}.edit-row-button{display:flex;align-items:center;gap:5px;font-size:10px;color:#a18f73;margin-left:8px}.pagination{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:20px 24px;font-size:10px;color:#6f88a8}.pagination button{display:flex;align-items:center;gap:8px;color:#a9bdd6}.loading-state{display:flex;align-items:center;justify-content:center;gap:10px;padding:55px;color:#8fa7c5;font-size:12px}.loading-state svg{animation:spin 1.2s linear infinite}.empty-state{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:55px 25px;text-align:center}.empty-state>span{display:grid;place-items:center;width:68px;height:68px;border:1px solid #3b536c;background:#132940;border-radius:20px;color:#b4a88d;margin-bottom:22px}.empty-state h2{font-size:18px;font-weight:700;margin-bottom:12px}.empty-state p{font-size:11px;line-height:2;color:#8198b6;max-width:430px;margin-bottom:24px}.empty-caption{padding:30px;font-size:12px;color:#91a6c2}.cms-notice,.cms-error{display:flex;align-items:flex-start;gap:10px;padding:16px 18px;border:1px solid #74b89744;background:#74b8970a;color:#9ac9b0;border-radius:11px;font-size:11px;line-height:2;margin-bottom:22px}.cms-notice>svg{flex-shrink:0;margin-top:2px}.cms-notice p,.cms-error p{flex:1}.cms-notice>button,.cms-error>button{padding:2px;flex-shrink:0}.cms-error{border-color:#dc928a44;background:#dc928a09;color:#e6ada5}.media-form-panel{margin-bottom:25px}.media-editor{display:grid;grid-template-columns:.8fr 1.2fr;gap:25px;padding:25px}.input-label{display:block;font-size:12px;color:#cbd8e9;margin-bottom:10px}.input-label>span,.media-metadata label>span{color:#e3c185}.media-metadata{display:grid;gap:18px}.media-metadata label{display:grid;gap:8px;font-size:11px;color:#ccd8e8}.media-metadata small{font-size:9px;color:#7189a8;line-height:1.9}.media-metadata input,.media-url-check{padding:11px 13px;border:1px solid #304661;background:#071426;border-radius:9px;color:#d9e5f5;font-size:12px;width:100%;min-width:0}.media-url-check{margin-top:12px;font-size:10px;color:#7189a8}.media-form-actions{grid-column:1/-1;display:flex;justify-content:flex-end;gap:12px;padding-top:16px;border-top:1px solid #293f58}.media-search{display:flex;align-items:center;gap:20px;margin-bottom:24px}.media-search .search-field{max-width:580px}.media-search>span{font-size:11px;color:#7d96b6;white-space:nowrap}.media-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}.media-card{background:#0d1d31;border:1px solid #2c435e;border-radius:14px;overflow:hidden}.media-photo{background:#071426;border-bottom:1px solid #2c435e;padding:8px}.media-photo img{width:100%;height:170px;object-fit:contain}.media-card figcaption{padding:17px}.media-card strong{font-size:11px;line-height:1.8;display:block;overflow-wrap:anywhere}.media-card figcaption>p{font-size:9px;color:#6b85a6;line-height:1.9;margin-top:8px}.media-card-actions{display:flex;align-items:center;justify-content:space-between;gap:10px;border-top:1px solid #263b53;margin-top:18px;padding-top:14px}.media-card-actions button{display:flex;align-items:center;gap:5px;font-size:9px;color:#b9aa8e}.remove-media{font-size:8px;color:#7e6e80;margin-top:14px}.role-explainer{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-bottom:25px}.role-explainer p{padding:17px;border:1px solid #2c435e;background:#0e2035;border-radius:12px;font-size:10px;line-height:2;color:#7f98b8}.role-explainer strong{display:block;color:#ceba95;font-size:12px;margin-bottom:8px}.user-row{display:flex;align-items:center;gap:13px;padding:20px;border-bottom:1px solid #263b53}.user-identity{flex:1;min-width:0}.user-identity strong{font-size:11px;display:block;line-height:1.8;color:#ccdaeb}.user-identity strong small{font-size:8px;color:#c2a978;padding:3px 6px;border-radius:5px;border:1px solid #c2a97833;margin-left:7px;white-space:nowrap}.user-identity>span{display:block;font-size:9px;color:#6c86a6;overflow-wrap:anywhere;margin-top:5px}.block-user{display:flex;align-items:center;gap:6px;font-size:9px;color:#8a9fba;white-space:nowrap}.block-user input{accent-color:#ddbf8a}.user-row .secondary-button{padding:9px;font-size:9px}.help-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:17px;margin-bottom:28px}.help-steps article{padding:25px;border:1px solid #304761;border-radius:15px;background:linear-gradient(140deg,#13263c,#0c1b2e)}.help-steps article>span{font:300 35px Arial,sans-serif;color:#c9ac744d;display:block;margin-bottom:21px}.help-steps h2{font-size:14px;font-weight:700;line-height:1.8;margin-bottom:12px}.help-steps p{font-size:11px;color:#88a0bf;line-height:2.2}.help-topics{padding:26px}.help-topics>h2{font-size:16px;font-weight:750;margin-bottom:17px}.help-topics details{padding:20px 0;border-bottom:1px solid #293f59}.help-topics details:last-child{border:0}.help-topics summary{font-size:12px;line-height:1.9;color:#c7d6e9;cursor:pointer}.help-topics details p{font-size:11px;line-height:2.2;color:#879fbd;margin-top:15px;max-width:850px}.help-start{margin-top:23px}.unsaved-dialog{background:#0e1f34;border:1px solid #435772;border-radius:19px;color:#e3edf9;max-width:460px;width:calc(100vw - 36px);padding:30px}.unsaved-dialog::backdrop{background:#020917bf;backdrop-filter:blur(5px)}.dialog-symbol{display:grid;place-items:center;width:57px;height:57px;background:#e5bd7710;border:1px solid #e5bd7733;border-radius:15px;color:#e0bd7e;margin-bottom:24px}.unsaved-dialog h2{font-size:20px;font-weight:750;line-height:1.8;margin-bottom:14px}.unsaved-dialog p{font-size:12px;color:#8fa5c2;line-height:2.1}.unsaved-dialog>div>div{display:grid;gap:18px;margin-top:27px}.discard-button{font-size:11px;color:#bc9496;padding:5px}.cms-access-state{display:flex;flex-direction:column;gap:22px;align-items:center;justify-content:center;min-height:70vh;text-align:center;padding:25px}.cms-access-state h1{font-size:23px;font-weight:750}.cms-access-state p{font-size:12px;color:#dba29c;max-width:450px;line-height:2}.access-symbol{display:grid;place-items:center;width:75px;height:75px;background:#e3bd7710;border:1px solid #e3bd7744;border-radius:22px;color:#ddbc80}.cms-page button:disabled{opacity:.4;cursor:default}.cms-page button:focus-visible,.cms-page a:focus-visible{outline:2px solid #e6c88c;outline-offset:4px}.spinning{animation:spin 1.2s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
@media(min-width:1400px){.cms-navigation{position:sticky;top:0;align-self:start;min-height:calc(100vh - 125px)}}
@media(max-width:1200px){.cms-frame{grid-template-columns:215px minmax(0,1fr)}.cms-navigation{padding-left:10px;padding-right:10px}.workspace-content{padding:25px}.workspace-bar{padding:18px 25px}.overview-stats{gap:10px}.stat-card{padding:17px 12px;gap:9px}.stat-icon{width:33px;height:36px}.stat-card p{font-size:8px}.stat-card strong{font-size:24px}.quick-create-card{padding:18px}.start-banner{padding:21px;gap:15px}.start-banner h2{font-size:16px}.start-symbol{width:50px;height:54px}.start-banner .quiet-button{font-size:10px;padding:10px}.content-row time{display:none}.media-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.user-row{flex-wrap:wrap}.user-identity{min-width:150px}.help-steps article{padding:20px}}
@media(max-width:950px){.cms-page{padding:16px 12px 30px}.cms-frame{grid-template-columns:185px minmax(0,1fr);border-radius:15px}.cms-navigation{padding-top:20px}.cms-brand{padding-left:5px;padding-right:5px;gap:7px}.cms-brand strong{font-size:17px;letter-spacing:2px}.cms-brand small{font-size:5px}.cms-brand>span{width:29px;height:31px;border-radius:8px}.nav-item{padding:10px 8px;gap:8px;font-size:10px}.nav-item>small{font-size:9px}.nav-group>p{font-size:8px;padding-left:8px}.workspace-content{padding:21px}.workspace-bar{padding:17px 21px}.breadcrumb{font-size:9px;gap:6px}.breadcrumb>span{display:none}.page-title{align-items:flex-start;flex-direction:column;gap:18px}.page-title h1{font-size:24px}.page-title>div>p:last-child{font-size:10px}.overview-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.quick-create-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.start-banner{flex-wrap:wrap}.start-banner .quiet-button{margin-left:65px}.start-banner>div:nth-child(2){min-width:180px}.help-steps{grid-template-columns:1fr}.help-steps article>span{font-size:28px;margin-bottom:13px}.role-explainer{grid-template-columns:1fr;gap:10px}.role-explainer p{padding:14px}.role-explainer strong{margin-bottom:3px}.list-tools{flex-wrap:wrap;padding:17px}.list-tools .search-field{flex-basis:100%}.list-tools select{width:100%}.list-summary{padding:14px 17px}.list-summary>span:last-child{display:none}.content-row{padding:17px;gap:10px}.content-row-title strong{font-size:10px}.edit-row-button{margin:0}.edit-row-button>span{display:none}.row-icon{width:31px;height:33px}.status-badge{font-size:8px;padding:5px 7px}.recent-row{padding:17px;gap:9px}.recent-title strong{font-size:10px}.recent-title small{font-size:8px}.recent-row>.status-badge{display:none}.panel-title{padding:20px}.media-editor{grid-template-columns:1fr;padding:20px}.navigation-help{padding:11px 8px}.navigation-help p{font-size:9px}.navigation-help button{font-size:8px}.section-heading>span{display:none}}
@media(max-width:680px){.cms-page{padding:12px 10px 25px}.cms-frame{grid-template-columns:1fr;overflow:hidden}.cms-navigation{border-right:0;border-bottom:1px solid #2b4059;padding:17px 15px 12px}.cms-brand{padding:0 0 15px}.cms-brand small{font-size:7px;letter-spacing:.5px}.cms-brand>span{width:33px;height:35px}.cms-brand strong{font-size:18px}.cms-navigation nav{display:flex;overflow-x:auto;gap:5px;align-items:center;padding-bottom:5px;scrollbar-width:thin}.nav-group{display:contents}.nav-group>p{display:none}.nav-item{width:auto;flex-shrink:0;padding:10px;font-size:10px;gap:6px;border-color:#293f58;background:#0b1b2f}.nav-item>small{display:none}.nav-item>span{flex:none}.navigation-help,.cms-account{display:none}.workspace-bar{padding:15px 18px;min-height:53px}.workspace-content{padding:22px 17px;min-height:650px}.visit-site{font-size:9px}.page-title h1{font-size:23px}.page-title>div>p:last-child{font-size:11px}.overview-stats{gap:10px}.stat-card{padding:16px 12px}.stat-card p{font-size:9px}.stat-card strong{font-size:24px}.start-banner{padding:19px;gap:13px}.start-symbol{width:42px;height:46px}.start-banner>div:nth-child(2){min-width:150px}.start-banner h2{font-size:15px}.start-banner .quiet-button{margin-left:0;width:100%;justify-content:space-between}.start-banner .eyebrow{font-size:7px}.quick-create-grid{gap:10px}.quick-create-card{padding:17px 13px}.quick-create-card strong{font-size:12px}.quick-create-card p{font-size:10px}.quick-create-link{font-size:9px;gap:4px}.quick-icon{width:38px;height:38px;margin-bottom:14px}.content-row{flex-wrap:wrap}.content-row-title{flex-basis:calc(100% - 50px)}.content-row>.row-statuses{margin-left:41px}.edit-row-button{margin-left:auto}.edit-row-button>span{display:inline}.recent-title strong{font-size:11px}.recent-title small{font-size:9px}.media-grid{gap:12px}.media-card figcaption{padding:13px}.media-photo img{height:125px}.media-card strong{font-size:10px}.media-card-actions{flex-wrap:wrap}.media-search{gap:10px}.media-search>span{font-size:9px}.media-card-actions button{font-size:8px}.help-topics{padding:21px}.help-topics>h2{font-size:14px}.help-topics summary{font-size:11px}.pagination{padding:18px 15px;font-size:9px}.user-row{padding:18px;gap:12px}.user-row select{flex:1}.user-identity{min-width:180px}.media-metadata label{font-size:12px}.cms-brand{position:relative}.workspace-bar .breadcrumb{font-size:9px}}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}

.game-banks{padding:24px;margin-bottom:24px}.bank-toolbar{display:flex;flex-wrap:wrap;gap:16px;margin-bottom:23px}.bank-toolbar label{display:grid;gap:8px;font-size:11px;color:#b5c5db;min-width:170px}.bank-toolbar select{background:#081629;border:1px solid #344963;border-radius:9px;padding:11px;color:#e2e9f4;font-size:12px}.game-banks>h2{font-size:16px;font-weight:650;margin-bottom:10px}.game-banks>p{font-size:11px;line-height:2;color:#8da4c2;max-width:850px}.bank-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:22px}.bank-grid button{padding:16px 12px;text-align:left;background:#08172a;border:1px solid #30465f;border-radius:11px;min-width:0}.bank-grid button.selected{border-color:#e2bd7d;background:#e2bd7d0b}.bank-grid strong{display:flex;align-items:baseline;gap:5px;color:#e0c28e;font-size:24px}.bank-grid small{font-size:10px;font-weight:400;color:#b3bfd0}.bank-grid button>span{display:block;font-size:9px;line-height:1.9;color:#8098b7;margin-top:8px}.bank-selected{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:22px;border-top:1px solid #30465f;padding-top:20px;font-size:11px}.bank-selected>strong{color:#e3c58f}.bank-selected>span{color:#829ab9}.bank-selected>button{display:flex;align-items:center;gap:6px;margin-left:auto;padding:10px 13px;border:1px solid #e3c58f44;border-radius:8px;color:#e3c58f}@media(max-width:1000px){.bank-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-width:550px){.game-banks{padding:18px}.bank-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.bank-toolbar{display:grid;grid-template-columns:1fr 1fr;gap:10px}.bank-toolbar label{min-width:0}.bank-selected>button{margin-left:0}}
.geography-area-filter{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:18px 0;font-size:12px;color:#cdb78e}.geography-area-filter select{padding:10px 12px;background:#112238;border:1px solid #3b506c;border-radius:9px;color:#dce6f3;font-size:12px;min-height:44px}

.page-title-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.media-search {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr) minmax(128px, .65fr) auto;
  align-items: end;
  gap: 14px;
  padding: 16px;
  margin-bottom: 18px;
  border: 1px solid #2a405a;
  border-radius: 15px;
  background: #0d1d31;
}
.media-section-select, .media-search-control {
  display: grid;
  min-width: 0;
  gap: 7px;
  color: #c6d3e5;
  font-size: 12px;
  font-weight: 650;
}
.media-section-select > span { display: flex; align-items: center; gap: 7px; }
.media-section-select > span svg { color: #e1c188; }
.media-section-select select {
  width: 100%;
  height: 43px;
  border: 1px solid #3c536e;
  border-radius: 9px;
  padding: 0 10px;
  background: #071426;
  color: #edf2fa;
  font: inherit;
  color-scheme: dark;
}
.media-search .search-field { min-height: 43px; max-width: none; }
.media-search input { min-width: 0; }
.media-search .media-clear { display: grid; place-items: center; padding: 4px; background: transparent; border-color: transparent; color: #a8bbd3; }
.media-search .media-clear:hover { color: #f0d8ad; }
.media-search > .media-result-count {
  align-self: end;
  display: grid;
  place-items: center;
  min-height: 43px;
  padding: 0 12px;
  border-radius: 9px;
  background: #17283e;
  color: #e5cc9c;
  font-size: 12px;
  font-weight: 650;
}
.media-grid { grid-template-columns: repeat(auto-fill, minmax(min(100%, 206px), 1fr)); gap: 14px; }
.media-card { display: flex; min-width: 0; flex-direction: column; margin: 0; }
.media-photo { display: grid; place-items: center; aspect-ratio: 4 / 3; padding: 10px; overflow: hidden; }
.media-photo img { height: 100%; max-height: 230px; min-height: 0; display: block; }
.media-card figcaption { display: flex; flex: 1; flex-direction: column; padding: 14px; }
.media-card strong { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; font-size: 13px; line-height: 1.5; }
.media-card figcaption > p { color: #9eb1ca; font-size: 11px; line-height: 1.55; overflow-wrap: anywhere; margin: 6px 0 12px; }
.media-card-actions { justify-content: flex-start; flex-wrap: wrap; gap: 6px; margin-top: auto; padding-top: 9px; }
.media-card-actions button { min-height: 32px; padding: 3px 7px; border-radius: 7px; column-gap: 5px; font-size: 11px; color: #e5cc9c; }
.media-card-actions button:hover { background: #1b304a; }
.media-card .remove-media { align-self: flex-start; margin-top: 8px; }
.media-section-options { padding: 11px 13px; border: 1px solid #304661; border-radius: 9px; color: #d9e5f5; background: #0b192c; }
.media-section-options summary { cursor: pointer; font-size: 13px; font-weight: 650; }
.media-section-options summary span { color: #e1c188; }
.media-section-choices { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr)); gap: 9px 14px; margin-top: 12px; }
.media-section-options label { display: flex; align-items: center; gap: 7px; }
.media-section-options label input { width: auto; accent-color: #e1c188; }
.media-search :is(select,button,input):focus-visible, .media-card-actions button:focus-visible,
.media-section-options summary:focus-visible { outline: 2px solid #e1c188; outline-offset: 2px; }

@media (max-width: 680px) {
  .cms-frame { grid-template-columns: minmax(0, 1fr); overflow: clip; }
  .cms-navigation, .cms-workspace { min-width: 0; }
}

@media (max-width: 980px) {
  .media-search { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto; }
  .media-search-control { grid-column: 1 / -1; grid-row: 2; }
}
@media (max-width: 700px) {
  .media-search { grid-template-columns: minmax(0, 1fr) auto; padding: 13px; }
  .media-section-select:not(.media-sort), .media-search-control { grid-column: 1 / -1; }
  .media-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .media-card figcaption { padding: 10px; }
  .media-card strong { font-size: 12px; }
  .media-card-actions { gap: 2px; }
  .media-card-actions button { padding-inline: 4px; font-size: 10px; }
}

.user-list { display: grid; gap: 14px; padding: 16px; }
.user-account { min-width: 0; border: 1px solid #364e6a; border-radius: 12px; background: #101f34; }
.user-account .user-row { padding: 16px; border-bottom: 0; }
.user-list .pagination { border-top: 0; padding: 4px 0 0; }
.user-role-label { color: #d8ba82; font-size: 10px; line-height: 1.5; }
@media (max-width: 680px) {
  .user-list { gap: 12px; padding: 12px; }
  .user-account .user-row { padding: 14px; }
  .user-account .user-identity { min-width: min(150px, 65%); }
  .user-list .pagination { flex-wrap: wrap; gap: 8px; }
}
.row-statuses { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.mp3-status { color: #efb29e; border-color: #efb29e55; background: #efb29e0a; }
.mp3-status.attached { color: #88dbaf; border-color: #88dbaf55; background: #88dbaf0a; }
.queue-toggle { margin-bottom:14px }
.subject-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr)); gap:12px; margin-top:20px }
.subject-grid .secondary-button { justify-content:flex-start; text-align:left; white-space:normal; overflow-wrap:anywhere; height:auto; min-height:48px }
.selectable-row { display:flex; align-items:center; border-bottom:1px solid #22364d }
.selectable-row .content-row { min-width:0; flex:1; border-bottom:0 }
.selectable-row input { width:18px; height:18px; margin-left:16px; accent-color:#eab965; cursor:pointer }
</style>
