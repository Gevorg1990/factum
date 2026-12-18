<script setup lang="ts">
import BookFace from '~/components/library/BookFace.vue'
import {ArrowLeft,ArrowUpRight,Columns3,Landmark,Search,Heart,Bookmark,Clock3,DoorClosed,Check} from 'lucide-vue-next'
import {secretDoorTopics} from '~/utils/library/navigation'
import {bookSearchTerms,bookSearchText,mergeBookResults,normalizeBookSearch} from '~/utils/library/search'
import {shuffleByTopic,orderByTopic} from '~/utils/library/shuffle'
import {latestReadingBookmark} from '~/utils/library/reading'
import {libraryTopics,type LibraryBook} from '~/data/library/catalog'
import {useChamberProgress} from '~/utils/library/chamberProgress'
import {hallKeyBookId,readerKeyBookId} from '~/shared/chamberProgress'
const route=useRoute()
const router=useRouter()
// Serialize the first draw in Nuxt's payload so hydration and filtering keep the same order.
const {data:catalog}=await useFetch('/api/library',{
 query:{view:'hall'},
 transform: page=>({...page,items:shuffleByTopic(page.items)})
})
const libraryBooks=shallowRef<readonly LibraryBook[]>(catalog.value?.items||[])
const hiddenKeyBook=computed(()=>libraryBooks.value.find(book=>book.file&&book.id===readerKeyBookId)
 ?? libraryBooks.value.find(book=>book.file&&book.title.trim()==='Անուշ')
 ?? libraryBooks.value.find(book=>book.file&&book.id==='gikor')
 ?? libraryBooks.value.find(book=>book.file))
const {data:shelfKeyEntry}=await useFetch('/api/library',{
 query:{book:hallKeyBookId},
 immediate:!libraryBooks.value.some(book=>book.id===hallKeyBookId),
})
const shelfKeyBook=computed(()=>libraryBooks.value.find(book=>book.id===hallKeyBookId)
 ?? shelfKeyEntry.value?.items[0]
 ?? libraryBooks.value.find(book=>book.id!==hiddenKeyBook.value?.id)
 ?? hiddenKeyBook.value)
