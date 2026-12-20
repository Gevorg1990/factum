<script setup lang="ts">
import {ArrowRight, BookOpen, Images, Star} from 'lucide-vue-next'
import type { Person } from '~/data/personTypes'
import type { PersonCatalogPage } from '~/shared/personCatalog'
import { searchExcerpt } from '~/utils/searchMeta'

const route = useRoute()
const publishedPeople = await usePublishedContent<Person>('PERSON', [], {key:String(route.params.id)})
const person = computed(() => publishedPeople[0])
const showPrevious = ref(false)
watch(() => person.value?.portrait, () => { showPrevious.value = false })
const previous = computed(() => {
  const profile = person.value
  const image = profile?.portraitOriginal
  if (image && image.forPortrait === profile?.portrait && image.src !== profile.portrait) return image
})
const displayedPortrait = computed(() => {
  const profile = person.value
  if (!profile || !showPrevious.value || !previous.value) return profile
  const { src, bounds } = previous.value
  return { id: profile.id, name: profile.name, portrait: src, portraitFrame: bounds ? { src, bounds } : undefined }
})
const creditLabel = computed(() => {
  const label = person.value?.portraitCredit?.label || 'Դիտել սկզբնաղբյուրը'
  if (!person.value?.portraitNote || showPrevious.value) return label
  return label.replace(/^(Գունավորված է ԱԲ-ով|Գույները վերականգնվել են ԱԲ-ով) · /, '')
})
const portraitMetadata = computed(() => {
  const profile = person.value
  if (!profile) return
  const { portrait: contentUrl, portraitCredit: credit } = profile
  if (!contentUrl || !credit) return

  return {
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    contentUrl,
    ...(credit.label !== 'Դիտել սկզբնաղբյուրը' ? { creditText: credit.label } : {}),
    ...(profile.portraitNote ? { description: profile.portraitNote } : {}),
    isBasedOn: credit.url,
  }
})
if (!person.value) throw createError({statusCode:404,statusMessage:'Անձը չի գտնվել'})
const { toggleSaved, saved } = useProgress()
const catalogPath = `/api/people/${encodeURIComponent(person.value.id)}/catalog`
const {data: initialCatalog} = await useFetch<PersonCatalogPage>(catalogPath)
const extraCatalogPages = ref<PersonCatalogPage[]>([])
const loadingCatalog = ref(false)
const catalogError = ref(false)
const catalogPages = computed(() => initialCatalog.value ? [initialCatalog.value, ...extraCatalogPages.value] : [])
const galleryWorks = computed(() => catalogPages.value.flatMap(page => page.artworks))
const libraryWorks = computed(() => catalogPages.value.flatMap(page => page.books))
const hasMoreCatalog = computed(() => catalogPages.value.at(-1)?.hasMore)
async function loadMoreCatalog() {
  loadingCatalog.value = true
  catalogError.value = false
  try {
    const next = await $fetch<PersonCatalogPage>(catalogPath, {query:{page:catalogPages.value.length+1}})
    extraCatalogPages.value.push(next)
  } catch {
    catalogError.value = true
  } finally {
    loadingCatalog.value = false
  }
}
const selectedWork = ref<string | null>(null)
const publishedWorks = await usePublishedContent<any>('WORK', [], {subject:String(route.params.id)})
const details = computed(() => publishedWorks.length ? Object.fromEntries(publishedWorks.map(work => [work.title,work])) : {})
const workGroups = computed(() => {
  const groups: { title: string; items: { work: string; index: number }[] }[] = []
  for (const [index, work] of (person.value?.works || []).entries()) {
    const title = details.value[work]?.group || ''
    let group = groups.find(item => item.title === title)
    if (!group) { group = { title, items: [] }; groups.push(group) }
    group.items.push({ work, index })
  }
  return groups
})
watch(() => route.params.id, () => { selectedWork.value = null })
useHead(() => ({
  title: `${person.value?.name || 'Հայ հայտնիներ'} — COGNITIO`,
  meta: [{ name: 'description', content: searchExcerpt(person.value?.bio) ||
    searchExcerpt(person.value?.name, person.value?.years, person.value?.role) }],
  script: portraitMetadata.value ? [{
    key: 'portrait-metadata',
    type: 'application/ld+json',
    textContent: JSON.stringify(portraitMetadata.value).replace(/</g, '\\u003c'),
  }] : [],
}))
useSavedScroll(() => route.hash === '#saved-person' ? 'saved-person' : undefined)
</script>

