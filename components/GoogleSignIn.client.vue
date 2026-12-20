<script setup lang="ts">
type GoogleAPI = {
  initialize(options:{client_id:string,nonce:string,callback:(response:{credential:string})=>void,auto_select:false}):void
  renderButton(node:HTMLElement, options:Record<string,unknown>):void
}
const props=defineProps<{clientId:string}>()
const emit=defineEmits<{credential:[value:string]}>()
const slot=ref<HTMLElement>()
const unavailable=ref(false)
const ready=ref(false)
const api=()=> (window as Window & {google?:{accounts?:{id?:GoogleAPI}}}).google?.accounts?.id
let observer:ResizeObserver|undefined
let expired:ReturnType<typeof setTimeout>|undefined
async function prepare(){
  unavailable.value=false
  ready.value=false
  try {
    const {nonce}=await $fetch<{nonce:string}>('/api/auth/google-start',{method:'POST',body:{},retry:0})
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
    if(!google||!slot.value)return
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
    clearTimeout(expired)
    expired=setTimeout(()=>{unavailable.value=true;ready.value=false;observer?.disconnect();slot.value?.replaceChildren()},590000)
  }catch{unavailable.value=true}
}
onMounted(prepare)
onBeforeUnmount(()=>{observer?.disconnect();clearTimeout(expired)})
</script>
<template>
  <div class="google-identity">
    <div ref="slot" class="google-control" aria-label="Մուտք գործել Google-ով" />
    <button v-if="unavailable" type="button" @click="prepare">Կրկին փորձել Google-ով մուտքը</button>
    <div v-if="ready" class="divider">կամ էլ․ փոստով</div>
  </div>
</template>
<style scoped>
.google-identity { width:100%; min-width:0; }
.google-control { max-width:400px; margin:auto; display:flex; justify-content:center; overflow:hidden; border-radius:9px; }
button { width:100%; color:#efcf96; font-size:12px; margin:0 0 16px; }
.divider { display:flex; align-items:center; gap:12px; margin:18px 0; color:#a5b5cc; font-size:11px; }
.divider::before,.divider::after { content:''; flex:1; height:1px; background:#263951; }
</style>
