<script setup lang="ts">
import type { Person } from '~/data/personTypes'
import { categoryMedia } from '~/utils/categoryMedia'
import { optimizedImage } from '~/data/optimizedImages'
import { subjects as legacySubjects, collectionSubjects, timeline as legacyTimeline, facts as legacyFacts } from '~/data/content'
import { selectHomeFacts } from '~/utils/homeFacts'
import { cardTheme, gameAccents } from '~/data/cardThemes'
import { ArrowRight, Sparkles, BookOpen, CircleHelp, Brain, LibraryBig, Images, Users, Globe2, ChevronRight, ChevronLeft } from 'lucide-vue-next'
import { homeStatsDefaults, type HomeContentStats } from '~/shared/homeContentStats'

const { data: contentStats, status: statsStatus, refresh: refreshContentStats } = useLazyFetch<HomeContentStats>('/api/home-content-stats')
const { data: homeQuestions, refresh: refreshHomeQuestions } = useLazyFetch<string[]>('/api/home-questions')
// Keep the server and browsers with different Armenian locale data in sync.
const statsFormat = new Intl.NumberFormat('hy-AM', { useGrouping: false })
const statsItems = [
  { key: 'articles', label: 'հանրագիտարանի հոդված', icon: BookOpen },
  { key: 'questions', label: 'խաղերի հարց', icon: CircleHelp },
  { key: 'games', label: 'ինտելեկտուալ խաղ', icon: Brain },
  { key: 'books', label: 'գիրք գրադարանում', icon: LibraryBig },
  { key: 'artworks', label: 'նկար պատկերասրահում', icon: Images },
] as const

const [subjects, armenianPeople, timeline, facts] = await Promise.all([
  usePublishedContent('CATEGORY',[...legacySubjects,...collectionSubjects.map(item=>({...item,img:item.slug}))]),
  usePublishedContent<Person>('PERSON',[],{limit:5,armenian:true,view:'carousel'}),
  usePublishedContent<typeof legacyTimeline[number] & { id?: string }>('EVENT',legacyTimeline,{limit:20}),
  usePublishedContent('FACT',legacyFacts,{limit:12,view:'carousel'}),
])
useHead({link:[
  {rel:'preload',as:'image',href:'/images/optimized/cosmic-hero-mobile-b9df223d.webp',media:'(max-width: 800px)',fetchpriority:'high'},
  {rel:'preload',as:'image',href:'/images/optimized/cosmic-hero-desktop-052c61dc.webp',media:'(min-width: 801px)',fetchpriority:'high'},
]})
const search=ref('')
const personIndex=ref(0)
const peopleReady = ref(false)
function timelineYear(value: string) {
  const year = Number(value.match(/\d+/)?.[0] || 0)
  return value.startsWith('մ.թ.ա.') ? -year : year
}
const homeTimeline = [...timeline].sort((a,b) => timelineYear(a.year) - timelineYear(b.year))
// Հետաքրքիր փաստերի ցուցադրություն։ Ընտրությունը կատարվում է միայն client-ում,
// որպեսզի Nuxt SSR hydration-ի ժամանակ HTML-ը չտարբերվի։
const homeFacts = ref(facts.slice(0, 5))
const featuredFactIndex = ref(0)
const featuredFact = computed(() => homeFacts.value[featuredFactIndex.value] ?? facts[0]!)

function refreshHomeFacts() {
  let previousIds = homeFacts.value.map(fact => fact.id)
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem('factum-home-facts') || 'null')
    if (Array.isArray(stored)) previousIds = stored.filter((id): id is string => typeof id === 'string')
  } catch { /* Use the current selection when storage is unavailable. */ }
  homeFacts.value = selectHomeFacts(facts, previousIds)
  featuredFactIndex.value = 0
  try {
    sessionStorage.setItem('factum-home-facts', JSON.stringify(homeFacts.value.map(fact => fact.id)))
  } catch { /* The selection also refreshes without browser storage. */ }
}

