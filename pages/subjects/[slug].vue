<script setup lang="ts">
import {Star} from 'lucide-vue-next'
import type { Question } from '~/data/content'
import type { EncyclopediaCategory } from '~/utils/categoryMedia'

const route = useRoute()
const slug = String(route.params.slug)
const [subject] = await usePublishedContent<EncyclopediaCategory>('CATEGORY', [], {key:slug})
const customSubjectImage = subject?.heroImage || subject?.image
if (!subject) throw createError({ statusCode: 404, statusMessage: 'Բաժինը չի գտնվել' })
const items = await usePublishedContent<Question>('ARTICLE', [], {subject:slug,view:'catalog'})
const { read, saved, markRead, toggleSaved } = useProgress()

const subjectImages: Record<string, string> = {
  bible: '/images/bible.jpg',
  people: '/images/historical_figures.jpg',
  chemistry: '/images/chemistry-art.jpg',
  physics: '/images/glowing_atomic.jpg',
  space: '/images/solar_system.jpg',
  history: '/images/history.jpg',
  nature: '/images/natural_science.jpg',
  technology: '/images/technology-art.jpg',
  biology: '/images/dna_strand.jpg',
  geography: '/images/optimized/geography-globe-hero-4e2efb7e.jpg',
  mathematics: '/images/logic-art.jpg',
  linguistics: '/images/language.jpg',
  cinema: '/images/film.jpg',
  music: '/images/musical.jpg',
  literature: '/images/optimized/literature-library-large-9cd74fda.webp',
  health: '/images/optimized/health-anatomy-large-a5d93967.webp',
  finance: '/images/optimized/finance-coins-large-2a9c80b1.webp',
}

const subjectIntroductions: Record<string, string> = {
  'art-architecture': 'Հետևիր, թե ինչպես են նկարիչները շարժում հաղորդում կտավին, իսկ ճարտարապետները քարով ու լույսով փոխում տարածքը։',
  'armenian-heritage': 'Ճանաչիր հայկական մշակույթը՝ ձեռագրերի մանրամասներից ու ժողովրդական պարերից մինչև կինոյի հիշվող դրվագները։',
  'water-oceans': 'Հետևիր ջրի ճանապարհին՝ անձրևի կաթիլից մինչև օվկիանոսային հոսանքներ և խոր ծովի բնակիչներ։',
  'earth-forces': 'Պարզիր, թե ինչ են պատմում ժայռերը, հրաբուխներն ու ամպերը մեր մոլորակի անցյալի և ներկայի մասին։',
  kitchen: 'Ինչո՞ւ է լավաշը թոնրում փքվում, իսկ սոխը տապակելիս քաղցրանում։ Բացահայտիր հայկական խոհանոցի ավանդույթներն ու սովորիր պարզ հնարքներ, որոնք կօգնեն քեզ խոհանոցում։',
  'everyday-science': 'Բացահայտիր ծանոթ իրերի աշխատանքի սկզբունքները և փորձիր առօրյա երևույթներին գիտնականի աչքով նայել։',
  finance: 'Բացահայտիր, թե ինչպես են աշխատում փողը, շուկաները և անձնական բյուջեն։',
  health: 'Ծանոթացիր մարդու մարմնի կառուցվածքին, օրգանների աշխատանքին և առողջ սովորություններին։',
  literature: 'Բացահայտիր գրական ժանրերը, ստեղծագործությունների կառուցվածքը և լեզվի արտահայտչական միջոցները։',
}

useSeoMeta({
  title: subject.name + '․ հարցեր և պատասխաններ — COGNITIO',
  description: subjectIntroductions[slug] ||
    `Հանրագիտարանի «${subject.name}» բաժնում կգտնես հարցեր ու պատասխաններ, մանրամասն բացատրություններ և օրինակներ։`,
})

const filter = ref('all')
const opened = ref<string[]>([])
const openedInUnread = reactive(new Set<string>())
const searchQuery = ref('')
const pageSize = 20
const limit = ref(pageSize)

