<script setup lang="ts">
type GoogleAPI = {
  initialize(options:{client_id:string,nonce:string,callback:(response:{credential:string})=>void,auto_select:false}):void
  renderButton(node:HTMLElement, options:Record<string,unknown>):void
}
const props=defineProps<{clientId:string}>()
const emit=defineEmits<{credential:[value:string]}>()
const slot=ref<HTMLElement>()
const ready=ref(false)
const api=()=> (window as Window & {google?:{accounts?:{id?:GoogleAPI}}}).google?.accounts?.id
let observer:ResizeObserver|undefined
let expired:ReturnType<typeof setTimeout>|undefined
let retries=0
let pending=false
let renew=false
let disposed=false
function schedule(delay:number){
  clearTimeout(expired)
  expired=setTimeout(()=>{
    renew=true
    if(!document.hidden)void prepare()
  },delay)
}
async function prepare(){
  if(disposed||pending)return
  pending=true
  renew=false
  try {
    const {nonce}=await $fetch<{nonce:string}>('/api/auth/google-start',{method:'POST',body:{},retry:0})
    if(disposed)return
    if(!api()){
      await new Promise<void>((resolve,reject)=>{
        const script=document.createElement('script')
        script.src='https://accounts.google.com/gsi/client'
        script.async=true
        script.onload=()=>resolve()
        script.onerror=()=>{script.remove();reject(Error('script'))}
        document.head.appendChild(script)
      })
    }
    const google=api()
    if(disposed||!slot.value)return
    if(!google)throw Error('Google did not load')
    google.initialize({client_id:props.clientId,nonce,auto_select:false,callback:({credential})=>emit('credential',credential)})
    let previous=0
    const draw=()=>{
      const target=slot.value
      if(!target)return
      const width=Math.min(400,Math.floor(target.clientWidth))
      if(width<150||previous===width)return
      previous=width
      target.replaceChildren()
      google.renderButton(target,{theme:'outline',size:'large',type:'standard',text:'continue_with',shape:'rectangular',width,locale:'hy'})
      ready.value=true
    }
    observer?.disconnect()
    observer=new ResizeObserver(draw)
    observer.observe(slot.value)
    draw()
    retries=0
    // The nonce cookie lasts ten minutes. Renew on visible tabs without a second button.
    schedule(570000)
  }catch{
    if(disposed)return
    observer?.disconnect()
    slot.value?.replaceChildren()
    ready.value=false
    if(retries<2)schedule(++retries===1?2500:12000)
    else renew=true
  }finally{pending=false}
}
function resume(){if(renew&&!document.hidden)void prepare()}
onMounted(()=>{
  document.addEventListener('visibilitychange',resume)
  window.addEventListener('online',resume)
  void prepare()
})
onBeforeUnmount(()=>{
  disposed=true
  document.removeEventListener('visibilitychange',resume)
  window.removeEventListener('online',resume)
  observer?.disconnect()
  clearTimeout(expired)
})
</script>
<template>
  <div class="google-identity">
    <div ref="slot" class="google-control" aria-label="Մուտք գործել Google-ով" />
    <div v-if="ready" class="divider">կամ էլ․ փոստով</div>
  </div>
</template>
<style scoped>
.google-identity { width:100%; min-width:0; }
.google-control { max-width:400px; margin:auto; display:flex; justify-content:center; overflow:hidden; border-radius:9px; }
.divider { display:flex; align-items:center; gap:12px; margin:18px 0; color:#a5b5cc; font-size:11px; }
.divider::before,.divider::after { content:''; flex:1; height:1px; background:#263951; }
</style>
