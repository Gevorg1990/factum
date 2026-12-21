import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {editorRecord, newContent, prepareContent, replacePortrait} from '../shared/cmsEditor'
import {publicPerson} from '../server/utils/publicPerson'
import {parseContent} from '../shared/cms'
import {armenianPeople} from '../data/content'
import {directoryPeople, extraMonuments} from '../data/directoryPeople'
import {personMonuments} from '../data/personMonuments'
import {extendProfile} from '../data/profileAdditions'
import {directoryRestoration, reviewedPortrait, showPortraitComparison} from '../data/portraitDisplay'

test('portrait notes can be edited independently of biographies and reset on a new image', () => {
  const record = newContent('PERSON')
  record.title = 'Անուն'
  delete record.data.portraitNote
  const form = editorRecord(record)
  assert.equal(form.data.portraitNote, '')
  const portrait = 'https://example.com/restored.webp'
  const portraitOriginal = {forPortrait: portrait, src: 'https://example.com/before.webp', bounds: [500, 600, 50, 30, 410, 490]}
  Object.assign(form.data, {portrait, portraitOriginal, portraitNote: 'Դիմանկարը վերականգնված է։', bio: 'Տեքստ', portraitFrame: {src:portrait,bounds:portraitOriginal.bounds}, portraitCredit: {label:'Արխիվ',url:'https://example.com'}})
  const result = parseContent(prepareContent(form)).data
  assert.equal(result.portraitNote, form.data.portraitNote)
  assert.deepEqual(result.portraitOriginal, portraitOriginal)
  assert.equal(replacePortrait(result, portrait), result)
  const changed = replacePortrait(result, '/images/new.webp')
  assert.equal(changed.bio, 'Տեքստ')
  assert.equal(changed.portraitNote, '')
  for (const field of ['portraitFrame','portraitOriginal','portraitCredit']) assert.equal(changed[field], undefined)
  assert.equal(form.data.portrait, portrait)
  form.data.portraitOriginal.src = 'javascript:alert(1)'
  assert.throws(() => parseContent(prepareContent(form)))
})

test('portrait notes and previous images stay with their subjects and preserve CMS URLs', () => {
  const people = [...armenianPeople, ...directoryPeople].map(extendProfile)
  for (const id of ['abovyan', 'tumanyan', 'charents', 'petrosian', 'saroyan', 'tamanyan']) {
    assert.match(people.find(p=>p.id===id)?.portraitNote || '', /վերականգնվ/)
  }
  for (const p of people) {
    if (p.portraitFrame) {
      const {src, bounds:[w,h,l,t,r,b]} = p.portraitFrame
      assert.equal(src,p.portrait,p.id)
      assert.ok(0<=l && l<r && r<=w && 0<=t && t<b && b<=h,p.id)
    }
    if (p.portrait?.includes('/reviewed/')) assert.ok(existsSync(new URL('../public'+p.portrait,import.meta.url)),p.id)
    if (!p.portraitOriginal) continue
    assert.equal(p.portraitOriginal.forPortrait,p.portrait)
    assert.notEqual(p.portraitOriginal.src,p.portrait)
    assert.ok(existsSync(new URL('../public'+p.portraitOriginal.src,import.meta.url)),p.id)
    assert.match(p.portraitNote || '',/ԱԲ/)
  }
  const aram = people.find(p=>p.id==='aram-sargsyan')!
  assert.ok(aram.portraitFrame && aram.portraitFrame.bounds[0] > 2000)
  const fresh = {...aram, portrait:'https://example.com/new.webp',portraitFrame:undefined}
  assert.equal(reviewedPortrait(fresh),fresh)
})

test('Kanaker is an installation, Vardenis an opening, each with its own photograph', () => {
  const kanaker = personMonuments.find(x=>x.id==='abovyan-kanaker')
  const vardenis = extraMonuments.find(x=>x.id==='monte-melkonian-vardenis')
  assert.equal(kanaker?.installedYear,1964)
  assert.equal(kanaker?.openedYear,undefined)
  assert.equal(vardenis?.openedYear,2021)
  assert.notEqual(kanaker?.image?.src,vardenis?.image?.src)
})

test('Papazian keeps his archived source and both memorials without a public comparison', () => {
  const source = directoryPeople.find(person => person.id === 'papazian')!
  const profile = extendProfile(source)
  assert.equal(profile.portrait, '/images/armenian-people/reviewed/papazian.webp')
  assert.equal(profile.portraitOriginal?.src, source.portrait)
  assert.equal(showPortraitComparison(profile.id, profile.portrait), false)
  assert.equal(showPortraitComparison('aleksanyan', '/images/armenian-people/reviewed/aleksanyan.webp'), true)
  assert.equal(showPortraitComparison(profile.id, '/images/other.webp'), true)
  assert.deepEqual(profile.portraitOriginal?.bounds, [500, 616, 10, 0, 409, 414])
  assert.deepEqual(profile.portraitFrame?.bounds, [1129, 1393, 23, 0, 924, 936])
  assert.deepEqual(directoryRestoration(source.id, profile.portrait), {
    portraitFrame: profile.portraitFrame, portraitOriginal: profile.portraitOriginal, portraitCredit: profile.portraitCredit,
  })
  assert.equal(directoryRestoration(source.id, 'https://example.com/another.webp'), undefined)
  assert.equal(directoryRestoration('aleksanyan', profile.portrait), undefined)
  const sites = extraMonuments.filter(site => site.personId === source.id)
  assert.equal(sites.length, 2)
  assert.equal(sites.find(site => site.id === 'papazian-yerevan')?.openedYear, 2012)
  const tomb = sites.find(site => site.id === 'papazian-pantheon')
  assert.equal(tomb?.installedYear, 1980)
  assert.equal(tomb?.openedYear, undefined)
  assert.equal(new Set(sites.map(site => site.image?.src)).size, 2)
  for (const site of sites) assert.ok(site.image && existsSync(new URL('../public' + site.image.src, import.meta.url)))
})