function nextFact(direction: number) {
  if (!homeFacts.value.length) return
  featuredFactIndex.value = (featuredFactIndex.value + direction + homeFacts.value.length) % homeFacts.value.length
}

function rotateHighlights(){
  refreshHomeFacts()
  void nextPerson(1)
}
let rotationTimer: ReturnType<typeof setInterval> | undefined
onMounted(()=>{
  shuffleSubjects()
  refreshHomeFacts()
  refreshHomePeople()
  peopleReady.value = true
  rotationTimer=setInterval(()=>{
    rotateHighlights()
    if (!document.hidden) {
      void refreshContentStats()
      void refreshHomeQuestions()
    }
  },60000)
})
onUnmounted(()=>{if(rotationTimer)clearInterval(rotationTimer)})
const allFeaturedPeople = armenianPeople
const featuredPeople = ref(allFeaturedPeople.slice(0, 5))
function refreshHomePeople() {
  const shuffled = [...allFeaturedPeople]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!]
  }
  featuredPeople.value = shuffled.slice(0, 5)
  personIndex.value = 0
}
const chosenPerson=computed(()=>featuredPeople.value[personIndex.value])
// Հանրագիտարանի բոլոր հասանելի բաժինները ցուցադրել պատահական հերթականությամբ։
// Խառնումը կատարվում է client-ում՝ hydration mismatch-ից խուսափելու համար։
const subjectImages: Record<string, string> = {
  bible: '/images/optimized/bible-b846c66c03.webp',
  people: '/images/optimized/historical_figures-c386436d70.webp',
  nature: '/images/optimized/natural_science-c20c5b483b.webp',
  history: '/images/optimized/history-bc707c9d4b.webp',
  space: '/images/optimized/solar_system-2a149a2be2.webp',
  physics: '/images/optimized/glowing_atomic-b2b2506372.webp',
  biology: '/images/optimized/butterfly-poster-ba96016f61.webp',
  mathematics: '/images/optimized/mathematics-poster-a8b4f5a4be.webp',
  linguistics: '/images/optimized/language-1ebd4747fa.webp',
  cinema: '/images/optimized/film-f5f6a80113.webp',
  music: '/images/optimized/musical-81d16b4b01.webp',
  literature: '/images/optimized/literature-library-9cd74fda.webp',
  health: '/images/optimized/health-anatomy-a5d93967.webp',
  finance: '/images/optimized/finance-coins-2a9c80b1.webp',
}
const homeSubjects = subjects.map(subject=>({...subject,img:subject.img||subject.slug}))
const homeSubjectLimit = 16
const subjectOrder = ref(homeSubjects.slice(0, homeSubjectLimit).map(subject => subject.slug))
function shuffleSubjects() {
  const shuffled = homeSubjects.map(subject => subject.slug)
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!]
  }
  const selection = shuffled.slice(0, homeSubjectLimit)
  // Avoid repeating the same visible set of cards on consecutive refreshes.
  try {
    const selectionKey = (slugs: string[]) => [...slugs].sort().join(',')
    const previous = sessionStorage.getItem('factum-home-subjects')
    if (selection.length > 1 && selectionKey(selection) === previous) {
      const swapIndex = shuffled.length > homeSubjectLimit ? homeSubjectLimit : 1
      ;[shuffled[0], shuffled[swapIndex]] = [shuffled[swapIndex]!, shuffled[0]!]
    }
    sessionStorage.setItem('factum-home-subjects', selectionKey(shuffled.slice(0, homeSubjectLimit)))
  } catch { /* Random selection also works when browser storage is unavailable. */ }
  subjectOrder.value = shuffled.slice(0, homeSubjectLimit)
}
const tiles = computed(() => subjectOrder.value.map(slug => homeSubjects.find(subject => subject.slug === slug)!).map(subject => ({
  ...subject,
  media:categoryMedia(subject as typeof subject & {image?:string;cardVideo?:string},subjectImages[subject.slug]||`/images/${subject.img}-art.jpg`),
  img: optimizedImage((subject as typeof subject & {image?:string}).image || subjectImages[subject.slug] || `/images/${subject.img}-art.jpg`),
  icon: cardTheme(subject.slug).icon,
  label: ('shortName' in subject && typeof subject.shortName==='string' ? subject.shortName : undefined) || subject.name,
  accent: cardTheme(subject.slug).color,
})))
const games=[{id:'million',name:'COGNITIO Million',desc:'15 հարց։ Հեշտ մակարդակի առաջին 6 հարցերում կա մեկական հումորային պատասխան։',button:'Խաղալ',tone:'gold'},{id:'genius',name:'COGNITIO Genius',desc:'Հեշտ, միջին և դժվար մակարդակներ․ հաջորդը բացվում է հաջող ավարտից հետո։',button:'Խաղալ',tone:'blue'},{id:'logic',name:'COGNITIO Logic',desc:'Երեք բարդության մակարդակ՝ նոր գլուխկոտրուկներով ու հաջորդական բացմամբ։',button:'Խաղալ',tone:'purple'}]
function goSearch(){if(search.value.trim())navigateTo('/search?q='+encodeURIComponent(search.value.trim()))}
let personRequest = 0
let requestedPersonIndex = 0
async function nextPerson(direction: number) {
  if (!featuredPeople.value.length) return
  const request = ++personRequest
  requestedPersonIndex = (requestedPersonIndex + direction + featuredPeople.value.length) % featuredPeople.value.length
  const nextIndex = requestedPersonIndex
  const person = featuredPeople.value[nextIndex]
  const portrait = person?.portrait
  if (portrait) {
    const image = new Image()
    image.src = portrait
    try { await image.decode() } catch { /* A missing image must not lock the carousel. */ }
  }
  if (request === personRequest) personIndex.value = nextIndex
}
</script>
<template><main class="factum-home cosmic-page">
<div class="home-cosmic-backdrop" aria-hidden="true"><HomeCosmicMotion/></div>
<section class="cosmic-hero"><div class="shell hero-content"><div class="hero-copy"><h1><span>Աշխարհն ավելի հետաքրքիր է,</span><br/>քան պատկերացնում ես</h1><p>Հարցրու, բացահայտիր, սովորիր և փորձիր քո գիտելիքները։</p><HomeSearch v-model="search" @submit="goSearch" /><div v-if="homeQuestions?.length" class="quick-queries" role="group" aria-label="Հարցեր">
  <span aria-hidden="true">Հարցեր</span>
  <button v-for="q in homeQuestions" :key="q" type="button" @click="search=q;goSearch()">{{ q }}</button>
