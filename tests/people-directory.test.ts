import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { armenianPeople } from '../data/content'
import { biography as kirk } from '../data/biographies/Kirk_Kerkorian_Biography'
import { directoryPeople, extraMonuments } from '../data/directoryPeople'
import { personMonuments } from '../data/personMonuments'

test('Armenian directory has exactly 201 distinct profiles, including both Demirchyans', () => {
  const all = [...armenianPeople, ...directoryPeople]
  assert.equal(all.length, 201)
  assert.equal(new Set(all.map(p => p.id)).size, 201)
  assert.equal(new Set(all.map(p => p.name)).size, 201)
  assert.ok(all.some(p => p.id === 'soghomon-tehlirian'))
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

test('Armenian people span 15 fields, with full works and a separate page for Monte Melkonian', () => {
  const all = [...armenianPeople, ...directoryPeople]
  // Kerkorian has a CMS-only portrait, so his record is outside the static portrait list.
  const count = (category:string) => [...all, kirk].filter(person => person.category === category).length
  assert.equal(new Set(all.map(p => p.category)).size, 15)
  assert.equal(count('Պետական և ռազմական գործիչներ'), 33)
  assert.equal(count('Գործարարներ և բարերարներ'), 12)
  for (const field of ['Բժշկություն','Լեզվաբանություն','Հնագիտություն']) {
    assert.equal(count(field), 4, field)
  }
  for (const field of ['Լուսանկարչություն','Պարարվեստ','Տպագրություն']) {
    assert.equal(count(field), 3, field)
  }
  const monte = all.find(p => p.id === 'monte-melkonian')
  assert.equal(monte?.name, 'Մոնթե Մելքոնյան')
  assert.equal(monte?.works.length, 3)
  assert.deepEqual(extraMonuments.filter(m => m.personId === monte?.id).map(m => m.id).sort(), [
    'monte-melkonian-mashtots', 'monte-melkonian-vardenis', 'monte-melkonian-victory-park',
  ])
  assert.ok(!all.some(p => p.id === 'einstein'))
})

test('stage names remain searchable in the biography and monument photos are kept separate from portraits', () => {
  const dancer = directoryPeople.find(p => p.id === 'armen-ohanian')
  assert.equal(dancer?.name, 'Սոֆյա Փիրբուդաղյան')
  assert.match(dancer.bio, /Արմեն Օհանյան/)
  assert.match(dancer.bio, /Արմենուհի/)
  const scholar = directoryPeople.find(p => p.id === 'manuk-abeghyan')
  assert.match(scholar?.portraitCredit?.url || '', /fundamentalarmenology.am/)
  assert.ok(extraMonuments.some(m => m.personId === scholar?.id && m.image?.src !== scholar?.portrait))
})

test('professional portraits keep the camera, books and medals visible without stamp captions', async () => {
  const { extendProfile } = await import('../data/profileAdditions')
  const get = (id: string) => extendProfile(directoryPeople.find(person => person.id === id)!)
  const photographer = get('yousuf-karsh')
  assert.match(photographer.bio, /կանադահայ լուսանկարիչ/i)
  assert.equal(photographer.portraitFrame, undefined)
  const photo = readFileSync(new URL('../public'+photographer.portrait, import.meta.url))
  // A complete Chris Lund photograph includes the camera to the right of Karsh.
  const { default: sharp } = await import('sharp')
  const { width, height } = await sharp(photo).metadata()
  assert.equal(width, 500)
  assert.equal(height, 489)
  for (const id of ['azaryan', 'shahinyan', 'voskan-yerevantsi']) {
    const { portrait, portraitFrame } = get(id)
    assert.equal(portraitFrame?.src, portrait)
    assert.ok(portraitFrame && portraitFrame.bounds[5] >= 470)
  }
  assert.deepEqual(extraMonuments.filter(site => site.personId === 'azaryan').map(site => site.openedYear).sort(), [2022, 2024])
  assert.equal(extraMonuments.find(site => site.personId === 'hovhannes-lazaryan')?.installedYear, 1822)
})

test('directory cards use portraits and reserve sculpture photos for monument records', () => {
  for (const person of directoryPeople) {
    const source = decodeURIComponent(person.portraitCredit?.url || '')
    assert.doesNotMatch(source, /bust_of_|կիսանդրի|statue_of_/i, person.id)
  }
  const source = (id: string) => directoryPeople.find(p => p.id === id)?.portraitCredit?.url || ''
  assert.match(source('babken-arakelyan'), /sci\.am\/membersview\.php/)
  assert.match(source('mahari'), /Terlemezian-Mahari\.jpg/)
  assert.match(source('harutyun-shmavonyan'), /azdararmagazine/)
  assert.match(source('mkhitar-heratsi'), /World_Science/)
  assert.ok(extraMonuments.some(site => site.id === 'harutyun-shmavonyan-chennai'))
})

test('the expanded directory includes Varduhi Vardanyan and preserves her work order', () => {
  const all = [...armenianPeople, ...directoryPeople]
  const singer = all.find(p => p.id === 'varduhi-vardanyan')
  assert.equal(singer?.name, 'Վարդուհի Վարդանյան')
  assert.equal(singer?.category, 'Երաժշտություն')
  assert.equal(singer?.works.length, 4)
  assert.equal(singer?.works[2], '«Հորդ անձրև»՝ Անդրեի հետ')
  assert.equal(singer?.works[3], '«Իմն ես»')
  assert.ok(!all.some(p => /սիրուշո|սիրանուշ հարությունյան|sirusho|siranush-harutyunyan/i.test(p.name + ' ' + p.id)))
})
