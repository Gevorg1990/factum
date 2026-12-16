<script setup lang="ts">
import { factCategories } from '~/data/facts'
import type { FactCategoryId, InterestingFact } from '~/data/facts'
import { Search, Sparkles, Star } from 'lucide-vue-next'

const { saved, toggleSaved } = useProgress()
const route = useRoute()
const nuxtApp = useNuxtApp()
// A query left in the URL must not replay the destination after a reload.
const ignoreInitialFact = ref(nuxtApp.isHydrating)
onMounted(() => {
  if (!ignoreInitialFact.value || !('fact' in route.query)) return
  const { fact: _fact, ...query } = route.query
  void navigateTo({ path: route.path, query, hash: route.hash }, { replace: true })
})
watch(() => route.query.fact, () => { ignoreInitialFact.value = false }, { flush: 'sync' })
const selectedFactId = ref<string>()
let lastLinkedFactId: string | undefined
function clearFactHighlight() { selectedFactId.value = undefined }
const search = ref('')
const category = ref<FactCategoryId | 'all'>('all')
const pageSize = 24
const categoryById = Object.fromEntries(factCategories.map(item => [item.id, item]))
const normalize = (value: string) => value.normalize('NFC').toLocaleLowerCase('hy-AM').trim()
const expanded = ref(false)
const pin = ref('')
const query = computed(() => ({ q: normalize(search.value).slice(0, 160) || undefined, category: category.value === 'all' ? undefined : category.value, pin: pin.value || undefined }))
const { data: initial } = await useFetch('/api/facts')
if (!initial.value) throw createError({ statusCode: 503, statusMessage: 'Փաստերի ցանկն անհասանելի է' })
const catalog = initial.value
const visibleFacts = ref<InterestingFact[]>(catalog.items)
const total = ref(catalog.total)
const page = ref(1)
const busy = ref(false)
const failed = ref(false)
const categoryCounts = catalog.counts
const matchingCategories = ref(new Set<string>())
const categories = computed(() => factCategories.filter(topic => categoryCounts[topic.id]))
const displayed = computed(() => {
  if (expanded.value) return categories.value
  const selected = categories.value.filter(topic => topic.id === category.value || matchingCategories.value.has(topic.id))
  return [...new Set([...selected, ...categories.value])].slice(0, 6)
})
const term = computed(() => query.value.q)
let pending: AbortController | undefined
function cancel() {
  pending?.abort()
  pending = undefined
  busy.value = false
}
async function readPage(number: number) {
  if (pending || (number > 1 && visibleFacts.value.length >= total.value)) return
  const controller = new AbortController()
  pending = controller
  busy.value = true
  failed.value = false
  try {
    const result = await $fetch('/api/facts', { query: { ...query.value, page: number }, signal: controller.signal })
    if (controller.signal.aborted) return
    visibleFacts.value = number === 1 ? result.items : [...visibleFacts.value, ...result.items]
    total.value = result.items.length ? result.total : visibleFacts.value.length
    matchingCategories.value = new Set(result.matching)
    page.value = number
  } catch {
    if (!controller.signal.aborted) failed.value = true
  } finally {
    if (pending === controller) {
      pending = undefined
      busy.value = false
    }
  }
}
watch([term, category], ([q], [previous], cleanup) => {
  cancel()
  pin.value = ''
  matchingCategories.value.clear()
  failed.value = false
  if (!q && category.value === 'all') {
    visibleFacts.value = catalog.items
    total.value = catalog.total
    page.value = 1
    return
  }
  visibleFacts.value = []
  total.value = 0
  page.value = 0
  busy.value = true
  if (q && q !== previous) {
    const timer = setTimeout(() => readPage(1), 200)
    cleanup(() => clearTimeout(timer))
  } else void readPage(1)
}, { flush: 'sync' })
onScopeDispose(cancel)
function highlightedParts(value: string) {
  const text = value.normalize('NFC')
  const term = normalize(search.value)
  if (!term) return [{ text, match: false }]
  const lower = text.toLocaleLowerCase('hy-AM')
  const parts: { text: string; match: boolean }[] = []
  let position = 0
  let index = lower.indexOf(term)
  while (index !== -1) {
    if (index > position) parts.push({ text: text.slice(position, index), match: false })
    parts.push({ text: text.slice(index, index + term.length), match: true })
    position = index + term.length
    index = lower.indexOf(term, position)
  }
  if (position < text.length) parts.push({ text: text.slice(position), match: false })
  return parts
}
function resetFilters() { search.value = ''; category.value = 'all' }
useHead({ title: 'Հետաքրքիր փաստեր — COGNITIO', meta: [{ name: 'description', content: 'Բացահայտիր հետաքրքիր փաստեր՝ գիտության, բնության, պատմության և մշակույթի մասին։ Որոնիր և ընտրիր քեզ հետաքրքրող թեման։' }] })
useSavedScroll(
  () => !ignoreInitialFact.value && typeof route.query.fact === 'string' && route.query.fact
    ? 'fact-' + route.query.fact : undefined,
  async () => {
    const id = route.query.fact
    if (typeof id !== 'string') return
    resetFilters()
    if (id !== lastLinkedFactId) {
      selectedFactId.value = nuxtApp.isHydrating ? undefined : id
      lastLinkedFactId = id
    }
    if (!visibleFacts.value.some(row => row.id === id)) {
      cancel()
      pin.value = id
      await readPage(1)
    }
  },
)
</script>