</div></div><blockquote class="hero-quote">«Գիտելիքը ճանապարհ է,<br/> որը երբեք չի ավարտվում»</blockquote></div></section>
<div class="shell home-content"><section class="subject-section" aria-labelledby="home-encyclopedia-title"><div class="section-title"><h2 id="home-encyclopedia-title"><NuxtLink prefetch-on="interaction" to="/subjects" class="encyclopedia-heading-link"><BookOpen :size="23" /> Հանրագիտարան <ArrowRight :size="19" /></NuxtLink></h2></div><div class="home-subject-grid"><NuxtLink prefetch-on="interaction" v-for="s in tiles" :key="s.slug" :to="'/subjects/'+s.slug" class="subject-tile" :style="{ '--card-accent': s.accent }"><CardVideo v-if="s.media.video" :src="s.media.video" :poster="s.media.poster" /><img v-else :src="s.img" :alt="s.name" loading="lazy" decoding="async"/><span class="subject-emblem" aria-hidden="true"><component :is="s.icon" :size="17" :stroke-width="1.9" /></span><strong :title="s.name">{{s.label}}</strong></NuxtLink></div></section>
<section class="games-section"><div class="section-title"><h2><Sparkles :size="24"/> Փորձիր քո գիտելիքները</h2></div><div class="games-grid"><NuxtLink prefetch-on="interaction" v-for="g in games" :key="g.id" :to="'/games/'+g.id" class="game-card" :class="'game-'+g.tone" :style="{ '--card-accent': gameAccents[g.id] }"><img :src="optimizedImage('/images/'+g.id+'-art.jpg')" :alt="g.name"/><div class="game-copy"><h3>{{g.name}}</h3><p>{{g.desc}}</p><span class="game-play">{{g.button}} <ArrowRight :size="17"/></span></div></NuxtLink></div></section>
<section class="discovery-grid"><div class="discovery-column">
  <div class="section-title">
    <h2><NuxtLink prefetch-on="interaction" to="/facts" class="encyclopedia-heading-link"><Sparkles :size="22" /> Հետաքրքիր փաստեր <ArrowRight :size="18" /></NuxtLink></h2>
  </div>
  <article v-if="featuredFact" class="discovery-card fact-highlight">
    <img src="/images/optimized/home-fact-earth-b63bcdb1.webp" alt="Երկիր մոլորակը՝ թվային ցանցի կապերով" width="900" height="502" loading="lazy" decoding="async" />
    <div class="discovery-copy">
      <span class="fact-eyebrow">COGNITIO · Գիտե՞ս, որ...</span>
      <h3>{{ featuredFact.title }}</h3>
      <p :title="featuredFact.text">{{ featuredFact.text }}</p>
    </div>
    <NuxtLink prefetch-on="interaction" :to="{ path: '/facts', query: { fact: featuredFact.id } }" class="fact-read-more" :aria-label="`Կարդալ ավելին․ ${featuredFact.title}`">Կարդալ ավելին <ArrowRight :size="15" aria-hidden="true" /></NuxtLink>
    <div class="person-controls fact-controls" role="group" aria-label="Փաստերի հերթափոխում">
      <button type="button" aria-label="Նախորդ փաստը" :disabled="homeFacts.length < 2" @click="nextFact(-1)"><ChevronLeft :size="18" /></button>
      <span class="muted text-xs" aria-live="polite">{{ featuredFactIndex + 1 }} / {{ homeFacts.length }}</span>
      <button type="button" aria-label="Հաջորդ փաստը" :disabled="homeFacts.length < 2" @click="nextFact(1)"><ChevronRight :size="18" /></button>
    </div>
  </article>
