<script setup lang="ts">
const siteSettings=await usePublishedContent<{title:string;text:string}>('SETTING',[],{key:'footer'})
const route = useRoute()
const config = useRuntimeConfig()
const requestUrl = useRequestURL()
const configuredUrl = String(config.public.siteUrl || '').trim()
const isLocalHost = ['localhost', '127.0.0.1', '[::1]'].includes(requestUrl.hostname)
const publicOrigin = configuredUrl || (isLocalHost ? '' : requestUrl.origin)
const socialImagePath = '/images/social/cognitio-og.png'
const socialImage = publicOrigin ? new URL(socialImagePath, publicOrigin).href : socialImagePath

useSeoMeta({
  ogType: 'website',
  ogSiteName: 'COGNITIO',
  ogLocale: 'hy_AM',
  ogImage: socialImage,
  ogImageAlt: 'COGNITIO — Գիտելիքի աշխարհ',
  twitterCard: 'summary_large_image',
})
const canonical = computed(() => {
  if (!publicOrigin) return ''
  const url = new URL(publicOrigin)
  url.pathname = route.path.replace(/\/+$/, '') || '/'
  url.search = url.hash = ''
  return url.href
})
const privatePages = /^\/(?:admin|login|profile|search|games\/(?:questions|results))(?:\/|$)/
useHead(() => ({
  htmlAttrs: { lang: 'hy' },
  meta: [
    ...(privatePages.test(route.path) ? [{ name: 'robots', content: 'noindex, nofollow' }] : []),
    ...(canonical.value ? [{ property: 'og:url', content: canonical.value }] : []),
  ],
  link: canonical.value ? [{ rel: 'canonical', href: canonical.value }] : [],
}))
</script>

<template>
  <div class="min-h-screen factum-app">
    <ShootingStars />
    <SiteHeader />
    <div class="factum-page">
      <NuxtPage />
    </div>
    <SiteFooter :note="siteSettings[0]?.text" :public-origin="publicOrigin" />
  </div>
</template>

<style scoped>
.factum-app {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}
.factum-page {
  flex: 1 0 auto;
  min-width: 0;
}
</style>
