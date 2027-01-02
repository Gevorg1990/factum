const { test } = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const ts = require('typescript')
const vue = require('vue')
const { renderToString } = require('vue/server-renderer')

// Run the actual Vue setup and template with a controlled transport. No mail is sent.
const filename='pages/contact.vue'
const {descriptor}=parse(readFileSync(filename,'utf8'),{filename})
const script=compileScript(descriptor,{id:'contact'})
const template=compileTemplate({source:descriptor.template.content,filename,id:'contact',compilerOptions:{bindingMetadata:script.bindings}})
assert.deepEqual(template.errors,[])
function load(code,fetch){
  const source=ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText
  const exports={}
  const run=new Function('require','exports','ref','nextTick','useRuntimeConfig','useAuth','useSeoMeta','$fetch',source)
  run(require,exports,vue.ref,vue.nextTick,()=>({public:{contactEmail:'info@cognitio.am'}}),()=>({user:vue.ref(null)}),()=>{},fetch)
  return exports
}
function page(fetch){
  const component=load(script.content,fetch).default
  const data=component.setup({}, {expose(){}})
  data.email.value='reader@example.org'
  data.subject.value='Առաջարկ'
  data.message.value='Առաջարկում եմ ավելացնել նոր բաժին։'
  const render=load(template.code).render
  const html=()=>renderToString(vue.createSSRApp({setup:()=>data,render}).component('ContactOwl',{render:()=>null}))
  return {data,html}
}
test('Contact shows three topics and still accepts a custom subject',async()=>{
  const {data,html}=page(()=>assert.fail('No submission expected'))
  const form=await html()
  assert.doesNotMatch(form,/Հեղինակային իրավունքներ/)
  assert.deepEqual(data.topics.map(topic=>topic.title),['Առաջարկ','Սխալ նյութում','Հաշվի տվյալներ'])
  assert.match(form,/id="contact-subject"/)
})
test('A single confirmed send replaces the form and a new letter can be composed',async()=>{
  let finish,requests=0
  const {data,html}=page((url,options)=>{
    assert.equal(url,'/api/contact')
    assert.equal(options.retry,0)
    requests++
    return new Promise(resolve=>{finish=resolve})
  })
  const sending=data.sendMessage()
  await data.sendMessage()
  assert.equal(data.sent.value,null)
  assert.equal(data.sending.value,true)
  assert.doesNotMatch(await html(),/Նամակդ հաջողությամբ ուղարկվեց/)
  finish({ok:true})
  await sending
  await data.sendMessage()
  assert.equal(requests,1)
  const body=await html()
  assert.match(body,/Նամակդ հաջողությամբ ուղարկվեց/)
  assert.match(body,/«Առաջարկ»/)
  assert.match(body,/reader@example\.org/)
  assert.match(body,/Գրել նոր նամակ/)
  assert.doesNotMatch(body,/<form/)
  await data.compose()
  assert.match(await html(),/<form/)
  assert.equal(data.email.value,'reader@example.org')
  assert.equal(data.message.value,'')
})
test('An error or a missing confirmation leaves the message available for retry',async()=>{
  for (const result of [async()=>{throw new Error('offline')},async()=>({ok:false}),async()=>undefined]){
    const {data,html}=page(result)
    const text=data.message.value
    await data.sendMessage()
    assert.equal(data.sent.value,null)
    assert.equal(data.message.value,text)
    assert.equal(data.subject.value,'Առաջարկ')
    assert.ok(data.notice.value)
    assert.doesNotMatch(await html(),/Նամակդ հաջողությամբ ուղարկվեց/)
  }
})

test('Custom subjects reach the outgoing header and body without changing the message',async()=>{
  const subject='Նոր նյութ՝ «Արև և Լուսին» & հարց'
  let mail
  const code=readFileSync('server/api/contact.post.ts','utf8')
  const handler=loadWithContactMocks(code, value=>{mail=value})
  const {data}=page((_url,{body})=>handler(body))
  data.subject.value='  '+subject+'  '
  const message=data.message.value
  await data.sendMessage()
  assert.equal(mail.subject,'[COGNITIO] '+subject)
  assert.ok(mail.text.includes('\nԹեմա՝ '+subject+'\n'))
  assert.ok(mail.text.endsWith('\n\n'+message))
  assert.equal(data.sent.value.subject,subject)
})

function loadWithContactMocks(code,dispatchMail){
  const js=ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText
  const exports={}
  const mocks={
    '../utils/siteMail':{mailbox:'info@cognitio.am',dispatchMail},
    '../utils/mailValidation':{mailAddress:require('zod').z.string().email(),mailLimit(){},requireMailDomain(){},failMail(){throw Error('failed')}},
  }
  new Function('require','exports','defineEventHandler','readBody',js)(key=>mocks[key]||require(key),exports,x=>x,x=>x)
  return exports.default
}
