export function hostUpload<T>(path:string, file:Blob, type:string, progress:(percent:number)=>void, signal?:AbortSignal):Promise<T> {
  return new Promise((resolve,reject)=>{
    const request=new XMLHttpRequest()
    const abort=()=>request.abort()
    if(signal?.aborted){reject(signal.reason);return}
    request.open('POST',path)
    request.setRequestHeader('Content-Type',type)
    request.responseType='json'
    request.upload.onprogress=event=>{if(event.lengthComputable)progress(Math.round(100*event.loaded/event.total))}
    request.onload=()=>request.status>=200&&request.status<300&&request.response?.url
      ?resolve(request.response):reject(Object.assign(new Error(request.response?.message||'Չհաջողվեց վերբեռնել ֆայլը։'),{data:request.response,status:request.status}))
    request.onabort=()=>reject(new DOMException('Aborted','AbortError'))
    request.onerror=()=>reject(new Error('Կապն ընդհատվեց։'))
    request.onloadend=()=>signal?.removeEventListener('abort',abort)
    signal?.addEventListener('abort',abort,{once:true})
    request.send(file)
  })
}
