import { contentUrl } from './helpers/catalog.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url),ts=require('typescript')
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8')
const url=source=>'data:text/javascript;base64,'+Buffer.from(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText).toString('base64')
const termsUrl=url(read('utils/searchTerms.ts')),recordsUrl=url(read('utils/searchRecords.ts')),atomUrl=url(read('data/atomArticle.ts'))
const bibleUrl=url(read('data/bible.ts'))
const monumentsUrl=url("export const personMonuments=[]")
const geographyPlacesUrl=url(read('data/geography/places.ts'))
const geographyRecordsUrl=url(read('data/geography/records.ts'))
const armeniaRegionsUrl=url(read('data/geography/armeniaRegions.ts'))
const libraryCatalogUrl=url(read('data/library/catalog.ts'))
const highlightUrl=url(read('utils/searchHighlight.ts').replace("from './searchTerms'",`from '${termsUrl}'`))
const dbUrl=url('export const usingMaria=false;export const databaseEnabled=()=>Boolean(globalThis.__searchTest.databaseEnabled);export const db={$queryRaw:(...args)=>globalThis.__searchTest.queryRaw(...args)}')
const galleryNavigationUrl=url(read('utils/art/galleryNavigation.ts'))
const galleryBranchesUrl=url(read('utils/art/galleryBranches.ts').replace("from './galleryNavigation'",`from '${galleryNavigationUrl}'`))
const galleryRoomsUrl=url(read('data/art/galleryRooms.ts'))
const galleryLayoutUrl=url(read('utils/art/galleryLayout.ts')
 .replace("from './galleryNavigation'",`from '${galleryNavigationUrl}'`)
 .replace("from './galleryBranches'",`from '${galleryBranchesUrl}'`)
 .replace("from '../../data/art/galleryRooms'",`from '${galleryRoomsUrl}'`))
const galleryAdditionsUrl=url(read('data/art/galleryAdditions.ts'))
const galleryUrl=url(read('data/art/gallery.ts').replace("from './galleryAdditions'",`from '${galleryAdditionsUrl}'`).replace("from './galleryRooms'",`from '${galleryRoomsUrl}'`).replace("from '../../utils/art/galleryLayout'",`from '${galleryLayoutUrl}'`))
const prismaUrl=new URL('file://'+require.resolve('@prisma/client')).href
const mariaUrl=url(read('server/utils/mariaQuery.ts')
 .replace("from '@prisma/client'",`from '${prismaUrl}'`)
 .replace("from './db'",`from '${dbUrl}'`))
const gallerySearchUrl=url(read('server/utils/gallerySearch.ts')
 .replace("from './mariaQuery'",`from '${mariaUrl}'`)
 .replace("from '@prisma/client'",`from '${prismaUrl}'`)
 .replace("from '../../data/art/gallery'",`from '${galleryUrl}'`)
 .replace("from '../../utils/art/galleryLayout'",`from '${galleryLayoutUrl}'`)
 .replace("from './db'",`from '${dbUrl}'`))
const subjectUrl=url(read('utils/searchSubjects.ts').replace("from '../data/subjects'",`from '${url(read('data/subjects.ts'))}'`))
const {getSearchSubject}=await import(subjectUrl)
const {searchRecords}=await import(recordsUrl)
const {getSearchTerms}=await import(termsUrl)
const {highlightedParts}=await import(highlightUrl)
globalThis.__searchTest={defineEventHandler:fn=>fn,getQuery:event=>event,useRuntimeConfig:()=>({public:{directusUrl:''}}),$fetch:()=>{throw new Error('unexpected external request')}}
let source='const {defineEventHandler,getQuery,useRuntimeConfig,$fetch}=globalThis.__searchTest;'+read('server/api/search.get.ts')
for(const [path,module] of [['~/utils/searchSubjects',subjectUrl],['~/utils/searchTerms',termsUrl],['~/utils/searchRecords',recordsUrl],['~/data/content',contentUrl],['~/data/library/catalog',libraryCatalogUrl],['~/data/atomArticle',atomUrl],['~/data/bible',bibleUrl],['~/data/personMonuments',monumentsUrl],['~/data/geography/places',geographyPlacesUrl],['~/data/geography/records',geographyRecordsUrl],['~/data/geography/armeniaRegions',armeniaRegionsUrl]])source=source.replace(`from '${path}'`,`from '${module}'`)
source=source.replace("import('../utils/db')",`import('${dbUrl}')`)
 .replace("from '@prisma/client'",`from '${prismaUrl}'`)
 .replace("from '../utils/mariaQuery'",`from '${mariaUrl}'`)
 .replace("from '../utils/gallerySearch'",`from '${gallerySearchUrl}'`)
 .replace("from '../utils/personDirectorySearch'",`from '${url(read('server/utils/personDirectorySearch.ts'))}'`)
