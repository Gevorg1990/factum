import { sectionForPath, type PresenceSection } from '~/shared/sitePresence'

export default defineNuxtPlugin(nuxtApp => {
  const { user } = useAuth()
  const route = useRoute()
  const section = computed(() => sectionForPath(route.path))
  const tab = crypto.randomUUID()
  let lastUser: string | undefined
  let lastSection: PresenceSection | null = null
  let requests = Promise.resolve()

  function reconcile(heartbeat = false, leaving = false) {
    const userId = user.value?.id
    const next = userId && !leaving && document.visibilityState === 'visible' && document.hasFocus()
      ? section.value
      : null

    if (userId !== lastUser) lastSection = null
    lastUser = userId
    if (!userId || (next === lastSection && (!heartbeat || !next))) return
    lastSection = next

    requests = requests.then(async () => {
      if (user.value?.id !== userId) return
      try {
        await $fetch('/api/account/presence', {
          method: 'PUT',
          body: { section: next, tab },
          keepalive: true,
          timeout: 8_000,
          retry: 0,
        })
      } catch {
        // The next heartbeat restores presence after a brief network interruption.
      }
    })
  }

  nuxtApp.hook('app:mounted', () => {
    watch([() => user.value?.id, section], () => reconcile(), { immediate: true })
    const resume = () => reconcile()
    const stop = () => reconcile(false, true)
    document.addEventListener('visibilitychange', resume)
    window.addEventListener('focus', resume)
    window.addEventListener('blur', stop)
    window.addEventListener('pagehide', stop)
    window.addEventListener('pageshow', resume)
    window.setInterval(() => reconcile(true), 30_000)
  })
})
