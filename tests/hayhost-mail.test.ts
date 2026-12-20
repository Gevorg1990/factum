import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes, generateKeyPairSync } from 'node:crypto'
import nodemailer from 'nodemailer'
import { activationMessage, thankYouMessage, signedMail, mailbox } from '../server/utils/siteMail'
import { googleIdentity,verifyGoogle } from '../server/utils/googleIdentity'
import { mailAddress } from '../server/utils/mailValidation'
import { safeReturnPath } from '../shared/authNavigation'
const preview=nodemailer.createTransport({streamTransport:true,buffer:true,newline:'unix'})
const email='reader@example.org'
test('Mail templates use the domain signature without revealing key material',async()=>{
 const key=generateKeyPairSync('rsa',{modulusLength:2048}).privateKey.export({type:'pkcs8',format:'pem'}).toString()
 const message=activationMessage(email,randomBytes(32).toString('hex'),'092731')
 assert.throws(()=>signedMail(message,''))
 for(const mail of [message,{to:mailbox,replyTo:email,subject:'Կապ',text:'Բարև'}]){
  const built=await preview.sendMail(signedMail(mail,key))
  const raw=built.message.toString()
  const headers=raw.split(/\r?\n\r?\n/)[0]!.replace(/\r?\n[ \t]+/g,' ')
  assert.match(headers,/^DKIM-Signature: .*d=cognitio\.am;.*s=site202612;/mi)
  assert.ok(!raw.includes('PRIVATE KEY'))
  assert.equal(built.envelope.from,mailbox)
 }
})
test('Only valid single email addresses are accepted',()=>{
  for(const bad of ['bad','foo@','abc@a','bad@b..com','bad@b.c','bad\nBCC: a@b.com','A <a@b.com>','x@a.io,b@a.io','-bad@test.org','x'.repeat(65)+'@test.org'])assert.equal(mailAddress.safeParse(bad).success,false,bad)
  assert.equal(mailAddress.parse(' READER@example.org '),email)
})
test('Registration has a single recipient, one fragment link and a code',async()=>{
  const token=randomBytes(32).toString('hex')
  const message=activationMessage(email,token,'019232')
  assert.equal(message.to,email)
  assert(String(message.html).includes('/login#activate='+token))
  assert(String(message.text).includes('019232'))
  assert.throws(()=>activationMessage(email,'no','0'))
  const built=await preview.sendMail({...message,from:'info@cognitio.am'})
  assert.match(built.message.toString(),/multipart\/alternative/)
})
test('Donation artwork stays readable behind the private website gate',async()=>{
  const msg=await thankYouMessage({id:'sample',email,name:'<script>bad()</script>',amountAmd:5000,receivedAt:new Date('2026-12-19T13:00:00Z')},process.cwd())
  assert.equal(msg.to,email)
  assert(!String(msg.html).includes('<script>'))
  assert(String(msg.text).includes('5,000 ֏'))
  assert.equal(msg.attachments?.length,4)
  for(const a of msg.attachments!)assert(String(msg.html).includes('cid:'+a.cid))
  const built=await preview.sendMail({...msg,from:'info@cognitio.am'})
  assert.equal((built.message.toString().match(/Content-ID: <cognitio-email-/g)||[]).length,4)
})
test('Google requires a verified email, nonce and subject for this client',async()=>{
  const identity={email,sub:'123',nonce:'one',email_verified:true}
  assert.equal(googleIdentity(identity,'one','web').subject,'123')
  for(const change of [{nonce:'two'},{sub:undefined},{email_verified:false},{email:'broken'},{azp:'other'}])assert.throws(()=>googleIdentity({...identity,...change},'one','web'))
  await assert.rejects(verifyGoogle('invalid','web','one'))
  assert.equal(safeReturnPath('//another.example'),null)
})