const handler=(await import(url(source))).default

test('the suggested published question outranks similar hits before pagination and appears once',async()=>{
 const q='Ի՞նչ է ատոմը'
 const key='cms-picked'
 globalThis.__searchTest.databaseEnabled=true
 let listed=true
 globalThis.__searchTest.queryRaw=async(strings,...args)=>{
  const sql=(strings.strings??strings).join('?')
  if(sql.includes("kind='ARTICLE'")&&sql.includes('LIMIT 1')){
   assert.equal(args[0],key)
   assert.match(sql,/ARCHIVED/)
   assert.match(sql,/listed/)
   return listed?[{key,title:q,answer:'Ընտրված պատասխանը։'}]:[]
  }
  if(sql.includes('SELECT kind, key'))return [{kind:'ARTICLE',key:'related',data:{title:'Ատոմի օրինակներ'}}]
  return []
 }
 try{
  const first=await handler({q,article:key,limit:1})
  assert.equal(first.items[0].url,'/articles/'+key)
  assert.equal(first.items[0].description,'Ընտրված պատասխանը։')
  const second=await handler({q,article:key,offset:1,limit:20})
  assert.equal(second.total,first.total)
  assert.ok(!second.items.some(x=>x.url==='/articles/'+key))
  assert.ok(!(await handler({q:'ուրիշ հարց',article:key})).items.some(x=>x.url==='/articles/'+key))
  listed=false
  assert.ok(!(await handler({q,article:key})).items.some(x=>x.url==='/articles/'+key))
 }finally{globalThis.__searchTest.databaseEnabled=false;delete globalThis.__searchTest.queryRaw}
})

test('an exact file title ranks before longer titles, and the singer is found by both names',async()=>{
 const {allEncyclopediaQuestions}=await import(contentUrl)
 const question=allEncyclopediaQuestions.find(item=>item.id==='c1')
 const article=await handler({q:question.title,article:question.id,limit:1})
 assert.equal(article.items[0].url,'/articles/c1')
 for(const q of ['Արամ Սարգսյան','Արամ mp3','Aram MP3','Արամ ՄՊ3','arammp3']){
  const result=await handler({q,limit:5})
  assert.equal(result.items[0].title,'Արամ MP3',q)
  assert.equal(result.items[0].url,'/people/aram-sargsyan')
 }
})

test('temperature finds the solution article through its detailed explanation',async()=>{
 for(const query of ['ջերմաստիճան','ՋԵՐՄԱՍՏԻՃԱՆ','ջերմաստիճանը',' ջերմաստիճան։ ']){
  const {items}=await handler({q:query})
  const solution=items.find(item=>item.url==='/articles/chemistry-intro-2')
  assert.ok(solution,query)
  assert.match(solution.description,/ջերմաստիճան/)
  assert.deepEqual(solution.subject,{name:'Քիմիա',url:'/subjects/chemistry'})
  assert.ok(!('content' in solution))
 }
})

test('book search links to the exact shelf book',async()=>{
 const result=await handler({q:'Գիքոր'})
 const book=result.items.find(item=>item.kind==='Գիրք')
 assert.equal(book?.url,'/library?book=gikor')
 assert.deepEqual(book?.subject,{name:'Գրադարան',url:'/library'})
 const removed=await handler({q:'Փոքրիկ իշխանը'})
 assert.ok(!removed.items.some(item=>item.kind==='Գիրք'),'old placeholder books must not appear without a shelf copy')
})

test('published CMS books are searchable by title without transferring their full text',async()=>{
 globalThis.__searchTest.databaseEnabled=true
 const sql=[]
 globalThis.__searchTest.queryRaw=async(strings)=>{
  const query=(strings.strings??strings).join('?');sql.push(query)
  return query.includes("kind = 'BOOK'")?[{key:'cms-book',title:'Գիքորի շարունակությունը',author:'Հեղինակ'}]:[]
 }
 try{
  const result=await handler({q:'Գիքոր'})
  assert.equal(result.items.find(item=>item.kind==='Գիրք')?.url,'/library?book=cms-book')
  assert.ok(!result.items.some(item=>item.url==='/library?book=gikor'),'CMS catalogue is authoritative when configured')
  assert.ok(sql.some(query=>query.includes("->>'title'")&&query.includes("->>'author'")))
  assert.ok(sql.some(query=>query.includes("kind = 'BOOK'")))
 }finally{globalThis.__searchTest.databaseEnabled=false;delete globalThis.__searchTest.queryRaw}
})

