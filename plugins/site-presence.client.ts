import { sectionForPath } from '~/shared/sitePresence'

export default defineNuxtPlugin(nuxtApp => {
  const { user } = useAuth()
  const route = useRoute()
  const section = computed(() => sectionForPath(route.path))
  let pending = false
  let queued = false

  async function send() {
    if (!user.value || !section.value || document.visibilityState !== 'visible') return
    if (pending) {
      queued = true
      return
    }
    pending = true
    try {
      await $fetch('/api/account/presence', { method: 'PUT', body: { section: section.value }, timeout: 8_000, retry: 0 })
    } catch {
      // Presence is optional for browsing and retries on the next heartbeat.
    } finally {
      pending = false
      if (queued) {
        queued = false
        void send()
      }
    }
  }

  nuxtApp.hook('app:mounted', () => {
    watch([() => user.value?.id, section], send, { immediate: true })
    document.addEventListener('visibilitychange', send)
    window.setInterval(send, 30_000)
  })
})
