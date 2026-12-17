// Match a public name even when the card displays a birth name.
// Keep this small index server-side so directory searches never scan biography prose.
const alternateNames: Record<string, string[]> = {
  'armen-ohanian': ['Արմեն Օհանյան', 'Արմենուհի Օհանյան'],
  'anahit-aghabekyan': ['Դիանա Աբգար'],
  'aram-sargsyan': ['Արամ MP3', 'Արամ Էմ Փի Թրի', 'Aram MP3'],
  'armenak-khanperiants': ['Սերգեյ Խուդյակով'],
  'avetik-abrahamyan': ['Արթուր Աբրահամ'],
  aznavour: ['Շահնուր Ազնավուրյան', 'Շահնուր Վաղինակ Ազնավուրյան'],
  bakunts: ['Ալեքսանդր Թևոսյան'],
  charents: ['Եղիշե Սողոմոնյան'],
  'daron-malakian': ['Դարոն Մալաքյան'],
  frunzik: ['Ֆրունզիկ Մկրտչյան'],
  'garegin-pastrmachyan': ['Արմեն Գարո'],
  'georgy-yakulov': ['Գևորգ Յակուլյան'],
  gorky: ['Ոստանիկ Ադոյան'],
  'harout-pamboukjian': ['Ձախ Հարութ'],
  'hayk-hakobyan': ['Հայկո', 'Hayko'],
  komitas: ['Սողոմոն Սողոմոնյան', 'Սողոմոն Գևորգի Սողոմոնյան'],
  'levon-nahashpetyan': ['Լևոն Շանթ', 'Լևոն Սեղբոսյան'],
  mahari: ['Գուրգեն Աճեմյան'],
  'nar-dos': ['Միքայել Հովհաննիսյան'],
  raffi: ['Հակոբ Մելիք-Հակոբյան'],
  sahyan: ['Հմայակ Գրիգորյան'],
  'sayat-nova': ['Հարություն Սայադյան'],
  sevak: ['Պարույր Ղազարյան'],
  shiraz: ['Հովհաննես Կարապետյան'],
  shirvanzade: ['Ալեքսանդր Մովսիսյան'],
  siamanto: ['Ատոմ Յարճանյան'],
  'susianna-kentikian': ['Սյուզի Կենտիկյան'],
  teryan: ['Վահան Տեր-Գրիգորյան'],
  varoujan: ['Դանիել Չպուգքյարյան'],
  zoryan: ['Ստեփան Առաքելյան'],
}

export const normalizeDirectoryTerm = (s: string) => s.normalize('NFC').toLocaleLowerCase('hy-AM').trim()

const aliases = Object.entries(alternateNames).map(([id, names]) =>
  ({ id, names: names.map(normalizeDirectoryTerm) }))

export function aliasIdsForTerm(term: string) {
  return term ? aliases.filter(entry => entry.names.some(name => name.includes(term))).map(entry => entry.id) : []
}

export function matchesDirectoryTerm(data: { id: string, name: string, role: string, works?: string[] }, term: string, ids: string[]) {
  return !term || ids.includes(data.id) || [data.name, data.role, ...(data.works || [])].some(s => normalizeDirectoryTerm(s).includes(term))
}
