<script setup lang="ts">
import type { timeline as legacyTimeline } from '~/data/content'
import type { historyDetails as legacyHistoryDetails } from '~/data/historyDetails'

type HistorySource = { name: string; url: string }
useSeoMeta({
  title: 'Հայոց պատմության ժամանակագիծ — COGNITIO',
  description: 'Ընտրիր դարաշրջանը և ուսումնասիրիր Հայոց պատմության կարևոր իրադարձություններն ըստ տարեթվերի։ Կարդա դեպքերի բացատրություններն ու ծանոթացիր աղբյուրներին։',
})
type HistoryEvent = typeof legacyTimeline[number] & {
  id?: string
  summary?: string
  details?: typeof legacyHistoryDetails[string]
  source?: HistorySource
}

const timeline = await usePublishedContent<HistoryEvent>('EVENT', [], {view:'catalog'})
const loading = ref(new Set<string>())
const failed = ref(new Set<string>())
async function loadDetails(key: string) {
  const event = timeline.find(item => eventKey(item) === key)
  if (!event || event.details || event.summary === undefined || loading.value.has(key)) return
  loading.value.add(key)
  failed.value.delete(key)
  try {
    const result = await $fetch<{items:HistoryEvent[]}>('/api/content',{query:{kind:'EVENT',key,limit:1}})
    const item = result.items[0]
    if (!item?.details) throw new Error('Missing event')
    event.source = item.source
    event.details = item.details
  } catch {
    failed.value.add(key)
  } finally {
    loading.value.delete(key)
  }
}
const eventKey = (event: HistoryEvent) => event.id ?? event.year

function sourceLink(url: string | undefined, name: string | undefined): HistorySource | undefined {
  if (typeof url !== 'string') return
  try {
    const parsed = new URL(url)
    if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) return
    return { url: parsed.href, name: (typeof name === 'string' && name.trim()) || parsed.hostname }
  } catch {
    return
  }
}