<template>
  <main class="shell py-10 facts-page" @click="clearFactHighlight" @input="clearFactHighlight" @keydown="clearFactHighlight">
    <header class="facts-intro">
      <p class="gold facts-eyebrow">COGNITIO · ԱՄԵՆ ՕՐ ՄԻ ՆՈՐ ԲԱՑԱՀԱՅՏՈՒՄ</p>
      <h1 class="heading"><Sparkles :size="30" aria-hidden="true" /> Հետաքրքիր փաստեր</h1>
      <p class="muted">{{ catalog.count }} փաստ · {{ categories.length }} թեմա։ Ընտրիր քեզ հետաքրքրող աշխարհը։</p>
    </header>
    <label class="facts-search">
      <Search :size="20" aria-hidden="true" />
      <span class="sr-only">Որոնել հետաքրքիր փաստերը</span>
      <input v-model="search" type="search" maxlength="160" placeholder="Որոնիր՝ տիեզերք, ութոտնուկ, ԴՆԹ…">
    </label>
    <select v-model="category" class="panel w-full px-4 py-3 text-sm md:hidden" aria-label="Փաստերի թեմաներ">
      <option value="all">Բոլոր թեմաները · {{ categories.length }}</option>
      <option v-for="item in categories" :key="item.id" :value="item.id">{{ item.symbol }} {{ item.name }} · {{ categoryCounts[item.id] }}</option>
    </select>
    <div id="facts-topics" class="facts-categories" :class="{ expanded }" role="group" aria-label="Փաստերի թեմաներ">
      <button type="button" :aria-pressed="category === 'all'" @click="category = 'all'">Բոլորը <span>{{ catalog.count }}</span></button>
      <button v-for="item in displayed" :key="item.id" type="button" :aria-pressed="category === item.id" :class="{ 'search-match': matchingCategories.has(item.id) }" @click="category = item.id">
        <span class="facts-topic-icon" aria-hidden="true"><span class="facts-topic-glyph">{{ item.symbol }}</span></span> {{ item.name }} <span v-if="matchingCategories.has(item.id)" class="match-label">✓ Գտնվել է</span> <span class="facts-category-count">{{ categoryCounts[item.id] }}</span>
      </button>
      <button v-if="categories.length > 6" type="button" class="all-topics" aria-controls="facts-topics" :aria-expanded="expanded" @click="expanded = !expanded">
        {{ expanded ? 'Փակել ցանկը' : 'Բոլոր թեմաները · ' + categories.length }}
      </button>
    </div>
    <p class="muted facts-result-count" role="status">
      <template v-if="busy && !page">Բեռնվում է…</template>
      <template v-else-if="!failed">Ցուցադրված է {{ visibleFacts.length }} / {{ total }} փաստ</template>
    </p>
    <div id="facts-list" :aria-busy="busy" class="fact-grid">
      <article v-for="fact in visibleFacts" :id="`fact-${fact.id}`" :key="fact.id" class="panel overflow-hidden saved-destination flex flex-col" :class="{ 'fact-selected': selectedFactId === fact.id }" tabindex="-1">
        <div class="fact-body flex flex-col flex-1">
          <p class="gold text-sm facts-category-label"><span class="facts-topic-icon facts-topic-icon-card" aria-hidden="true"><span class="facts-topic-glyph">{{ categoryById[fact.category]?.symbol }}</span></span> {{ categoryById[fact.category]?.name || fact.category }}</p>
          <h2 class="fact-title font-bold"><template v-for="(part, index) in highlightedParts(fact.title)" :key="index"><mark v-if="part.match">{{ part.text }}</mark><template v-else>{{ part.text }}</template></template></h2>
          <p class="muted facts-text"><template v-for="(part, index) in highlightedParts(fact.text)" :key="index"><mark v-if="part.match">{{ part.text }}</mark><template v-else>{{ part.text }}</template></template></p>
          <div class="fact-footer mt-auto">
            <a :href="fact.source.url" target="_blank" rel="noopener noreferrer" class="facts-source">Աղբյուր՝ {{ fact.source.name }} <span aria-hidden="true">↗</span><span class="sr-only"> (բացվում է նոր ներդիրում)</span></a>
            <button type="button" class="btn-secondary save-control" :aria-pressed="saved.includes(fact.id)" @click="toggleSaved(fact.id, $event)"><Star :size="16" :fill="saved.includes(fact.id)?'currentColor':'none'" aria-hidden="true"/><span class="sr-only">{{saved.includes(fact.id)?'Պահպանված':'Պահպանել'}}</span></button>
          </div>
        </div>
      </article>
    </div>
    <div v-if="!busy && !failed && !total" class="panel p-8 text-center">
      <p class="muted mb-4">Փաստ չի գտնվել։ Փորձիր այլ բառ կամ թեմա։</p>
      <button type="button" class="btn-secondary" @click="resetFilters">Մաքրել որոնումն ու ֆիլտրերը</button>
    </div>
    <div v-if="!failed && visibleFacts.length < total" class="facts-load-more">
      <button type="button" class="btn-secondary" aria-controls="facts-list" :disabled="busy" @click="readPage(page + 1)">Բեռնել ավելին · {{ Math.min(pageSize, total - visibleFacts.length) }} փաստ</button>
    </div>
    <div v-if="failed" role="alert" class="facts-load-more">
      <button type="button" class="btn-secondary" @click="readPage(page + 1)">Բեռնումը ձախողվեց · Կրկին փորձել</button>
    </div>
  </main>