const hallBooks=computed(()=>{
 const book=shelfKeyBook.value
 return book&&!libraryBooks.value.some(item=>item.id===book.id)?[...libraryBooks.value,book]:libraryBooks.value
})
// Finish the shelf list before creating WebGL textures. The first cards stay usable.
// The visible grid and cover downloads are still progressive.
const catalogIncomplete=ref(Boolean(catalog.value?.hasMore)),loadingCatalog=ref(false),catalogError=ref(false)
const waitingForCatalog=computed(()=>catalogIncomplete.value&&!catalogError.value)
async function finishCatalog(){
 if(loadingCatalog.value||!catalogIncomplete.value)return
 loadingCatalog.value=true
 catalogError.value=false
 try{
  const additions:LibraryBook[]=[]
  const pageCount=Math.ceil((catalog.value?.total||0)/(catalog.value?.items.length||1))
  for(let page=2;page<=pageCount;page++){
   const next=await $fetch('/api/library',{query:{view:'hall',page},timeout:12000})
   additions.push(...next.items)
   if(!next.hasMore)break
  }
  const known=new Set(libraryBooks.value.map(book=>book.id))
  const fresh=additions.filter(book=>{
   if(known.has(book.id))return false
   known.add(book.id)
   return true
  })
  fresh.forEach(book=>load(book.id))
  // Preserve the first draw, joining volumes split across page boundaries.
  libraryBooks.value=orderByTopic([...libraryBooks.value,...shuffleByTopic(fresh)])
  catalogIncomplete.value=false
 }catch{
  catalogError.value=true
 }finally{loadingCatalog.value=false}
}
const hall=ref<{visit:(index:number)=>void;reset:()=>void;focusBook:(id:string)=>boolean;findSecretEntry:(shelf:number)=>boolean;leaveSecretRoom:()=>void;enterThroughDoor:(withCamera:boolean)=>void}>(),active=ref<number|null>(null),ready=ref(false)
const {has,grant,ready:chamberProgressReady,error:chamberProgressError,sync:syncChamberProgress}=useChamberProgress()
const secretOpen=ref(false),secretVisited=ref(false)
const hallUnavailable=ref(false)
const doorUnlocked=computed(()=>has('door'))
const doorPrompt=ref(false)
function openSecretRoom(fromDoor=false){
 doorPrompt.value=fromDoor
 if(!chamberProgressReady.value)void syncChamberProgress()
 secretVisited.value=true;secretOpen.value=true
}
async function enterThroughDoor(withCamera:boolean){
 secretOpen.value=false
 await nextTick()
 hall.value?.enterThroughDoor(withCamera)
}
function unlockSecretRoom(){
 grant('door')
 secretOpen.value=false
}
async function closeSecretRoom(){
 secretOpen.value=false
 if(doorUnlocked.value){
  await nextTick()
  hall.value?.leaveSecretRoom()
 }
}
function findSecretEntry(shelf:number){
 hall.value?.findSecretEntry(shelf)
 openSecretRoom(true)
 roomFrame.value?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'})
}
function readDiscoveredBook(id:string,listen:boolean){secretOpen.value=false;readBook(id,listen?'resume':'beginning',listen)}
const {library,toggleBook}=useProgress()
const {finished,finishError}=useFinishedBooks()
const {records,load}=useLibraryReading()
const resumeBookmarks=computed(()=>Object.fromEntries(Object.entries(records.value).map(([id,state])=>[id,latestReadingBookmark(state)])))
const readerStart=ref<'beginning'|'bookmark'|'resume'>('resume')
const readerListen=ref(false)
const personal=ref<'all'|'favorites'|'reading'|'bookmarks'|'finished'>('all')
const query=ref(''),limit=ref(12),reader=ref<LibraryBook|null>(null),roomFrame=ref<HTMLElement>()
const searchTerm=computed(()=>normalizeBookSearch(query.value))
const searchIndex=computed(()=>libraryBooks.value.map(book=>({book,text:bookSearchText(book)})))
const localMatches=computed(()=>{
 if(!searchTerm.value)return libraryBooks.value
 const terms=bookSearchTerms(searchTerm.value)
 return searchIndex.value.filter(({text})=>terms.every(term=>text.includes(term))).map(({book})=>book)
})
const remoteMatches=shallowRef<readonly LibraryBook[]>([])
const searching=ref(false),searchFailed=ref(false)
const needsLookup=computed(()=>Boolean(searchTerm.value)&&(catalogIncomplete.value||localMatches.value.length===0))
const nextSearchPage=ref<number|null>(null),searchTotal=ref(0)
let searchController:AbortController|undefined
async function fetchMatches(page=1){
 const ctrl=searchController
 if(!ctrl||ctrl.signal.aborted)return
 searching.value=true
 searchFailed.value=false
 try{
  const result=await $fetch('/api/library',{query:{q:searchTerm.value,page},signal:ctrl.signal,timeout:10000,retry:0})
  if(ctrl.signal.aborted)return
  result.items.forEach(book=>load(book.id))
  remoteMatches.value=mergeBookResults(remoteMatches.value,result.items)
  searchTotal.value=result.total
  nextSearchPage.value=result.hasMore&&result.items.length?page+1:null
 }catch{
  if(!ctrl.signal.aborted)searchFailed.value=true
 }finally{if(!ctrl.signal.aborted)searching.value=false}
}
// Search independently of the hall. A slow page must not hide a book or
// replace a newer query. More matching pages are requested only on demand.
watch([searchTerm,needsLookup],([,lookup],_old,onCleanup)=>{
 remoteMatches.value=[]
 nextSearchPage.value=null
 searchTotal.value=0
 searchFailed.value=false
 searching.value=lookup
 if(!lookup)return
 const ctrl=new AbortController()
 searchController=ctrl
 const timer=setTimeout(()=>fetchMatches(),220)
 onCleanup(()=>{clearTimeout(timer);ctrl.abort()})
})
const filteredBooks=computed(()=>{
 const matches=mergeBookResults(localMatches.value,remoteMatches.value)
 return matches.filter(book=>{
  if(active.value!==null&&book.shelf!==active.value)return false
  if(personal.value==='all')return true
  if(personal.value==='favorites')return library.value.includes(book.id)
  if(personal.value==='finished')return finished.has(book.id)
  const record=records.value[book.id]
  if(personal.value==='bookmarks')return Boolean(record?.bookmarks.length)
  return !finished.has(book.id)&&record?.updatedAt&&(library.value.includes(book.id)||record.bookmarks.length)
 })
})
const availableTopics=computed(()=>{
 const counts=new Map<string,number>()
 for(const {topic} of libraryBooks.value)counts.set(topic,(counts.get(topic)??0)+1)
 const orderedTopics=[...libraryTopics.filter(topic=>topic.id!=='psychology'),libraryTopics.find(topic=>topic.id==='psychology')!]
 return orderedTopics.map(topic=>{
  const count=counts.get(topic.id)??0
  return {...topic,count,door:count===0&&topic.id==='science'}
 }).filter(topic=>topic.count>0||topic.door||!secretDoorTopics.some(id=>id===topic.id))
})
const resultCount=computed(()=>active.value===null&&personal.value==='all'
 ? Math.max(filteredBooks.value.length,searchTotal.value)
 : filteredBooks.value.length)