function readingLinkIsValid(link: { title: string; path: string }) {
  if (typeof link?.title !== 'string' || !link.title.trim() || typeof link.path !== 'string') return false
  return /^\/(?:history\?event=[^&#\s]+|bible\?book=[a-z0-9-]+&chapter=\d+(?:&verses=\d+(?:-\d+)?)?)$/u.test(link.path)
}

function describeEvent(event: HistoryEvent) {
  const details = event.details
  const sources = new Map<string, HistorySource>()
  const source = sourceLink(event.source?.url, event.source?.name)
  if (source) sources.set(source.url, source)

  const facts = (details?.facts ?? []).flatMap(fact => {
    const citation = fact.match(/^(.*?)\s*Աղբյուր՝\s*(.*?)\s*(https?:\/\/\S+)\s*$/su)
    if (!citation) return [fact]
    const link = sourceLink(citation[3], citation[2]?.replace(/[—–,\s]+$/u, ''))
    if (!link) return [fact]
    if (!sources.has(link.url)) sources.set(link.url, link)
    const text = citation[1]?.trim()
    return text ? [text] : []
  })
  const summary = event.summary || details?.intro.match(/^[^։]+։?/u)?.[0]?.trim()
  const readings = Array.isArray(details?.relatedReadings) ? details.relatedReadings.filter(readingLinkIsValid) : []
  return { details, summary, facts, readings, sources: [...sources.values()] }
}

// Opening a record should only parse that record's facts and citations.
const descriptions = new Map(timeline.map(event => [eventKey(event), computed(() => describeEvent(event))] as const))
function eventDetails(event: HistoryEvent) {
  return descriptions.get(eventKey(event))!.value
}
const route = useRoute()
const nuxtApp = useNuxtApp()
const yearsPerPage = 8
const visibleYears = ref<Record<string, number>>({})
const activeEra = ref('')
const eraIds: Record<string, string> = {
  'Հնագույն շրջան': 'era-ancient',
  'Վաղ միջնադար': 'era-early-medieval',
  'Միջնադար': 'era-medieval',
  'Նոր շրջան': 'era-modern',
  'Նորագույն շրջան': 'era-contemporary',
}
const featuredYears = new Set(['մ.թ.ա. 782', '405 (ավանդական)', '885', '1512', '1918', '1991'])
function yearOrder(value: string) {
  const number = Number(value.match(/\d+/)?.[0] || 0)
  const ancient = value.startsWith('մ.թ.ա.')
  if (/\d+-(?:ին|րդ) դար/u.test(value)) return ancient ? -number * 100 : (number - 1) * 100 + 1
  return ancient ? -number : number
}
const months = [
  ['հունվար', 'հունվարի'], ['փետրվար', 'փետրվարի'], ['մարտ', 'մարտի'],
  ['ապրիլ', 'ապրիլի'], ['մայիս', 'մայիսի'], ['հունիս', 'հունիսի'],
  ['հուլիս', 'հուլիսի'], ['օգոստոս', 'օգոստոսի'], ['սեպտեմբեր', 'սեպտեմբերի'],
  ['հոկտեմբեր', 'հոկտեմբերի'], ['նոյեմբեր', 'նոյեմբերի'], ['դեկտեմբեր', 'դեկտեմբերի'],
]
function datedEntry(event: HistoryEvent) {
  const label = event.year.trim()
  const match = /^(\d+)\s+((\S+)(?:\s+(\d{1,2}))?)$/u.exec(label)
  const month = match ? months.findIndex(names => names.includes(match[3])) + 1 : 0
  // Keep approximate dates, ranges and centuries intact.
  const year = month && match ? match[1] : label
  const date = month && match ? match[2] : ''
  return { event, year, date, order: yearOrder(year) * 10000 + month * 100 + (month ? Number(match?.[4] || 0) : 0) }
}
const eraGroups = computed(() => {
  const eras = new Map<string, Map<string, { event: HistoryEvent; date: string }[]>>()
  const entries = timeline.map(datedEntry).sort((a, b) => a.order - b.order)
  for (const { event, year, date } of entries) {
    const years = eras.get(event.era) ?? new Map()
    eras.set(event.era, years)
    const entry = { event, date }
    const group = years.get(year)
    if (group) group.push(entry)
    else years.set(year, [entry])
  }
  return Array.from(eras, ([name, years], index) => ({
    name,
    id: eraIds[name] ?? `era-${index + 1}`,
    years: Array.from(years, ([year, entries]) => ({
      year,
      label: year.replace(/\s*\(ավանդական\)$/u, ''),
      entries,
    })),
  }))
})

function showMore(id: string) {
  visibleYears.value[id] = (visibleYears.value[id] ?? yearsPerPage) + yearsPerPage
}

let eraFrame = 0
function syncActiveEra() {
  eraFrame = 0
  const nav = document.getElementById('history-eras')
  if (!nav) return
  const line = nav.getBoundingClientRect().bottom + 28
  let current = eraGroups.value[0]?.id ?? ''
  for (const { id } of eraGroups.value) {
    const section = document.getElementById(id)
    if (!section || section.getBoundingClientRect().top > line) break
    current = id
  }
  if (activeEra.value === current) return
  activeEra.value = current
  const activeLink = document.getElementById(`nav-${current}`)
  if (!activeLink) return
  const navBounds = nav.getBoundingClientRect()
  const linkBounds = activeLink.getBoundingClientRect()
  if (linkBounds.right > navBounds.right) nav.scrollLeft += linkBounds.right - navBounds.right + 8
  else if (linkBounds.left < navBounds.left) nav.scrollLeft += linkBounds.left - navBounds.left - 8
}

function trackActiveEra() {
  if (!eraFrame) eraFrame = requestAnimationFrame(syncActiveEra)
}

const chamberHistoryEvent=timeline.find(event=>/գրերի (ստեղծ|գյուտ)/.test(event.title))??timeline[0]
const chamberHistoryClue=chamberHistoryEvent?eventKey(chamberHistoryEvent):undefined
const expanded = ref<string[]>([])

function eventId(key: string) {
  return `event-${encodeURIComponent(key)}`
}
function toggle(key: string) {
  if (!expanded.value.includes(key)) void loadDetails(key)
  expanded.value = expanded.value.includes(key)
    ? expanded.value.filter(item => item !== key)
    : [...expanded.value, key]
}
let scrollFrame = 0
let scrollVersion = 0
async function jumpToEvent() {
  const version = ++scrollVersion
  cancelAnimationFrame(scrollFrame)
  const key = typeof route.query.event === 'string' ? route.query.event : ''
  if (!key) return
  const event = timeline.find(item => eventKey(item) === key)
  const group = eraGroups.value.find(item => item.name === event?.era)
  if (!group) return
  const yearIndex = group.years.findIndex(year => year.entries.some(entry => entry.event === event))
  if (yearIndex >= (visibleYears.value[group.id] ?? yearsPerPage)) {
    visibleYears.value[group.id] = Math.ceil((yearIndex + 1) / yearsPerPage) * yearsPerPage
  }
  if (!expanded.value.includes(key)) expanded.value.push(key)
  void loadDetails(key)
  await nextTick()
  if (version !== scrollVersion) return
  // Wait for page rendering and the router's initial scroll reset to finish.
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = requestAnimationFrame(() => {
      if (version !== scrollVersion) return
      document.getElementById(eventId(key))?.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
      })
    })
  })
}
onMounted(() => {
  window.addEventListener('scroll', trackActiveEra, { passive: true })
  window.addEventListener('resize', trackActiveEra)
  trackActiveEra()
  jumpToEvent()
})
const removePageFinishHook = nuxtApp.hook('page:finish', jumpToEvent)
watch(() => route.query.event, jumpToEvent, { flush: 'post' })
onBeforeUnmount(() => {
  scrollVersion++
  cancelAnimationFrame(scrollFrame)
  if (eraFrame) cancelAnimationFrame(eraFrame)
  window.removeEventListener('scroll', trackActiveEra)
  window.removeEventListener('resize', trackActiveEra)
  removePageFinishHook()
})
</script>

