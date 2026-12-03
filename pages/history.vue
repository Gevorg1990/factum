<script setup lang="ts">
import { timeline as legacyTimeline } from '~/data/content'
import { historyDetails as legacyHistoryDetails } from '~/data/historyDetails'

type HistorySource = { name: string; url: string }
type HistoryEvent = typeof legacyTimeline[number] & {
  id?: string
  details?: typeof legacyHistoryDetails[string]
  source?: HistorySource
}

const timeline = await usePublishedContent<HistoryEvent>('EVENT', legacyTimeline)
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

const eventDetails = computed(() => new Map(timeline.map(event => {
  const details = event.details || legacyHistoryDetails[eventKey(event)]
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
  return [eventKey(event), { details, facts, sources: [...sources.values()] }] as const
})))
const route = useRoute()
const nuxtApp = useNuxtApp()
const era = ref('Բոլորը')
const eras = computed(() => ['Բոլորը', ...new Set(timeline.map(item => item.era))])
function yearOrder(value: string) {
  const number = Number(value.match(/\d+/)?.[0] || 0)
  return value.startsWith('մ.թ.ա.') ? -number : number
}
const sortedTimeline = computed(() => [...timeline].sort((a, b) => yearOrder(a.year) - yearOrder(b.year)))
const monthNames = 'հունվարի|փետրվարի|մարտի|ապրիլի|մայիսի|հունիսի|հուլիսի|օգոստոսի|սեպտեմբերի|հոկտեմբերի|նոյեմբերի|դեկտեմբերի'
const datedYear = new RegExp(`^(\\d+)\\s+((?:${monthNames})\\s+\\d{1,2})$`, 'u')
const yearGroups = computed(() => {
  const groups = new Map<string, { event: HistoryEvent; date: string }[]>()
  for (const event of sortedTimeline.value) {
    if (era.value !== 'Բոլորը' && event.era !== era.value) continue
    const label = event.year.trim()
    const match = datedYear.exec(label)
    const year = match?.[1] ?? label
    const entry = { event, date: match?.[2] ?? '' }
    const group = groups.get(year)
    if (group) group.push(entry)
    else groups.set(year, [entry])
  }
  return Array.from(groups, ([year, entries]) => ({ year, entries }))
})
const chamberHistoryEvent=timeline.find(event=>/գրերի (ստեղծ|գյուտ)/.test(event.title))??timeline[0]
const chamberHistoryClue=chamberHistoryEvent?eventKey(chamberHistoryEvent):undefined
const expanded = ref<string[]>([])

