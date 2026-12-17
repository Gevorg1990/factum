import test from 'node:test'
import assert from 'node:assert/strict'
import { armenianPeople } from '../data/content'
import { directoryPeople } from '../data/directoryPeople'
import { aliasIdsForTerm, matchesDirectoryTerm, normalizeDirectoryTerm } from '../server/utils/personDirectorySearch'

const search = (input: string) => {
  const term = normalizeDirectoryTerm(input)
  const aliases = aliasIdsForTerm(term)
  return [...armenianPeople, ...directoryPeople].filter(p => matchesDirectoryTerm(p, term, aliases)).map(p => p.id)
}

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
