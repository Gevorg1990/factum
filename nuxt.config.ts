export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  // Production builds must not replace a running dev server's generated aliases.
  $production: { buildDir: (process.env.VERCEL || process.env.GITHUB_ACTIONS) ? '.nuxt' : '.nuxt-build' },
  devtools: { enabled: process.env.NODE_ENV !== 'production' },
  // Production build files must not invalidate the live reader in Vite dev.
  vite: { server: { watch: { ignored: ['**/.nuxt-build/**', '**/.output/**'] } } },
  modules: ['@nuxtjs/tailwindcss', '@pinia/nuxt'],
  css: ['~/assets/css/main.css'],
  // Let browsers reuse the fingerprinted styles across pages on HayHost.
  ...(process.env.NITRO_PRESET === 'node-listener' ? {
    features: { inlineStyles:false },
    hooks: {
      'build:manifest': manifest => {
        // Preload the current view. Other routes can load on link interaction.
        for (const chunk of Object.values(manifest)) chunk.prefetch=false
      },
    },
  } : {}),
  nitro: {
    ...(process.env.NITRO_PRESET === 'node-listener' ? {
      serveStatic:true, compressPublicAssets:{ gzip:true, brotli:false }
    } : {}),
    hooks: {
      // Render current source during prerender, rather than serving HTML left by another build preset.
      'prerender:config': (config) => { config.serveStatic = false },
    },
    externals: { traceInclude: ['node_modules/ffmpeg-static/ffmpeg'] },
    vercel: { functions: { maxDuration: 60 } },
    prerender: { crawlLinks: false, routes: [] },
  },
  routeRules: {
    '/images/bible/old-testament.png': { redirect: { to: '/images/bible/old-testament.webp', statusCode: 301 } },
    '/images/bible/new-testament.png': { redirect: { to: '/images/bible/new-testament.webp', statusCode: 301 } },
    '/images/hero-earth-art.jpg': { redirect: { to: '/images/hero-earth-art.webp', statusCode: 301 } },
    '/images/starry_night_sky.jpg': { redirect: { to: '/images/starry_night_sky.webp', statusCode: 301 } },
    '/**': { prerender: false, headers: { 'cache-control': 'private, no-store' } },
    '/images/social/factum-og.png': { redirect: { to: '/images/social/cognitio-og.png', statusCode: 301 } },
    '/admin': { prerender: false, headers: { 'cache-control': 'private, no-store', 'x-robots-tag': 'noindex' } },
    '/profile': { prerender: false, headers: { 'cache-control': 'private, no-store' } },
    '/login': { prerender: false },
    '/api/admin/**': { headers: { 'cache-control': 'private, no-store' } },
    '/api/account/**': { headers: { 'cache-control': 'private, no-store' } },
    '/api/auth/**': { headers: { 'cache-control': 'private, no-store' } },
    '/data/geography/**': { headers: { 'cache-control': 'public, max-age=86400, s-maxage=604800' } },
    '/vendor/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/images/geography/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/fonts/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/images/optimized/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/images/art/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
    '/videos/previews/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
  },
  app: { head: { link: [
    { rel: 'icon', type: 'image/x-icon', sizes: '16x16 32x32 48x48', href: '/favicon.ico' },
    { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
    { rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: '/favicon.svg' },
    { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
    { rel: 'preload', href: '/fonts/noto-sans-armenian-armenian-v47.woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' },
    { rel: 'preload', href: '/fonts/noto-sans-armenian-latin-v47.woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' },
  ], title: 'COGNITIO — Գիտելիքի աշխարհ', meta: [{ name: 'theme-color', content: '#081326' }, { name: 'application-name', content: 'COGNITIO' }, { name: 'description', content: 'Հայկական կրթական հարթակ՝ հանրագիտարան, խաղեր և պատմություն' }] } },
  runtimeConfig: { geographySearchUrl: 'https://photon.komoot.io', avoiceUrl: '', avoiceToken: '', sonaboUrl: '', sonaboToken: '', directusToken: process.env.DIRECTUS_SERVER_TOKEN || '', openaiApiKey: '', public: { googleClientId: '', siteUrl: process.env.NUXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : ''), directusUrl: process.env.NUXT_PUBLIC_DIRECTUS_URL || '', donationUrl: '', contactEmail: '' } }
})
