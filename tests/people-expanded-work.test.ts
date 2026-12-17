import assert from 'node:assert/strict'
import test from 'node:test'
import { getLegacyContent } from '../server/utils/legacyContent'
import additions from '../server/data/personWorkAdditions.json'
import { biographyChunks } from '../utils/biographySpeech'
import { cmsSpeechParts } from '../utils/cmsSpeech'

const records = getLegacyContent()
const profiles = new Map(records.filter(r => r.kind === 'PERSON' && r.data.isArmenian).map(r => [r.key, r.data]))
const works = new Map(records.filter(r => r.kind === 'WORK').map(r => [r.key, r.data]))

test('expanded works follow the original catalog in order and all point to sourced detail pages', () => {
  for (const [id, group] of Object.entries(additions)) {
    const person = profiles.get(id)!
    const titles = Object.keys(group)
    const start = person.works.indexOf(titles[0])
    assert.ok(start >= 3, id)
    assert.deepEqual(person.works.slice(start, start + titles.length), titles, id)
    for (const [offset, title] of titles.entries()) {
      const work = works.get(id + ':' + (start + offset))!
      assert.equal(work.title, title)
      assert.ok(work.description && work.significance && work.sources.length, title)
    }
  }
  assert.ok(profiles.get('tumanyan')!.works.length >= 22)
  assert.ok(profiles.get('varduhi-vardanyan')!.works.length >= 9)
  assert.ok(profiles.get('monte-melkonian')!.works.length >= 5)
  assert.equal(profiles.has('iveta-mukuchyan'), false)
  assert.ok(profiles.get('sergey-khachatryan')!.portrait)
})

test('Sonabo receives only the unabridged narrative for every Armenian profile', () => {
  const normalize = (s: string) => s.replace(/\s+/gu,' ').trim()
  for (const [id, p] of profiles) {
    const expected = normalize([p.bio, ...p.biographySections.map((s: { text: string }) => s.text)].join(' '))
    assert.equal(normalize(biographyChunks(p).join(' ')), expected, id)
    assert.equal(normalize(cmsSpeechParts('PERSON', p.name, p).join(' ')), expected, id)
  }
})
