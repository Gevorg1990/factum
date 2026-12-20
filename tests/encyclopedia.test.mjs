import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { contentUrl, moduleUrl } from './helpers/catalog.mjs'
const require = createRequire(import.meta.url)
const ts = require('typescript')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const { questions, allEncyclopediaQuestions, subjects, collectionSubjects } = await import(contentUrl)
const vueUrl = pathToFileURL(require.resolve('vue')).href
const lucideUrl = import.meta.resolve('lucide-vue-next')
const { ref, effectScope } = await import(vueUrl)
const normalize = value => value.normalize('NFC').replace(/[։՞?]/g, '').trim()

test('every encyclopedia subject and collection has distinct complete answers in its selected catalog', () => {
  assert.equal(new Set(questions.map(question => question.id)).size, questions.length)
  for (const subject of [...subjects, ...collectionSubjects]) {
    const items = questions.filter(question => question.subject === subject.slug)
    assert.ok(items.length > 0, `${subject.slug}: ${items.length}`)
    assert.equal(new Set(items.map(question => normalize(question.title))).size, items.length, subject.slug)
    for (const question of items) {
      assert.ok(question.title.trim() && question.answer.trim() && question.detail.trim(), question.id)
      assert.doesNotMatch(`${question.answer} ${question.detail}`, /undefined|TODO|լրացնել/i)
      if (question.source) assert.equal(new URL(question.source.url).protocol, 'https:', question.id)
    }
  }
  // Existing saved-reading destinations remain intact.
  for (const id of ['c1', 'c2', 'p1', 's1', 'people-tumanyan', 'bible-genesis', 'chemistry-catalysts']) {
    assert.ok(allEncyclopediaQuestions.some(question => question.id === id), id)
  }
})

test('paired questions name their subject when shown on their own', () => {
  const reference = /^(?:Ինչո՞ւ|Ինչպե՞ս|Ի՞նչ|Որտե՞ղ|Ե՞րբ|Ինչո՞վ) (?:(?:է|են|էր|էին) )?(?:այն|նա|նրա|դրա|այդ|դա|դրանք|դրանց|նրանք|նրանց|այնտեղ)(?: |$)/u
  for (const item of allEncyclopediaQuestions.filter(q => q.id.endsWith('-b'))) {
    assert.doesNotMatch(item.title, reference, item.id)
  }
  const topic = allEncyclopediaQuestions.find(item => item.id === 'nature-foundation-40-a')
  const shells = allEncyclopediaQuestions.find(item => item.id === 'nature-foundation-40-b')
  assert.match(shells.title, /օվկիանոսի թթվայնացում/u)
  assert.match(shells.answer, /կարբոնատ իոն/u)
  assert.ok(topic.detail.includes(shells.title))
})

