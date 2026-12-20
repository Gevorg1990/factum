import {test} from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { canLinkGoogle, linkProof, linkMessage, confirmGoogleLink } from '../server/utils/googleLink'
import { tokenHash } from '../server/utils/auth'
const account={id:'old',email:'reader@example.com',passwordHash:'original',role:'USER' as const,disabled:false,activationRequired:false,googleSubject:null}
const session='c'.repeat(64)
const code='000091'
const subject='verified'
test('Google link does not accept a site password or a role from the browser',()=>{
 const route=readFileSync('server/api/auth/google.post.ts','utf8')
 assert.ok(!/password/i.test(route))
 const ui=readFileSync('pages/login.vue','utf8')
 assert.ok(!ui.includes('Կայքի գաղտնաբառը'))
 assert.match(ui,/showPasswordFields=computed\(\(\)=>!linkAccount.value/)
 assert.match(ui,/google-link.*body:\{code:code.value\}/)
 assert.ok(canLinkGoogle(account))
 for(const diff of [{role:'ADMIN' as const},{role:'EDITOR' as const},{disabled:true},{activationRequired:true},{googleSubject:'other'}]){
   assert.equal(canLinkGoogle({...account,...diff}),false)
 }
 const message=linkMessage(account.email,code)
 assert.equal(message.to,account.email)
 assert.ok(message.text.includes(code))
 assert.throws(()=>linkMessage(account.email,'12345'))
})
test('Codes are bound to their browser, Google identity and original unprivileged member',()=>{
 const proof=linkProof(session,code,account,subject)
 assert.notEqual(proof.id,tokenHash(session))
 assert.ok(!/^[a-f0-9]{64}$/.test(proof.tokenHash))
 assert.notEqual(proof.codeHash,linkProof(session,'000090',account,subject).codeHash)
 assert.notEqual(proof.id,linkProof('d'.repeat(64),code,account,subject).id)
 assert.notEqual(proof.tokenHash,linkProof(session,code,account,'wrong').tokenHash)
 for(const diff of [{id:'new'},{email:'other@example.com'},{passwordHash:'new'}]){
  assert.notEqual(proof.tokenHash,linkProof(session,code,{...account,...diff},subject).tokenHash)
 }
})
test('Only the correct code can link an account, and only once',async t=>{
 const pending={...linkProof(session,code,account,subject),email:account.email,googleSubject:subject}
 let active=true,attempts=0,updates=0
 Object.assign(globalThis,{createError:()=>new Error('invalid')})
 t.after(()=>{delete (globalThis as any).createError})
 const pendingRegistration={updateMany:async({where}:any)=>({count:Number(active&&where.id===pending.id&&attempts++<where.attempts.lt)}),findUnique:async()=>pending}
 const tx={
  user:{findUnique:async()=>account,update:async({where,data}:any)=>{
   assert.equal(where.role,'USER');assert.equal(where.googleSubject,null)
   assert.deepEqual(data,{googleSubject:subject});updates++;return {...account,...data}
  }},
  pendingRegistration:{deleteMany:async({where}:any)=>{
    if(!active||where.codeHash!==pending.codeHash||where.id!==pending.id||where.tokenHash!==pending.tokenHash)return {count:0}
    active=false;return {count:1}
  }},
 }
 const repo={pendingRegistration,$transaction:async(fn:any)=>fn(tx)} as any
 await assert.rejects(confirmGoogleLink(session,'999999',repo))
 assert.equal(updates,0)
 const result=await confirmGoogleLink(session,code,repo)
 assert.equal(result.googleSubject,subject)
 await assert.rejects(confirmGoogleLink(session,code,repo))
 assert.equal(updates,1)
})