const visibleBooks=computed(()=>filteredBooks.value.slice(0,limit.value))
onMounted(()=>{
 libraryBooks.value.forEach(book=>load(book.id))
 // Download the 3D code in parallel with the next metadata page.
 if(waitingForCatalog.value)void import('~/components/library/GrandHall.client.vue').catch(()=>{})
 void finishCatalog()
})
async function showNextBooks(){
 if(searchTerm.value){
  if(nextSearchPage.value&&!searching.value&&limit.value+12>filteredBooks.value.length){
   await fetchMatches(nextSearchPage.value)
  }
 }else if(visibleBooks.value.length===filteredBooks.value.length)await finishCatalog()
 limit.value+=12
}
watch(searchTerm,term=>{if(term)active.value=null})
watch([query,active,personal],()=>{limit.value=12})
function visit(index:number){active.value=index;hall.value?.visit(index)}
function findBook(book:LibraryBook){
 if(!libraryBooks.value.some(item=>item.id===book.id)){
  void router.replace({path:route.path,query:{...route.query,book:book.id}})
  return
 }
 active.value=book.shelf;hall.value?.focusBook(book.id);roomFrame.value?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'})}
async function openLinkedBook(book:LibraryBook){
 active.value=book.shelf
 roomFrame.value?.scrollIntoView({behavior:'instant',block:'center'})
 await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))
 if(hall.value?.focusBook(book.id)){
  const query={...route.query}
  delete query.book
  await router.replace({path:route.path,query,hash:route.hash})
 }
}
let loadingTargetId='',focusedTargetId=''
const targetNotice=ref('')
async function onHallReady(){
 hallUnavailable.value=false
 ready.value=true
 const id=route.query.book
 if(typeof id!=='string'||!id)return
 const book=libraryBooks.value.find(item=>item.id===id)
 if(book){if(focusedTargetId===id)return;focusedTargetId=id;targetNotice.value='';await nextTick();await openLinkedBook(book);return}
 if(loadingTargetId===id)return
 loadingTargetId=id
 try{
  const result=await $fetch('/api/library',{query:{book:id}})
  if(route.query.book!==id)return
  if(!result.items.length){targetNotice.value='Նշված գիրքը գրադարանում չի գտնվել։';return}
  load(id)
  ready.value=false
  libraryBooks.value=[...libraryBooks.value,...result.items]
 }catch{targetNotice.value='Նշված գիրքը բացել չհաջողվեց։ Փորձիր կրկին։'
 }finally{loadingTargetId=''}
}
watch(()=>route.query.book,()=>{focusedTargetId='';targetNotice.value='';if(ready.value)void onHallReady()})
function readBook(id:string,start:'beginning'|'bookmark'|'resume'='resume',listen=false){readerStart.value=start;readerListen.value=listen;reader.value=libraryBooks.value.find(book=>book.id===id&&book.file)??remoteMatches.value.find(book=>book.id===id&&book.file)??null}