<template>
  <main class="shell history-page">
    <header class="history-hero">
      <p class="history-hero-label">Հայոց պատմություն</p>
      <h1>Պատմության ժամանակագիծ</h1>
      <p class="history-hero-description">{{ eraGroups.length }} դարաշրջան · {{ timeline.length }} իրադարձություն</p>
    </header>
    <nav v-if="eraGroups.length" id="history-eras" class="history-era-nav" aria-label="Հայոց պատմության դարաշրջաններ">
      <a v-for="group in eraGroups" :id="`nav-${group.id}`" :key="group.id" :href="`#${group.id}`"
        :aria-current="(activeEra || eraGroups[0]?.id) === group.id ? 'location' : undefined">
        {{ group.name }}
      </a>
    </nav>
    <section v-for="group in eraGroups" :id="group.id" :key="group.id" class="history-era-section">
      <h2>{{ group.name }}</h2>
      <div class="history-years">
        <div v-for="year in group.years.slice(0, visibleYears[group.id] ?? yearsPerPage)" :key="year.year" class="history-year-group"
          :class="{ 'history-year-featured': featuredYears.has(year.year) }">
          <h3 class="history-year-heading">{{ year.label }}</h3>
          <div class="history-year-events">
            <article v-for="{ event, date } in year.entries" :id="eventId(eventKey(event))" :key="eventKey(event)" class="history-detail-entry"
              :class="{ 'history-detail-entry-open': expanded.includes(eventKey(event)) }">
              <button class="history-detail-toggle" type="button" :aria-expanded="expanded.includes(eventKey(event))" @click="toggle(eventKey(event))">
                <span class="history-event-copy">
                  <span v-if="date" class="history-event-date">{{ date }}</span>
                  <span class="history-detail-heading">{{ event.title }}</span>
                  <span v-if="!expanded.includes(eventKey(event)) && eventDetails(event).summary" class="history-event-summary">
                    {{ eventDetails(event).summary }}
                  </span>
                </span>
                <span class="history-event-chevron" aria-hidden="true"></span>
              </button>
              <div v-if="expanded.includes(eventKey(event))" class="history-detail-content">
                <p v-if="loading.has(eventKey(event))" role="status">Բեռնվում է…</p>
                <button v-else-if="failed.has(eventKey(event))" type="button" class="btn-secondary" @click="loadDetails(eventKey(event))">Չհաջողվեց բեռնել։ Կրկին փորձել</button>
                <template v-else-if="eventDetails(event).details">
                  <p class="history-detail-intro">{{ eventDetails(event).details?.intro }}</p>
                  <section v-for="section in eventDetails(event).details?.sections" :key="section.heading" class="history-detail-section">
                    <h3>{{ section.heading }}</h3>
                    <p>{{ section.body }}</p>
                  </section>
                  <div v-if="eventDetails(event).facts.length" class="history-detail-facts">
                    <h3>{{ eventDetails(event).facts.length === 1 ? 'Հետաքրքիր փաստ' : 'Հետաքրքիր փաստեր' }}</h3>
                    <ul><li v-for="fact in eventDetails(event).facts" :key="fact">{{ fact }}</li></ul>
                  </div>
                  <nav v-if="eventDetails(event).readings.length" class="history-readings" aria-label="Կարդա նաև">
                    <h3>Կարդա նաև</h3>
                    <NuxtLink v-for="link in eventDetails(event).readings" :key="link.path" no-prefetch :to="link.path">
                      {{ link.title }} <span aria-hidden="true">→</span>
                    </NuxtLink>
                  </nav>
                </template>
                <p v-else class="muted">{{ event.title }}՝ {{ event.era.toLowerCase() }} պատմության կարևոր իրադարձություններից։ Մանրամասն հոդվածը պատրաստման փուլում է։</p>
                <LazyLibraryChamberClue v-if="eventKey(event)===chamberHistoryClue" place="history"/>
                <p v-for="source in eventDetails(event).sources" :key="source.url" class="history-detail-source">
                  <a :href="source.url" target="_blank" rel="noopener noreferrer">
                    Աղբյուր՝ {{ source.name }} <span aria-hidden="true">↗</span><span class="sr-only"> (բացվում է նոր ներդիրում)</span>
                  </a>
                </p>
              </div>
            </article>
          </div>
        </div>
      </div>
      <button v-if="group.years.length > (visibleYears[group.id] ?? yearsPerPage)" class="history-show-more" type="button" @click="showMore(group.id)">
        Ցույց տալ ավելի շատ իրադարձություններ <span aria-hidden="true">↓</span>
      </button>
    </section>
    <p class="history-date-note">Որոշ թվագրություններ մոտավոր են։</p>
  </main>
