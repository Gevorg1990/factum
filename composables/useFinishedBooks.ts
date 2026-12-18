import { inject, onMounted, onUnmounted, provide, reactive, ref, type InjectionKey, type Ref } from 'vue'
import { finishedBookPrefix, loadFinishedBooks, saveBookFinished } from '~/utils/library/finishedBooks'

type FinishedBooks = {
  finished: ReadonlySet<string>
  finishError: Ref<boolean>
  toggleFinished: (id: string) => void
}
const key: InjectionKey<FinishedBooks> = Symbol('library-finished-books')

// The library owns one listener shared by the shelf, cards and dialog.
// The reader opened from the profile can also be used independently.
export function useFinishedBooks(): FinishedBooks {
  const parent = inject(key, null)
  if (parent) return parent

  const finished = reactive(new Set<string>())
  const finishError = ref(false)
  function set(id: string, value: boolean) {
    if (value) finished.add(id)
    else finished.delete(id)
  }
  function restore(event?: StorageEvent) {
    try {
      // Native events have a key. Account restore and logout send a plain event.
      if (event?.key) {
        if (!event.key.startsWith(finishedBookPrefix)) return
        set(event.key.slice(finishedBookPrefix.length), localStorage.getItem(event.key) === '1')
      } else {
        const next = loadFinishedBooks(localStorage)
        for (const id of finished) if (!next.has(id)) finished.delete(id)
        for (const id of next) finished.add(id)
      }
      finishError.value = false
    } catch { finishError.value = true }
  }
  function toggleFinished(id: string) {
    const next = !finished.has(id)
    try {
      saveBookFinished(localStorage, id, next)
      finishError.value = false
    } catch { finishError.value = true }
    set(id, next)
  }
  onMounted(() => {
    restore()
    window.addEventListener('storage', restore)
  })
  onUnmounted(() => window.removeEventListener('storage', restore))
  const state = { finished, finishError, toggleFinished }
  provide(key, state)
  return state
}
