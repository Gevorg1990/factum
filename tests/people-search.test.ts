import test from 'node:test'
import assert from 'node:assert/strict'
import { publicPerson, publicWork } from '../server/utils/publicPerson'
import { armenianPeople } from '../data/content'
import { directoryPeople } from '../data/directoryPeople'
import { aliasIdsForTerm, matchesDirectoryTerm, normalizeDirectoryTerm } from '../server/utils/personDirectorySearch'

const search = (input: string) => {
  const term = normalizeDirectoryTerm(input)
  const aliases = aliasIdsForTerm(term)
  return [...armenianPeople, ...directoryPeople].filter(p => matchesDirectoryTerm(p, term, aliases)).map(p => p.id)
}

test('the singer keeps his profile key, aliases and a working official reference on old snapshots', () => {
  for (const term of ['Արամ Սարգսյան','Արամ mp3','Արամ ՄՊ3','AramMP3','Aram Sargsyan']) {
    assert.deepEqual(search(term),['aram-sargsyan'])
  }
  const original = { id:'aram-sargsyan', name:'Արամ Սարգսյան', source:{url:'https://armenpress.am/hy/article/783738'} }
  const profile = publicPerson(original) as typeof original & {sources:{url:string}[]}
  assert.equal(profile.name,'Արամ MP3')
  assert.equal(profile.source.url,'https://www.eurovision.com/eurovision-song-contest/copenhagen-2014/participants/aram-mp3-1/')
  assert.equal(profile.sources[0]?.url,original.source.url)
  assert.deepEqual(publicPerson(profile),profile)
  assert.equal(original.name,'Արամ Սարգսյան')
  assert.deepEqual(publicPerson({id:'someone-else',name:original.name}),{id:'someone-else',name:original.name})
  const work = { personId:'vazgen-sargsyan',index:1,sources:[{url:'https://old.parliament.am/parliament.php/parliament.php?id=parliament&lang=arm&view=print'}] }
  const published = publicWork(work) as typeof work
  assert.equal(published.sources[0]?.url,'https://data.ipu.org/parliament/am/AM-LC01/election/AM-LC01-E19990530/')
  assert.equal(published.index,work.index)
  assert.notEqual(work.sources[0]?.url,published.sources[0]?.url)
})

test('people search distinguishes a name from mentions in other biographies', () => {
  assert.deepEqual(search(' ԻՍԱՀԱԿ '), ['isahakyan'])
  assert.deepEqual(search('Վարդուհի Վարդանյան'), ['varduhi-vardanyan'])
  assert.deepEqual(search('Սիրուշո'), [])
})

test('stage names, professions and work titles are searchable', () => {
  for (const [term, id] of [['Հայկո', 'hayk-hakobyan'], ['Արամ MP3', 'aram-sargsyan'], ['Արմեն Օհանյան', 'armen-ohanian'],
    ['Դիանա Աբգար', 'anahit-aghabekyan'], ['Լևոն Շանթ', 'levon-nahashpetyan'], ['Հորդ անձրև', 'varduhi-vardanyan'],
    ['երգչուհի', 'varduhi-vardanyan']]) assert.ok(search(term).includes(id), term)
})

test('the directory includes the violinist and does not return the retired performer or unrelated collaborators', () => {
  assert.deepEqual(search('Սերգեյ Խաչատրյան'), ['sergey-khachatryan'])
  assert.deepEqual(search('Իվետա Մուկուչյան'), [])
  assert.deepEqual(search('Դաշտերով'), ['aram-sargsyan'])
})
