<script setup lang="ts">
import { ArrowDown, ArrowLeft, Play, Pause, RotateCcw, Plus, Minus, Layers, LoaderCircle } from 'lucide-vue-next'
import { EARTH_RADIUS, earthLayers, earthSources } from '~/data/earth/interior'
import type { EarthLayerId } from '~/data/earth/interior'
import { advanceJourney, clampDepth, layerAtDepth, pressureAtDepth, temperatureAtDepth } from '~/utils/earth/interior'
import type { CountryFeature } from '~/utils/globe'
import type { EarthScene } from '~/utils/earth/scene.client'
const props=defineProps<{surfaceFeatures?:CountryFeature[]}>()
const emit=defineEmits<{back:[]}>()
const host=ref<HTMLElement|null>(null),loading=ref(true),error=ref(false)
const opening=ref(1)
const depth=ref(0),travelling=ref(false),reduced=ref(false)
const layer=computed(()=>layerAtDepth(depth.value)),temperature=computed(()=>temperatureAtDepth(depth.value)),pressure=computed(()=>pressureAtDepth(depth.value))
const number=new Intl.NumberFormat('hy-AM',{maximumFractionDigits:1})
let scene:EarthScene|undefined,disposed=false,loadPending=false,frame=0,last=0
let preference:MediaQueryList|undefined
function chooseDepth(value:number){travelling.value=false;depth.value=clampDepth(value)}
function chooseLayer(id:EarthLayerId){const target=earthLayers.find(item=>item.id===id)!;chooseDepth(target.top===0?0:target.top+Math.min(50,(target.bottom-target.top)/2))}
watch(() => props.surfaceFeatures, features => scene?.setSurface(features || []))
watch(depth,value=>scene?.setDepth(value))
watch(opening,value=>scene?.setOpening(value))
watch(()=>layer.value.id,id=>scene?.setLayer(id))
function stop(){cancelAnimationFrame(frame);frame=0;last=0}
function animate(time:number){frame=0;if(!travelling.value||disposed||document.hidden)return;if(last&&time-last<1000/30){frame=requestAnimationFrame(animate);return}const elapsed=last?(time-last)/1000:0;last=time;depth.value=advanceJourney(depth.value,elapsed);if(depth.value>=EARTH_RADIUS){travelling.value=false;return}frame=requestAnimationFrame(animate)}
watch(travelling,value=>{stop();if(value&&!document.hidden)frame=requestAnimationFrame(animate)})
function toggleJourney(){if(travelling.value){travelling.value=false;return}if(depth.value>=EARTH_RADIUS)depth.value=0;travelling.value=true}
function visibility(){if(document.hidden)travelling.value=false}
function motionChange(event:MediaQueryListEvent){reduced.value=event.matches;scene?.setReducedMotion(event.matches);if(event.matches)travelling.value=false}
async function load(){
  if(loadPending||disposed||!host.value)return
  loadPending=true;loading.value=true;error.value=false
  try{const {createEarthScene}=await import('~/utils/earth/scene.client');if(disposed||!host.value)return;scene?.dispose();scene=createEarthScene(host.value,chooseLayer,()=>{error.value=true;travelling.value=false},reduced.value);scene.setSurface(props.surfaceFeatures || []);scene.setOpening(opening.value);scene.setDepth(depth.value);scene.setLayer(layer.value.id)}catch{error.value=true}finally{loadPending=false;if(!disposed)loading.value=false}
}
function keyboard(event:KeyboardEvent){if(error.value||loading.value)return;const actions:Record<string,()=>void>={ArrowLeft:()=>scene?.rotate(-.12,0),ArrowRight:()=>scene?.rotate(.12,0),ArrowUp:()=>scene?.rotate(0,-.12),ArrowDown:()=>scene?.rotate(0,.12),'+':()=>scene?.zoom(.85),'=':()=>scene?.zoom(.85),'-':()=>scene?.zoom(1.18),Home:()=>scene?.reset()};if(actions[event.key]){event.preventDefault();actions[event.key]!()}}
function leave(){travelling.value=false;emit('back')}
function openLayerGuide() {
  const guide = document.getElementById('earth-layer-guide')
  guide?.scrollIntoView({ block: 'start' })
  guide?.focus({ preventScroll: true })
}
onMounted(()=>{preference=window.matchMedia('(prefers-reduced-motion: reduce)');reduced.value=preference.matches;preference.addEventListener('change',motionChange);document.addEventListener('visibilitychange',visibility);void load()})
onBeforeUnmount(()=>{disposed=true;travelling.value=false;stop();preference?.removeEventListener('change',motionChange);document.removeEventListener('visibilitychange',visibility);scene?.dispose()})
</script>
<template>
  <section class="earth-interior" aria-label="Երկրի խորքերը">
    <header class="earth-heading">
      <div>
        <h2>Երկրի խորքերը</h2>
        <p>Մակերևույթից մինչև կենտրոն՝ 6371 կմ։ Բացիր շերտերը և իմացիր՝ ինչ կա մեր ոտքերի տակ։</p>
      </div>
      <div class="earth-heading-actions">
        <button type="button" class="btn-secondary earth-back" @click="openLayerGuide"><ArrowDown :size="17" aria-hidden="true"/>Բաղադրություն և կյանք</button>
        <button type="button" class="btn-secondary earth-back" @click="leave"><ArrowLeft :size="17" aria-hidden="true"/>Վերադառնալ գլոբուսին</button>
      </div>
    </header>
    <div class="earth-workspace">
      <div class="panel earth-stage">
        <div class="earth-stage-title"><span><Layers :size="16"/>Երկրի 3D կտրվածք</span><span>Շերտերի շառավիղները՝ համամասնորեն</span></div>
        <div ref="host" class="earth-canvas" tabindex="0" role="group" aria-label="Երկրի պտտվող եռաչափ կտրվածք։ Շերտը կարող ես ընտրել նաև անվան կոճակով։" :aria-busy="loading" aria-describedby="earth-controls-help" @keydown="keyboard"/>
        <div v-if="loading||error" class="earth-message" role="status"><LoaderCircle v-if="loading" :size="30" class="earth-spinner"/><p>{{ loading?'Պատրաստում ենք Երկրի կտրվածքը…':'3D դիտարկիչը չհաջողվեց գործարկել։ Շերտերի տվյալները, խորության սահիչն ու գրաֆիկները շարունակում են աշխատել։' }}</p><button v-if="error" type="button" class="btn-secondary" @click="load">Կրկին փորձել</button></div>
        <div class="earth-cut-control"><label for="earth-opening">Բացիր Երկրի կտրվածքը <span>{{ Math.round(opening * 100) }}%</span></label><input id="earth-opening" v-model.number="opening" type="range" min="0" max="1" step="0.01" :disabled="loading||error"><div><span>Ամբողջական գունդ</span><span>Բաց շերտեր</span></div></div>
        <div class="earth-stage-legend" aria-label="Շերտերի արագ ընտրություն"><button v-for="item in earthLayers" :key="item.id" type="button" :aria-pressed="item.id===layer.id" :style="{'--layer-color':item.color}" @click="chooseLayer(item.id)"><i aria-hidden="true"/>{{ item.name }}</button></div>
        <div class="earth-view-controls"><button type="button" :disabled="loading||error" aria-label="Մեծացնել" @click="scene?.zoom(.85)"><Plus :size="18"/></button><button type="button" :disabled="loading||error" aria-label="Փոքրացնել" @click="scene?.zoom(1.18)"><Minus :size="18"/></button><button type="button" :disabled="loading||error" @click="scene?.reset()"><RotateCcw :size="16"/>Սկզբնական դիրք</button></div>
        <p id="earth-controls-help" class="earth-help">Քաշիր՝ պտտելու, անիվով կամ երկու մատով՝ մեծացնելու համար։ Հպվիր շերտին՝ ընտրելու համար։ Ստեղնաշար՝ սլաքներ, +/−, Home։ Լուսավոր կետը ընտրված խորությունն է․ այն պայմանական նշիչ է։</p>
      </div>
      <aside class="panel earth-information" aria-label="Ընտրված խորության տվյալները">
        <div class="earth-depth-value"><span>Խորությունը մակերևույթից</span><strong>{{ number.format(depth) }} <small>կմ</small></strong></div>
        <label for="earth-depth" class="earth-depth-label">Ճանապարհորդիր դեպի կենտրոն<input id="earth-depth" :value="depth" type="range" min="0" :max="EARTH_RADIUS" step="1" :aria-valuetext="`${Math.round(depth)} կմ․ ${layer.name}`" @input="chooseDepth(Number(($event.target as HTMLInputElement).value))"></label>
        <div class="earth-scale"><span>Մակերևույթ · 0</span><span>Կենտրոն · 6371 կմ</span></div>
        <div class="earth-journey-controls"><button type="button" :aria-pressed="travelling" @click="toggleJourney"><Pause v-if="travelling" :size="17"/><Play v-else :size="17"/>{{ travelling?'Կանգնեցնել':depth>=EARTH_RADIUS?'Նորից ճանապարհորդել':depth>0?'Շարունակել':'Սկսել ճանապարհորդությունը' }}</button><button type="button" aria-label="Վերադառնալ մակերևույթ" @click="chooseDepth(0)"><RotateCcw :size="17"/></button></div>
        <p v-if="reduced" class="earth-note">Նվազեցված շարժումը միացված է․ կտրվածքը բացվում է անմիջապես։ Ավտոմատ ճանապարհորդությունը սկսվում է միայն քո հրահանգով։</p>
        <div class="earth-layer-buttons" role="group" aria-label="Երկրի շերտերը"><button v-for="item in earthLayers" :key="item.id" type="button" :aria-pressed="item.id===layer.id" :style="{'--layer-color':item.color}" @click="chooseLayer(item.id)"><i aria-hidden="true"/>{{ item.name }}</button></div>
        <article class="earth-layer-detail" :style="{'--layer-color':layer.color}"><h3>{{ layer.name }} <span>{{ layer.state }}</span></h3><dl><div><dt>Խորության սահմաններ</dt><dd>{{ number.format(layer.top) }}–{{ number.format(layer.bottom) }} կմ</dd></div><div><dt>Հաստությունը մոդելում</dt><dd>{{ number.format(layer.bottom-layer.top) }} կմ</dd></div><div><dt>Այս խորության ջերմաստիճանը</dt><dd>≈ {{ Math.round(temperature.low) }}{{ temperature.low === temperature.high ? '' : `–${Math.round(temperature.high)}` }} °C</dd></div><div><dt>Այս խորության ճնշումը</dt><dd>≈ {{ number.format(pressure) }} ԳՊա</dd></div></dl><h4>Ինչի՞ց է կազմված</h4><p>{{ layer.composition }}</p><h4>Ի՞նչ է այստեղ տեղի ունենում</h4><p>{{ layer.explanation }}</p><p class="earth-note">{{ layer.temperature }}</p></article>
      </aside>
    </div>
    <EarthLayerGuide :layer="layer" @select="chooseLayer"/>
    <EarthInteriorCharts :depth="depth" @select="chooseDepth"/>
    <div class="panel earth-method"><h3>Ինչպե՞ս գիտենք՝ ինչ կա Երկրի ներսում</h3><p>Սեյսմիկ ալիքների տարածումը, Երկրի զանգվածը և լաբորատոր փորձերը օգնում են գնահատել ներքին կառուցվածքը։ Սա PREM-ի գնդային միջին շերտերով ուսուցողական 3D մոդել է, ոչ իրական հորատում կամ տեղային երկրաբանական քարտեզ։ Գույները, ապարների մանրամասներն ու մետաղական մակերեսների նախշերը պատկերավոր են, ոչ խորքերի իրական լուսանկարներ։ Թիկնոցը հիմնականում պինդ է․ մետաղական արտաքին միջուկը՝ հեղուկ։ Արտաքին պատյանը շատ բարակ է և հստակ ընտրելի է նաև իր անվան կոճակով։</p><p>Ջերմաստիճանը PREM-ի տվյալ չէ։ Գրաֆիկը տարբեր աղբյուրների գնահատումների ուսուցողական միջարկում է, ոչ ճշգրիտ գլոբալ ջերմային մոդել։ Մակերևույթի 15 °C-ը պայմանական մեկնարկ է, ոչ տեղային չափում։ Գրաֆիկին սեղմելով կամ խորության սահիչով կարող ես համեմատել արժեքները։</p><nav aria-label="Գիտական աղբյուրներ"><a v-for="source in earthSources" :key="source.url" :href="source.url" target="_blank" rel="noopener noreferrer">{{ source.name }} ↗</a></nav></div>
  </section>