</div><div class="history-column"><div class="section-title"><h2><NuxtLink prefetch-on="interaction" to="/history" class="encyclopedia-heading-link">✦ Հայոց պատմություն <ArrowRight :size="18" /></NuxtLink></h2></div><article class="history-card"><div class="history-scroll" tabindex="0" role="region" aria-label="Հայոց պատմության ժամանակագրություն"><div class="history-track"><NuxtLink prefetch-on="interaction" v-for="e in homeTimeline" :key="e.id ?? e.year" :to="{ path: '/history', query: { event: e.id ?? e.year } }" class="history-entry"><span class="history-year">{{e.year}}</span><div class="history-event"><strong>{{e.title}}</strong><small>{{e.era}}</small></div></NuxtLink></div></div></article></div><div class="people-column"><div class="section-title"><h2><NuxtLink prefetch-on="interaction" to="/people" class="encyclopedia-heading-link">✦ Հայ հայտնիներ <ArrowRight :size="18" /></NuxtLink></h2></div><article class="people-card" :aria-busy="!peopleReady"><div v-if="peopleReady && chosenPerson" class="person-feature"><div class="person-photo"><PersonPortrait :key="chosenPerson.id" :person="chosenPerson" size="large"/></div><div class="person-description"><h3>{{chosenPerson.name}}</h3><small>{{chosenPerson.years}} · {{chosenPerson.role}}</small><p>{{chosenPerson.bio}}</p><NuxtLink prefetch-on="interaction" :to="`/people/${chosenPerson.id}`">Կարդալ ավելին <ArrowRight :size="15"/></NuxtLink></div></div><div v-else class="person-feature person-placeholder" aria-hidden="true"><div class="person-photo"></div><div class="person-description"><span class="placeholder-line placeholder-name"></span><span class="placeholder-line"></span><span class="placeholder-line"></span><span class="placeholder-line"></span></div></div><div class="person-controls" :style="{ visibility: peopleReady ? undefined : 'hidden' }"><button aria-label="Նախորդ մարդը" @click="nextPerson(-1)"><ChevronLeft :size="18"/></button><span class="muted text-xs" aria-live="polite">{{ personIndex + 1 }} / {{ featuredPeople.length }}</span><button aria-label="Հաջորդ մարդը" @click="nextPerson(1)"><ChevronRight :size="18"/></button></div></article></div></section>
<section class="stats-bar" aria-label="Կայքի բովանդակությունը թվերով" :aria-busy="statsStatus === 'pending'">
  <div v-for="item in statsItems" :key="item.key">
    <component :is="item.icon" aria-hidden="true" />
    <strong>{{ contentStats ? statsFormat.format(contentStats[item.key]) : '—' }}</strong>
    <small>{{ item.label }}</small>
  </div>
  <div>
    <Users aria-hidden="true" />
    <strong>{{ contentStats?.homeFreeAccess ?? homeStatsDefaults.homeFreeAccess }}</strong>
    <small>անվճար հասանելիություն</small>
  </div>
  <div>
    <Globe2 aria-hidden="true" />
    <strong>{{ contentStats?.homeLanguageCount ?? homeStatsDefaults.homeLanguageCount }}</strong>
    <small>{{ contentStats?.homeLanguagePlan ?? homeStatsDefaults.homeLanguagePlan }}</small>
  </div>