<template>
  <main class="shell page-with-back py-10">
    <NuxtLink to="/people" class="gold">← Հայ հայտնիներ</NuxtLink>
    <article v-if="person" id="saved-person" tabindex="-1" class="panel p-7 mt-5 saved-destination">
      <div class="person-biography-intro">
        <div class="person-biography-photo">
          <PersonPortrait v-if="displayedPortrait" :person="displayedPortrait" size="biography" />
          <div v-if="person.portraitNote || previous" class="portrait-caption">
            <p v-if="person.portraitNote" aria-live="polite">{{ showPrevious ? 'Դիմանկարի նախորդ տարբերակը' : person.portraitNote }}</p>
            <button v-if="previous" type="button" class="gold" @click="showPrevious = !showPrevious">
              {{ showPrevious ? 'Դիտել վերականգնվածը' : 'Դիտել նախորդ տարբերակը' }}
            </button>
          </div>
        </div>
        <div>
          <h1 class="heading">{{ person.name }}</h1>
          <p class="gold text-xl">{{ person.years }}</p>
          <p class="muted">{{ person.role }}</p>
          <a v-if="person.portraitCredit?.url?.startsWith('https://')" class="portrait-credit gold" :href="person.portraitCredit.url" target="_blank" rel="noopener noreferrer">
            {{ creditLabel }}
          </a>
          <LazyBiographyReader v-if="person.isArmenian && (person.audioRecordings?.male || person.audioRecordings?.female)" :key="person.id" :person="person" />
        </div>
      </div>
      <details :key="person.id" class="person-biography mt-6">
        <summary class="biography-toggle gold">
          <span>Կենսագրություն</span>
          <span class="biography-open-label">Բացել</span>
          <span class="biography-close-label">Փակել</span>
        </summary>
        <p class="mt-6 leading-8">{{ person.bio }}</p>
      <section v-for="section in person.biographySections" :key="section.title" class="mt-8">
        <h2 class="text-xl font-bold mb-3">{{ section.title }}</h2>
        <p class="leading-8">{{ section.text }}</p>
      </section>
      <section v-if="person.timeline?.length" class="mt-8" aria-labelledby="person-timeline-title">
        <h2 id="person-timeline-title" class="text-xl font-bold mb-4">Կարևոր տարեթվեր</h2>
        <ol class="biography-timeline">
          <li v-for="event in person.timeline" :key="event.date" class="py-3">
            <strong class="gold">{{ event.date }}</strong>
            <p class="muted leading-7">{{ event.text }}</p>
          </li>
        </ol>
      </section>
      <p v-if="person.source" class="muted text-sm mt-6"><a :href="person.source.url" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4">Աղբյուր՝ {{ person.source.name }} ↗<span class="sr-only"> (բացվում է նոր ներդիրում)</span></a></p>
      <p v-for="ref in person.sources?.filter(item => item.url?.startsWith('https://'))" :key="ref.url" class="muted text-sm mt-3">
        <a :href="ref.url" target="_blank" rel="noopener noreferrer" class="underline underline-offset-4">{{ ref.name }} ↗<span class="sr-only"> (բացվում է նոր ներդիրում)</span></a>
      </p>
      </details>
      <PersonMonuments :person-id="person.id" :name="person.name" />
      <h2 class="text-xl font-bold mt-8 mb-3">Հայտնի գործեր և ձեռքբերումներ</h2>
      <div v-if="galleryWorks.length || libraryWorks.length" class="person-catalog">
        <section v-if="galleryWorks.length">
          <h3 class="gold font-semibold mb-3">Գործերը պատկերասրահում</h3>
          <ul class="person-catalog-links">
            <li v-for="work in galleryWorks" :key="work.id">
              <NuxtLink :to="{path:'/art',query:{artwork:work.id}}" no-prefetch class="person-catalog-link gold" :aria-label="`Դիտել պատկերասրահում՝ ${work.title}`">
                <Images :size="14" aria-hidden="true" />
                <span>{{ work.title }}</span>
                <ArrowRight :size="13" aria-hidden="true" />
              </NuxtLink>
            </li>
          </ul>
        </section>
        <section v-if="libraryWorks.length">
          <h3 class="gold font-semibold mb-3">Գրքերը գրադարանում</h3>
          <ul class="person-catalog-links">
            <li v-for="work in libraryWorks" :key="work.id">
              <NuxtLink :to="{path:'/library',query:{book:work.id}}" no-prefetch class="person-catalog-link gold" :aria-label="`Գտնել գրադարանում՝ ${work.title}`">
                <BookOpen :size="14" aria-hidden="true" />
                <span>{{ work.title }}</span>
                <ArrowRight :size="13" aria-hidden="true" />
              </NuxtLink>
            </li>
          </ul>
        </section>
        <button v-if="hasMoreCatalog" type="button" class="gold justify-self-start hover:underline" :disabled="loadingCatalog" @click="loadMoreCatalog">
          {{ loadingCatalog ? 'Բեռնվում է…' : 'Ցույց տալ հաջորդ գործերը' }}
        </button>
        <p v-if="catalogError" class="muted" role="status">Գործերը չբեռնվեցին։ Փորձիր կրկին։</p>
      </div>
      <p class="muted mb-4">Սեղմիր գործի անվան վրա՝ դրա մասին ավելին իմանալու համար։</p>
      <div class="grid gap-6">
        <section v-for="group in workGroups" :key="group.title">
          <h3 v-if="group.title" class="text-lg font-bold gold mb-3">{{ group.title }}</h3>
          <div class="grid gap-4">
            <div v-for="{ work, index } in group.items" :key="work" class="rounded-xl border border-amber-300/20 overflow-hidden">
              <button type="button" class="w-full text-left p-4 flex justify-between items-center gap-3 hover:bg-white/5 transition-colors" :aria-expanded="selectedWork === work" @click="selectedWork = selectedWork === work ? null : work">
                <span class="font-semibold"><span class="gold mr-2">{{ index + 1 }}.</span>{{ work }}</span>
                <span class="gold text-xl" aria-hidden="true">{{ selectedWork === work ? '−' : '+' }}</span>
              </button>
              <div class="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2">
                <NuxtLink :to="`/works/${person.id}/${index}`" class="gold leading-6 hover:underline underline-offset-2">Դիտել գործի էջը →</NuxtLink>
                <p v-if="details[work]?.date" class="gold text-sm">Տարեթիվ՝ {{ details[work].date }}</p>
              </div>
              <div v-if="selectedWork === work" class="p-4 border-t border-amber-300/20 leading-8">
                <p>{{ details[work]?.description || 'Այս գործը կարևոր տեղ ունի տվյալ գործչի ստեղծագործական և գիտական ժառանգության մեջ։' }}</p>
              </div>
            </div>
          </div>
        </section>
      </div>
      <div class="flex gap-3 mt-7 flex-wrap">
        <button class="btn-secondary save-control" :aria-pressed="saved.includes('person-' + person.id)" @click="toggleSaved('person-' + person.id, $event)"><Star :size="16" :fill="saved.includes('person-'+person.id)?'currentColor':'none'" aria-hidden="true"/><span>{{saved.includes('person-'+person.id)?'Պահպանված':'Պահպանել'}}</span></button>
      </div>
    </article>
    <p v-else class="muted mt-6">Այս կենսագրությունը չի գտնվել։</p>
  </main>
