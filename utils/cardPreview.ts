// A fragmented MP4 starts with an init segment and an independently playable
// first fragment. The CMS encodes the codec and the exact boundary in the URL.
const heads = new Map<string, ArrayBuffer>()
const queue = new Set<() => void>()
let running = 0

export function previewHeader(src: string) {
  const match = src.match(/\/previews\/p1-([0-9a-f]{6})-(\d{1,5})-/i)
  if (!match) return
  const bytes = Number(match[2])
  if (bytes < 1024 || bytes > 64 * 1024) return
  return { bytes, mime: `video/mp4; codecs="avc1.${match[1]}"` }
}

function pump() {
  while (running < 3 && queue.size) {
    const job = queue.values().next().value!
    queue.delete(job)
    job()
  }
}

// Called only for visible desktop cards. Wait briefly to skip cards that
// scroll past. Keep at most 24 small prefixes, without creating any decoders.
export function preparePreview(src: string) {
  const header = previewHeader(src)
  if (!header || heads.has(src) || !window.MediaSource?.isTypeSupported(header.mime)) return
  const connection = (navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}}).connection
  if (connection?.saveData || connection?.effectiveType?.includes('2g')) return
  const controller = new AbortController()
  const job = () => {
    if (controller.signal.aborted || document.hidden || heads.has(src)) return
    running++
    const deadline = setTimeout(() => controller.abort(), 8000)
    void fetch(src, {
      headers: { Range: `bytes=0-${header.bytes - 1}` },
      signal: controller.signal, priority: 'low'
    }).then(async response => {
      if (response.status !== 206) {
        await response.body?.cancel()
        return
      }
      const prefix = await response.arrayBuffer()
      if (controller.signal.aborted || prefix.byteLength !== header.bytes) return
      if (heads.size >= 24) heads.delete(heads.keys().next().value!)
      heads.set(src, prefix)
    }).catch(() => { /* On demand, the native player can still load the file. */ })
      .finally(() => { clearTimeout(deadline); running--; pump() })
  }
  const timer = setTimeout(() => { queue.add(job); pump() }, 120)
  return () => {
    clearTimeout(timer)
    queue.delete(job)
    controller.abort()
  }
}

// Attach only on hover or keyboard focus. Continue in the same buffer so
// there is no seek, second player or duplicated download at the splice.
export function attachPreview(video: HTMLVideoElement, src: string, fallback: () => void) {
  const header = previewHeader(src)
  const prefix = heads.get(src)
  if (!header || !prefix) return
  const source = new MediaSource()
  const url = URL.createObjectURL(source)
  const controller = new AbortController()
  const { signal } = controller
  let buffer: SourceBuffer | undefined
  let requested = false
  let timer: ReturnType<typeof setTimeout> | undefined
  function dispose() {
    clearTimeout(timer)
    controller.abort()
    URL.revokeObjectURL(url)
  }
  function fail() {
    if (signal.aborted) return
    dispose()
    heads.delete(src)
    fallback()
  }
  function append(data: ArrayBuffer | Uint8Array<ArrayBuffer>) {
    return new Promise<void>((resolve, reject) => {
      if (!buffer || signal.aborted) return reject()
      buffer.addEventListener('updateend', () => resolve(), { once: true, signal })
      buffer.appendBuffer(data)
    })
  }
  async function continuePreview() {
    if (video.paused || !buffer || requested || signal.aborted) return
    requested = true
    const response = await fetch(src, {
      headers: { Range: `bytes=${prefix!.byteLength}-` }, signal, priority: 'high'
    })
    if (response.status !== 206 || !response.body) throw new Error('Missing preview range')
    const reader = response.body.getReader()
    while (!signal.aborted) {
      const chunk = await reader.read()
      if (chunk.done) break
      await append(chunk.value)
    }
    if (!signal.aborted && source.readyState === 'open') source.endOfStream()
  }
  function schedule() {
    if (!buffer || buffer.updating || requested || video.paused) return
    clearTimeout(timer)
    timer = setTimeout(() => { void continuePreview().catch(fail) }, 80)
  }
  source.addEventListener('sourceopen', () => {
    try {
      buffer = source.addSourceBuffer(header.mime)
      buffer.addEventListener('error', fail, {signal})
      void append(prefix).then(schedule).catch(fail)
    } catch { fail() }
  }, { once: true, signal })
  video.addEventListener('play', schedule, {signal})
  video.addEventListener('error', fail, {signal})
  video.src = url
  return dispose
}