</section>
<p v-if="statsStatus === 'error' && !contentStats" class="stats-unavailable" role="status">
  Չհաջողվեց բեռնել տվյալները։ <button type="button" @click="refreshContentStats()">Կրկին փորձել</button>
</p>
</div></main></template>

<style scoped>
.factum-home .cosmic-hero { height: auto; }
.factum-home .hero-content { height: auto; padding-bottom: 20px; }
.factum-home .hero-copy { min-width: 0; }
@media (min-width: 801px) {
  .factum-home .cosmic-hero { min-height: 279px; }
}
.quick-queries {
  display: grid;
  grid-template-columns: auto repeat(2, minmax(0, 1fr));
  align-items: stretch;
  white-space: normal;
  overflow: visible;
}
.quick-queries > span { grid-row: 1 / span 2; align-self: center; }
.quick-queries > button {
  min-width: 0;
  padding: 7px 12px;
  border-radius: 15px;
  font-size: 11px;
  line-height: 1.5;
  white-space: normal;
  overflow-wrap: anywhere;
  text-wrap: pretty;
}
@media (max-width: 600px) {
  .quick-queries { grid-template-columns: minmax(0, 1fr); }
  .quick-queries > span { display: none; }
  .quick-queries > button { min-height: 40px; font-size: 12px; text-align: left; }
}