const readIds = computed(() => new Set(read.value))
const savedIds = computed(() => new Set(saved.value))
const readCount = computed(() => items.filter(question => readIds.value.has(question.id)).length)
const progressPercent = computed(() => items.length ? Math.round(readCount.value * 100 / items.length) : 0)
const searchTerm = computed(() => searchQuery.value.normalize('NFC').trim().toLocaleLowerCase('hy'))
const searchIds = ref<string[]>([])
const searching = ref(false)
const searchFailed = ref(false)
const localText = items.map(q => [q.title, q.answer, q.detail, q.example, q.takeaway,
  ...(q.sections || []).flatMap(s => [s.title,s.text])].filter(Boolean).join(' ').normalize('NFC').toLocaleLowerCase('hy'))
watch(searchTerm, (term, _, cleanup) => {
  searchIds.value = []
  searchFailed.value = false
  searching.value = false
  // Title and answer matches are immediate. Look up the longer text on demand.
  if (!term || items[0]?.detail !== undefined) return
  searching.value = true
  const controller = new AbortController()
  const timer = setTimeout(async () => {
    try {
      const response = await $fetch<{items:string[]}>('/api/content', {
        query: {kind:'ARTICLE', subject:slug, view:'catalog', q:term}, signal: controller.signal,
      })
      if (!controller.signal.aborted) searchIds.value = response.items
    } catch {
      if (!controller.signal.aborted) searchFailed.value = true
    } finally {
      if (!controller.signal.aborted) searching.value = false
    }
  },220)
  cleanup(() => { clearTimeout(timer); controller.abort() })
})
const visible = computed(() => {
  const term = searchTerm.value
  const matched = new Set(searchIds.value)
  return items.filter((question,index) => {
    if (term && !localText[index]?.includes(term) && !matched.has(question.id)) return false
    if (filter.value === 'read') return readIds.value.has(question.id)
    if (filter.value === 'unread') {
      return !readIds.value.has(question.id) || openedInUnread.has(question.id)
    }
    if (filter.value === 'saved') return savedIds.value.has(question.id)
    return true
  })
})

const displayed = computed(() => visible.value.slice(0, limit.value))
watch([searchQuery, filter], () => { limit.value = pageSize }, { flush: 'sync' })
watch(filter, () => openedInUnread.clear(), { flush: 'sync' })

const filters = [
  { id: 'all', title: 'Բոլորը' },
  { id: 'unread', title: 'Չընթերցված' },
  { id: 'read', title: 'Ընթերցված' },
  { id: 'saved', title: 'Պահպանված' },
]

function toggleQuestion(id: string) {
  if (opened.value.includes(id)) {
    openedInUnread.delete(id)
    opened.value = opened.value.filter(item => item !== id)
    return
  }
  if (filter.value === 'unread') openedInUnread.add(id)
  opened.value = [...opened.value, id]
  markRead(id)
}
</script>