test('homepage search links gallery works and artists to the relevant gallery views',async()=>{
 const {items}=await handler({q:'Մոնա Լիզա',limit:5})
 assert.ok(items.some(item=>item.url==='/art?artwork=mona-lisa'))
 const english=await handler({q:'Starry Night',limit:5})
 assert.ok(english.items.some(item=>item.url==='/art?artwork=starry-night'))
 const artist=await handler({q:'Վինսենթ վան Գոգ',limit:5})
 const card=artist.items.find(item=>item.kind==='Նկարիչ')
 const link=new URL(card.url,'https://factum.local')
 assert.equal(link.searchParams.get('artist'),'Վինսենթ վան Գոգ')
 assert.equal(link.hash,'#gallery-works')
 assert.deepEqual(card.subject,{name:'Պատկերասրահ',url:'/art'})
 const hidden=await handler({q:'Venus de Milo'})
 assert.ok(!hidden.items.some(item=>item.url==='/art?artwork=venus-de-milo'))
})

test('global search ranks published CMS gallery metadata and groups artist results',async()=>{
 globalThis.__searchTest.databaseEnabled=true
 const galleryQueries=[]
 globalThis.__searchTest.queryRaw=async request=>{
  const query=(request.strings??request).join('?')
  if(!query.includes("kind = 'ARTWORK'"))return []
  galleryQueries.push(query)
  assert.ok(request.values.includes('venus-de-milo'))
  assert.match(query,/status = 'PUBLISHED'/)
  return query.includes('GROUP BY')
   ? [{creator:'Մարիամ Ավետիսյան'}]
   : [{id:'cms-gallery-work',title:'Կապույտ սարեր',originalTitle:'Blue Mountains',creator:'Մարիամ Ավետիսյան',date:'1984'}]
 }
 try{
  const artist=await handler({q:'Մարիամ Ավետիսյան',limit:5})
  assert.equal(artist.items[0].kind,'Նկարիչ')
  assert.ok(artist.items.some(item=>item.url==='/art?artwork=cms-gallery-work'))
  const painting=await handler({q:'Blue Mountains',limit:5})
  assert.ok(painting.items.some(item=>item.url==='/art?artwork=cms-gallery-work'))
  assert.ok(galleryQueries.every(query=>!/^\s*SELECT "publishedData" AS/m.test(query)))
 }finally{globalThis.__searchTest.databaseEnabled=false;delete globalThis.__searchTest.queryRaw}
})

test('body-only terms and extended atom article sections are searchable',async()=>{
 const sound=await handler({q:'նոսրացումների'})
 assert.deepEqual(sound.items.find(item=>item.url==='/articles/physics-intro-2')?.subject,{name:'Ֆիզիկա',url:'/subjects/physics'})
 const atom=await handler({q:'Ռեզերֆորդ'})
 assert.ok(atom.items.some(item=>item.url==='/articles/c1'))
})

test('title matches rank above body matches and a matching snippet is returned',()=>{
 const records=[
  {title:'Այլ թեմա',description:'Կարճ պատասխան։',content:'Սկիզբ։ '.repeat(80)+'Ջերմաստիճանը կարևոր է։ '+ 'Վերջ։ '.repeat(60),url:'/body',kind:'Հոդված'},
  {title:'Ջերմաստիճան',description:'Չափման մասին։',url:'/title',kind:'Հոդված'},
 ]
 const results=searchRecords(records,getSearchTerms('ջերմաստիճան'))
 assert.equal(results[0].url,'/title')
 assert.ok(!('subject' in results[0]))
 assert.match(results[1].description,/Ջերմաստիճանը/)
 assert.ok(results[1].description.length<=262)
 assert.deepEqual(searchRecords(records,[]),[])
})

test('word stems match inflected Armenian text and only matching letters are highlighted',()=>{
 const terms=getSearchTerms('լուծույթներից')
 assert.deepEqual(terms,['լուծույթ'])
 assert.ok(searchRecords([{title:'Լուծույթը',description:'Նյութերի խառնուրդ',url:'/article',kind:'Հոդված'}],terms).length)
 assert.deepEqual(highlightedParts('Լուծույթները', 'լուծույթներից'),[
  {text:'Լուծույթ',matched:true},{text:'ները',matched:false},
 ])
})

