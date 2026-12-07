<script setup lang="ts">
import {ArrowLeft,ArrowUpRight,Columns3,Landmark,Move3D,Search,BookOpen,Heart,Bookmark,Clock3,Volume2,DoorClosed} from 'lucide-vue-next'
import {normalizeBookSearch,secretDoorTopics} from '~/utils/library/navigation'
import {latestReadingBookmark,readingPositionLabel} from '~/utils/library/reading'
import {libraryTopics,type LibraryBook} from '~/data/library/catalog'
import {hallKeyBookId,useChamberProgress} from '~/utils/library/chamberProgress'
const route=useRoute()
const router=useRouter()
const {data:catalog}=await useFetch('/api/library')
const libraryBooks=shallowRef<readonly LibraryBook[]>(catalog.value?.items||[])
const hiddenKeyBook=computed(()=>libraryBooks.value.find(book=>book.file&&book.title.trim()==='Անուշ')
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
const catalogPage=ref(1),moreCatalog=ref(Boolean(catalog.value?.hasMore)),loadingCatalog=ref(false)
async function loadMoreCatalog(){loadingCatalog.value=true;try{const next=await $fetch('/api/library',{query:{page:catalogPage.value+1}});const known=new Set(libraryBooks.value.map(book=>book.id));libraryBooks.value=[...libraryBooks.value,...next.items.filter(book=>!known.has(book.id))];catalogPage.value++;moreCatalog.value=Boolean(next.hasMore)}finally{loadingCatalog.value=false}}
const hall=ref<{visit:(index:number)=>void;reset:()=>void;focusBook:(id:string)=>boolean;findSecretEntry:(shelf:number)=>boolean;leaveSecretRoom:()=>void;enterArchive:()=>boolean}>(),active=ref<number|null>(null),ready=ref(false)
const {has,grant,ready:chamberProgressReady,error:chamberProgressError,sync:syncChamberProgress}=useChamberProgress()
const secretOpen=ref(false),secretVisited=ref(false),fallbackChamber=ref(false)
const hallUnavailable=ref(false)
const doorUnlocked=computed(()=>has('door'))
const fallbackUI=ref<{open:(object:'passage')=>void}>()
function openSecretRoom(){
 if(!chamberProgressReady.value){void syncChamberProgress();return}
 secretVisited.value=true;secretOpen.value=true
}
function unlockSecretRoom(){
 grant('door')
 secretOpen.value=false
}
async function closeSecretRoom(){
 secretOpen.value=false
 if(doorUnlocked.value){
  await nextTick()
  if(fallbackChamber.value)leaveFallback()
  else hall.value?.leaveSecretRoom()
 }
}
function leaveFallback(){fallbackChamber.value=false}
function findSecretEntry(shelf:number){
 if(!hall.value?.findSecretEntry(shelf)){
  if(!doorUnlocked.value){openSecretRoom();return}
  fallbackChamber.value=true
 }
 roomFrame.value?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'})
}
function enterArchive(){
 if(!hall.value?.enterArchive())fallbackChamber.value=true
 roomFrame.value?.scrollIntoView({behavior:'instant',block:'center'})
}
function readDiscoveredBook(id:string,listen:boolean){secretOpen.value=false;readBook(id,listen?'resume':'beginning',listen)}
const {library,toggleBook}=useProgress()
const {records,load}=useLibraryReading()
const resumeBookmarks=computed(()=>Object.fromEntries(Object.entries(records.value).map(([id,state])=>[id,latestReadingBookmark(state)])))
const readerStart=ref<'beginning'|'bookmark'|'resume'>('resume')
const readerListen=ref(false)
const personal=ref<'all'|'favorites'|'reading'|'bookmarks'>('all')
const query=ref(''),limit=ref(12),reader=ref<LibraryBook|null>(null),roomFrame=ref<HTMLElement>()
const filteredBooks=computed(()=>{const term=normalizeBookSearch(query.value);return libraryBooks.value.filter(book=>(personal.value==='all'||personal.value==='favorites'&&library.value.includes(book.id)||personal.value==='reading'&&Boolean(records.value[book.id]?.updatedAt)&&(library.value.includes(book.id)||Boolean(records.value[book.id]?.bookmarks.length))||personal.value==='bookmarks'&&Boolean(records.value[book.id]?.bookmarks.length))&&(active.value===null||book.shelf===active.value)&&normalizeBookSearch(`${book.title} ${book.originalTitle} ${book.author}`).includes(term))})
const availableTopics=computed(()=>{
 const counts=new Map<string,number>()
 for(const {topic} of libraryBooks.value)counts.set(topic,(counts.get(topic)??0)+1)
 const orderedTopics=[...libraryTopics.filter(topic=>topic.id!=='psychology'),libraryTopics.find(topic=>topic.id==='psychology')!]
 return orderedTopics.map(topic=>{
  const count=counts.get(topic.id)??0
  return {...topic,count,door:count===0&&topic.id==='science'}
 }).filter(topic=>topic.count>0||topic.door||!secretDoorTopics.some(id=>id===topic.id))
})
const visibleBooks=computed(()=>filteredBooks.value.slice(0,limit.value))
onMounted(()=>libraryBooks.value.forEach(book=>load(book.id)))
watch([query,active,personal],()=>{limit.value=12})
function visit(index:number){active.value=index;hall.value?.visit(index)}
function findBook(book:LibraryBook){active.value=book.shelf;hall.value?.focusBook(book.id);roomFrame.value?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'})}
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
function readBook(id:string,start:'beginning'|'bookmark'|'resume'='resume',listen=false){readerStart.value=start;readerListen.value=listen;reader.value=libraryBooks.value.find(book=>book.id===id&&book.file)||null}

useHead({title:'Վիրտուալ գրադարան — COGNITIO'})
</script>
<template>
 <main class="grand-library-page">
  <div class="library-path"><NuxtLink to="/"><ArrowLeft :size="14"/>Գլխավոր</NuxtLink><span>COGNITIO · ՎԻՐՏՈՒԱԼ ԳՐԱԴԱՐԱՆ</span><span class="room-number">ԱՌԱՋԻՆ ՍՐԱՀ</span></div>
  <header class="library-title"><div><p class="library-kicker">ՄԻ ՏԱՐԱԾՔ, ՀԱԶԱՐ ԱՇԽԱՐՀ</p><h1>Գիտելիքի <em>մեծ սրահը</em></h1><p class="library-subtitle">Մարմարե սյուների ու ոսկեգույն գմբեթի ներքո՝ քո հաջորդ բացահայտումը։</p></div><div class="library-seal" aria-hidden="true"><Landmark :size="32" :stroke-width="1"/><span>COGNITIO</span></div></header>
  <section ref="roomFrame" class="grand-library-frame" aria-label="Գրադարանի ինտերակտիվ 3D միջավայր"><ClientOnly><LazyLibraryGrandHall :key="hallBooks.length" ref="hall" :books="hallBooks" :shelf-key-book-id="shelfKeyBook?.id" :paused="Boolean(reader)" :secret-open="secretOpen" :door-unlocked="doorUnlocked" :has-hidden-key="Boolean(hiddenKeyBook)" @legacy="openSecretRoom" @ready="onHallReady" @error="hallUnavailable=true" @door="openSecretRoom" @read="readBook" @listen="id=>readBook(id,'resume',true)"/><template #fallback><SiteLoader mode="region" label="Բացվում է գրադարանը…" /></template></ClientOnly><LazyLibraryChamberWorld v-if="fallbackChamber" ref="fallbackUI" :anchors="[]" fallback archive-on-entry @leave="leaveFallback" @explore="fallbackUI?.open('passage')" @legacy="openSecretRoom"/></section>
  <LazyLibrarySecretRoom v-if="secretVisited" :open="secretOpen" :unlocked="doorUnlocked" :books="libraryBooks" :key-book="hiddenKeyBook" :shelf-key-book="shelfKeyBook" :hall-unavailable="hallUnavailable" @close="closeSecretRoom" @unlock="unlockSecretRoom" @book="readDiscoveredBook"/>
  <p v-if="chamberProgressError" role="status">Չհաջողվեց համաժամացնել գաղտնի սենյակի առաջընթացը։ <button type="button" @click="syncChamberProgress">Կրկին փորձել</button></p>
  <p v-if="targetNotice" role="status">{{targetNotice}}</p>
  <nav class="library-room-nav" aria-label="Մոտենալ գրադարանի բաժիններին">
   <button type="button" class="library-all-room" :disabled="!ready" :class="{active:active===null}" :aria-pressed="active===null" @click="active=null;hall?.reset()"><Columns3 :size="18"/><span>Ամբողջ սրահը</span></button>
   <div class="library-topic-grid">
    <template v-for="topic in availableTopics" :key="topic.id">
     <button v-if="topic.door" class="library-door-link" type="button" @click="findSecretEntry(topic.shelf)"><DoorClosed :size="17"/><span>Գաղտնի դուռ</span><ArrowUpRight :size="15"/></button>
     <button v-else type="button" :disabled="!ready" :class="{active:active===topic.shelf}" :aria-pressed="active===topic.shelf" @click="visit(topic.shelf)"><small>{{topic.count ? `${topic.count} գիրք` : 'Բաժին'}}</small><span>{{topic.short}}</span><ArrowUpRight :size="15"/></button>
    </template>
   </div>
   <button v-if="doorUnlocked" type="button" class="library-all-room" @click="enterArchive"><BookOpen :size="18" aria-hidden="true"/>Գաղտնի պահոց</button>
  </nav>
  <section class="library-editions" aria-label="Գրքերը և բաժինները"><nav class="personal-library-tabs" aria-label="Իմ գրադարանը"><button :aria-pressed="personal==='all'" @click="personal='all'">Բոլոր գրքերը</button><button :aria-pressed="personal==='favorites'" @click="personal='favorites';active=null"><Heart :size="15"/>Պահպանված գրքեր</button><button :aria-pressed="personal==='reading'" @click="personal='reading';active=null"><Clock3 :size="15"/>Շարունակել կարդալ</button><button :aria-pressed="personal==='bookmarks'" @click="personal='bookmarks';active=null"><Bookmark :size="15"/>Էջանշաններով</button></nav><header><div><h2>Գտիր քո գիրքը</h2><p>{{catalog?.total||libraryBooks.length}} տարբեր գիրք · Հայերեն բնագրեր</p></div><label class="catalog-search"><Search :size="17"/><input v-model="query" type="search" placeholder="Գրքի անուն կամ հեղինակ…" aria-label="Որոնել գրադարանի գրքերը"/></label></header><p class="catalog-results" role="status">{{filteredBooks.length}} գիրք{{active!==null?' · '+libraryTopics.find(topic=>topic.shelf===active)?.short:''}}</p><div class="edition-grid"><article v-for="book in visibleBooks" :key="book.id" class="edition-card" :style="{'--book-accent':book.color}"><button type="button" class="edition-main" :disabled="!ready" :aria-label="`${book.title}՝ գտնել դարակում`" @click="findBook(book)"><span class="edition-cover"><img :src="book.cover" :alt="`${book.title} գրքի շապիկ`" width="108" height="154" loading="lazy" decoding="async"/></span><span class="edition-details"><small>{{libraryTopics.find(topic=>topic.id===book.topic)?.short}}</small><strong>{{book.title}}</strong><span>{{book.author}}</span><b>Գտնել դարակում <ArrowUpRight :size="13" aria-hidden="true"/></b></span></button><button type="button" class="catalog-favorite save-control" :aria-pressed="library.includes(book.id)" @click="toggleBook(book.id)"><Heart :size="14" :fill="library.includes(book.id)?'currentColor':'none'"/>{{library.includes(book.id)?'Պահպանված է':'Պահպանել'}}</button><div v-if="book.editionUrl" class="catalog-reading-actions"><a class="catalog-read" :href="book.editionUrl" target="_blank" rel="noopener noreferrer"><BookOpen :size="14"/>Կարդալ թվային հրատարակությունը <ArrowUpRight :size="13" aria-hidden="true"/></a></div><div v-else-if="book.file" class="catalog-reading-actions"><button type="button" class="catalog-read" @click="readBook(book.id,'beginning')"><BookOpen :size="14"/>Կարդալ</button><button type="button" class="catalog-read catalog-listen" @click="readBook(book.id,'resume',true)"><Volume2 :size="14"/>Լսել</button><button v-if="resumeBookmarks[book.id]" type="button" class="catalog-read catalog-resume" :title="'Շարունակել կարդալ · '+(resumeBookmarks[book.id]!.excerpt||readingPositionLabel(book.topic,resumeBookmarks[book.id]!))" :aria-label="'Շարունակել կարդալ · '+readingPositionLabel(book.topic,resumeBookmarks[book.id]!)" @click="readBook(book.id,'bookmark')"><Clock3 :size="14"/><span>{{readingPositionLabel(book.topic,resumeBookmarks[book.id]!)}}</span></button></div></article></div><div v-if="!filteredBooks.length" class="catalog-empty">{{active!==null&&!query.trim() ? moreCatalog ? 'Այս բաժնի գրքերը կարող են լինել հաջորդ էջերում․ բեռնիր ևս գրքեր։' : 'Այս բաժնում դեռ գրքեր չկան։' : 'Գիրք չի գտնվել։ Փոխիր որոնումը կամ ընտրիր «Ամբողջ սրահը»։'}}</div><button v-if="visibleBooks.length<filteredBooks.length" class="catalog-more" @click="limit+=12">Ցույց տալ հաջորդ գրքերը</button></section>
  <LazyLibraryBookReader v-if="reader" :key="reader.id+':'+readerStart+':'+readerListen" :book="reader" :start="readerStart" :listen="readerListen" :has-hidden-key="reader.id===hiddenKeyBook?.id" @close="reader=null"/>
  <button v-if="moreCatalog" class="catalog-more" :disabled="loadingCatalog" @click="loadMoreCatalog">{{loadingCatalog?'Բեռնվում է…':'Բեռնել ևս գրքեր'}}</button>
  <footer class="library-room-note"><span><Move3D :size="15"/>Քայլիր սրահում և բացահայտիր տարածքը։</span><p>Ոգեշնչված ԱՄՆ Կոնգրեսի գրադարանի շքեղ ընթերցասրահից։ <a href="https://www.loc.gov/about/online-tours/thomas-jefferson-building/main-reading-room/" target="_blank" rel="noopener noreferrer">Տես ոգեշնչման աղբյուրը ↗</a></p></footer>
 </main>
</template>
<style scoped>
.grand-library-frame{position:relative}
.library-topic-grid .library-door-link{color:#f1d5a0;background:#39291b66}

.personal-library-tabs{display:flex;flex-wrap:wrap;gap:9px;margin:0 0 24px}.personal-library-tabs button{display:flex;align-items:center;gap:8px;padding:10px 14px;border:1px solid #b49a633f;border-radius:20px;background:#101e31;font-size:10px;color:#aebdcb}.personal-library-tabs button[aria-pressed=true]{color:#e4c58a;border-color:#c5a267aa;background:#b7975c16}.edition-card>.catalog-favorite{display:inline-flex;width:auto;align-self:flex-start;align-items:center;gap:7px;margin-top:12px;padding:8px 10px;border:1px solid #b69a6340;border-radius:7px;font-size:9px;color:#aabac8}.edition-card>.catalog-favorite[aria-pressed=true]{color:#e3bd79;border-color:#c09f5e88}

.catalog-search{display:flex;align-items:center;gap:10px;padding:12px 14px;border:1px solid #bca46c40;border-radius:10px;background:#122238;color:#b5c1cc}.catalog-search input{background:transparent;outline:none;width:240px;max-width:100%;font-size:11px;color:#eadfc9}.catalog-results{font-size:10px;color:#9aabba;margin-bottom:16px}.catalog-reading-actions>.catalog-read{width:auto;align-items:center;justify-content:center;gap:8px;margin-top:14px;padding:9px 12px;border:1px solid #bd9f6560;border-radius:7px;font-size:10px;color:#e0c896}.catalog-empty{padding:35px;text-align:center;color:#a8b6c4;font-size:12px;border:1px dashed #ad976442;border-radius:12px}.catalog-more{display:block;margin:24px auto 0;border:1px solid #bba16b60;border-radius:9px;padding:12px 20px;color:#dfc590;font-size:11px}.library-editions header>div>p{margin-top:10px;font-size:10px;color:#91a3b2}@media(max-width:600px){.catalog-search{width:100%}.catalog-search input{width:100%}}

.library-editions{margin-top:32px}.library-editions>header{display:flex;align-items:baseline;justify-content:space-between;gap:15px;margin-bottom:17px}.library-editions h2{font-size:19px;color:#e3d4b6;font-weight:500}.library-editions header p{font-size:10px;color:#91a3b2}.edition-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px}.edition-card{padding:15px;border:1px solid #bda16a30;border-radius:12px;background:linear-gradient(145deg,#172638,#0b1829)}.edition-card>button{display:flex;width:100%;gap:13px;text-align:left}.edition-card img{width:66px;height:103px;object-fit:cover;flex-shrink:0;background:#091321;box-shadow:4px 5px 12px #0006;border-radius:2px}.edition-card button>span{display:flex;flex-direction:column;gap:7px}.edition-card small{color:#baa16f;font-size:8px}.edition-card strong{color:#f0e4cc;font-size:12px;line-height:1.6;font-weight:500}.edition-card span span{font-size:9px;color:#a1b2bf;line-height:1.6}.edition-card em{font-style:normal;font-size:8px;color:#7e94a7}.edition-card b{font-size:9px;font-weight:400;color:#d5b879;margin-top:4px}.edition-card>a{display:block;margin-top:12px;font-size:7px;color:#8b9aab}.edition-card button:disabled{opacity:.5}@media(max-width:1100px){.edition-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){.library-editions>header{align-items:flex-start;flex-direction:column;gap:9px}.edition-grid{grid-template-columns:1fr}.edition-card img{width:59px;height:90px}}

.grand-library-page{max-width:1500px;margin:auto;padding:25px 35px 55px;color:#eae6dc}.library-path{display:flex;justify-content:space-between;align-items:center;gap:15px;font-size:9px;letter-spacing:1.7px;color:#8f9faa}.library-path>a{display:flex;align-items:center;gap:8px;letter-spacing:0;font-size:11px}.room-number{border:1px solid #c4a66d40;border-radius:20px;padding:7px 11px;font-size:8px;letter-spacing:1px;color:#c4ac81}.library-title{display:flex;align-items:center;justify-content:space-between;padding:32px 0 27px}.library-kicker{font-size:9px;letter-spacing:2.6px;color:#b99b67;margin-bottom:10px}.library-title h1{font-size:clamp(27px,3vw,43px);font-weight:500;line-height:1.3;letter-spacing:-.8px}.library-title h1 em{color:#e0c797;font-style:normal}.library-subtitle{font-size:12px;color:#9cabb6;margin-top:13px;line-height:1.8}.library-seal{width:78px;height:78px;display:flex;flex-direction:column;gap:7px;align-items:center;justify-content:center;border:1px solid #b99b6740;border-radius:50%;color:#c5aa78}.library-seal span{font-size:7px;letter-spacing:2px}.grand-library-frame{height:min(72vh,790px);min-height:580px;border:1px solid #b3935c65;border-radius:17px;overflow:hidden;box-shadow:0 22px 65px #0004;background:#17212c}.library-placeholder{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;background:radial-gradient(ellipse,#344042,#111c28);font-size:12px;color:#d5bc8e}.library-room-nav{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));border:1px solid #baa16c30;border-radius:12px;margin-top:15px;background:linear-gradient(100deg,#12212f,#0b192a)}.library-room-nav button{display:flex;align-items:center;justify-content:center;gap:10px;padding:19px 12px;font-size:11px;color:#a6b4bc;position:relative;transition:background .25s,color .25s}.library-room-nav button+button{border-left:1px solid #baa16c25}.library-room-nav small{font-size:9px;color:#b09769}.library-room-nav button>svg:last-child{color:#a99571}.library-room-nav button.active,.library-room-nav button:hover{color:#f1dfb7;background:#ba9b5d12}.library-room-nav button.active::after{content:'';position:absolute;left:25%;right:25%;bottom:0;height:2px;background:#ccb079}.library-room-nav button:disabled{opacity:.4}.library-room-nav button:focus-visible{outline:2px solid #d9bd87;outline-offset:3px}.library-room-note{display:flex;justify-content:space-between;align-items:flex-start;gap:25px;padding-top:20px;color:#7f93a4;font-size:9px;line-height:1.8}.library-room-note>span{display:flex;align-items:center;gap:8px;flex-shrink:0;color:#b5aa94}.library-room-note>p{text-align:right;max-width:520px}.library-room-note a{color:#b6a482;white-space:nowrap}@media(max-width:900px){.grand-library-page{padding:20px 18px 40px}.library-room-nav button{font-size:10px;gap:6px;padding:16px 7px}.library-room-nav button>svg:last-child{display:none}.library-room-note{flex-direction:column;gap:10px}.library-room-note>p{text-align:left;max-width:none}}@media(max-width:600px){.grand-library-page{padding:18px 10px 35px}.library-path>span:nth-child(2){display:none}.library-title{padding:25px 4px}.library-seal{display:none}.library-title h1{font-size:28px}.library-subtitle{font-size:10px;max-width:310px}.grand-library-frame{height:70svh;min-height:580px;border-radius:12px}.library-room-nav{display:flex;overflow-x:auto;scrollbar-width:thin}.library-room-nav button{flex:0 0 auto;min-width:115px;font-size:10px}.library-kicker{font-size:8px}.library-room-note{font-size:8px;padding:17px 4px}.library-room-note>span{font-size:9px}}@media(prefers-reduced-motion:reduce){.library-room-nav button{transition:none}}
.catalog-reading-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:12px}.catalog-reading-actions>.catalog-read{display:inline-flex;justify-content:center;gap:7px;max-width:100%;margin-top:0;font-size:10px}.catalog-reading-actions>.catalog-resume{border-color:#89a7ba60;color:#c3d5df}.catalog-reading-actions>.catalog-read:focus-visible{outline:2px solid #d9bd87;outline-offset:-2px}
.catalog-reading-actions>.catalog-resume{background:#1a4945;border-color:#71b8a7;color:#d3f6eb}.catalog-resume>span{display:grid;gap:5px;text-align:left}.catalog-resume strong{font-size:10px;font-weight:500}.catalog-resume small{font-size:9px;color:#a6d6c9}.catalog-reading-actions>.catalog-resume:hover{background:#245c55;border-color:#9bdcc8}
.catalog-reading-actions>.catalog-resume{padding:6px 8px;gap:5px;border-radius:6px}.catalog-resume>span{gap:2px;line-height:1.35}.catalog-resume strong{font-size:9px}.catalog-resume small{font-size:8px}.catalog-resume>svg{width:12px;height:12px}
.catalog-reading-actions>.catalog-read{height:36px;min-height:36px;box-sizing:border-box;padding:5px 10px}.catalog-reading-actions>.catalog-resume{height:36px;min-height:36px;padding:4px 8px}
.catalog-reading-actions>.catalog-resume{white-space:nowrap}.catalog-resume>span{display:inline;font-size:10px;line-height:1.35}
.catalog-resume>span{max-width:190px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.catalog-reading-actions{flex-wrap:nowrap;min-width:0}.catalog-reading-actions>.catalog-read{flex:0 0 auto;min-width:0;white-space:nowrap}.catalog-reading-actions>.catalog-resume{flex:0 1 auto;overflow:hidden}.catalog-resume>svg{flex:0 0 12px}.catalog-resume>span{display:block;min-width:0;max-width:190px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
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
.edition-card .edition-cover{display:block;position:relative;z-index:0;flex:0 0 108px;width:108px;height:154px;overflow:hidden;border:2px solid color-mix(in srgb,var(--book-accent) 60%,#152234);border-left-width:9px;border-radius:3px 6px 6px 3px;background:#142231;box-shadow:-3px 0 0 #091522,-5px 12px 12px #000a,inset -2px 0 #ffffff22}
.edition-card .edition-cover::before{content:'';position:absolute;z-index:2;top:0;bottom:0;left:0;width:7px;background:linear-gradient(90deg,#000a,color-mix(in srgb,var(--book-accent) 48%,#152234) 55%,#ffffff36 85%,transparent);box-shadow:1px 0 2px #0009;pointer-events:none}
.edition-card .edition-cover img{display:block;width:100%;max-width:100%;height:100%;object-fit:contain;object-position:center;border-radius:0 2px 2px 0;box-shadow:none;background:#142231}
.edition-card .edition-details{position:relative;z-index:1;display:flex;flex:1;flex-direction:column;align-self:stretch;gap:9px;min-width:0;min-height:154px;padding:11px 12px;border:1px solid #ffffff19;border-radius:9px;background:#061421;box-shadow:inset 0 1px #ffffff0c}
.edition-card .edition-details small{align-self:flex-start;padding:0;color:#c8d5df;font-size:11px;font-weight:650;line-height:1.5}
.edition-card .edition-details strong{font-size:clamp(16px,1.35vw,19px);line-height:1.5;font-weight:800;color:#fff;overflow-wrap:anywhere;text-shadow:0 1px 2px #000}
.edition-card .edition-details>span{font-size:13px;line-height:1.65;font-weight:650;color:#f1f5f8}
.edition-card .edition-details b{display:inline-flex;align-items:center;gap:5px;margin-top:auto;padding-top:8px;border-top:1px solid #ffffff22;font-size:11px;font-weight:700;color:#ffe0a2}
.edition-card>.catalog-favorite{margin-top:15px;border-color:color-mix(in srgb,var(--book-accent) 50%,#b69a63);color:#e5d3b2}
.edition-card>.catalog-favorite:hover,.edition-card>.catalog-favorite:focus-visible{border-color:#ebcf91;background:#ffffff10}
.edition-card .catalog-reading-actions{margin-top:auto;padding-top:13px}
.edition-card .catalog-reading-actions>.catalog-read:not(.catalog-resume){background:color-mix(in srgb,var(--book-accent) 32%,#122133);border-color:color-mix(in srgb,var(--book-accent) 62%,#c9a96e);color:#fff0d4}
.edition-card .catalog-reading-actions>.catalog-read:hover{border-color:#e9cf94;filter:brightness(1.12)}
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
.catalog-reading-actions{flex-wrap:wrap}
.catalog-reading-actions>.catalog-listen{flex:0 0 auto}
</style>
