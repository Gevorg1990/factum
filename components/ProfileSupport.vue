<script setup lang="ts">
import { Heart } from 'lucide-vue-next'
import { armenianTime, donationAmount, type CmsDonation } from '~/shared/cmsDonations'

const {user}=useAuth()
const donations=ref<CmsDonation[]>([])
const more=ref(false)
const loading=ref(false)
const failed=ref(false)
let request:AbortController|undefined

async function loadHistory(){
  if(!user.value || loading.value)return
  const current=request=new AbortController()
  loading.value=true
  failed.value=false
  try{
    const result=await $fetch<{items:CmsDonation[];more:boolean}>('/api/account/donations',{
      query:{before:donations.value.at(-1)?.id},signal:current.signal,
    })
    if(current.signal.aborted)return
    donations.value.push(...result.items)
    more.value=result.more
  }catch{if(!current.signal.aborted)failed.value=true}
  finally{if(!current.signal.aborted)loading.value=false}
}
watch(()=>user.value?.id,()=>{
  request?.abort()
  donations.value=[]
  loading.value=failed.value=more.value=false
  if(import.meta.client)void loadHistory()
},{immediate:true})
onBeforeUnmount(()=>request?.abort())
</script>

<template>
  <section v-if="user && (donations.length || failed)" class="panel profile-support" aria-labelledby="profile-support-title">
    <header>
      <h2 id="profile-support-title"><Heart :size="21" aria-hidden="true" /> Իմ աջակցությունը</h2>
      <NuxtLink class="gold" to="/support">Աջակցության էջ</NuxtLink>
    </header>
    <ul>
      <li v-for="item in donations" :key="item.id">
        <time :datetime="item.receivedAt">{{ armenianTime.format(new Date(item.receivedAt)) }}</time>
        <strong class="gold">{{ donationAmount(item.amountAmd) }}</strong>
      </li>
    </ul>
    <p v-if="failed" role="alert">Չհաջողվեց բեռնել նվիրատվությունները։</p>
    <button v-if="failed || more" type="button" :disabled="loading" @click="loadHistory">
      {{ loading ? 'Բեռնվում է…' : failed ? 'Կրկին փորձել' : 'Ցույց տալ ավելի վաղ նվիրատվությունները' }}
    </button>
  </section>
</template>

<style scoped>
.profile-support{padding:clamp(16px,3vw,26px);margin:20px 0 32px}
header,h2,li{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
header,li{justify-content:space-between}
h2{font-size:18px;font-weight:750}
li{border-top:1px solid #8499bd37;padding:12px 0}
ul,p,button{margin-top:16px}
a,li,button{font-size:14px}
button{padding:9px 13px;border:1px solid #829ac258;border-radius:10px}
</style>