test('all matches remain accessible by paging through server results',async()=>{
 const first=await handler({q:'ություն',limit:5,offset:0})
 const second=await handler({q:'ություն',limit:5,offset:5})
 assert.equal(first.items.length,5)
 assert.ok(first.total>5)
 assert.notDeepEqual(first.items.map(item=>item.title),second.items.map(item=>item.title))
})

test('empty and unrelated requests do not produce arbitrary results',async()=>{
 assert.deepEqual((await handler({q:''})).items,[])
 assert.deepEqual((await handler({q:'zzzzzzzzzzzzz'})).items,[])
})


test('history links identify the matching event, and fact links identify the matching fact',async()=>{
 const history=await handler({q:'Ավարայր'})
 const avarayr=history.items.find(item=>item.kind==='Պատմություն')
 assert.ok(avarayr)
 const target=new URL(avarayr.url,'https://factum.local')
 assert.equal(target.pathname,'/history')
 assert.equal(target.searchParams.get('event'),'451')
 assert.deepEqual(avarayr.subject,{name:'Հայոց պատմություն',url:'/history'})
 const {facts}=await import(contentUrl)
 const result=await handler({q:facts[0].title})
 const fact=result.items.find(item=>item.kind==='Փաստ')
 assert.ok(new URL(fact.url,'https://factum.local').searchParams.get('fact'))
})

test('lightweight labels cover every original article link', async () => {
 const { allEncyclopediaQuestions } = await import(contentUrl)
 for (const article of allEncyclopediaQuestions) {
   assert.equal(getSearchSubject('/articles/'+article.id)?.url, '/subjects/'+article.subject, article.id)
 }
})

test('section labels are resolved from older result URLs without metadata',()=>{
 assert.deepEqual(getSearchSubject('/articles/chemistry-intro-2'),{name:'Քիմիա',url:'/subjects/chemistry'})
 assert.deepEqual(getSearchSubject('/history?event=451'),{name:'Հայոց պատմություն',url:'/history'})
 assert.deepEqual(getSearchSubject('/people/einstein'),{name:'Նշանավոր մարդիկ',url:'/people'})
 assert.equal(getSearchSubject('/articles/missing'),undefined)
})

test('rendered search results show the subject even when cached API data lacks metadata',async t=>{
 const {parse,compileScript}=require('@vue/compiler-sfc')
 const vueUrl=new URL('file://'+require.resolve('vue')).href
 const {createSSRApp,defineComponent,h,ref}=await import(vueUrl)
 const {renderToString}=require('@vue/server-renderer')
 globalThis.__searchRender={data:ref({items:[{title:'Ի՞նչ է լուծույթը',description:'Կարճ պատասխան',url:'/articles/chemistry-intro-2',kind:'Հոդված'}]}),pending:ref(false),error:ref(null)}
 t.after(()=>{delete globalThis.__searchRender})
 const {descriptor}=parse(read('pages/search.vue'))
 let code=compileScript(descriptor,{id:'search-render-test',inlineTemplate:true}).content
  .replaceAll("from 'vue'",`from '${vueUrl}'`).replaceAll('from "vue"',`from '${vueUrl}'`)
  .replace("from '~/utils/searchHighlight'",`from '${highlightUrl}'`).replace("from '~/utils/searchSubjects'",`from '${subjectUrl}'`)
 code=`import {ref,computed,watch} from '${vueUrl}';const useRoute=()=>({query:{q:'ջերմաստիճան'}});const useFetch=async()=>globalThis.__searchRender;`+code
 const component=(await import(url(code))).default
 const app=createSSRApp(component)
 app.component('NuxtLink',defineComponent({props:{to:String},setup(props,{slots}){return()=>h('a',{href:props.to},slots.default?.())}}))
 const html=await renderToString(app)
 assert.match(html,/Հոդված/)
 assert.match(html,/Քիմիա/)
 assert.match(html,/href="\/subjects\/chemistry"/)
})

