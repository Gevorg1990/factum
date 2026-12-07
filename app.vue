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
useHead(() => ({
  htmlAttrs: { lang: 'hy' },
  meta: [
    ...(publicOrigin ? [{ property: 'og:url', content: new URL(route.path, publicOrigin).href }] : []),
  ],
  link: publicOrigin ? [{ rel: 'canonical', href: new URL(route.path, publicOrigin).href }] : [],
}))
</script>

<template>
  <div class="min-h-screen factum-app">
    <ShootingStars />
    <SiteNavigationLoader />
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
