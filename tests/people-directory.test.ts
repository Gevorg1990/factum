import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { armenianPeople } from '../data/content'
import { directoryPeople, extraMonuments } from '../data/directoryPeople'
import { personMonuments } from '../data/personMonuments'

test('Armenian directory has exactly 100 distinct profiles, including both Demirchyans', () => {
  const all = [...armenianPeople, ...directoryPeople]
  assert.equal(all.length, 100)
  assert.equal(new Set(all.map(p => p.id)).size, 100)
  assert.equal(new Set(all.map(p => p.name)).size, 100)
  assert.ok(!all.some(p => p.id === 'mkhitaryan'))
  for (const [id, name] of [['demirchyan','Դերենիկ Դեմիրճյան'], ['karen-demirchyan','Կարեն Դեմիրճյան'], ['nikol-pashinyan','Նիկոլ Փաշինյան']]) {
    assert.equal(all.find(p => p.id === id)?.name, name)
  }
  for (const p of directoryPeople) {
    assert.ok(p.isArmenian && p.source?.url.startsWith('https://'),p.id)
    assert.ok(p.biographySections?.length && p.timeline?.length && p.works.length, p.id)
    assert.ok(p.portraitCredit?.url.startsWith('https://') && p.portraitCredit.label,p.id)
    assert.ok(p.portrait?.endsWith('.webp') && existsSync(new URL('../public'+p.portrait, import.meta.url)),p.id)
    for (const title of p.works) assert.ok(p.workInformation?.[title]?.description, title)
  }
})
test('Each new monument has an attributed site photograph, date and existing profile', () => {
  const ids = new Set(personMonuments.map(m => m.id))
  for (const m of extraMonuments) {
    assert.ok(!ids.has(m.id),m.id)
    ids.add(m.id)
    assert.ok(directoryPeople.some(p => p.id === m.personId))
    assert.ok(m.location && m.city && (m.installedYear || m.openedYear || m.installedPeriod))
    assert.ok(m.source.url.startsWith('https://'))
    assert.ok(m.image?.credit && m.image?.license && m.image?.sourceUrl.startsWith('https://'))
    assert.ok(m.image && existsSync(new URL('../public'+m.image.src, import.meta.url)), m.id)
  }
  const sites = extraMonuments.filter(m => m.personId === 'karen-demirchyan')
  assert.equal(sites.length, 2)
  assert.deepEqual(sites.map(m=>m.openedYear ?? m.installedYear).sort(),[2003,2023])
})
