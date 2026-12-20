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
  app.hooks.hook('beforeResponse', async (event, response) => {
    if (!event.path.startsWith('/api/') || !response.body) return
    response.body = mapped(response.body)
    // Internal SSR calls consume the object directly. Encode only the published
    // catalog data requested over HTTP, after authorization and URL mapping.
    if (event.method!=='GET' || '__unenv__' in event.node.req ||
      !/^\/api\/(?:content|library|art\/gallery)(?:\?|$)/.test(event.path) ||
      getResponseHeader(event,'content-encoding') || getResponseStatus(event)!==200 ||
      typeof response.body!=='object') return
    const headers:Record<string,string>={}
    const body=await encodePage(JSON.stringify(response.body),getRequestHeader(event,'accept-encoding')||'',headers)
    if(headers.vary)appendResponseHeader(event,'Vary',headers.vary)
    if (typeof body==='string') return
    setResponseHeader(event,'content-type','application/json; charset=utf-8')
    setResponseHeader(event,'content-encoding','gzip')
    setResponseHeader(event,'content-length',String(body.byteLength))
    response.body=body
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