<template>
  <main class="shell page-with-back encyclopedia-page py-10">
    <NuxtLink to="/subjects" class="gold subjects-back">← Բոլոր առարկաները</NuxtLink>

    <div class="encyclopedia-subject-hero mt-5">
      <img decoding="async" fetchpriority="high" :src="customSubjectImage || subjectImages[slug] || '/images/space-art.jpg'" :alt="subject?.name || 'Առարկա'">
      <div class="encyclopedia-subject-hero-content">
        <p class="encyclopedia-eyebrow">COGNITIO · ՀԱՆՐԱԳԻՏԱՐԱՆ</p>
        <h1 class="heading">{{ subject?.name || 'Առարկա' }}</h1>
        <p>Ընթերցված՝ {{ readCount }} / {{ items.length }}</p>
      </div>
    </div>

    <p v-if="subjectIntroductions[slug]" class="muted mt-5">{{ subjectIntroductions[slug] }}</p>
    <p class="muted mb-4 mt-5">{{ items.length }} նյութ՝ բացատրություններով և օրինակներով։ Ընտրիր հարցը՝ կարճ պատասխանը տեսնելու համար։ Մանրամասն բացատրությունը՝ հարցի էջում։</p>

    <div class="h-2 rounded bg-slate-700 mb-6 overflow-hidden">
      <div class="h-full bg-amber-400" :style="{ width: `${progressPercent}%` }" />
    </div>

    <label class="sr-only" for="subject-search">Որոնել բաժնի նյութերում</label>
    <input id="subject-search" v-model="searchQuery" class="input mb-5" type="search" placeholder="Որոնել այս բաժնում...">

    <div class="flex gap-2 flex-wrap mb-5">
      <button
        v-for="option in filters"
        :key="option.id"
        :class="[filter === option.id ? 'btn' : 'btn-secondary', {'is-active':filter===option.id}]"
        :aria-pressed="filter===option.id"
        class="text-sm"
        @click="filter = option.id"
      >
        {{ option.title }}
      </button>
    </div>

    <p class="muted text-sm mb-4" role="status">Ցուցադրված է {{ displayed.length }} / {{ visible.length }} հարց</p>

    <div id="subject-questions">
    <div v-for="question in displayed" :key="question.id" class="panel p-5 mb-3">
      <div class="flex gap-3 justify-between">
        <button class="text-left flex-1 font-bold text-action" :aria-expanded="opened.includes(question.id)" :aria-controls="`question-${question.id}`" @click="toggleQuestion(question.id)">
          <span :class="read.includes(question.id) ? 'text-green-400' : 'gold'">
            {{ read.includes(question.id) ? '✓' : '○' }}
          </span>
          {{ question.title }}
          <span class="muted text-xs">{{ opened.includes(question.id) ? '▲' : '▼' }}</span>
        </button>
        <button
          :aria-label="`Պահպանել ${question.title}`"
          class="gold save-control"
          :aria-pressed="saved.includes(question.id)"
          @click="toggleSaved(question.id, $event)"
        >
          <Star :size="18" :fill="saved.includes(question.id)?'currentColor':'none'" aria-hidden="true"/>
        </button>
      </div>

      <div v-if="opened.includes(question.id)" :id="`question-${question.id}`" class="mt-4 border-t border-slate-700 pt-4">
        <p>{{ question.answer }}</p>
        <a v-if="question.source" :href="question.source.url" target="_blank" rel="noopener noreferrer" class="subject-source">Աղբյուր՝ {{ question.source.name }} ↗<span class="sr-only"> (բացվում է նոր ներդիրում)</span></a>
        <NuxtLink prefetch-on="interaction" :to="`/articles/${question.id}`" class="gold inline-block mt-4 font-bold">
          Մանրամասն բացատրություն →
        </NuxtLink>
      </div>
    </div>

    </div>
    <div v-if="displayed.length < visible.length" class="flex justify-center mt-6">
      <button type="button" class="btn-secondary" aria-controls="subject-questions" @click="limit += pageSize">Բեռնել ավելին · {{ Math.min(pageSize, visible.length - displayed.length) }} հարց</button>
    </div>

    <p v-if="searching" role="status" class="muted">Որոնում ենք նաև բացատրություններում…</p>
    <p v-if="searchFailed" role="alert" class="muted">Այս պահին որոնումը հասանելի է միայն հարցերում ու կարճ պատասխաններում։</p>
    <p v-if="!visible.length && !searching" class="muted">
      Այս որոնմամբ կամ զտիչով նյութեր չեն գտնվել։ Փորձիր փոխել որոնումը կամ ընտրել «Բոլորը»։
    </p>
  </main>
</template>

<style scoped>
.subject-source { display: block; margin-top: 18px; font-size: 12px; color: #a8b8d4; text-decoration: underline; text-underline-offset: 3px; }
:global(html.factum-light) .subject-source { color: #4e6481; }
.subjects-back{display:inline-flex;align-items:center;padding:8px 10px;margin-left:-10px;border-radius:8px;transition:color .16s ease,background-color .16s ease}@media(hover:hover) and (pointer:fine){.subjects-back:hover{color:#eed19a;background:#bc9c6114;outline:none}}.subjects-back:focus-visible{outline:2px solid #d9bd87;outline-offset:-2px}@media(prefers-reduced-motion:reduce){.subjects-back{transition:none}}
</style>