useHead({title:'Վիրտուալ գրադարան — COGNITIO'})
</script>
<template>
 <main class="grand-library-page">
  <div class="library-path"><NuxtLink to="/"><ArrowLeft :size="14"/>Գլխավոր</NuxtLink><span>COGNITIO · ՎԻՐՏՈՒԱԼ ԳՐԱԴԱՐԱՆ</span><span class="room-number">ԱՌԱՋԻՆ ՍՐԱՀ</span></div>
  <header class="library-title"><div><p class="library-kicker">ՄԻ ՏԱՐԱԾՔ, ՀԱԶԱՐ ԱՇԽԱՐՀ</p><h1>Գիտելիքի <em>մեծ սրահը</em></h1><p class="library-subtitle">Մարմարե սյուների ու ոսկեգույն գմբեթի ներքո՝ քո հաջորդ բացահայտումը։</p></div><div class="library-seal" aria-hidden="true"><Landmark :size="32" :stroke-width="1"/><span>COGNITIO</span></div></header>
  <section ref="roomFrame" class="grand-library-frame" aria-label="Գրադարանի ինտերակտիվ 3D միջավայր"><ClientOnly><SiteLoader v-if="waitingForCatalog" label="Բացվում է գրադարանը…" /><LazyLibraryGrandHall v-else :key="hallBooks.length" ref="hall" :books="hallBooks" :shelf-key-book-id="shelfKeyBook?.id" :paused="Boolean(reader)" :secret-open="secretOpen" :door-unlocked="doorUnlocked" :has-hidden-key="Boolean(hiddenKeyBook)" @legacy="openSecretRoom()" @ready="onHallReady" @error="hallUnavailable=true" @door="openSecretRoom(true)" @read="readBook" @listen="id=>readBook(id,'resume',true)"/><template #fallback><SiteLoader label="Բացվում է գրադարանը…" /></template></ClientOnly></section>
  <LazyLibrarySecretRoom v-if="secretVisited" :open="secretOpen" :door-prompt="doorPrompt&&!hallUnavailable" :hall-ready="ready" @enter="enterThroughDoor" :unlocked="doorUnlocked" :books="libraryBooks" :key-book="hiddenKeyBook" :shelf-key-book="shelfKeyBook" :hall-unavailable="hallUnavailable" @close="closeSecretRoom" @unlock="unlockSecretRoom" @book="readDiscoveredBook"/>
  <p v-if="chamberProgressError&&!secretOpen" role="status">Չհաջողվեց համաժամացնել գաղտնի սենյակի առաջընթացը։ <button type="button" @click="syncChamberProgress">Կրկին փորձել</button></p>
  <p v-if="targetNotice" role="status">{{targetNotice}}</p>
  <nav class="library-room-nav" aria-label="Մոտենալ գրադարանի բաժիններին">
   <button type="button" class="library-all-room" :disabled="!ready" :class="{active:active===null}" :aria-pressed="active===null" @click="active=null;hall?.reset()"><Columns3 :size="18"/><span>Ամբողջ սրահը</span></button>
   <div class="library-topic-grid">
    <template v-for="topic in availableTopics" :key="topic.id">
     <button v-if="topic.door" class="library-door-link" type="button" aria-haspopup="dialog" @click="findSecretEntry(topic.shelf)"><DoorClosed :size="17"/><span>Գաղտնի դուռ</span><ArrowUpRight :size="15"/></button>
     <button v-else type="button" :disabled="!ready" :class="{active:active===topic.shelf}" :aria-pressed="active===topic.shelf" @click="visit(topic.shelf)"><small>{{waitingForCatalog ? '…' : topic.count ? `${topic.count} գիրք` : 'Բաժին'}}</small><span>{{topic.short}}</span><ArrowUpRight :size="15"/></button>
    </template>
   </div>
  </nav>
  <section class="library-editions" aria-label="Գրքերը և բաժինները"><nav class="personal-library-tabs" aria-label="Իմ գրադարանը"><button :aria-pressed="personal==='all'" @click="personal='all'">Բոլոր գրքերը</button><button :aria-pressed="personal==='favorites'" @click="personal='favorites';active=null"><Heart :size="15"/>Պահպանված գրքեր</button><button :aria-pressed="personal==='reading'" @click="personal='reading';active=null"><Clock3 :size="15"/>Շարունակել կարդալ</button><button :aria-pressed="personal==='bookmarks'" @click="personal='bookmarks';active=null"><Bookmark :size="15"/>Էջանշաններով</button>
    <button type="button" :aria-pressed="personal==='finished'" @click="personal='finished';active=null"><Check :size="16" aria-hidden="true"/>Կարդացած գրքեր</button>
   </nav>
   <p v-if="finishError" role="alert">Այս դիտարկիչում չհաջողվեց պահպանել կարդացած գրքերի նշումները։</p>
   <header><div><h2>Գտիր քո գիրքը</h2><p>{{catalog?.total||libraryBooks.length}} տարբեր գիրք · Հայերեն բնագրեր</p></div><label class="catalog-search"><Search :size="17"/><input v-model="query" maxlength="160" type="search" placeholder="Գրքի անուն կամ հեղինակ…" aria-label="Որոնել գրադարանի գրքերը"/></label></header><p class="catalog-results" role="status">{{searching&&!filteredBooks.length?'Որոնում ենք…':resultCount+' գիրք'}}{{active!==null?' · '+libraryTopics.find(topic=>topic.shelf===active)?.short:''}}</p><div class="edition-grid"><article v-for="book in visibleBooks" :key="book.id" class="edition-card" :class="{'is-finished':finished.has(book.id)}" :style="{'--book-accent':book.color}"><button type="button" class="edition-main" :disabled="!ready" :aria-label="`${book.title}՝ գտնել դարակում`" @click="findBook(book)"><span class="edition-cover"><BookFace :src="book.cover" :alt="`${book.title} գրքի շապիկ`" loading="lazy"/><span v-if="finished.has(book.id)" class="finished-seal" aria-hidden="true"><Check :size="17" :stroke-width="3"/></span></span><span class="edition-details"><small>{{libraryTopics.find(topic=>topic.id===book.topic)?.short}}</small><strong>{{book.title}}</strong><span>{{book.author}}</span><b>Գտնել դարակում <ArrowUpRight :size="13" aria-hidden="true"/></b></span></button>
    <LibraryBookActions :book="book" :saved="library.includes(book.id)" :bookmark="resumeBookmarks[book.id]"
      @read="readBook(book.id,'beginning')" @listen="readBook(book.id,'resume',true)"
      @save="toggleBook(book.id)" @resume="readBook(book.id,'bookmark')"/>
   </article></div><p v-if="searchFailed" role="status">Որոնումը չհաջողվեց։ <button type="button" @click="fetchMatches(nextSearchPage??1)">Կրկին փորձել</button></p><p v-else-if="catalogError&&!searchTerm" role="status">Բոլոր գրքերը բեռնել չհաջողվեց։ Փորձիր կրկին։</p><div v-else-if="!searching&&!nextSearchPage&&!filteredBooks.length" class="catalog-empty">{{personal==='finished'&&!query.trim()&&!catalogIncomplete ? active===null ? 'Կարդացած գրքերդ այստեղ կերևան, երբ սեղմես «Նշել որպես կարդացած»։' : 'Այս բաժնում դեռ կարդացած գիրք չես նշել։' : active!==null&&!query.trim() ? catalogIncomplete ? 'Բաժնի գրքերը բեռնվում են…' : 'Այս բաժնում դեռ գրքեր չկան։' : 'Գիրք չի գտնվել։ Փոխիր որոնումը կամ ընտրիր «Ամբողջ սրահը»։'}}</div><button v-if="visibleBooks.length<filteredBooks.length||nextSearchPage||(catalogIncomplete&&!searchTerm)" class="catalog-more" :disabled="(searchTerm?searching:loadingCatalog)&&visibleBooks.length===filteredBooks.length" @click="showNextBooks">Ցույց տալ հաջորդ գրքերը</button></section>
  <LazyLibraryBookReader v-if="reader" :key="reader.id+':'+readerStart+':'+readerListen" :book="reader" :start="readerStart" :listen="readerListen" :has-hidden-key="reader.id===hiddenKeyBook?.id" @close="reader=null"/>
 </main>