test('every dated event has a stable link, a sourced reading and distinct sections',async()=>{
 const {timeline}=await import(contentUrl)
 const {historyDetails,historySources}=await import(url(read('data/historyDetails.ts')))
 const keys=timeline.map(item=>item.id)
 assert.equal(new Set(keys).size,keys.length)
 assert.deepEqual(Object.keys(historyDetails).sort(),[...keys].sort())
 for(const {id,year} of timeline){
  const {intro,sections,facts}=historyDetails[id]
  assert.ok(year && intro && sections.length>=2,id)
  assert.ok(sections.every(section=>section.heading && section.body),id)
  assert.equal(new Set(sections.map(section=>section.heading)).size,sections.length)
  assert.ok(facts.some(fact=>fact && !fact.startsWith('Աղբյուր')),id)
  assert.equal(new URL(historySources[id].url).protocol,'https:',id)
 }
 const {items}=await handler({q:'Գեղարդավանքի Կաթողիկե'})
 const church=items.find(item=>item.url==='/history?event=1201')
 assert.match(church.description,/1215/)
})

test('Chalcedon is searchable by both spellings and has its own 451 link',async()=>{
 for (const q of ['Խալկեդոնի ժողովը','Քաղկեդոն','խալկեդոն']) {
  const result=await handler({q})
  const hit=result.items.find(x=>x.url==='/history?event=event-chalcedon')
  assert.ok(hit,q)
  assert.match(hit.title,/Քաղկեդոնի ժողով/)
 }
 const {historyDetails}=await import(url(read('data/historyDetails.ts')))
 const council=historyDetails['event-chalcedon']
 assert.ok(council.relatedReadings.some(item=>item.path==='/history?event=451'))
 assert.ok(council.relatedReadings.some(item=>item.path==='/history?event=506'))
 assert.ok(historyDetails['451'].relatedReadings.some(item=>item.path==='/history?event=event-chalcedon'))
 for(const details of Object.values(historyDetails)){
  for(const link of details.relatedReadings || []){
   const path=new URL(link.path,'https://example.test')
   assert.equal(path.origin,'https://example.test')
   if(path.pathname==='/history')assert.ok(historyDetails[path.searchParams.get('event')])
  }
 }
})

test('history page opens and scrolls to the event supplied by a search link',async t=>{
 const {parse,compileScript}=require('@vue/compiler-sfc')
 const vueUrl=new URL('file://'+require.resolve('vue')).href
 const {reactive,nextTick}=await import(vueUrl)
 const original={document:globalThis.document,window:globalThis.window,requestAnimationFrame:globalThis.requestAnimationFrame,cancelAnimationFrame:globalThis.cancelAnimationFrame}
 const frames=new Map(),scrolled=[],unmounted=[]
 let nextFrame=0
 const route=reactive({query:{event:'451'}})
 const dateFixtures=['1918 հունիսի 4','1918 մայիսի 28','1918 մայիս','1918 մայիսի 9','1918–1920','մոտ 650']
   .map((year,i)=>({id:'fixture-'+i,era:'test dates',year,title:'test'}))
 globalThis.__historyTest={route,unmounted,timeline:[...(await import(contentUrl)).timeline,...dateFixtures]}
 globalThis.document={getElementById:id=>({scrollIntoView:()=>scrolled.push(id)})}
 globalThis.window={matchMedia:()=>({matches:false}),removeEventListener(){}}
 globalThis.requestAnimationFrame=fn=>{const id=++nextFrame;frames.set(id,fn);return id}
 globalThis.cancelAnimationFrame=id=>frames.delete(id)
 t.after(()=>{unmounted.forEach(fn=>fn());Object.assign(globalThis,original);delete globalThis.__historyTest})
 const detailsUrl=url(read('data/historyDetails.ts'))
 const {descriptor}=parse(read('pages/history.vue').replace("const timeline = await usePublishedContent<HistoryEvent>('EVENT', [], {view:'catalog'})", 'const timeline = globalThis.__historyTest.timeline'))
 let code=compileScript(descriptor,{id:'history-navigation-test'}).content
  .replaceAll("from 'vue'",`from '${vueUrl}'`)
  .replace("from '~/data/content'",`from '${contentUrl}'`).replace("from '~/data/historyDetails'",`from '${detailsUrl}'`)
 code=`import {ref,computed,watch,nextTick} from '${vueUrl}';const useSeoMeta=()=>{};const usePublishedContent=async(_,items)=>items;const useRoute=()=>globalThis.__historyTest.route;const useNuxtApp=()=>({hook:()=>()=>{}});const onMounted=()=>{};const onBeforeUnmount=fn=>globalThis.__historyTest.unmounted.push(fn);`+code
 const page=await (await import(url(code))).default.setup({},{expose(){}})
 const dated=page.eraGroups.value.find(group=>group.name==='test dates').years
 assert.deepEqual(dated.map(group=>group.year),['մոտ 650','1918–1920','1918'])
 assert.deepEqual(dated[2].entries.map(entry=>entry.date),['մայիս','մայիսի 9','մայիսի 28','հունիսի 4'])
 const flushFrames=()=>{while(frames.size){const callbacks=[...frames.values()];frames.clear();callbacks.forEach(fn=>fn())}}
 await page.jumpToEvent();flushFrames()
 const year451=page.eraGroups.value.flatMap(era=>era.years).find(group=>group.year==='451')
 assert.deepEqual(year451.entries.map(item=>item.event.id),['451','event-chalcedon'])
 assert.ok(page.readingLinkIsValid({title:'Մարկոս',path:'/bible?book=mark&chapter=4&verses=35-41'}))
 assert.ok(!page.readingLinkIsValid({title:'bad',path:'//example.org'}))
 assert.ok(page.expanded.value.includes('451'))
 assert.equal(scrolled.at(-1),'event-451')
 route.query.event='մ.թ.ա. 782'
 await nextTick();await nextTick();flushFrames()
 assert.ok(page.expanded.value.includes('մ.թ.ա. 782'))
 assert.equal(scrolled.at(-1),`event-${encodeURIComponent('մ.թ.ա. 782')}`)
 const lastYear=page.eraGroups.value.find(group=>group.years.length>8).years.at(-1)
 const lastKey=page.eventKey(lastYear.entries[0].event)
 route.query.event=lastKey
 await nextTick();await nextTick();flushFrames()
 assert.ok(page.expanded.value.includes(lastKey))
 assert.equal(scrolled.at(-1),`event-${encodeURIComponent(lastKey)}`)
})


