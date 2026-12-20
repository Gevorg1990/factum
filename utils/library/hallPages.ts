// The room needs compact shelf data before it can place any book. Allow a
// single bounded batch instead of waiting for three browser round trips.
// Older clients still paginate in 128s, and searches always use 48.
export const hallPageSize = 3 * 128
export function libraryPageSize(hall:boolean,requested:unknown) {
  if (!hall) return 48
  return requested===String(hallPageSize) ? hallPageSize : 128
}

// Keep only the page numbers that are still missing. The first page is in
// Nuxt's payload. Fetch at most two further pages at a time in page order.
export function createHallPages(total:number, firstSize:number) {
  const pending = new Set<number>()
  const last = firstSize ? Math.ceil(total/firstSize) : 0
  for (let page=2; page<=last; page++) pending.add(page)
  async function collect<T>(read:(page:number)=>Promise<{items:readonly T[];hasMore:boolean}>, signal:AbortSignal) {
    const items:T[]=[]
    while (pending.size && !signal.aborted) {
      const batch:number[]=[]
      for (const page of pending) {
        batch.push(page)
        if (batch.length===2) break
      }
      const results = await Promise.allSettled(batch.map(read))
      let failed = false
      for (const [index,result] of results.entries()) {
        const page = batch[index]!
        if (result.status==='rejected') { failed=true; continue }
        items.push(...result.value.items)
        pending.delete(page)
        if (!result.value.hasMore) {
          for (const number of pending) if (number>page) pending.delete(number)
          break
        }
      }
      if (failed) break
    }
    return {items,complete:pending.size===0}
  }
  return {collect}
}