</template>
<style scoped>
.grand-library-frame{position:relative}
.grand-library-frame>.site-loader{height:100%}
.library-topic-grid .library-door-link{color:#f1d5a0;background:#39291b66}

.edition-card.is-finished{border-color:#569b88}
.edition-card .finished-seal{position:absolute;z-index:2;right:6px;bottom:6px;display:grid;place-items:center;width:26px;height:26px;color:#effff3;background:#17624e;border:1px solid #b9eed9;border-radius:50%;box-shadow:0 2px 6px #0008}
.personal-library-tabs{display:flex;flex-wrap:wrap;gap:9px;margin:0 0 24px}.personal-library-tabs button{display:flex;align-items:center;gap:8px;padding:10px 14px;border:1px solid #b49a633f;border-radius:20px;background:#101e31;font-size:10px;color:#aebdcb}.personal-library-tabs button[aria-pressed=true]{color:#e4c58a;border-color:#c5a267aa;background:#b7975c16}

.catalog-search{display:flex;align-items:center;gap:10px;padding:12px 14px;border:1px solid #bca46c40;border-radius:10px;background:#122238;color:#b5c1cc}.catalog-search input{background:transparent;outline:none;width:240px;max-width:100%;font-size:11px;color:#eadfc9}.catalog-results{font-size:10px;color:#9aabba;margin-bottom:16px}.catalog-empty{padding:35px;text-align:center;color:#a8b6c4;font-size:12px;border:1px dashed #ad976442;border-radius:12px}.catalog-more{display:block;margin:24px auto 0;border:1px solid #bba16b60;border-radius:9px;padding:12px 20px;color:#dfc590;font-size:11px}.library-editions header>div>p{margin-top:10px;font-size:10px;color:#91a3b2}@media(max-width:600px){.catalog-search{width:100%}.catalog-search input{width:100%}}

.library-editions{margin-top:32px}.library-editions>header{display:flex;align-items:baseline;justify-content:space-between;gap:15px;margin-bottom:17px}.library-editions h2{font-size:19px;color:#e3d4b6;font-weight:500}.library-editions header p{font-size:10px;color:#91a3b2}.edition-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px}.edition-card{padding:15px;border:1px solid #bda16a30;border-radius:12px;background:linear-gradient(145deg,#172638,#0b1829)}.edition-card>button{display:flex;width:100%;gap:13px;text-align:left}.edition-card img{width:66px;height:103px;object-fit:contain;flex-shrink:0;background:#091321;box-shadow:4px 5px 12px #0006;border-radius:2px}.edition-card button>span{display:flex;flex-direction:column;gap:7px}.edition-card small{color:#baa16f;font-size:8px}.edition-card strong{color:#f0e4cc;font-size:12px;line-height:1.6;font-weight:500}.edition-card span span{font-size:9px;color:#a1b2bf;line-height:1.6}.edition-card em{font-style:normal;font-size:8px;color:#7e94a7}.edition-card b{font-size:9px;font-weight:400;color:#d5b879;margin-top:4px}.edition-card>a{display:block;margin-top:12px;font-size:7px;color:#8b9aab}.edition-card button:disabled{opacity:.5}@media(max-width:1100px){.edition-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){.library-editions>header{align-items:flex-start;flex-direction:column;gap:9px}.edition-grid{grid-template-columns:1fr}.edition-card img{width:59px;height:90px}}

.grand-library-page{max-width:1500px;margin:auto;padding:25px 35px 55px;color:#eae6dc}.library-path{display:flex;justify-content:space-between;align-items:center;gap:15px;font-size:9px;letter-spacing:1.7px;color:#8f9faa}.library-path>a{display:flex;align-items:center;gap:8px;letter-spacing:0;font-size:11px}.room-number{border:1px solid #c4a66d40;border-radius:20px;padding:7px 11px;font-size:8px;letter-spacing:1px;color:#c4ac81}.library-title{display:flex;align-items:center;justify-content:space-between;padding:32px 0 27px}.library-kicker{font-size:9px;letter-spacing:2.6px;color:#b99b67;margin-bottom:10px}.library-title h1{font-size:clamp(27px,3vw,43px);font-weight:500;line-height:1.3;letter-spacing:-.8px}.library-title h1 em{color:#e0c797;font-style:normal}.library-subtitle{font-size:12px;color:#9cabb6;margin-top:13px;line-height:1.8}.library-seal{width:78px;height:78px;display:flex;flex-direction:column;gap:7px;align-items:center;justify-content:center;border:1px solid #b99b6740;border-radius:50%;color:#c5aa78}.library-seal span{font-size:7px;letter-spacing:2px}.grand-library-frame{height:min(72vh,790px);min-height:580px;border:1px solid #b3935c65;border-radius:17px;overflow:hidden;box-shadow:0 22px 65px #0004;background:#17212c}.library-placeholder{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;background:radial-gradient(ellipse,#344042,#111c28);font-size:12px;color:#d5bc8e}.library-room-nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));border:1px solid #baa16c30;border-radius:12px;margin-top:15px;background:linear-gradient(100deg,#12212f,#0b192a)}.library-room-nav button{display:flex;align-items:center;justify-content:center;gap:10px;padding:19px 12px;font-size:11px;color:#a6b4bc;position:relative;transition:background .25s,color .25s}.library-room-nav button+button{border-left:1px solid #baa16c25}.library-room-nav small{font-size:9px;color:#b09769}.library-room-nav button>svg:last-child{color:#a99571}.library-room-nav button.active,.library-room-nav button:hover{color:#f1dfb7;background:#ba9b5d12}.library-room-nav button.active::after{content:'';position:absolute;left:25%;right:25%;bottom:0;height:2px;background:#ccb079}.library-room-nav button:disabled{opacity:.4}.library-room-nav button:focus-visible{outline:2px solid #d9bd87;outline-offset:3px}@media(max-width:900px){.grand-library-page{padding:20px 18px 40px}.library-room-nav button{font-size:10px;gap:6px;padding:16px 7px}.library-room-nav button>svg:last-child{display:none}}@media(max-width:600px){.grand-library-page{padding:18px 10px 35px}.library-path>span:nth-child(2){display:none}.library-title{padding:25px 4px}.library-seal{display:none}.library-title h1{font-size:28px}.library-subtitle{font-size:10px;max-width:310px}.grand-library-frame{height:70svh;min-height:580px;border-radius:12px}.library-room-nav{display:flex;overflow-x:auto;scrollbar-width:thin}.library-room-nav button{flex:0 0 auto;min-width:115px;font-size:10px}.library-kicker{font-size:8px}}@media(prefers-reduced-motion:reduce){.library-room-nav button{transition:none}}
@media(hover:hover) and (pointer:fine){.library-room-nav>button:not(:focus-visible):hover{outline:none}}

/* Each card borrows its light and trim from the book's catalog cover color. */
.edition-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.edition-card{position:relative;isolation:isolate;display:flex;flex-direction:column;min-width:0;min-height:222px;padding:17px;border:1px solid color-mix(in srgb,var(--book-accent) 42%,#8b815d);border-radius:16px;background:#101e2c;box-shadow:inset 0 1px #ffffff12,0 12px 30px #0003;transition:background-color .18s ease,border-color .18s ease}
.edition-card:has(:focus-visible){border-color:#c6ab77}
@media(hover:hover) and (pointer:fine){
 .edition-card:hover{background-color:color-mix(in srgb,var(--book-accent) 22%,#101e2c);border-color:color-mix(in srgb,var(--book-accent) 45%,#d4bd8b)}
 .edition-card>.edition-main:not(:disabled):hover{filter:none}
 .edition-card>.edition-main:not(:disabled):not(:focus-visible):hover{outline:none}
}
.edition-card::before{content:'';position:absolute;top:17px;bottom:17px;left:0;width:3px;border-radius:0 3px 3px 0;background:var(--book-accent)}
.edition-card>.edition-main{display:flex;align-items:flex-start;gap:17px;width:100%;min-width:0;text-align:left}
.edition-card>.edition-main:focus-visible,.edition-card>button:not(.edition-main):focus-visible{outline:2px solid #e8cc91;outline-offset:4px}
.edition-card>.edition-main:disabled{opacity:1}
.edition-card .edition-cover{display:block;position:relative;z-index:0;flex:0 0 108px;width:108px;height:154px;overflow:hidden;border:0;border-radius:5px;background:#142231;box-shadow:-5px 12px 12px #000a,inset -2px 0 #ffffff22}
.edition-card .edition-cover .book-face{display:block;width:100%;max-width:100%;height:100%;object-position:center;border-radius:0 2px 2px 0;box-shadow:none;background:#142231}
.edition-card .edition-details{position:relative;overflow-wrap:anywhere;z-index:1;display:flex;flex:1;flex-direction:column;align-self:stretch;gap:9px;min-width:0;min-height:154px;padding:11px 12px;border:1px solid #ffffff19;border-radius:9px;background:#061421;box-shadow:inset 0 1px #ffffff0c}
.edition-card .edition-details small{align-self:flex-start;padding:0;color:#c8d5df;font-size:11px;font-weight:650;line-height:1.5}
.edition-card .edition-details strong{font-size:clamp(16px,1.35vw,19px);line-height:1.5;font-weight:800;color:#fff;text-shadow:0 1px 2px #000}
.edition-card .edition-details>span{font-size:13px;line-height:1.65;font-weight:650;color:#f1f5f8}
.edition-card .edition-details b{display:inline-flex;align-items:center;gap:5px;margin-top:auto;padding-top:8px;border-top:1px solid #ffffff22;font-size:11px;font-weight:700;color:#ffe0a2}


.edition-card .catalog-reading-actions{margin-top:auto;padding-top:13px}
@media(max-width:1100px){.edition-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:650px){.edition-grid{grid-template-columns:1fr}.edition-card{min-height:0}.edition-card .edition-cover{flex-basis:90px;width:90px;height:130px}.edition-card .edition-details{min-height:130px}}
@media(prefers-reduced-motion:reduce){.edition-card{transition:none}}
/* Keep the hall control separate from the growing subject list. */
.library-room-nav{display:block;overflow:visible;padding:12px;border-color:#baa16c43}
.library-room-nav .library-all-room{display:flex;width:100%;min-width:0;min-height:52px;justify-content:flex-start;gap:11px;padding:12px 17px;border:1px solid #baa16c4d;border-radius:9px;background:#17283b;color:#e5d3ae;font-size:12px;font-weight:700;text-align:left}
.library-room-nav .library-all-room:hover,.library-room-nav .library-all-room.active{border-color:#d4b679;background:#26394a;color:#fff1d3}
.library-topic-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;min-width:0;margin-top:10px}
.library-topic-grid button{display:grid;grid-template-columns:minmax(0,1fr) auto;align-content:center;column-gap:7px;row-gap:4px;min-width:0;min-height:68px;padding:10px 12px;border:1px solid #baa16c30;border-radius:9px;background:#0d1c2c;text-align:left}
.library-room-nav .library-topic-grid button+button{border-left:1px solid #baa16c30}
.library-topic-grid button small{grid-column:1;font-size:9px;line-height:1.3}
.library-topic-grid button span{grid-column:1;min-width:0;line-height:1.45}
.library-topic-grid button>svg:last-child{grid-column:2;grid-row:1 / 3;align-self:center;display:block}
.library-room-nav .library-topic-grid button:is(:hover,.active,:focus-visible){border-color:#cbae79;background:#25374a;color:#fff1d3}
.library-room-nav button.active::after{display:none}
@media(max-width:600px){.library-room-nav{display:block;overflow:visible;padding:10px}.library-room-nav .library-all-room{width:100%;min-width:0;min-height:48px;padding:10px 14px}.library-topic-grid{grid-auto-flow:column;grid-template-columns:none;grid-template-rows:repeat(2,minmax(64px,auto));grid-auto-columns:minmax(174px,52vw);overflow-x:auto;overscroll-behavior-x:contain;padding-bottom:5px;scrollbar-width:thin}.library-topic-grid button{min-width:0;min-height:64px;padding:9px 10px}.library-topic-grid button>svg:last-child{display:none}}

/* The page block and rear board sit behind the full front board. */
.edition-card .edition-cover{
 overflow:visible;isolation:isolate;background:none;border-radius:3px 2px 2px 3px;
 box-shadow:6px 6px 0 -1px var(--book-accent,#443325),9px 11px 10px -5px #02040cce,5px 14px 23px -9px #000d;
}
.edition-card .edition-cover::before{
 content:'';position:absolute;pointer-events:none;inset:3px -4px -4px 4px;z-index:-1;
 border-radius:2px 3px 3px 1px;
 background:linear-gradient(90deg,#26170680,transparent 12%,transparent 96%,#37231936),
 repeating-linear-gradient(0deg,#decdb2 0 1px,#f6edd7 1px 2px,#b29d7f 2px 3px);
 box-shadow:inset -1px 0 #fffad7,inset -2px 0 #8c785e,inset -3px 0 #eedfc6;
}
.edition-card .edition-cover .book-face{border-radius:3px 2px 2px 3px;box-shadow:1px 2px 3px #0007}

.edition-card .edition-cover{transform:perspective(630px) rotateY(-9deg) rotateZ(-1deg);transform-origin:left center}
@media(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference){
 .edition-card .edition-cover{transition:transform .24s ease}
 .edition-main:is(:hover,:focus-visible):not(:disabled) .edition-cover{transform:perspective(630px) rotateY(-3deg) translateY(-3px)}
}
</style>
