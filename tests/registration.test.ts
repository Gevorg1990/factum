import {test} from 'node:test'
import assert from 'node:assert/strict'
import {registrationSchema} from '../shared/registration'
import { accountNameValid, passwordValid } from '../shared/accountRules'
const valid={name:'Անի',email:'ani@example.com',password:'correct password 123',passwordConfirmation:'correct password 123'}
test('registration validates email, password length and matching confirmation on the server',()=>{
 for(const email of ['not-an-email','ani@','@example.com','ani example.com'])assert.equal(registrationSchema.safeParse({...valid,email}).success,false)
 assert.equal(registrationSchema.safeParse({...valid,password:'short',passwordConfirmation:'short'}).success,false)
 assert.equal(registrationSchema.safeParse({...valid,passwordConfirmation:'different password'}).success,false)
 const {passwordConfirmation,...missing}=valid
 assert.equal(registrationSchema.safeParse(missing).success,false)
 assert.equal(registrationSchema.parse({...valid,email:'  ANI@Example.com  '}).email,'ani@example.com')
})
test('8–11 character passphrases are accepted and weak empty input is refused',()=>{
 for(const password of ['abcdefgh','արի կանաչ','Յոթ օր էլ','1845-longer','մի փոքր ավելի երկար']){
  assert.ok(registrationSchema.safeParse({...valid,password,passwordConfirmation:password}).success)
 }
 for(const p of ['','1234567','        ','x'.repeat(129),'😀😀😀😀'])assert.equal(passwordValid(p),false)
 for(const s of ['   ','12','<>','<script>','Ա\nԲ','Ani\u200b'])assert.equal(accountNameValid(s),false)
 for(const s of ['Անի','Արմեն Հայկի','Մերի-Աննա',"Jean d'Arc"])assert.ok(accountNameValid(s))
})
