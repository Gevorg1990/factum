<script setup lang="ts">
import { localPortraits, portraitCredits } from '~/data/personPortraits'
import type { Person } from '~/data/personTypes'

const route = useRoute()
const portraitId = computed(() => typeof route.query.portrait === 'string' ? route.query.portrait : '')
const { data: portraitAttribution } = await useAsyncData(
  () => `portrait-attribution:${portraitId.value}`,
  async () => {
    const id = portraitId.value
    if (!id) return { credit: null }
    const { items } = await $fetch<{ items: Person[] }>('/api/content', { query: { kind: 'PERSON', key: id, limit: 1 } })
    const person = items[0]
    if (!person) return { credit: null }
    const matchesLocalPortrait = !person.portrait || person.portrait === localPortraits[id]
    return { name: person.name, credit: person.portraitCredit ?? (matchesLocalPortrait ? portraitCredits[id] : null) }
  },
)
useSeoMeta({ title: 'Օգտագործման պայմաններ · COGNITIO' })
</script>

<template>
  <SiteInformation title="Օգտագործման պայմաններ">
    <section>
      <h2>Կրթական նյութեր</h2>
      <p>Կայքի նյութերը նախատեսված են ուսման և տեղեկանալու համար։ Սխալների կամ թարմացման կարիք ունեցող տեղեկությունների մասին կարող ես հայտնել <NuxtLink to="/contact">կապի էջից</NuxtLink>։</p>
    </section>
    <section>
      <h2>Հեղինակային իրավունքներ</h2>
      <p>Կայքում հրապարակված գրքերը, լուսանկարները, արվեստի գործերը և այլ նյութերը կարող են ունենալ սեփական լիցենզիա։ Նյութը վերօգտագործելուց առաջ ստուգիր դրա լիցենզիան և նշիր աղբյուրը՝ ըստ դրա պայմանների։</p>
    </section>
    <section v-if="portraitAttribution?.credit" id="portrait-attribution">
      <h2>Պատկերի հեղինակային տվյալներ</h2>
      <p>{{ portraitAttribution.name }} · <a :href="portraitAttribution.credit.url" target="_blank" rel="noopener noreferrer">{{ portraitAttribution.credit.label }}</a></p>
    </section>
    <section>
      <h2>Հաշվի օգտագործում</h2>
      <p>Պահպանիր հաշվի մուտքի տվյալների գաղտնիությունը։ Օգտագործիր քո հաշիվը և հարգիր մյուսների հաշիվների ու տվյալների գաղտնիությունը։</p>
    </section>
    <section>
      <h2>Նվիրատվություններ</h2>
      <p>Նվիրատվությունը կամավոր է։ Երբ վճարումը հասանելի է, այն կատարվում է արտաքին վճարային էջում։ Վճարման պայմանները ներկայացվում են այդ էջում։</p>
    </section>
  </SiteInformation>
</template>
