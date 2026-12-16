import assert from 'node:assert/strict'
import test from 'node:test'
import { armenianPeople } from '../data/content'
import { directoryPeople } from '../data/directoryPeople'
import { biography as kirk } from '../data/biographies/Kirk_Kerkorian_Biography'
import { additionalWorks, extendProfile } from '../data/profileAdditions'
import { getLegacyContent } from '../server/utils/legacyContent'

test('all published profiles have sourced additions without shifting earlier work URLs', () => {
  const original = [...armenianPeople, kirk].filter(profile => Object.hasOwn(additionalWorks, profile.id))
  const all = [...original, ...directoryPeople]
  assert.equal(new Set(all.map(person => person.id)).size, 138)
  for (const person of all) {
    const extended = extendProfile(person)
    assert.deepEqual(extended.works.slice(0, person.works.length), person.works)
    assert.deepEqual(extendProfile(extended).works, extended.works)
    assert.equal(extended.works.length, new Set(extended.works).size)
    assert.ok(extended.works.length >= 3, person.id)
    for (const title of extended.works.slice(additionalWorks[person.id] ? person.works.length : 2)) {
      const work = extended.workInformation?.[title]
      assert.ok(work?.description && work.significance && work.sources?.length, title)
      for (const ref of work.sources) assert.equal(new URL(ref.url).protocol, 'https:')
    }
  }
})

test('server responses keep work details separate and preserve the first Olympic work URL', () => {
  const content = getLegacyContent()
  const person = content.find(x => x.kind === 'PERSON' && x.key === 'aleksanyan')!.data
  assert.equal(person.works.length, 14)
  assert.ok(!('workInformation' in person))
  assert.equal(person.works[0], '2016 թվականի օլիմպիական ոսկի')
  const works = content.filter(row => row.kind === 'WORK' && row.data.personId === person.id)
  assert.deepEqual(works.map(x => x.title), person.works)
  for (const [index, work] of works.entries()) {
    assert.equal(work.key, person.id + ':' + index)
    assert.ok(work.data.sources.length)
  }
})

test('every published work points to further reading', () => {
  const published = new Set([...Object.keys(additionalWorks), ...directoryPeople.map(profile => profile.id)])
  const works = getLegacyContent().filter(row => row.kind === 'WORK' && published.has(row.data.personId))
  for (const work of works) {
    assert.ok(work.data.sources?.length, work.key)
    for (const link of work.data.sources) assert.equal(new URL(link.url).protocol, 'https:')
  }
})