test('every person card and profile shows a complete birth label without changing historical dates', () => {
  const years = (value: string) => (publicPerson({ years: value }) as { years: string }).years
  for (const value of ['1975–',' 1975 — ', '1975-', 'ծնվ. 1975', 'ծնվ․ 1975', 'ծնվել է 1975-ին']) {
    assert.equal(years(value), 'ծնվել է 1975-ին')
  }
  for (const value of ['1898–1937', 'մոտ 405–490', 'XIII դարի վերջ – XIV դարի առաջին կես', '1980–?', '']) {
    assert.equal(years(value), value)
  }
  for (const person of [...armenianPeople, ...directoryPeople]) {
    const displayed = years(person.years)
    assert.doesNotMatch(displayed, /^\d{4}\s*[-–—]$|^ծնվ[.․]/, person.id)
    if (person.id === 'aleksanyan') assert.equal(displayed, 'ծնվել է 1991-ին')
    if (person.id === 'daron-malakian') assert.equal(displayed, 'ծնվել է 1975-ին')
  }
})

test('old CMS captions follow the reviewed image, never dimensions, crops or resizes', () => {
  const old = 'Դիմանկարը վերականգնվել է ԱԲ-ով։ Որոշ մանրամասներ մոտավոր են։'
  const colorized = 'Դիմանկարը վերականգնվել և գունավորվել է ԱԲ-ով։ Գույներն ու որոշ մանրամասներ մոտավոր են։'
  const display = (profile: object) => publicPerson(profile) as { portraitNote?: string }
  const people = [...armenianPeople, ...directoryPeople].map(extendProfile)
  for (const p of people) assert.equal(display(p).portraitNote, p.portraitNote, p.id)
  for (const id of ['aleksanyan','daron-malakian','shushan-petrosyan','hayk-hakobyan','hrant-bagratyan','tigran-sargsyan','tchakmakchian','vilen-galstyan']) {
    const p = people.find(item => item.id === id)!
    const saved = { ...p, portraitNote:old }
    assert.match(display(saved).portraitNote!, /հստակեցվել/)
    assert.equal(saved.portraitNote,old)
    assert.equal(display({ ...saved, portrait:p.portraitOriginal!.src }).portraitNote,undefined)
    assert.equal(display({ ...saved, portrait:'/images/thumb.webp' }).portraitNote,undefined)
    assert.equal(display({ ...saved, portraitNote: 'Լուսանկարչի նշումը' }).portraitNote,'Լուսանկարչի նշումը')
    assert.equal(display({ ...saved, portraitNote:'' }).portraitNote,undefined)
  }
  for (const id of ['markarian','terian','sureniants','siamanto']) {
    const p = people.find(item => item.id === id)!
    assert.match(display({ ...p,portraitNote:colorized }).portraitNote!, /մշակվել/)
  }
  const musician = people.find(p=>p.id==='tigran-hamasyan')!
  assert.match(display({ ...musician,portraitNote:colorized }).portraitNote!,/գունավորվել/)
  assert.doesNotMatch(display(musician).portraitNote!,/վերականգն/)
  assert.match(display(people.find(p=>p.id==='papazian')!).portraitNote!,/վերականգնվել և գունավորվել/)
  const photo = people.find(p=>p.id==='alexis-ohanian')!
  assert.equal(display({ ...photo, portraitNote:old }).portraitNote, undefined)
  assert.equal(display({ ...photo, portraitNote:undefined }).portraitNote, undefined)
})

test('portrait captions omit the old color disclaimer in the catalog and in stored CMS notes', () => {
  const sentence = 'Գույներն ու որոշ մանրամասներ մոտավոր են։'
  const people = [...armenianPeople, ...directoryPeople].map(extendProfile)
  const caption = (profile: object) => (publicPerson(profile) as { portraitNote?: string }).portraitNote
  for (const person of people) assert.ok(!person.portraitNote?.includes(sentence), person.id)
  for (const [id, expected] of [
    ['papazian', 'Դիմանկարը վերականգնվել և գունավորվել է ԱԲ-ով։'],
    ['markarian', 'Դիմանկարը մշակվել է ԱԲ-ի օգնությամբ։'],
  ]) {
    const person = people.find(p => p.id === id)!
    assert.equal(person.portraitNote, expected)
    const stored = { ...person, portraitNote: expected + ' ' + sentence }
    assert.equal(caption(stored), expected)
    assert.equal(caption({ ...stored, portrait: '/images/other.webp' }), undefined)
    assert.equal(stored.portraitNote, expected + ' ' + sentence)
  }
  assert.equal(caption({portraitNote: sentence}), undefined)
  assert.equal(caption({portraitNote: 'Արխիվ։ ' + sentence + ' Հեղինակի նշումը։'}), 'Արխիվ։ Հեղինակի նշումը։')
})
