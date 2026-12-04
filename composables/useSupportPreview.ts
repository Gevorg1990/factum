import type { SupportCardDisplay, SupportPreviewInput, SupportPreviewSummary } from '~/shared/supportPreview'

export function useSupportPreview() {
  const { user } = useAuth()
  const summary = shallowRef<SupportPreviewSummary>()
  const loading = ref(false)
  const saving = ref(false)
  const error = ref('')
  const displayError = ref('')
  let controller: AbortController | undefined
  let pending: (SupportPreviewInput & { id: string }) | undefined

  watch(() => user.value?.id, async accountId => {
    controller?.abort()
    summary.value = undefined
    error.value = ''
    displayError.value = ''
    pending = undefined
    saving.value = false
    loading.value = false
    if (!import.meta.client || !accountId) return

    const request = new AbortController()
    controller = request
    loading.value = true
    try {
      const result = await $fetch<SupportPreviewSummary>('/api/account/support-preview', { signal: request.signal })
      if (!request.signal.aborted) summary.value = result
    } catch {
      if (!request.signal.aborted) error.value = 'Չհաջողվեց բեռնել աջակցություններդ։'
    } finally {
      if (!request.signal.aborted) loading.value = false
    }
  }, { immediate: true })

  onBeforeUnmount(() => controller?.abort())

  async function save(input: SupportPreviewInput) {
    const request = controller
    if (!request || request.signal.aborted || saving.value || loading.value) return null

    if (!pending || pending.amount !== input.amount || pending.anonymous !== input.anonymous || pending.showPhoto !== input.showPhoto) {
      pending = { ...input, id: crypto.randomUUID() }
    }
    const donation = pending
    saving.value = true
    error.value = ''
    try {
      const result = await $fetch<SupportPreviewSummary>('/api/account/support-preview', {
        method: 'PUT', body: donation, signal: request.signal, retry: 1,
      })
      if (request.signal.aborted) return null
      summary.value = result
      pending = undefined
      return donation.id
    } catch {
      if (!request.signal.aborted) error.value = 'Չհաջողվեց պահպանել հանգանակությունը։ Փորձիր կրկին։'
      return null
    } finally {
      if (!request.signal.aborted) saving.value = false
    }
  }

  async function saveDisplay(display: SupportCardDisplay) {
    const request = controller
    if (!request || request.signal.aborted || saving.value || loading.value) return false
    saving.value = true
    displayError.value = ''
    try {
      const result = await $fetch<SupportPreviewSummary>('/api/account/support-preview', {
        method: 'PATCH', body: { display }, signal: request.signal,
      })
      if (request.signal.aborted) return false
      summary.value = result
      return true
    } catch {
      if (!request.signal.aborted) displayError.value = 'Չհաջողվեց պահպանել քարտի ցուցադրման ընտրությունը։'
      return false
    } finally {
      if (!request.signal.aborted) saving.value = false
    }
  }

  return { summary, loading, saving, error, save, displayError, saveDisplay }
}