</template>
<style scoped>
.earth-interior{margin-top:24px}.earth-heading{display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap;margin-bottom:22px}.earth-heading-actions{display:flex;gap:8px;flex-wrap:wrap}.earth-heading h2{font-size:clamp(27px,4vw,40px);font-weight:800;margin:10px 0}.earth-heading p{color:#a9bfd8;font-size:13px;line-height:1.9;max-width:65ch}.earth-back{display:flex;align-items:center;gap:8px;min-height:44px;font-size:12px}.earth-workspace{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(310px,1fr);gap:22px;align-items:start}.earth-stage{position:relative;overflow:hidden;background:radial-gradient(ellipse at 48% 40%,#213b5677,transparent 70%),#081327}.earth-stage-title{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:20px;color:#d9c69f;font-size:12px}.earth-stage-title span:first-child{display:flex;align-items:center;gap:8px}.earth-stage-title span:last-child{font-size:10px;color:#9cb0ca}.earth-canvas{position:relative;height:clamp(340px,40vw,530px);touch-action:none;cursor:grab}.earth-canvas:active{cursor:grabbing}.earth-canvas :deep(canvas){display:block;width:100%;height:100%}.earth-message{position:absolute;inset:70px 12px 200px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px;padding:24px;text-align:center;color:#b5d7ef;background:#081327ef;font-size:13px;line-height:1.9}.earth-spinner{animation:earth-spin 1s linear infinite}@keyframes earth-spin{to{transform:rotate(360deg)}}.earth-view-controls{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:0 18px 18px}.earth-view-controls button,.earth-journey-controls button{display:inline-flex;gap:8px;justify-content:center;align-items:center;min-width:44px;min-height:44px;padding:10px 13px;border:1px solid #89abc34d;background:#152a43;color:#d5e9f8;border-radius:10px;font-size:12px}.earth-view-controls button:disabled{opacity:.4}.earth-interior input[type=range]{width:100%;min-height:44px;accent-color:#dfbd7e;cursor:pointer}.earth-help{font-size:11px;line-height:1.9;color:#90aac7;padding:12px 20px 20px}.earth-information{padding:22px;min-width:0}.earth-depth-value span{font-size:11px;color:#a4bad1}.earth-depth-value strong{display:block;font-size:37px;color:#e7cb99;margin:8px 0 20px}.earth-depth-value small{font-size:15px;font-weight:400}.earth-depth-label{display:grid;gap:8px;color:#ccdaeb;font-size:12px}.earth-scale{display:flex;justify-content:space-between;gap:10px;color:#8ca6c2;font-size:10px}.earth-journey-controls{display:flex;gap:8px;margin:18px 0}.earth-journey-controls button:first-child{flex:1;border-color:#dfbd7e66;color:#f1d6a8}.earth-layer-buttons{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:20px 0}.earth-layer-buttons button{min-height:44px;display:flex;align-items:center;gap:7px;padding:10px 8px;font-size:11px;color:#bfcee0;border:1px solid #758eae33;border-radius:9px;background:#13243b;text-align:left}.earth-layer-buttons i{width:8px;height:8px;background:var(--layer-color);border-radius:50%;flex-shrink:0}.earth-layer-buttons button[aria-pressed=true]{color:var(--layer-color);border-color:var(--layer-color)}.earth-layer-detail h3{font-size:23px;color:var(--layer-color);font-weight:700}.earth-layer-detail h3 span{display:block;font-size:11px;color:#99afc8;margin-top:7px;font-weight:400}.earth-layer-detail dl{margin:16px 0}.earth-layer-detail dl>div{display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:11px 0;border-bottom:1px solid #859bb426;font-size:11px}.earth-layer-detail dt{color:#94adc8}.earth-layer-detail dd{color:#e0ebf8}.earth-layer-detail h4{font-size:12px;color:#dfc38f;margin:18px 0 8px}.earth-layer-detail p,.earth-method p{font-size:12px;line-height:1.95;color:#b6c9dd}.earth-layer-detail .earth-note,.earth-note{font-size:10px;line-height:1.9;color:#91a9c5;margin-top:14px}.earth-method{padding:22px;margin-top:22px}.earth-method h3{font-size:17px;font-weight:700;color:#e1c99e;margin-bottom:14px}.earth-method p+p{margin-top:12px}.earth-method nav{display:flex;gap:10px 20px;flex-wrap:wrap;margin-top:18px}.earth-method a{font-size:11px;color:#dfc38f;text-decoration:underline;text-underline-offset:3px}.earth-interior :is(button,input,a):focus-visible,.earth-canvas:focus-visible{outline:2px solid #f2ce8e;outline-offset:3px}@media(max-width:950px){.earth-workspace{grid-template-columns:1fr}.earth-canvas{height:430px}}@media(max-width:480px){.earth-canvas{height:330px}.earth-information{padding:18px}.earth-stage-title{padding:16px}.earth-layer-detail h3{font-size:21px}}@media(prefers-reduced-motion:reduce){.earth-spinner{animation:none}}

.earth-stage{background:radial-gradient(ellipse at 50% 35%,#25476566,transparent 60%),radial-gradient(ellipse at 50% 65%,#bd642117,transparent 55%),#070f1f;border-color:#749bb83d}
.earth-cut-control{margin:0 24px 18px;padding:16px 18px;border:1px solid #8caac329;border-radius:14px;background:#ffffff03}.earth-cut-control label{display:flex;justify-content:space-between;gap:12px;font-size:12px;color:#dce6f1}.earth-cut-control label span{color:#dfc38f;font-variant-numeric:tabular-nums}.earth-cut-control>div{display:flex;justify-content:space-between;font-size:10px;color:#89a2be}
.earth-stage-legend{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;padding:0 16px 20px}.earth-stage-legend button{display:flex;align-items:center;gap:6px;min-height:36px;padding:7px 10px;border:1px solid transparent;border-radius:20px;font-size:10px;color:#adbed2}.earth-stage-legend i{width:6px;height:6px;border-radius:50%;background:var(--layer-color)}.earth-stage-legend button[aria-pressed=true]{border-color:var(--layer-color);color:var(--layer-color);background:#ffffff06}
@media(min-width:951px){.earth-stage{position:sticky;top:24px}}
@media(max-width:480px){.earth-cut-control{margin:0 16px 16px;padding:12px}}
</style>