.stats-unavailable { margin-block: 6px 12px; color: #a8b8d0; font-size: 12px; }
.stats-unavailable button { text-decoration: underline; }
.factum-home .stats-bar { grid-template-columns: repeat(7, minmax(0, 1fr)); }
.factum-home .stats-bar > div { grid-template-columns: 30px minmax(0, 1fr); column-gap: 7px; }
.factum-home .stats-bar svg { width: 26px; height: 26px; }
.factum-home .stats-bar :is(strong, small) { overflow-wrap: anywhere; }
@media (max-width: 1100px) {
  .factum-home .stats-bar { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .factum-home .stats-bar > div:nth-child(4n) { border-right: 0; }
  .factum-home .stats-bar > div:last-child { grid-column: span 2; }
}
@media (max-width: 800px) {
  .factum-home .stats-bar { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .factum-home .stats-bar > div:last-child { grid-column: 1 / -1; }
}

.factum-home .discovery-grid .fact-highlight { overflow: hidden; }
.factum-home .discovery-grid .fact-highlight .discovery-copy { padding: 13px 17px 0; overflow: hidden; }
.factum-home .discovery-grid .fact-highlight .discovery-copy :is(h3, p) {
  display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3;
  overflow: hidden; overflow-wrap: anywhere; white-space: normal; flex-shrink: 0;
}
.factum-home .discovery-grid .fact-highlight .discovery-copy h3 { line-height: 1.36; }
.factum-home .discovery-grid .fact-highlight .discovery-copy p { margin: 6px 0 0; line-height: 1.55; font-size: 13px; }
.factum-home .discovery-grid .fact-highlight > img { display: block; width: 100%; height: 145px; object-fit: cover; object-position: center; border-top-left-radius: inherit; border-top-right-radius: inherit; background: #081321; filter: none; }
.home-subject-grid { display: grid; grid-template-columns: repeat(8, minmax(0, 1fr)); gap: 13px; padding: 8px 0 12px; }
.home-subject-grid > .subject-tile { width: 100%; min-width: 0; max-width: none; height: 148px; }
@media (max-width: 1100px) { .home-subject-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
@media (max-width: 540px) { .home-subject-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

.fact-read-more { display: inline-flex; align-items: center; align-self: flex-end; gap: 7px; flex-shrink: 0; margin: 8px 17px 0; color: #dfc38f; font-size: 12px; }
.fact-read-more:hover { text-decoration: underline; }
.fact-read-more:focus-visible { outline: 2px solid #dfc38f; outline-offset: 4px; border-radius: 4px; }
.fact-controls { padding: 12px 16px 14px; flex-shrink: 0; }
.fact-controls button:disabled { opacity: .4; cursor: default; }

.factum-home .discovery-grid { --discovery-card-height: 420px; }
.factum-home .discovery-grid :is(.fact-highlight, .history-card, .people-card) {
  flex: 0 0 var(--discovery-card-height);
  height: var(--discovery-card-height);
  min-height: var(--discovery-card-height);
  max-height: var(--discovery-card-height);
}
.factum-home .discovery-grid .person-feature { min-height: 0; grid-template-rows: minmax(0, 1fr); }
.factum-home .discovery-grid .person-feature .person-photo { position: relative; height: 100%; min-height: 0; }
.factum-home .discovery-grid .person-feature .person-photo > :deep(.portrait) { position: absolute; inset: 0; width: 100%; height: 100%; max-height: none; }
.factum-home .discovery-grid .person-feature .person-photo :deep(.portrait-image) { object-position: center; }
.factum-home .discovery-grid .person-description { display: flex; flex-direction: column; align-self: stretch; min-height: 0; overflow: hidden; }
.factum-home .discovery-grid .person-description h3,
.factum-home .discovery-grid .person-description small { display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; flex-shrink: 0; }
.factum-home .discovery-grid .person-description h3 { -webkit-line-clamp: 2; }
.factum-home .discovery-grid .person-description small { -webkit-line-clamp: 3; }
.factum-home .discovery-grid .person-description p { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 6; min-height: 0; overflow: hidden; margin-block: 10px; }
.factum-home .discovery-grid .person-description a { flex-shrink: 0; margin-top: auto; }

@media (max-width: 800px) {
  .factum-home .hero-content { padding-top: 54px; }
  .factum-home .discovery-grid .people-card { flex: 0 0 auto; height: auto; min-height: 0; max-height: none; }
  .factum-home .discovery-grid .person-feature { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto; gap: 16px; }
  .factum-home .discovery-grid .person-feature .person-photo { height: 280px; min-height: 0; }
  .factum-home .discovery-grid .person-description { padding: 0 6px 8px; }
  .factum-home .discovery-grid .person-description h3 { font-size: 18px; }
  .factum-home .discovery-grid .person-description small { font-size: 12px; }
  .factum-home .discovery-grid .person-description p { font-size: 13px; }
}
.person-placeholder .person-photo { background: var(--border, #ffffff12); }
.placeholder-line { display: block; height: 14px; margin: 0 0 16px; border-radius: 6px; background: var(--border, #ffffff12); }
.placeholder-name { width: 70%; height: 24px; }
</style>