test('enriched encyclopedia lessons cover every subject and their examples are searchable', async () => {
 const {questions,subjects}=await import(contentUrl)
 const lessons=questions.filter(question=>question.sections?.length===2 && question.example && question.takeaway && question.source)
 assert.ok(lessons.length>=subjects.length)
 assert.equal(new Set(questions.map(question=>question.id)).size,questions.length)
 for(const subject of subjects){
  const lesson=lessons.find(question=>question.subject===subject.slug)
  assert.ok(lesson,subject.slug)
  assert.equal(lesson.sections.length,2)
  assert.ok(lesson.example && lesson.takeaway && lesson.detail)
  assert.equal(new URL(lesson.source.url).protocol,'https:')
 }
 const {items}=await handler({q:'TTL'})
 assert.ok(items.some(item=>item.url==='/articles/technology-dns'))
 const example=await handler({q:'վեցանիստ'})
 assert.ok(example.items.some(item=>item.url==='/articles/mathematics-probability'))
})


test('a CMS withdrawal suppresses stale local profile hits before counting and paging',async()=>{
 globalThis.__searchTest.databaseEnabled=true
 let published=true
 globalThis.__searchTest.queryRaw=async strings=>{
  const query=(strings.strings??strings).join('?')
  return published&&query.includes("SELECT key FROM")&&query.includes("kind = 'PERSON'")?[{key:'babajanyan'}]:[]
 }
 try{
  const q='Առնո Բաբաջանյան'
  const before=await handler({q,limit:50})
  assert.ok(before.items.some(item=>item.url==='/people/babajanyan'))
  published=false
  const after=await handler({q,limit:50})
  assert.ok(!after.items.some(item=>item.url==='/people/babajanyan'))
  assert.ok(after.total<before.total)
 }finally{globalThis.__searchTest.databaseEnabled=false;delete globalThis.__searchTest.queryRaw}
})

test('search indexes retained biographies and excludes withdrawn profiles', async () => {
 const {items}=await handler({q:'Բյուրականի աստղադիտարան'})
 assert.ok(items.some(item=>item.url==='/people/hambardzumyan'))
 const babajanyan=await handler({q:'Առնո Բաբաջանյան'})
 assert.ok(babajanyan.items.some(item=>item.url==='/people/babajanyan'&&item.kind==='Կենսագրություն'))
 for(const q of ['Վազգեն Սարգսյան','Մխիթարյան']) {
  const result=await handler({q})
  // Other people's work, such as the Mekhitarist order, can legitimately match.
  if(q==='Մխիթարյան')assert.ok(result.items.some(item=>item.url==='/people/sebastatsi'))
  assert.ok(!result.items.some(item=>['/people/vazgen-sargsyan','/people/mkhitaryan'].includes(item.url)))
 }
})