</template>

<style scoped>
.facts-intro { margin-bottom: 24px; }
.facts-intro h1 { display: flex; align-items: center; gap: 12px; }
.facts-intro h1 svg { color: #dfc38f; flex-shrink: 0; }
.facts-eyebrow { font-size: 10px; letter-spacing: 1.4px; margin-bottom: 12px; }
.facts-search { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border: 1px solid #8997c044; border-radius: 14px; color: #dfc38f; margin-bottom: 20px; }
.facts-search input { flex: 1; width: 100%; min-width: 0; background: transparent; color: inherit; outline: none; }
.facts-search:focus-within { outline: 2px solid #dfc38f; outline-offset: 3px; }
.facts-categories { display: flex; flex-wrap: wrap; gap: 8px; }
.facts-categories button { display: inline-flex; align-items: center; gap: 7px; border: 1px solid #8997c044; border-radius: 20px; padding: 6px 10px; font-size: 12px; }
.facts-categories button[aria-pressed="true"] { color: #dfc38f; border-color: #dfc38f; background: #dfc38f18; }
.facts-categories button > .facts-category-count { opacity: .65; font-size: 11px; }
.facts-result-count { margin: 22px 0 16px; font-size: 13px; }
.facts-category-label { display: flex; align-items: center; gap: 8px; }
.facts-topic-icon { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; padding: 0; flex: 0 0 auto; width: 25px; height: 25px; border-radius: 10px; background: #dfc38f12; border: 1px solid #dfc38f26; font-family: "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif; font-size: 24px; line-height: 1; }
.facts-topic-glyph { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; line-height: 1; text-align: center; font-weight: 400; font-style: normal; letter-spacing: 0; text-indent: 0; }
.facts-topic-icon-card { width: 27px; height: 27px; border-radius: 8px; font-size: 18px; }
.facts-categories button[aria-pressed="true"] .facts-topic-icon { background: #dfc38f26; border-color: #dfc38f66; }
:global(html.factum-light) .facts-topic-icon { background: #a87e3a10; border-color: #a87e3a33; }
.fact-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
.fact-body { padding: 16px; overflow-wrap: anywhere; }
.fact-title { font-size: 16px; line-height: 1.45; margin-top: 9px; }
.facts-text { line-height: 1.65; font-size: 14px; margin: 8px 0 12px; }
.fact-footer { display: flex; gap: 8px; align-items: center; justify-content: space-between; }
.fact-footer .save-control { width: 38px; min-width: 38px; height: 38px; min-height: 38px; padding: 0; flex: none; justify-content: center; }
.fact-footer .save-control[aria-pressed="true"] { color: var(--gold, #d3ae65); }
.facts-categories button.all-topics { color: #dfc38f; border-color: #dfc38f66; }
:global(html.factum-light) .facts-categories button.all-topics { color: #78501b; }
@media (max-width: 1099px) { .fact-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 830px) { .fact-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 560px) {
  .fact-grid { grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .fact-body { padding: 14px 16px; }
  .fact-footer .save-control { width: 42px; height: 42px; }
}
.facts-source { display: block; font-size: 11px; line-height: 1.7; color: #a8b8d4; text-decoration: underline; text-underline-offset: 3px; }
.facts-load-more { display: flex; justify-content: center; margin-top: 28px; }
.facts-page :is(button,a):focus-visible { outline: 2px solid #dfc38f; outline-offset: 3px; }
:global(html.factum-light) .facts-source { color: #4e6481; }
:global(html.factum-light) .facts-categories button[aria-pressed="true"] { color: #78501b; border-color: #a87e3a; }
@media (width < 48rem) { .facts-categories { display: none; } }
.facts-categories button.search-match { border-color: #65b7ce; background: #409fb51c; box-shadow: inset 0 0 0 1px #65b7ce55; }
.match-label { color: #85d7e8; font-size: 10px; }
.facts-page mark { color: #172033; background: #f0d18d; border-radius: 3px; padding: 0 2px; }
:global(html.factum-light) .match-label { color: #176074; }
:global(html.factum-light) .facts-categories button.search-match { border-color: #28798c; }
.facts-page .fact-selected { border-color: #dfc38f; box-shadow: 0 0 0 2px #dfc38f, 0 8px 30px #dfc38f22; scroll-margin-top: 110px; }
</style>

<style scoped>
.facts-categories button { transition: background-color .18s ease, border-color .18s ease, box-shadow .18s ease; }
.facts-topic-icon { transition: background-color .18s ease, border-color .18s ease; }
@media (hover: hover) {
  .facts-categories button:hover { border-color: #dfc38f99; background-color: #dfc38f18; box-shadow: 0 3px 12px #00000018; }
  .facts-categories button:hover .facts-topic-icon { background-color: #dfc38f2b; border-color: #dfc38f77; }
  :global(html.factum-light) .facts-categories button:hover { border-color: #a87e3a; background-color: #a87e3a16; }
  .facts-categories button.search-match:hover { border-color: #65b7ce; background-color: #409fb530; }
}
@media (prefers-reduced-motion: reduce) {
  .facts-categories button, .facts-topic-icon { transition: none; }
}
</style>
