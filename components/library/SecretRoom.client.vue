<script setup lang="ts">
import {ArrowLeft,BookOpen,Compass,Feather,KeyRound,Mic,Volume2,X} from 'lucide-vue-next'
import type {LibraryBook} from '~/data/library/catalog'
import {hiddenBookKey,hiddenHallKey,useChamberProgress} from '~/utils/library/chamberProgress'

const props=defineProps<{open:boolean;unlocked:boolean;books:readonly LibraryBook[];keyBook?:LibraryBook;hallUnavailable?:boolean}>()
const emit=defineEmits<{close:[];unlock:[];book:[id:string,listen:boolean]}>()
const dialog=ref<HTMLDialogElement>()
const roomHeading=ref<HTMLElement>(), spellHeading=ref<HTMLElement>()
const objects=[
 {id:'letter',label:'Հին նամակ',icon:Feather,book:'gikor',question:'Ի՞նչ բառ է թաքնված նամակում',hint:'Կեսգիշերից անցած րոպեները դասավորիր 50-ից 0։'},
 {id:'compass',label:'Կողմնացույց',icon:Compass,book:'sasuntsi-davit',question:'Ո՞ր վանդակում է թաքնված բանալին',hint:'Մեկնարկից աջ գնալուց հետո առաջին շրջադարձը քեզ տանում է դեպի քարտեզի վերևը։ Մնացած շրջադարձերին հետևիր նույն ձևով։'},
 {id:'key',label:'Արույրե բանալի',icon:KeyRound,book:'qaj-nazar',question:'Ո՞ր պահարանում է բանալին',hint:'Փորձիր չորս դեպքն առանձին։ Եթե բանալին Ա-ում է, ճիշտ են Ա-ն և Գ-ն, բայց Ա-ն չի կարող հենց իր մասին ճիշտ ասել։'},
] as const
const letterLines=[
 {time:'00:20',index:4,word:'լապտեր'},
 {time:'00:50',index:1,word:'գրիչ'},
 {time:'00:35',index:1,word:'կնիք'},
 {time:'00:00',index:2,word:'լիճ'},
 {time:'00:40',index:2,word:'պատ'},
 {time:'00:10',index:3,word:'սանդղակ'},
 {time:'00:30',index:3,word:'մեղմ'},
]
const cabinets=[
 {id:'Ա',clue:'Բանալին Ա-ում կամ Դ-ում է։'},
 {id:'Բ',clue:'Բանալին Բ-ում կամ Դ-ում է։'},
 {id:'Գ',clue:'Բանալին Ա-ում կամ Բ-ում է։'},
 {id:'Դ',clue:'Բանալին Բ-ում կամ Գ-ում է։'},
]
const directions=['Հյուսիս','Արևելք','Հարավ','Արևմուտք']
const decodedWord=ref('')
const destination=ref<number>()
const facing=ref('')
const cabinetChoice=ref('')
const truePlaques=ref<string[]>([])
const hintVisible=ref(false)
const selected=ref<(typeof objects)[number]>()
const {has,grant,error:progressError,sync:syncProgress}=useChamberProgress()
const solved=computed(()=>objects.filter(item=>has('key:'+item.id)).map(item=>item.id))
const answerFeedback=ref('')
const reward=computed(()=>props.books.find(book=>book.id===selected.value?.book&&book.file))
const puzzlesSolved=computed(()=>solved.value.length===objects.length)
const bookKeyFound=computed(()=>has(hiddenBookKey))
const hallKeyFound=computed(()=>has(hiddenHallKey))
const halfCount=computed(()=>Number(bookKeyFound.value)+Number(hallKeyFound.value))
const fourthKeyFound=computed(()=>bookKeyFound.value&&hallKeyFound.value)
const needsBookKey=computed(()=>Boolean(props.keyBook))
const keyCount=computed(()=>solved.value.length+Number(needsBookKey.value&&fourthKeyFound.value))
const totalKeys=computed(()=>needsBookKey.value?4:3)
const allKeysFound=computed(()=>puzzlesSolved.value&&(!needsBookKey.value||fourthKeyFound.value))
const bookHint=ref<HTMLElement>()
function preventPuzzleCopy(event:ClipboardEvent){
 if(!(event.target instanceof HTMLInputElement||event.target instanceof HTMLSelectElement))event.preventDefault()
}
watch([puzzlesSolved,allKeysFound],async ([puzzles,all])=>{
 if(!props.open||!puzzles)return
 await nextTick()
 const heading=all?spellHeading.value:bookHint.value
 heading?.focus()
})
const spell=ref('')
const spellFeedback=ref('')
const spellHint=ref(false)
const listening=ref(false)
const speechSupported=ref(false)
type Recognition = {
 lang:string;maxAlternatives:number
 start():void;abort():void
 onresult:((event:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void)|null
 onerror:(()=>void)|null
 onend:(()=>void)|null
}
type RecognitionConstructor = new()=>Recognition
let speechConstructor:RecognitionConstructor|undefined
let recognition:Recognition|undefined
onMounted(()=>{
 const browser=window as Window&{SpeechRecognition?:RecognitionConstructor;webkitSpeechRecognition?:RecognitionConstructor}
 speechConstructor=browser.SpeechRecognition??browser.webkitSpeechRecognition
 speechSupported.value=Boolean(speechConstructor)
})
function stopListening(){
 const active=recognition
 recognition=undefined
 listening.value=false
 if(active){active.onend=null;active.onerror=null;active.onresult=null;active.abort()}
}
function matchesSpell(text:string){
 const words=text.normalize('NFC').toLowerCase().replace(/[^\p{L}]/gu,'')
 return ['ալոհոմորա','alohomora','alohamora','alohomorah','alohomorra','alohomara','allohomora'].includes(words)
}
function checkSpell(text:string){
 if(!allKeysFound.value||props.unlocked)return
 if(matchesSpell(text)){completeLock();return}
 spellFeedback.value='Բառը չճանաչվեց։ Փորձիր կրկին կամ գրիր այն։'
}
function listenForSpell(){
 if(listening.value){stopListening();return}
 if(!speechConstructor||!allKeysFound.value||props.unlocked)return
 const session=new speechConstructor()
 session.lang='en-US'
 session.maxAlternatives=5
 session.onresult=event=>{
  if(recognition!==session)return
  const candidates=Array.from(event.results).flatMap(result=>Array.from(result,option=>option.transcript))
  stopListening()
  const match=candidates.find(matchesSpell)
  if(match)checkSpell(match)
  else spellFeedback.value='Բառը չճանաչվեց։ Փորձիր կրկին կամ գրիր այն։'
 }
 session.onerror=()=>{
  if(recognition!==session)return
  stopListening()
  spellFeedback.value='Խոսափողով ճանաչումը չհաջողվեց։ Կարող ես գրել բառը։'
 }
 session.onend=()=>{
  if(recognition!==session)return
  recognition=undefined
  listening.value=false
  if(!spellFeedback.value)spellFeedback.value='Բառը չճանաչվեց։ Փորձիր կրկին կամ գրիր այն։'
 }
 recognition=session
 try{
  session.start()
  spellFeedback.value=''
  listening.value=true
 }catch{
  stopListening()
  spellFeedback.value='Խոսափողով ճանաչումը չհաջողվեց։ Կարող ես գրել բառը։'
 }
}
watch([()=>props.open,dialog],([open,element])=>{
 if(!element)return
 if(open&&!element.open){
  selected.value=undefined
  element.showModal()
  roomHeading.value?.focus()
 }
 if(!open){stopListening();if(element.open)element.close()}
},{flush:'post'})
function close(){
 stopListening()
 spell.value=''
 spellFeedback.value=''
 spellHint.value=false
 emit('close')
}
function completeLock(){
 stopListening()
 emit('unlock')
}
function choose(item:(typeof objects)[number]){
 selected.value=item
 answerFeedback.value=''
 hintVisible.value=false
 decodedWord.value=''
 destination.value=undefined
 facing.value=''
 cabinetChoice.value=''
 truePlaques.value=[]
}
function togglePlaque(id:string){
 if(truePlaques.value.includes(id))truePlaques.value=truePlaques.value.filter(plaque=>plaque!==id)
 else if(truePlaques.value.length<2)truePlaques.value=[...truePlaques.value,id]
}
function checkKey(){
 const item=selected.value
 if(!item||solved.value.includes(item.id))return
 const correct=item.id==='letter'?decodedWord.value.trim().toLocaleLowerCase('hy-AM')==='գաղտնի':
  item.id==='compass'?destination.value===47&&facing.value==='Հարավ':
  cabinetChoice.value==='Դ'&&truePlaques.value.length===2&&truePlaques.value.includes('Ա')&&truePlaques.value.includes('Բ')
 if(!correct){answerFeedback.value='Բանալին այստեղ չէ։ Նորից ստուգիր հուշումները։';return}
 grant('key:'+item.id)
 answerFeedback.value='Բանալին գտնված է։'

}
onBeforeUnmount(stopListening)
</script>

<template>
 <dialog ref="dialog" class="secret-dialog" aria-labelledby="secret-title" @cancel.prevent="close">
  <section class="secret-panel">
   <header class="secret-header">
    <h2 id="secret-title" ref="roomHeading" tabindex="-1">{{ unlocked ? 'Գրքերի գաղտնի սենյակ' : 'Գաղտնի դռան փականը' }}</h2>
     <button type="button" class="secret-close" aria-label="Վերադառնալ սրահ" @click="close"><X :size="22"/></button>

   </header>
   <p v-if="progressError" role="status">Չհաջողվեց պահպանել առաջընթացը։ <button type="button" class="puzzle-hint" @click="syncProgress">Կրկին փորձել</button></p>
   <div v-if="!unlocked" class="secret-lock" :class="{'is-spell':allKeysFound}">
    <p v-if="!allKeysFound" class="lock-clue">{{ needsBookKey ? 'Լուծիր երեք հանելուկները և գտիր չորրորդ բանալու երկու թաքցված կեսերը։ Այդպես կկարողանաս բացել դուռը։' : 'Լուծիր երեք հանելուկները և գտիր դռան բանալիները։' }}</p>
    <div class="lock-slots" role="status" :aria-label="`Գտած բանալիներ՝ ${keyCount} / ${totalKeys}`">
     <KeyRound v-for="position in totalKeys" :key="position" :size="24" :class="{lit:position<=keyCount}" aria-hidden="true"/>
    </div>
    <template v-if="!puzzlesSolved">
     <div class="lock-runes">
      <button v-for="item in objects" :key="item.id" type="button" :class="{found:solved.includes(item.id)}" :aria-pressed="selected?.id===item.id" @click="choose(item)"><component :is="item.icon" :size="24" aria-hidden="true"/>{{item.label}}</button>
     </div>
     <section v-if="selected" class="secret-question" aria-label="Բանալու հանելուկ" @copy="preventPuzzleCopy">
      <h3>{{selected.question}}</h3>
      <template v-if="!solved.includes(selected.id)">
       <form v-if="selected.id==='letter'" @submit.prevent="checkKey">
        <p>Պահիր միայն ժամացույցի զարկերի պահերին գրված տողերը։ Կեսգիշերից հետո այն զարկում էր տասը րոպեն մեկ։ Կարդա վերջին զարկից դեպի առաջինը։ Յուրաքանչյուր տողի համարը ցույց է տալիս, թե նշված բառի որ տառն է պետք վերցնել։</p>
        <blockquote class="hidden-letter">
         <span v-for="line in letterLines" :key="line.time"><time>{{line.time}}</time><b>{{line.word}}</b><span>տառ {{line.index}}</span></span>
        </blockquote>
        <div class="puzzle-controls">
         <label>Թաքնված բառը <input v-model="decodedWord" type="text" required maxlength="20" autocomplete="off" spellcheck="false"/></label>
         <button type="submit">Ստուգել բառը</button>
        </div>
       </form>
       <template v-else-if="selected.id==='compass'">
        <p>Սկսիր կենտրոնից՝ դեմքով դեպի արևածագը։ Առաջ գնա 2 վանդակ։ Այնուհետև ամեն շրջադարձից հետո շարժվիր նշված թվով վանդակներ։ Ընտրիր և՛ վերջնական վանդակը, և՛ այն ուղղությունը, որին դեմքով կանգնած կլինես։</p>
        <ol class="route-steps" aria-label="Հերթով կատարիր այս շրջադարձերը">
         <li>Ձախ · 2</li><li>Աջ · 1</li><li>Աջ · 3</li><li>Աջ · 4</li><li>Ձախ · 1</li><li>Ձախ · 3</li><li>Աջ · 1</li>
        </ol>
        <div class="compass-board" role="group" aria-label="Քարտեզ․ հյուսիսը վերևում է, արևելքը՝ աջում">
         <span class="compass-north" aria-hidden="true">Հյուսիս ↑</span>
         <div class="compass-cells">
          <button v-for="cell in 49" :key="cell" type="button" :class="{'is-origin':cell===25}" :aria-pressed="destination===cell-1" :aria-label="`Տող ${Math.ceil(cell/7)}, սյունակ ${(cell-1)%7+1}${cell===25?'՝ մեկնարկ':''}`" @click="destination=cell-1">{{cell===25?'◆':'·'}}</button>
         </div>
        </div>
        <div class="puzzle-controls">
         <label>Վերջնական ուղղությունը <select v-model="facing"><option value="" disabled>Ընտրիր ուղղությունը</option><option v-for="direction in directions" :key="direction">{{direction}}</option></select></label>
         <button type="button" :disabled="destination===undefined||!facing" @click="checkKey">Փնտրել այս վանդակում</button>
        </div>
       </template>
       <template v-else>
        <p>Միայն մեկ պահարանում կա բանալի։ Ճիշտ է միայն երկու ցուցանակ, իսկ բանալին պահող պահարանի ցուցանակը սխալ է։ Գտիր պահարանը և նշիր ճիշտ երկու ցուցանակները։</p>
        <div class="cabinet-puzzles" role="group" aria-label="Ճիշտ ցուցանակները">
         <button v-for="cabinet in cabinets" :key="cabinet.id" type="button" :aria-pressed="truePlaques.includes(cabinet.id)" @click="togglePlaque(cabinet.id)"><strong>Ցուցանակ {{cabinet.id}}</strong><span>{{cabinet.clue}}</span></button>
        </div>
        <div class="puzzle-controls">
         <label>Բանալին պահող պահարանը <select v-model="cabinetChoice"><option value="" disabled>Ընտրիր պահարանը</option><option v-for="cabinet in cabinets" :key="cabinet.id">{{cabinet.id}}</option></select></label>
         <button type="button" :disabled="!cabinetChoice||truePlaques.length!==2" @click="checkKey">Փորձել պահարանը</button>
        </div>
       </template>
       <button type="button" class="puzzle-hint" :aria-expanded="hintVisible" @click="hintVisible=!hintVisible">{{hintVisible?'Թաքցնել հուշումը':'Հուշում'}}</button>
       <p v-if="hintVisible" class="puzzle-clue">{{selected.hint}}</p>
      </template>
      <p class="secret-feedback" role="status">{{solved.includes(selected.id)?'Բանալին գտնված է։':answerFeedback}}</p>
     </section>
    </template>
    <section v-else-if="!allKeysFound" class="spell-step" @copy.prevent>
     <h3 ref="bookHint" tabindex="-1">Չորրորդ բանալին</h3>
     <p role="status">Գտած կեսեր՝ {{halfCount}} / 2։ Երկու կեսը միասին կդառնան չորրորդ բանալին։</p>
     <p v-if="!bookKeyFound&&keyBook?.title.trim()==='Անուշ'">Լոռվա լեռներում հին սովորույթը սիրուց ուժեղ գտնվեց։ Երբ պատմությունը լռի, մի շտապիր փակել գիրքը։</p>
     <p v-else-if="!bookKeyFound">Փնտրիր «{{keyBook?.title}}» գիրքը։ Երբ պատմությունն ավարտվի, մի շտապիր այն փակել։</p>
     <p v-if="!hallKeyFound">Մյուս կեսը սրահում է։ Երբ ընթերցողը վեր է կենում, նրա տեղը մնում է դատարկ։</p>
     <button v-if="hallUnavailable&&!hallKeyFound" type="button" class="puzzle-hint" @click="grant(hiddenHallKey)">Փնտրել սրահի նստատեղերի տակ</button>
    </section>
    <section v-else class="spell-step spell-final" :class="{'is-listening':listening}" @copy="preventPuzzleCopy">
     <div class="spell-emblem" aria-hidden="true"><KeyRound :size="29"/></div>
     <h3 ref="spellHeading" tabindex="-1">Բոլոր բանալիները գտար</h3>
     <p class="spell-intro">Կախարդական բառը կբացի վերջին փականը։</p>
     <div class="spell-methods">
      <div v-if="speechSupported" class="spell-voice">
       <button class="spell-mic" type="button" :aria-pressed="listening" @click="listenForSpell"><Mic :size="19" aria-hidden="true"/>{{listening?'Դադարեցնել լսելը':'Ասել կախարդական բառը'}}</button>
       <p v-if="listening" class="spell-listening" role="status">Լսում ենք…</p>
       <p class="voice-note">Ճանաչման համար բրաուզերը կարող է ձայնն ուղարկել իր խոսքի ճանաչման ծառայությանը։</p>
      </div>
      <form class="spell-form" @submit.prevent="checkSpell(spell)">
       <label for="secret-spell">{{speechSupported?'Կամ գրիր բառը':'Գրիր կախարդական բառը'}}</label>
       <div class="spell-field">
        <input id="secret-spell" v-model="spell" type="text" maxlength="30" autocomplete="off" autocapitalize="none" spellcheck="false" @input="spellFeedback=''"/>
        <button type="submit" :disabled="!spell.trim()">Բացել դուռը</button>
       </div>
      </form>
     </div>
     <p v-if="spellFeedback" class="spell-response" role="status">{{spellFeedback}}</p>
     <button type="button" class="spell-hint" aria-controls="secret-spell-hint" :aria-expanded="spellHint" @click="spellHint=!spellHint">{{spellHint?'Թաքցնել հուշումը':'Հուշում'}}</button>
     <p v-show="spellHint" id="secret-spell-hint" class="puzzle-clue">Հմայքը Հարրի Փոթերի աշխարհից է։</p>
    </section>
   </div>
   <template v-else>
    <div class="secret-table">
     <div class="secret-lamp" aria-hidden="true"><i/><b/></div>
     <div class="table-books" aria-hidden="true"><i/><i/></div>
     <div class="secret-objects">
      <button v-for="item in objects" :key="item.id" type="button" :class="item.id" :aria-pressed="selected?.id===item.id" @click="choose(item)">
       <span class="secret-object-icon"><component :is="item.icon" :size="30" aria-hidden="true"/></span>
       {{item.label}}
      </button>
     </div>
    </div>
    <p v-if="!selected" class="secret-instructions">Ընտրիր սեղանի առարկաներից մեկը և բացիր դրա գիրքը։</p>
    <section v-else class="secret-question" aria-label="Հայտնաբերված գիրքը">
     <p v-if="!reward">Այս գիրքը ներկայում հասանելի չէ։</p>
     <div v-if="reward&&solved.includes(selected.id)" class="secret-reward">
      <img :src="reward.cover" :alt="`${reward.title} գրքի շապիկ`" width="54" height="78" loading="lazy"/>
      <div><strong>{{reward.title}}</strong><p>{{reward.author}}</p><div class="reward-actions">
       <button type="button" @click="emit('book',reward.id,false)"><BookOpen :size="16"/>Կարդալ</button>
       <button type="button" @click="emit('book',reward.id,true)"><Volume2 :size="16"/>Լսել</button>
      </div></div>
     </div>
    </section>
   </template>
   <button type="button" class="secret-return" @click="close"><ArrowLeft :size="16"/>Վերադառնալ սրահ</button>
  </section>
 </dialog>
</template>

<style scoped>
.secret-question,.spell-step{-webkit-user-select:none;user-select:none}
.secret-question input,.spell-step input{-webkit-user-select:text;user-select:text}
.secret-dialog{padding:0;width:min(720px,calc(100% - 24px));max-height:calc(100dvh - 28px);margin:auto;border:1px solid #bc915e;border-radius:18px;background:#152125;color:#f5e8cf;box-shadow:0 24px 100px #050a0cdd;overflow:auto}
.secret-dialog::backdrop{background:#050b10b5}
.secret-panel{padding:clamp(16px,4vw,30px);background:radial-gradient(ellipse at 50% 15%,#253a37,#132024 70%)}
.secret-header{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:18px}
.secret-header h2{font-size:clamp(20px,3.7vw,30px);line-height:1.35;margin:0;color:#f9dfac}
.secret-close,.secret-return,.lock-runes button,.reward-actions button{min-height:44px;border:1px solid #bc915e88;background:#2b281f;color:#f8e8cb;border-radius:9px;padding:8px 13px;cursor:pointer}
.secret-close{display:grid;place-items:center;min-width:44px;padding:0}
.secret-return,.reward-actions button{display:inline-flex;align-items:center;gap:8px}
.secret-return{margin-top:19px;background:transparent}
.secret-dialog button:hover,.secret-dialog button[aria-pressed=true]{background:#785435;color:#fff4d9;border-color:#f5ce89}
.secret-dialog button:focus-visible{outline:2px solid #f7cb83;outline-offset:3px}
.secret-lock{text-align:center;border:1px solid #ba955f6b;border-radius:100px 100px 13px 13px;padding:clamp(21px,5vw,40px) 14px 10px;background:repeating-linear-gradient(92deg,#5a39260c 0 2px,#3521172c 3px 13px),radial-gradient(ellipse at 50% 10%,#65412a,#271a15 78%)}
.lock-clue{max-width:420px;margin:0 auto;color:#ffeac3;line-height:1.85;font-size:14px}
.lock-slots,.lock-runes,.reward-actions{display:flex;justify-content:center;gap:9px;flex-wrap:wrap}
 .lock-slots{margin:14px 0;color:#a68b6c}
.lock-runes .found{border-color:#f5ce89}
.spell-step{display:grid;justify-items:center;gap:10px;font-size:13px;line-height:1.7}
.spell-step h3{color:#ffe2a4;font-size:17px}
.secret-lock.is-spell{background:radial-gradient(ellipse at 50% 18%,#5a3a2d,#221d20 78%);border-radius:86px 86px 15px 15px;padding-top:16px}
.is-spell .lock-slots{margin:0 auto 13px;gap:12px}.is-spell .lock-slots svg{width:17px;height:17px}
.spell-final{gap:7px;padding:0 clamp(0px,2vw,18px) 9px}
.spell-emblem{width:69px;height:69px;margin-bottom:6px;display:grid;place-items:center;color:#ffe2a6;border:1px solid #e7be77;border-radius:50%;background:radial-gradient(circle,#a56a3c66,#21191b 76%);outline:1px solid #bd8d535c;outline-offset:5px;box-shadow:0 0 24px #e6aa5d3d}
.spell-final.is-listening .spell-emblem{animation:spell-listen 1.65s ease-in-out infinite}
.spell-final h3{font-size:clamp(20px,4vw,29px);line-height:1.3}.spell-intro{color:#ecd3a9}
.spell-methods{width:min(100%,412px);display:grid;gap:14px;margin-top:8px;padding:14px clamp(9px,3vw,18px);border:1px solid #b48b5966;border-radius:12px;background:#1e161a90;text-align:left}
.spell-voice{display:grid;gap:6px;justify-items:center;border-bottom:1px solid #aa845854;padding-bottom:10px;text-align:center}
.spell-step .voice-note{color:#d6bfa5;font-size:11px;line-height:1.45;max-width:340px}
.spell-listening,.spell-response{color:#f8d99f;font-size:12px}.spell-response{margin:0}
.spell-mic,.spell-field button,.spell-field input{min-height:44px;padding:8px 12px;color:#ffe9c4;background:#2b2222;border:1px solid #bc915eaa;border-radius:8px}
.spell-mic{display:flex;align-items:center;justify-content:center;gap:8px;background:#584031}
.spell-form{display:grid;gap:5px}.spell-form label{color:#f0d7b3;font-size:12px}
.spell-field{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px}.spell-field input{width:100%;min-width:0;font-size:16px;background:#191519}
.spell-field input:focus-visible{outline:2px solid #f7cb83;outline-offset:2px}
.spell-field button{background:linear-gradient(145deg,#f3ce8c,#c49458);color:#291d18;font-weight:700;cursor:pointer}.spell-field button:disabled{opacity:.55;cursor:default}
.spell-hint{min-height:44px;padding:0 8px;color:#d8bb93;text-decoration:underline;text-underline-offset:3px;border-radius:6px;font-size:11px}.spell-final .puzzle-clue{margin:0;color:#ecd3a9;font-size:12px}
@keyframes spell-listen{50%{box-shadow:0 0 23px 8px #ebbd7b78;outline-offset:8px}}
@media(max-width:345px){.spell-field{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.spell-final.is-listening .spell-emblem{animation:none}}

.lock-slots .lit{color:#ffe29f;text-shadow:0 0 10px #f8bd66}
.lock-runes button{display:grid;justify-items:center;gap:8px;flex:1;max-width:135px;min-width:74px;font-size:12px;padding:10px 4px;color:#ffdf9e}
.secret-feedback{min-height:1.3em;margin:10px 0 0;color:#ffd783;font-size:13px}
.secret-table{position:relative;isolation:isolate;display:grid;align-content:end;min-height:242px;border-radius:13px;overflow:hidden;border:1px solid #875f45;background:radial-gradient(ellipse at 50% 22%,#a36b38 0,#57402f 26%,#182426 70%);}
.secret-table::before{content:'';position:absolute;inset:46% -10% -5%;z-index:-1;background:repeating-linear-gradient(3deg,#29150a22 0 3px,transparent 4px 11px),linear-gradient(165deg,#966440,#442a1f 75%);border-top:6px solid #ba8355;border-radius:50% 50% 0 0 / 28% 28% 0 0}
.secret-lamp{position:absolute;left:50%;top:18px;width:100px;height:113px;transform:translateX(-50%);pointer-events:none}
.secret-lamp i{position:absolute;width:82px;height:37px;left:9px;top:0;border-radius:45px 45px 8px 8px;background:linear-gradient(175deg,#587965,#173b37 77%,#e0bd7d 79%,#ffdc92 92%);box-shadow:0 21px 29px #ffcf7966}
.secret-lamp b{position:absolute;width:7px;height:65px;top:37px;left:46px;background:linear-gradient(90deg,#62402b,#deb573,#735337)}
.secret-lamp b::after{content:'';position:absolute;left:-17px;bottom:0;width:41px;height:9px;border-radius:50%;background:#bf925e}
.table-books{position:absolute;left:10%;top:34%;transform:rotate(-7deg);display:flex;pointer-events:none}
.table-books i{width:25px;height:36px;background:#e6ca91;border:2px solid #734129;border-radius:3px 6px;box-shadow:0 4px #49281a}
.secret-objects{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:20px 8px 15px}
.secret-objects button{display:grid;justify-items:center;gap:8px;padding:6px 2px;color:#fff2d6;font-size:12px;border:1px solid transparent;border-radius:10px;text-shadow:0 1px 3px #100800}
.secret-object-icon{width:57px;height:55px;display:grid;place-items:center;color:#423021;background:linear-gradient(145deg,#ffdb98,#af7546);box-shadow:0 9px 13px #2312089e;border-radius:50%;border:2px solid #f3c98e}
.letter .secret-object-icon{border-radius:6px;transform:rotate(-9deg);background:#e1bf8c}
.key .secret-object-icon{border-radius:10px;transform:rotate(9deg);background:#c08d58}
.secret-instructions,.secret-question{margin:15px 0 0;color:#f0e4ce;font-size:13px;line-height:1.7}
.secret-question h3{margin-bottom:10px;font-size:15px}
.reward-actions{justify-content:flex-start}
.secret-reward{display:flex;align-items:center;gap:15px;margin-top:12px}
.secret-reward img{object-fit:cover;border-radius:4px}
.secret-reward p{margin-bottom:6px;color:#c9b9a3}

.hidden-letter{display:grid;gap:4px;width:max-content;max-width:100%;margin:12px auto;padding:12px 17px;border:1px solid #bf8e53;border-radius:6px;background:#f0d6a7;color:#372417;text-align:left;font-size:13px;line-height:1.6}
.puzzle-controls{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;margin:10px 0}
.puzzle-controls input,.puzzle-controls select,.puzzle-controls button,.puzzle-hint,.cabinet-puzzles button,.compass-cells button{min-height:44px;padding:6px 10px;border:1px solid #bc915eaa;border-radius:7px;background:#2b281f;color:#f8e8cb}
.puzzle-controls input{width:125px;margin-left:5px}.puzzle-controls button:disabled{opacity:.45}
.puzzle-hint{min-height:40px;background:transparent}
.puzzle-clue{margin:7px 0;color:#ffe2a4}
.compass-board{width:min(350px,100%);margin:9px auto}
.compass-north{display:block;margin-bottom:4px;color:#ffe2a4;font-size:11px}
.compass-cells{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:2px}
.compass-cells button{padding:0;min-height:0;aspect-ratio:1;border-radius:4px;font-size:14px}
.compass-cells .is-origin{color:#ffd98f;background:#544124;font-size:22px}
.cabinet-puzzles{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:6px;margin:12px 0}
.cabinet-puzzles button{display:grid;align-content:start;gap:5px;text-align:left}
.cabinet-puzzles strong{color:#ffdc97}
.hidden-letter>span{display:grid;grid-template-columns:50px 1fr auto;gap:12px}.hidden-letter time,.hidden-letter>span>span{font-variant-numeric:tabular-nums;color:#63421e}
.route-steps{display:flex;flex-wrap:wrap;justify-content:center;gap:5px;margin:9px 0;list-style:none;padding:0}
.route-steps>li{padding:4px 6px;border:1px solid #bc915e72;border-radius:4px}
.lock-runes button:disabled{opacity:.5;cursor:default}
</style>
