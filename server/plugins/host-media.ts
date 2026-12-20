import { hasHostMedia, previousOrigin, hostOrigin } from '../utils/hostMedia'
import { encodePage } from '../utils/pageEncoding'

// Keep the published snapshots readable by the former deployment during cutover.
// Convert only this store's URLs, including nested chapter and artwork fields.
const source = previousOrigin + '/factum/'
const destination = hostOrigin + '/factum/'
function mapped(value: unknown): unknown {
  if (typeof value === 'string') return value.includes(source) ? value.replaceAll(source, destination) : value
  if (Array.isArray(value)) return value.map(mapped)
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, mapped(child)]))
  }
  return value
}
export default defineNitroPlugin(app => {
  if (!hasHostMedia()) return
  app.hooks.hook('beforeResponse', (event, response) => {
    if (event.path.startsWith('/api/') && response.body) response.body = mapped(response.body)
  })
  app.hooks.hook('render:response', async (response,{event}) => {
    if (typeof response.body !== 'string') return
    const html = response.body.replaceAll(source, destination)
    response.body = html
    if (event.method !== 'GET' || (response.statusCode ?? 200) !== 200 ||
      /^\/(?:admin|profile|api)(?:[/?]|$)|[?&](?:token|code)=/i.test(event.path)) return
    const headers = response.headers ||= {}
    const body = await encodePage(html, getRequestHeader(event,'accept-encoding') || '', headers)
    Object.assign(response, {body})
  })
})