function eventId(key: string) {
  return `event-${encodeURIComponent(key)}`
}
function toggle(key: string) {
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
  if (!key || !timeline.some(item => eventKey(item) === key)) return
  era.value = 'Բոլորը'
  if (!expanded.value.includes(key)) expanded.value.push(key)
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
onMounted(jumpToEvent)
const removePageFinishHook = nuxtApp.hook('page:finish', jumpToEvent)
watch(() => route.query.event, jumpToEvent, { flush: 'post' })
onBeforeUnmount(() => {
  scrollVersion++
  cancelAnimationFrame(scrollFrame)
  removePageFinishHook()
})
</script>

<template>
  <main class="shell py-10">
    <h1 class="heading">🇦🇲 Հայոց պատմություն · Ժամանակագիծ</h1>
    <p class="muted mb-6">Ուսումնասիրիր {{ timeline.length }} պատմական իրադարձություն՝ հնագույն շրջանից մինչև նորագույն ժամանակներ։ Ընտրիր դարաշրջանը և բացիր իրադարձության պատմությունն ու հետաքրքիր փաստերը։</p>
    <div class="flex flex-wrap gap-2 mb-7">
      <button v-for="item in eras" :key="item" :aria-pressed="era === item" class="btn-secondary history-era text-sm" @click="era = item">{{ item }}</button>
    </div>
    <div class="border-l-2 border-amber-400/50 ml-4">
      <section v-for="group in yearGroups" :key="group.year" class="history-year-group">
        <h2 class="history-year-heading gold font-bold">
          <span class="history-year-marker" aria-hidden="true"></span>
          {{ group.year }}
        </h2>
        <article v-for="{ event, date } in group.entries" :id="eventId(eventKey(event))" :key="eventKey(event)" class="history-detail-entry panel p-5" :class="{ 'history-detail-entry-open': expanded.includes(eventKey(event)) }">
          <button class="history-detail-toggle" type="button" :aria-expanded="expanded.includes(eventKey(event))" @click="toggle(eventKey(event))">
            <span v-if="date" class="gold text-sm">{{ date }}</span>
            <span class="history-detail-heading">{{ event.title }}</span>
            <span class="muted text-sm">{{ event.era }}</span>
            <span class="gold text-sm mt-2">{{ expanded.includes(eventKey(event)) ? 'Փակել մանրամասները ↑' : 'Կարդալ ավելին ↓' }}</span>
          </button>
          <div v-if="expanded.includes(eventKey(event))" class="history-detail-content">
            <LazyLibraryChamberClue v-if="eventKey(event)===chamberHistoryClue" place="history"/>
            <template v-if="eventDetails.get(eventKey(event))?.details">
              <p class="history-detail-intro">{{ eventDetails.get(eventKey(event))?.details?.intro }}</p>
              <section v-for="section in eventDetails.get(eventKey(event))?.details?.sections" :key="section.heading" class="history-detail-section">
                <h3>{{ section.heading }}</h3>
                <p>{{ section.body }}</p>
              </section>
              <div v-if="eventDetails.get(eventKey(event))?.facts.length" class="history-detail-facts">
                <h3>Հետաքրքիր փաստեր</h3>
                <ul><li v-for="fact in eventDetails.get(eventKey(event))?.facts" :key="fact">{{ fact }}</li></ul>
              </div>
            </template>
            <p v-else class="muted">{{ event.title }}՝ {{ event.era.toLowerCase() }} պատմության կարևոր իրադարձություններից։ Մանրամասն հոդվածը պատրաստման փուլում է։</p>
            <p v-for="source in eventDetails.get(eventKey(event))?.sources" :key="source.url" class="history-detail-source">
              <a :href="source.url" target="_blank" rel="noopener noreferrer">
                Աղբյուր՝ {{ source.name }} <span aria-hidden="true">↗</span><span class="sr-only"> (բացվում է նոր ներդիրում)</span>
              </a>
            </p>
          </div>
        </article>
      </section>
    </div>
    <p class="muted text-xs mt-6">Պատմական թվագրությունները որոշ դեպքերում ավանդական կամ մոտավոր են։</p>
  <CatalogMore :items="timeline" kind="EVENT" />
  </main>
</template>

<style scoped>
.history-year-group { margin: 0 0 24px 28px; }
.history-year-heading { position: relative; margin-bottom: 10px; line-height: 1.5; }
.history-year-marker { position: absolute; top: .75em; left: -29px; width: 12px; height: 12px; border-radius: 50%; background: #fbbf24; transform: translate(-50%, -50%); }
.history-year-group .history-detail-entry + .history-detail-entry { margin-top: 10px; }
.history-year-group .history-detail-heading { margin-top: 0; }
.history-detail-source { margin-top: 16px; overflow-wrap: anywhere; }
.history-detail-source a { color: inherit; text-decoration: underline; text-underline-offset: 3px; }
.history-era { font-weight: 400; background-color: transparent; }
.history-era[aria-pressed="true"] { color: #071327; background-color: #f4c46c; border-color: #f4c46c; }
.history-era:not([aria-pressed="true"]):hover { background-color: #f4c46c26; border-color: #ffe2a2; box-shadow: 0 3px 12px #f4c46c26; }
.history-era:focus-visible { outline: 2px solid #f4c46c; outline-offset: 3px; }
</style>