test('subject pagination, CMS catalog search, reading and saved filters work together', async () => {
  const { descriptor, errors } = parse(readFileSync(new URL('../pages/subjects/[slug].vue', import.meta.url), 'utf8'))
  assert.deepEqual(errors, [])
  assert.deepEqual(compileTemplate({ source: descriptor.template.content, filename: 'subject.vue', id: 'subject-test' }).errors, [])
  let code = compileScript(descriptor, { id: 'subject-test' }).content
    .replaceAll("from 'vue'", `from '${vueUrl}'`)
    .replace("from 'lucide-vue-next'", `from '${lucideUrl}'`)
    .replace("from '~/data/content'", `from '${contentUrl}'`)
  const progress = { read: ref([]), saved: ref([]), markRead(id) { if (!this.read.value.includes(id)) this.read.value.push(id) }, toggleSaved() {} }
  globalThis.__subjectTest = {catalog:Array.from({length:45},(_,index)=>({...questions[0],id:'cms-question-'+index,subject:'chemistry',title:'Հարց '+index,answer:'Պատասխան '+index,detail:'Բացատրություն '+index})), progress: { ...progress, markRead: id => progress.markRead(id) } }
  code=code.replaceAll('_withAsyncContext(', '_testWithAsyncContext(')
  code = `const useSeoMeta=meta=>{globalThis.__subjectTest.head=meta};const _testWithAsyncContext=fn=>[fn(),()=>{}];import {ref,reactive,computed,watch} from '${vueUrl}';const useRoute=()=>({params:{slug:'chemistry'}});const useProgress=()=>globalThis.__subjectTest.progress;const usePublishedContent=async kind=>kind==='CATEGORY'?[{slug:'chemistry',name:'Քիմիա'}]:globalThis.__subjectTest.catalog;` + code
  const url = 'data:text/javascript;base64,' + Buffer.from(ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText).toString('base64')
  return import(url).then(async ({ default: component }) => {
    const scope = effectScope()
    try {
      const page = await scope.run(() => component.setup({}, { expose() {} }))
      assert.match(globalThis.__subjectTest.head.title, /Քիմիա/)
      assert.match(globalThis.__subjectTest.head.description, /Քիմիա/)
      assert.equal(page.displayed.value.length, 20)
      page.limit.value += page.pageSize
      assert.equal(page.displayed.value.length, 40)
      const target = page.items.at(-1)
      assert.ok(!page.displayed.value.some(question => question.id === target.id))
      page.searchQuery.value = target.title
      assert.equal(page.limit.value, 20)
      assert.ok(page.displayed.value.some(question => question.id === target.id))
      page.filter.value = 'unread'
      page.toggleQuestion(target.id)
      assert.ok(progress.read.value.includes(target.id))
      assert.ok(page.opened.value.includes(target.id))
      assert.ok(page.displayed.value.some(question => question.id === target.id))
      page.toggleQuestion(target.id)
      assert.ok(!page.opened.value.includes(target.id))
      assert.ok(!page.displayed.value.some(question => question.id === target.id))
      page.searchQuery.value = ''
      progress.saved.value = [target.id]
      page.filter.value = 'saved'
      assert.deepEqual(page.displayed.value.map(question => question.id), [target.id])
      page.filter.value = 'read'
      assert.deepEqual(page.displayed.value.map(question => question.id), [target.id])
      page.filter.value = 'unread'
      assert.ok(!page.visible.value.some(question => question.id === target.id))
      page.searchQuery.value = 'չգտնվողբառ999'
      assert.equal(page.displayed.value.length, 0)
    } finally {
      scope.stop()
      delete globalThis.__subjectTest
    }
  })
})

test('article header resolves a CMS-only category by slug without fetching the directory', async () => {
  const {descriptor}=parse(readFileSync(new URL('../pages/articles/[id].vue',import.meta.url),'utf8'))
  const script=descriptor.scriptSetup.content.replace(/^import .*$/gm,'')
  const {runInNewContext}=await import('node:vm')
  const js=ts.transpileModule('(async()=>{'+script+'\nreturn subjectName})()', {compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText
  for (const [slug,category,expected] of [['kitchen','Խոհանոց','Խոհանոց'],['removed',null,'Հանրագիտարան'],['physics',null,'Ֆիզիկա']]) {
    const calls=[]
    const {articleSearchHead}=await import(moduleUrl(new URL('../utils/searchMeta.ts',import.meta.url)))
    const scope={articleSearchHead,useRuntimeConfig:()=>({public:{siteUrl:'https://cognitio.am'}}),subjects,collectionSubjects,allEncyclopediaQuestions:[],useRoute:()=>({params:{id:'cms-001'}}),
      usePublishedContent:async(kind,_,args)=>{
        calls.push([kind,args.key])
        if (kind==='ARTICLE') return [{id:'cms-001',subject:slug,title:'Հարց'}]
        return category ? [{slug,name:category}] : []
      },
      useProgress:()=>({}),computed:fn=>fn(),onMounted(){},useHead(){},useSavedScroll(){}}
    assert.equal(await runInNewContext(js,scope),expected)
    assert.deepEqual(calls,slug==='physics'?[['ARTICLE','cms-001']]:[['ARTICLE','cms-001'],['CATEGORY',slug]])
  }
})
