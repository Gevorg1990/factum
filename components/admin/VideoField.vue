<script setup lang="ts">
import { LoaderCircle, Play, Trash2, Upload } from 'lucide-vue-next'
const props=withDefaults(defineProps<{buttonId:string;modelValue?:string;purpose?:'preview'|'article'}>(),{purpose:'preview'})
const emit=defineEmits(['update:modelValue'])
const {user}=useAuth()
const fileInput=ref<HTMLInputElement>()
const pending=useState('cms-pending-uploads',()=>0)
const busy=ref(false),processing=ref(false),percent=ref(0),error=ref(''),result=ref(''),preview=ref(false)
watch(()=>props.modelValue,()=>{preview.value=false})
async function uploadVideo(event:Event){
 const input=event.target as HTMLInputElement,file=input.files?.[0]
 if(!file||busy.value)return
 if(file.size>25*1024*1024){error.value='Ընտրիր մինչև 25 ՄԲ վիդեո։';input.value='';return}
 if(!/\.(mp4|webm)$/i.test(file.name)||!user.value){error.value='Ընտրիր MP4 կամ WebM ֆայլ։';input.value='';return}
 busy.value=true;pending.value++;error.value='';result.value='';percent.value=0
 try{
  if(location.hostname==='cognitio.am'){
   const {hostUpload}=await import('../../utils/hostUpload')
   const saved=await hostUpload<{url:string;bytes:number}>('/api/admin/host-video?purpose='+props.purpose,file,/\.webm$/i.test(file.name)?'video/webm':'video/mp4',value=>{percent.value=value;processing.value=value===100})
   emit('update:modelValue',saved.url)
   result.value='Պատրաստ է․ '+(saved.bytes/1024).toFixed(0)+' ԿԲ։'
   return
  }
  const {upload}=await import('@vercel/blob/client')
  const extension=/\.webm$/i.test(file.name)?'webm':'mp4'
  const source=await upload(`factum/video-source/${user.value.id}/${crypto.randomUUID()}.${extension}`,file,{access:'public',handleUploadUrl:'/api/admin/video-token',contentType:extension==='webm'?'video/webm':'video/mp4',onUploadProgress:progress=>{percent.value=Math.round(progress.percentage)}})
  processing.value=true
  const optimized=await $fetch<{url:string;bytes:number;sourceBytes:number}>('/api/admin/video-optimize',{method:'POST',body:{url:source.url,purpose:props.purpose},timeout:60000,retry:0})
  emit('update:modelValue',optimized.url)
  result.value=props.purpose==='article'?`Պատրաստ է․ ${(optimized.bytes/1024).toFixed(0)} ԿԲ · ամբողջ տևողությունն ու ձայնը պահպանված են։`:`Պատրաստ է․ ${(optimized.bytes/1024).toFixed(0)} ԿԲ · մինչև 8 վրկ · առանց ձայնի։`
 }catch(e:any){error.value=e.data?.statusMessage||'Վիդեոն չվերբեռնվեց կամ չմշակվեց։ Փորձիր կրկին։'}finally{busy.value=false;processing.value=false;pending.value=Math.max(0,pending.value-1);input.value=''}
}
</script>
<template>
  <div class="video-field">
    <button :id="buttonId" type="button" class="video-upload" :disabled="busy" :aria-busy="busy" @click="fileInput?.click()">
      <LoaderCircle v-if="busy" :size="18" class="spinning" aria-hidden="true" /><Upload v-else :size="18" aria-hidden="true" />
      <span aria-live="polite">{{ busy ? (processing ? 'Մշակվում է…' : 'Վերբեռնվում է՝ ' + percent + '%') : modelValue ? 'Փոխել տեսանյութը' : 'Ընտրել տեսանյութ' }}</span>
    </button>
    <input ref="fileInput" type="file" hidden accept="video/mp4,video/webm,.mp4,.webm" :disabled="busy" @change="uploadVideo">

    <p v-if="purpose === 'preview'" class="video-hint">Ընտրիր ֆայլը սարքից։ Քարտի համար ինքնաշխատ կստեղծվի մինչև 8 վայրկյան տևողությամբ անձայն նախադիտում։</p>
    <p v-else class="video-hint">Տեսանյութը կտեղադրվի հենց այս հարցի «Մանրամասն» բաժնում։ Ամբողջ տևողությունն ու ձայնը պահպանվում են։</p>
    <small>MP4 կամ WebM · մինչև 25 ՄԲ։ {{ purpose === 'article' ? 'Ընտրելուց հետո սպասիր վերբեռնման ավարտին և հրապարակիր հարցը։' : 'Քարտի նախնական նկարը ընտրիր վերևի նկարի դաշտում։' }}</small>

    <div v-if="modelValue" class="video-current">
      <ArticleVideo v-if="purpose === 'article'" :src="modelValue" />
      <video v-else-if="preview" :src="modelValue" controls autoplay muted playsinline preload="none" />
      <button v-else type="button" class="preview-button" @click="preview = true"><Play :size="18" />Դիտել նախադիտումը</button>
      <button type="button" :disabled="busy" class="remove-video" @click="emit('update:modelValue', ''); result = ''"><Trash2 :size="14" />Հեռացնել վիդեոն</button>
    </div>
    <details v-if="purpose === 'article'">
      <summary class="video-hint">Կամ օգտագործել պատրաստի վիդեոյի հղում</summary>
      <label class="video-link">Վիդեոյի հղում<input type="url" :value="modelValue || ''" :disabled="busy" placeholder="https://…" @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"></label>
    </details>
    <p v-if="error" role="alert" class="video-error">{{ error }}</p>
    <p v-if="result" role="status" class="video-success">{{ result }} Հրապարակիր նյութը՝ փոփոխությունը կայքում տեսնելու համար։</p>
  </div>
</template>
<style scoped>.video-link{display:grid;gap:8px;font-size:12px;color:#aabbd2}.video-link input{width:100%;padding:12px;border:1px solid #304661;border-radius:10px;background:#071426;color:inherit}.video-field{display:grid;gap:12px}.video-hint{font-size:11px;line-height:1.9;color:#8da2be}.video-upload{display:flex;width:100%;align-items:center;justify-content:center;gap:9px;min-height:48px;border:1px solid #f1cd8d;border-radius:11px;padding:12px 16px;background:#ebc78a;color:#101c2c;font-size:13px;font-weight:700;line-height:1.5;cursor:pointer}
.video-upload:hover:not(:disabled){background:#ffda9d}
.video-upload:focus-visible{outline:3px solid #9cd7ff;outline-offset:4px}
.video-upload:disabled{opacity:.7;cursor:wait}
.video-field input[hidden]{display:none}
.video-current{display:grid;gap:10px;padding:15px;border:1px solid #304661;border-radius:11px;background:#071426}.video-current video{width:100%;max-height:260px;border-radius:8px}.preview-button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:70px;color:#d8bd87;font-size:12px}.remove-video{display:flex;align-items:center;justify-content:flex-end;gap:6px;font-size:10px;color:#c89896}.video-field>small{font-size:10px;line-height:1.9;color:#8196b3}.video-error,.video-success{font-size:11px;line-height:1.9;padding:12px;border-radius:9px}.video-error{color:#efb0a6;background:#efb0a60a}.video-success{color:#9ac9b0;background:#9ac9b00a}.spinning{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
</style>
