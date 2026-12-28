<script setup lang="ts">
import type { Person } from '~/data/personTypes'
import { Search } from 'lucide-vue-next'
type DirectoryPage = { items: Person[]; total: number; categories?: string[]; pivot?: number }
const pageSize = 20
const query = { kind: 'PERSON', armenian: true, view: 'directory', limit: pageSize, pivot: 'random' }
const { data: first } = await useFetch<DirectoryPage>('/api/content', { query })
if (!first.value) throw createError({ statusCode: 503, statusMessage: 'Գործիչների ցանկն անհասանելի է' })
const catalog = first.value
const categories = catalog.categories || []
const search = ref('')
const category = ref('all')
const visible = ref(catalog.items)
const total = ref(catalog.total)
const page = ref(1)
const busy = ref(false)
const failed = ref(false)
const canLoadMore = computed(() => !failed.value && visible.value.length < total.value)
const term = computed(() => search.value.normalize('NFC').trim())
let pending: AbortController | undefined

async function readPage(number: number) {
  if (pending || (number > 1 && visible.value.length >= total.value)) return
  const controller = new AbortController()
  pending = controller
  busy.value = true
  failed.value = false
  try {
    const result = await $fetch<DirectoryPage>('/api/content', {
      query: { ...query, pivot: catalog.pivot, page: number, category: category.value === 'all' ? undefined : category.value, q: term.value || undefined },
      signal: controller.signal,
    })
    if (controller.signal.aborted) return
    visible.value = number === 1 ? result.items : [...visible.value, ...result.items]
    total.value = result.items.length ? result.total : visible.value.length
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

watch([term, category], ([q, selected], [lastQuery], cleanup) => {
  pending?.abort()
  pending = undefined
  failed.value = false
  if (!q && selected === 'all') {
    visible.value = catalog.items
    total.value = catalog.total
    page.value = 1
    busy.value = false
    return
  }
  visible.value = []
  total.value = 0
  page.value = 0
  busy.value = true
  if (q && q !== lastQuery) {
    const timer = setTimeout(() => readPage(1), 200)
    cleanup(() => clearTimeout(timer))
  } else {
    void readPage(1)
  }
}, { flush: 'sync' })
onScopeDispose(() => pending?.abort())
function resetFilters() { search.value = ''; category.value = 'all' }
useHead({ title: 'Հայ հայտնիներ — COGNITIO', meta: [{ name: 'description', content: `Բացահայտիր ${catalog.total} հայ հայտնի գործիչների կյանքը, ստեղծագործություններն ու ձեռքբերումները՝ գրականությունից և արվեստից մինչև գիտություն ու սպորտ։` }] })
</script>

<template>
  <main class="shell py-10 people-directory">
    <h1 class="heading">Հայ հայտնիներ</h1>
    <p class="muted mb-6">{{ catalog.total }} գործիչ · կենսագրություններ, հայտնի գործեր և ձեռքբերումներ։ Ընտրիր անունը կամ քեզ հետաքրքրող բնագավառը։</p>
    <label class="people-search">
      <Search :size="19" aria-hidden="true" />
      <span class="sr-only">Որոնել հայ հայտնի գործիչներին</span>
      <input v-model="search" type="search" placeholder="Որոնիր անունը, մասնագիտությունը կամ գործը…">
    </label>
    <select v-model="category" class="panel w-full px-4 py-3 text-sm md:hidden" aria-label="Գործիչների բնագավառներ">
      <option value="all">Բոլոր բնագավառները · {{ categories.length }}</option>
      <option v-for="item in categories" :key="item" :value="item">{{ item }}</option>
    </select>
    <div class="people-categories" role="group" aria-label="Գործիչների բնագավառներ">
      <button type="button" :aria-pressed="category === 'all'" @click="category = 'all'">Բոլորը</button>
      <button v-for="item in categories" :key="item" type="button" :aria-pressed="category === item" @click="category = item">{{ item }}</button>
    </div>
    <p class="muted text-sm my-5" role="status">
      <template v-if="busy && !page">Բեռնվում է…</template>
      <template v-else-if="!failed">Ցուցադրված է {{ visible.length }} / {{ total }} գործիչ</template>
    </p>
    <div id="people-list" :aria-busy="busy" class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <NuxtLink v-for="person in visible" prefetch-on="interaction" :key="person.id" :to="'/people/' + person.id" class="panel card-hover overflow-hidden">
        <PersonPortrait :person="person" size="large" />
        <div class="p-4">
          <h2 class="text-lg font-bold">{{ person.name }}</h2>
          <p class="gold mt-1">{{ person.years }}</p>
          <p class="muted mt-2 text-sm">{{ person.role }}</p>
          <span class="gold text-sm block mt-3">Կարդալ կենսագրությունը →</span>
        </div>
      </NuxtLink>
    </div>
    <div v-if="canLoadMore" class="flex justify-center mt-7">
      <button type="button" class="btn-secondary" aria-controls="people-list" :disabled="busy" @click="readPage(page + 1)">{{ busy ? 'Բեռնվում է…' : 'Տեսնել ավելին' }}</button>
    </div>
    <div v-if="failed" role="alert" class="panel p-7 text-center">
      <p class="muted mb-4">Չհաջողվեց բեռնել ցանկը։</p>
      <button type="button" class="btn-secondary" @click="readPage(page + 1)">Կրկին փորձել</button>
    </div>
    <div v-else-if="!busy && !total" class="panel p-7 text-center">
      <p class="muted mb-4">Այս որոնմամբ գործիչ չի գտնվել։ Փորձիր այլ անուն կամ բնագավառ։</p>
      <button type="button" class="btn-secondary" @click="resetFilters">Մաքրել որոնումն ու զտիչները</button>
    </div>
  </main>
</template>

<style scoped>
.people-search { display: flex; align-items: center; gap: 12px; padding: 14px 16px; border: 1px solid #8997c044; border-radius: 14px; margin-bottom: 18px; color: #dfc38f; }
.people-search input { flex: 1; width: 100%; min-width: 0; background: transparent; color: inherit; outline: none; }
.people-search:focus-within { outline: 2px solid #dfc38f; outline-offset: 3px; }
.people-categories { display: flex; flex-wrap: wrap; gap: 8px; }
@media (width < 48rem) { .people-categories { display: none; } }
.people-categories button { padding: 9px 13px; border: 1px solid #8997c044; border-radius: 20px; font-size: 12px; transition: background-color .18s ease, border-color .18s ease; }
.people-categories button[aria-pressed="true"] { color: #dfc38f; border-color: #dfc38f; background: #dfc38f18; }
.people-directory :is(a,button):focus-visible { outline: 2px solid #dfc38f; outline-offset: 3px; }
@media (hover: hover) { .people-categories button:hover { border-color: #dfc38f99; background: #dfc38f18; } }
:global(html.factum-light) .people-categories button[aria-pressed="true"] { color: #78501b; border-color: #a87e3a; }
@media (prefers-reduced-motion: reduce) { .people-categories button { transition: none; } }
</style>
