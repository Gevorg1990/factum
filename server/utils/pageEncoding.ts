import { promisify } from 'node:util'
import { gzip } from 'node:zlib'

const compress = promisify(gzip)

// Nuxt reads internal error pages as text before writing the final response.
// A gzip buffer at that stage gets decoded as UTF-8 and cannot be recovered.
export function canEncodeHtml(event: { method: string; path: string; node: { req: object } }, status = 200) {
  if (event.method !== 'GET' || status !== 200 || '__unenv__' in event.node.req) return false
  return !/^\/(?:__nuxt_error|admin|profile|api)(?:[/?]|$)|[?&](?:token|code)=/i.test(event.path)
}

function acceptsGzip(value: string) {
  return value.split(',').some(entry => {
    const match = /^gzip(?:\s*;\s*q\s*=\s*(0(?:\.\d{0,3})?|1(?:\.0{0,3})?))?$/i.exec(entry.trim())
    return !!match && (match[1] === undefined || Number(match[1]) > 0)
  })
}

export async function encodePage(body: string, acceptEncoding: string, headers:Record<string,string>) {
  if (body.length < 1400 || headers['content-encoding']) return body
  const vary = headers.vary || ''
  if (vary !== '*' && !/(?:^|,)\s*accept-encoding\s*(?:$|,)/i.test(vary)) {
    headers.vary = vary ? vary + ', Accept-Encoding' : 'Accept-Encoding'
  }
  if (!acceptsGzip(acceptEncoding)) return body
  const data = await compress(body,{level:5})
  headers['content-encoding']='gzip'
  headers['content-length']=String(data.length)
  return data
}