</template>

<style scoped>
.history-page {
  --history-accent: #f4c46c;
  --history-ink: #f4f5fc;
  --history-muted: #b1bed2;
  --history-surface: #111c32;
  --history-border: #34415a;
  --history-line: #8f713f;
  --history-wash: #f4c46c12;
  --history-sticky-top: 73px;
  --history-anchor-offset: 156px;
  padding-top: clamp(22px, 5vw, 52px);
  padding-bottom: 42px;
  color: var(--history-ink);
}

:global(html.factum-light .history-page) {
  --history-accent: #805415;
  --history-ink: #162740;
  --history-muted: #4b5c72;
  --history-surface: #fff;
  --history-border: #cbd6e5;
  --history-line: #a9854f;
  --history-wash: #a17a2010;
}

.history-hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: clamp(26px, 5vw, 58px);
  min-height: clamp(280px, 32vw, 400px);
  border: 1px solid var(--history-border);
  border-radius: 24px;
  color: #271d18;
  background: #eee0bd;
}

.history-hero::before {
  position: absolute;
  z-index: -1;
  inset: 0;
  background:
    linear-gradient(90deg, #eee0bdcf, #eee0bd94 29%, #eee0bd00 57%),
    url('/images/history/armenia-through-the-ages.webp') center / cover no-repeat;
  content: '';
}

.history-hero-label {
  color: #634318;
  font-size: .92rem;
  font-weight: 700;
}

.history-hero h1 {
  max-width: 12em;
  margin: 9px 0 13px;
  font-size: clamp(1.85rem, 4.5vw, 3.6rem);
  font-weight: 800;
  line-height: 1.16;
  overflow-wrap: anywhere;
}

.history-hero-description { color: #534335; }
.history-date-note { color: var(--history-muted); }
.history-date-note { margin-top: 30px; font-size: .82rem; }

.history-era-nav {
  position: sticky;
  top: var(--history-sticky-top);
  z-index: 5;
  display: flex;
  gap: 6px;
  margin: 18px 0 28px;
  padding: 8px;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scrollbar-width: thin;
  border: 1px solid var(--history-border);
  border-radius: 15px;
  background: var(--history-surface);
}

.history-era-nav a {
  flex: 0 0 auto;
  min-height: 40px;
  padding: 9px 15px;
  border: 1px solid transparent;
  border-radius: 9px;
  color: var(--history-muted);
  font-size: .87rem;
  font-weight: 700;
  white-space: nowrap;
}

.history-era-nav a:hover,
.history-era-nav a[aria-current="location"],
.history-show-more:hover {
  color: var(--history-accent);
  background: var(--history-wash);
}

.history-era-nav a[aria-current="location"] { border-color: var(--history-line); }
.history-page :is(a, button):focus-visible { outline: 2px solid var(--history-accent); outline-offset: -3px; }
.history-page :is(.history-detail-toggle, .history-show-more):hover:not(:focus-visible) {
  outline: none;
  filter: none;
}
.history-era-section, .history-page .history-detail-entry { scroll-margin-top: var(--history-anchor-offset); }
.history-era-section + .history-era-section { margin-top: clamp(36px, 6vw, 68px); }

.history-era-section h2 {
  margin-bottom: 18px;
  font-size: clamp(1.35rem, 3vw, 2rem);
  font-weight: 750;
}

.history-years {
  --history-date-column: clamp(100px, 17vw, 176px);
  position: relative;
}

.history-years::before {
  position: absolute;
  inset: 23px auto 0 var(--history-date-column);
  width: 1px;
  background: var(--history-line);
  content: '';
}

.history-year-group {
  display: grid;
  grid-template-columns: var(--history-date-column) minmax(0, 1fr);
  gap: 16px;
  padding-bottom: 12px;
}

.history-year-group:last-child { padding-bottom: 0; }

.history-year-heading {
  position: relative;
  padding: 13px 12px 0 0;
  color: var(--history-accent);
  font-size: .91rem;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.history-year-heading::after {
  position: absolute;
  top: 23px;
  right: 0;
  width: 9px;
  height: 9px;
  transform: translate(55%, -50%);
  border: 2px solid var(--history-line);
  border-radius: 50%;
  background: var(--history-surface);
  content: '';
}

.history-year-featured .history-year-heading::after {
  border-color: var(--history-accent);
  background: var(--history-accent);
  box-shadow: 0 0 0 4px var(--history-wash);
}

.history-year-events { display: grid; gap: 8px; }

.history-page .history-detail-entry {
  border: 1px solid var(--history-border);
  border-radius: 14px;
  background: var(--history-surface);
}

.history-page .history-detail-entry:hover,
.history-page .history-detail-entry.history-detail-entry-open { border-color: var(--history-line); }

@media (hover: hover) and (pointer: fine) {
  .history-page .history-detail-entry:hover {
    border-color: var(--history-accent);
    background-color: color-mix(in srgb, var(--history-accent) 6%, var(--history-surface));
  }
}

.history-year-featured .history-detail-entry {
  background: linear-gradient(115deg, var(--history-wash), transparent 72%), var(--history-surface);
}

.history-page .history-detail-toggle {
  flex-direction: row;
  align-items: center;
  gap: clamp(12px, 2vw, 22px);
  padding: 13px clamp(12px, 2vw, 22px);
  border-radius: 13px;
}

.history-event-copy { flex: 1; min-width: 0; }
.history-event-copy :is(.history-event-date, .history-detail-heading) { display: block; }
.history-event-date { margin-bottom: 3px; color: var(--history-accent); font-size: .8rem; }
.history-event-copy .history-detail-heading { margin-top: 0; font-size: 1rem; line-height: 1.4; }
.history-year-featured .history-detail-heading { font-size: clamp(1.04rem, 2vw, 1.28rem); }
.history-year-featured .history-detail-toggle { padding-block: 18px; }

.history-event-summary {
  display: -webkit-box;
  margin-top: 5px;
  overflow: hidden;
  color: var(--history-muted);
  font-size: .85rem;
  line-height: 1.6;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
}

.history-event-chevron {
  flex: 0 0 8px;
  height: 8px;
  margin: -4px 4px 0;
  transform: rotate(45deg);
  border: solid var(--history-accent);
  border-width: 0 1.5px 1.5px 0;
}

.history-detail-entry-open .history-event-chevron { transform: rotate(225deg); margin-top: 4px; }
.history-page .history-detail-content { margin: 0 clamp(12px, 2vw, 22px); padding: 18px 0; }
.history-page :is(.history-detail-intro, .history-detail-section p, .history-detail-facts ul) { color: var(--history-ink); }
.history-page :is(.history-detail-section h3, .history-detail-facts h3, .history-detail-source a) { color: var(--history-accent); }
.history-readings { display: grid; gap: 8px; margin: 22px 0; }
.history-readings h3 { margin: 0; font-size: 1rem; color: var(--history-ink); }
.history-readings a { width: fit-content; max-width: 100%; padding: 3px 0; color: var(--history-accent); line-height: 1.6; overflow-wrap: anywhere; }
.history-readings a:is(:hover, :focus-visible) { text-decoration: underline; text-underline-offset: 3px; }
.history-detail-source { margin-top: 16px; overflow-wrap: anywhere; }
.history-detail-source a { text-decoration: underline; text-underline-offset: 3px; }

.history-show-more {
  display: inline-flex;
  gap: 10px;
  margin-top: 14px;
  padding: 8px 14px;
  border: 1px solid var(--history-border);
  border-radius: 9px;
  color: var(--history-accent);
  font-size: .85rem;
}

@media (max-width: 800px) {
  .history-page { --history-sticky-top: 70px; }
}

@media (max-width: 600px) {
  .history-page { padding-top: 18px; }
  .history-hero { min-height: 310px; border-radius: 18px; }
  .history-hero::before {
    inset: 0;
    background:
      linear-gradient(160deg, #eee0bdd9 9%, #eee0bd99 38%, #eee0bd00 69%),
      url('/images/history/armenia-through-the-ages-mobile.webp') center / cover no-repeat;
  }
  .history-era-nav a { padding-inline: 12px; }
  .history-years::before { inset: 9px auto 0 4px; }
  .history-year-group { grid-template-columns: minmax(0, 1fr); gap: 6px; padding: 0 0 13px 17px; }
  .history-year-heading { padding: 0; text-align: left; }
  .history-year-heading::after { top: .75em; left: -17px; right: auto; transform: translateY(-50%); }
  .history-event-summary { -webkit-line-clamp: 2; }
}
</style>
