import { clearPublishedPages } from '../utils/publishedPages'

export default defineNitroPlugin(nitro=>{
  nitro.hooks.hook('afterResponse',event=>{
    if(event.path.startsWith('/api/admin/')&&!['GET','HEAD'].includes(event.method))clearPublishedPages()
  })
  nitro.hooks.hook('beforeResponse',event=>{
    const path=getRequestURL(event).pathname
    const staticAsset=/^\/(?:_nuxt|__nuxt|images|fonts|vendor|data|audio|videos\/previews)\//.test(path)||/^\/favicon[^/]*$/.test(path)
    if(/^\/_nuxt\/[\w.-]+\.(?:css|js)$/.test(path)){
      setHeader(event,'cache-control','private, max-age=31536000, immutable')
    }else if(!staticAsset){
      setHeader(event,'cache-control','private, no-store')
      setHeader(event,'cdn-cache-control','private, no-store')
      setHeader(event,'vercel-cdn-cache-control','private, no-store')
    }
  })
})