</template>

<style scoped>
.portrait-caption { margin-top: 10px; color: #bac9dd; font-size: 13px; line-height: 1.55; overflow-wrap: anywhere; }
.portrait-caption p { margin: 0; }
.portrait-caption button { padding: 6px 0; text-align: left; font: inherit; cursor: pointer; text-decoration: underline; text-underline-offset: 4px; }
.portrait-caption button:hover { color: #fff; }
.portrait-caption button:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
.portrait-credit { display: inline-block; max-width: 100%; margin-top: 10px; font-size: 12px; line-height: 1.55; overflow-wrap: anywhere; }
.person-biography { border: 1px solid #dfc38f44; border-radius: 12px; padding: 16px; }
.biography-toggle { display: flex; justify-content: space-between; align-items: center; gap: 16px; cursor: pointer; list-style: none; font-weight: 600; border-radius: 4px; }
.biography-toggle::-webkit-details-marker { display: none; }
.biography-toggle:hover { color: #fff; }
.biography-toggle:focus-visible { outline: 2px solid currentColor; outline-offset: 6px; }
.biography-close-label, .person-biography[open] .biography-open-label { display: none; }
.person-biography[open] .biography-close-label { display: inline; }

.biography-timeline { border-inline-start: 2px solid #dfc38f44; padding-inline-start: 20px; }
.person-biography-intro { display: grid; grid-template-columns: minmax(0,320px) minmax(0,1fr); gap: 32px; align-items: start; }
.person-biography-photo { width: 100%; }
.person-catalog { display: grid; gap: 16px; margin-block: 18px 24px; }
.person-catalog-links { display: flex; flex-wrap: wrap; gap: 8px; }
.person-catalog-links li { min-width: 0; max-width: 100%; }
.person-catalog-link {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 7px;
  height: 100%;
  min-height: 38px;
  padding: 6px 9px;
  border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 4%, transparent);
  font-size: 0.8125rem;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.person-catalog-link:hover { background: color-mix(in srgb, currentColor 10%, transparent); }
.person-catalog-link:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
@media (max-width: 767px) {
  .person-biography-intro { grid-template-columns: 1fr; gap: 24px; }
  .person-biography-photo { max-width: 360px; margin-inline: auto; }
}
</style>
