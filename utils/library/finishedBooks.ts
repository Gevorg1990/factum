// One key per title lets account sync merge changes made to different books.
// Finishing or reopening a book must never move the cursor or its bookmarks.
export const finishedBookPrefix = 'factum-finished-book:'

export function loadFinishedBooks(storage: Pick<Storage,'getItem'|'key'|'length'>) {
  const result = new Set<string>()
  for (let i=0; i<storage.length; i++) {
    const key = storage.key(i)
    if (!key?.startsWith(finishedBookPrefix) || storage.getItem(key) !== '1') continue
    const id = key.slice(finishedBookPrefix.length)
    if (id) result.add(id)
  }
  return result
}

export function saveBookFinished(storage: Pick<Storage,'setItem'|'removeItem'>, id: string, finished: boolean) {
  if (!id) return
  const key = finishedBookPrefix + id
  if (finished) storage.setItem(key,'1')
  else storage.removeItem(key)
}
