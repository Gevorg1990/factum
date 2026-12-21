import type { Person } from './personTypes'
import { directoryPortraits } from './directoryPortraits'
import { armenianPortraits } from './personPortraits'

// Server-only fallback for the file catalog. Published profiles carry their own CMS metadata.
const notes = {
  enhanced: "Լուսանկարը հստակեցվել է ԱԲ-ի օգնությամբ։ Որոշ մանրամասներ մոտավոր են։",
  processed: "Դիմանկարը մշակվել է ԱԲ-ի օգնությամբ։",
  colorized: "Դիմանկարը վերականգնվել և գունավորվել է ԱԲ-ով։",
  archiveColor: "Դիմանկարը վերականգնվել և գունավորվել է։ Գույները մոտավոր են։",
  archive: "Դիմանկարը վերականգնված է։",
  aiColor: "Դիմանկարը գունավորվել է ԱԲ-ի օգնությամբ։ Գույները մոտավոր են։",
  aiTone: "Դիմանկարի գույները վերականգնվել են ԱԲ-ի օգնությամբ։"
}

type PortraitReview = {
  note?: keyof typeof notes
  bounds?: NonNullable<Person['portraitFrame']>['bounds']
  image?: 'restored' | 'photo'
  compare?: false
}

const reviews: Record<string, PortraitReview> = {
  'abovyan': { note: 'archive' },
  'abraham-alikhanov': { note: 'archive' },
  'adamian': { note: 'aiColor', bounds: [500, 313, 204, 0, 499, 295] },
  'aghayan': { note: 'archive' },
  'aleksanyan': { image: 'restored', note: 'enhanced', bounds: [600, 994, 0, 13, 600, 737] },
  'alexander-mantashyants': { image: 'restored', note: 'colorized', bounds: [760, 994, 43, 39, 714, 861] },
  'alexis-ohanian': { image: 'photo', bounds: [1100, 1955, 332, 268, 911, 992] },
  'anahit-aghabekyan': { image: 'restored', note: 'colorized', bounds: [744, 994, 241, 58, 619, 531] },
  'anastas-mikoyan': { image: 'restored', note: 'colorized' },
  'andranik-ozanyan': { image: 'restored', note: 'colorized', bounds: [713, 994, 24, 0, 661, 798] },
  'ara-guler': { image: 'restored', note: 'colorized' },
  'ara-sargsyan': { note: 'aiColor', bounds: [486, 640, 75, 60, 472, 555] },
  'aram-manukyan': { image: 'restored', note: 'colorized', bounds: [800, 982, 88, 60, 737, 868] },
  'aram-sargsyan': { image: 'photo', bounds: [2450, 1636, 941, 416, 1328, 901] },
  'armen-ohanian': { image: 'restored', note: 'colorized' },
  'armen-sarkissian': { bounds: [500, 649, 51, 6, 451, 504] },
  'armen-tigranyan': { note: 'aiColor', bounds: [393, 640, 0, 0, 393, 514] },
  'armenak-khanperiants': { image: 'restored', note: 'colorized' },
  'artem-alikhanian': { note: 'aiColor' },
  'arutiunian': { note: 'aiTone', bounds: [421, 640, 0, 0, 415, 438] },
  'asmik-grigorian': { image: 'photo', bounds: [900, 600, 162, 2, 634, 571] },
  'avetis-aharonian': { image: 'restored', note: 'colorized' },
  'ayvazovsky': { image: 'photo' },
  'aznavour': { bounds: [550, 550, 80, 0, 465, 467] },
  'babajanyan': { image: 'photo', bounds: [1024, 1024, 0, 0, 1000, 1024] },
  'babken-arakelyan': { image: 'restored', note: 'colorized' },
  'bakunts': { note: 'archive' },
  'beknazarian': { note: 'aiColor', bounds: [416, 640, 0, 0, 416, 527] },
  'boghos-nubar': { image: 'restored', note: 'colorized', bounds: [650, 994, 34, 20, 626, 800] },
  'calouste-gulbenkian': { image: 'restored', note: 'colorized', bounds: [800, 937, 218, 25, 800, 866] },
  'chamchian': { bounds: [500, 602, 99, 2, 416, 405] },
  'charents': { image: 'photo', note: 'archiveColor' },
  'chukhajian': { note: 'aiColor' },
  'daron-malakian': { image: 'restored', note: 'enhanced', bounds: [800, 858, 0, 0, 800, 760] },
  'david-anhaght': { image: 'photo', bounds: [896, 1200, 90, 45, 746, 830] },
  'demirchyan': { note: 'aiColor', bounds: [487, 640, 30, 3, 457, 506] },
  'dussap': { note: 'aiColor', bounds: [500, 448, 101, 4, 475, 421] },
  'elina-danielian': { bounds: [500, 667, 38, 8, 455, 625] },
  'frunzik': { image: 'photo' },
  'gabriel-sargissian': { bounds: [500, 502, 40, 12, 496, 501] },
  'garegin-nzhdeh': { image: 'restored', note: 'colorized', bounds: [737, 994, 62, 0, 668, 817] },
  'garegin-pastrmachyan': { image: 'restored', note: 'colorized' },
  'georgy-yakulov': { bounds: [500, 618, 82, 72, 341, 371] },
  'gohar-gasparyan': { bounds: [500, 621, 30, 0, 466, 531] },
  'gorky': { note: 'aiColor' },
  'gosh': { image: 'photo', bounds: [1086, 1448, 324, 0, 867, 670] },
  'grigor-zohrab': { image: 'restored', note: 'colorized', bounds: [707, 994, 8, 0, 696, 735] },
  'hakob-manandyan': { image: 'restored', note: 'colorized', bounds: [733, 994, 63, 0, 679, 752] },
  'hamazasp-babajanyan': { image: 'restored', note: 'colorized' },
  'hambardzumyan': { note: 'archive' },
  'hamo-ohanjanyan': { image: 'restored', note: 'colorized' },
  'harout-pamboukjian': { bounds: [500, 814, 27, 34, 468, 638] },
  'harutyun-martirosyan': { image: 'restored', note: 'colorized', bounds: [800, 669, 79, 0, 621, 669] },
  'harutyun-shmavonyan': { bounds: [680, 692, 133, 38, 554, 584] },
  'hayk-hakobyan': { image: 'restored', note: 'enhanced', bounds: [574, 994, 55, 0, 414, 421] },
  'hovhannes-abelyan': { image: 'restored', note: 'colorized' },
  'hovhannes-badalyan': { bounds: [500, 759, 0, 0, 500, 570] },
  'hovhannes-bagramyan': { image: 'restored', note: 'colorized' },
  'hovhannes-kajaznuni': { image: 'restored', note: 'colorized', bounds: [730, 994, 49, 23, 650, 771] },
  'hovhannes-lazaryan': { bounds: [500, 613, 132, 21, 431, 383] },
  'hrachya-acharyan': { image: 'restored', note: 'colorized', bounds: [759, 994, 16, 0, 689, 816] },
  'hrant-bagratyan': { image: 'restored', note: 'enhanced', bounds: [800, 904, 106, 45, 714, 832] },
  'ida-kar': { image: 'restored', note: 'colorized', bounds: [623, 994, 0, 0, 623, 798] },
  'iosifyan': { note: 'aiColor' },
  'isabel-bayrakdarian': { image: 'photo', bounds: [1480, 987, 471, 27, 1172, 892] },
  'isahakyan': { image: 'photo' },
  'israelyan': { note: 'aiColor' },
  'kaputikyan': { note: 'aiTone' },
  'karen-demirchyan': { bounds: [490, 640, 122, 0, 468, 428] },
  'karen-karapetyan': { bounds: [500, 687, 76, 39, 429, 485] },
  'katarine-zalyan-manukyan': { image: 'restored', note: 'colorized' },
  'khachaturian': { image: 'photo' },
  'khorenatsi': { bounds: [638, 820, 96, 65, 550, 619] },
  'kochar': { note: 'aiColor' },
  'komitas': { note: 'archive', bounds: [612, 820, 58, 0, 542, 601] },
  'levon-nahashpetyan': { image: 'restored', note: 'colorized', bounds: [800, 829, 91, 61, 616, 691] },
  'levon-orbeli': { image: 'restored', note: 'colorized' },
  'levon-ter-petrosyan': { bounds: [500, 755, 0, 49, 489, 667] },
  'mahari': { image: 'photo' },
  'malyan': { note: 'aiColor', bounds: [480, 640, 49, 0, 443, 528] },
  'mansurian': { image: 'photo' },
  'markarian': { image: 'restored', note: 'processed' },
  'mashtots': { image: 'photo', bounds: [1132, 1389, 80, 110, 824, 889] },
  'matevosyan': { note: 'aiTone' },
  'mergelyan': { note: 'aiColor' },
  'metsarents': { note: 'aiColor', bounds: [473, 640, 0, 0, 473, 511] },
  'mikael-aramyants': { image: 'restored', note: 'colorized', bounds: [685, 994, 78, 93, 612, 743] },
  'mikayel-papajanyan': { image: 'restored', note: 'colorized' },
  'minas': { note: 'aiColor', bounds: [500, 556, 63, 177, 394, 556] },
  'mirzoyan': { note: 'aiTone' },
  'mkrtich-sanasaryan': { image: 'restored', note: 'colorized', bounds: [771, 994, 143, 114, 657, 741] },
  'momik': { image: 'photo', bounds: [1024, 1536, 271, 161, 758, 752] },
  'monte-melkonian': { image: 'restored', note: 'colorized' },
  'nalbandian': { note: 'archive', bounds: [612, 820, 57, 16, 540, 578] },
  'nar-dos': { note: 'aiColor' },
  'narekatsi': { bounds: [458, 820, 100, 38, 397, 414] },
  'nazik-avdalyan': { image: 'photo', bounds: [950, 1372, 245, 120, 889, 912] },
  'noubar-afeyan': { image: 'photo', bounds: [850, 741, 216, 7, 660, 564] },
  'ofelya-hambardzumyan': { image: 'restored', note: 'colorized' },
  'papazian': { image: 'restored', compare: false, note: 'colorized', bounds: [1129, 1393, 23, 0, 924, 936] },
  'parajanov': { image: 'photo', bounds: [1200, 896, 293, 0, 1126, 896] },
  'paronyan': { note: 'aiColor' },
  'patapoutian': { bounds: [500, 375, 35, 0, 435, 375] },
  'perchuhi-partizpanyan-barseghyan': { image: 'restored', note: 'colorized', bounds: [800, 941, 334, 6, 680, 466] },
  'petrosian': { image: 'photo', note: 'archiveColor', bounds: [768, 1376, 45, 0, 713, 853] },
  'proshyan': { note: 'aiColor', bounds: [480, 640, 49, 0, 426, 437] },
  'raffi': { note: 'archive' },
  'robert-kocharyan': { image: 'photo', bounds: [940, 940, 207, 90, 814, 842] },
  'rouben-mamoulian': { image: 'restored', note: 'colorized' },
  'ruben-sevak': { note: 'aiColor' },
  'sahyan': { note: 'aiTone', bounds: [421, 640, 0, 0, 351, 379] },
  'saroyan': { image: 'photo', note: 'archiveColor', bounds: [896, 1200, 7, 5, 891, 1015] },
  'saryan': { image: 'photo', bounds: [896, 1200, 38, 0, 675, 763] },
  'sayat-nova': { image: 'photo' },
  'sebastatsi': { image: 'photo', bounds: [896, 1200, 318, 78, 813, 690] },
  'serj-tankian': { bounds: [500, 590, 9, 12, 400, 472] },
  'serzh-sargsyan': { bounds: [581, 800, 90, 60, 491, 541] },
  'sevak': { image: 'photo' },
  'sevak-khanagyan': { image: 'photo', bounds: [2330, 1554, 941, 331, 1319, 807] },
  'shirakatsi': { image: 'photo' },
  'shiraz': { note: 'aiTone' },
  'shirvanzade': { note: 'aiColor' },
  'shnorhali': { image: 'photo' },
  'shushan-petrosyan': { image: 'restored', note: 'enhanced' },
  'shushanik-kurghinyan': { image: 'restored', note: 'colorized', bounds: [711, 994, 20, 61, 493, 651] },
  'siamanto': { image: 'restored', note: 'processed', bounds: [750, 994, 342, 245, 748, 730] },
  'simon-martirosyan': { image: 'photo', bounds: [825, 550, 304, 5, 520, 266] },
  'simon-vratsian': { image: 'restored', note: 'colorized', bounds: [800, 966, 122, 77, 657, 701] },
  'soghomon-tehlirian': { image: 'restored', note: 'colorized', bounds: [699, 994, 95, 0, 611, 631] },
  'sona-rubenyan': { bounds: [500, 710, 39, 24, 465, 556] },
  'sos-sargsyan': { image: 'photo', bounds: [1024, 614, 602, 72, 1010, 520] },
  'spendiaryan': { note: 'aiColor', bounds: [340, 640, 0, 0, 340, 406] },
  'stepan-malkhasyants': { image: 'restored', note: 'colorized' },
  'sundukyan': { note: 'aiColor', bounds: [480, 640, 0, 4, 440, 508] },
  'sureniants': { image: 'restored', note: 'processed', bounds: [762, 994, 53, 56, 745, 985] },
  'tamanyan': { image: 'photo', note: 'archiveColor' },
  'tatevatsi': { bounds: [390, 490, 91, 113, 305, 355] },
  'tchakmakchian': { image: 'restored', note: 'enhanced', bounds: [800, 809, 128, 29, 750, 734] },
  'terian': { image: 'restored', note: 'processed', bounds: [617, 994, 0, 3, 617, 778] },
  'terterian': { note: 'aiColor' },
  'teryan': { note: 'archive', bounds: [612, 820, 173, 17, 598, 514] },
  'tigran-hamasyan': { image: 'restored', note: 'aiColor', bounds: [664, 994, 81, 0, 584, 664] },
  'tigran-sargsyan': { image: 'restored', note: 'enhanced', bounds: [800, 533, 38, 18, 299, 359] },
  'toros-toramanyan': { image: 'restored', note: 'colorized', bounds: [724, 994, 41, 136, 411, 566] },
  'totovents': { note: 'aiColor', bounds: [480, 640, 23, 0, 420, 490] },
  'tovmas-nazarbekyan': { image: 'restored', note: 'colorized', bounds: [640, 994, 26, 0, 591, 676] },
  'tumanyan': { note: 'archive' },
  'vahagn-khachaturyan': { bounds: [500, 751, 111, 68, 432, 455] },
  'varaztad-kazanjian': { image: 'restored', note: 'colorized', bounds: [800, 882, 92, 0, 723, 764] },
  'vardanyan': { note: 'aiColor', bounds: [408, 640, 62, 84, 319, 379] },
  'varoujan': { note: 'aiColor', bounds: [466, 640, 65, 9, 409, 434] },
  'varvara-sahakyan': { image: 'restored', note: 'colorized' },
  'vazgen-sargsyan': { note: 'aiColor' },
  'vilen-galstyan': { image: 'restored', note: 'enhanced' },
  'yeghishe': { bounds: [180, 440, 0, 0, 180, 232] },
  'yekmalyan': { note: 'aiColor' },
  'yervand-otian': { image: 'restored', note: 'colorized' },
  'yesayan': { note: 'aiColor' },
  'yousuf-karsh': { image: 'restored', note: 'colorized' },
  'yuri-oganessian': { image: 'photo', bounds: [992, 722, 319, 0, 754, 528] },
  'zabel-boyajian': { image: 'restored', note: 'colorized' },
  'zakaryan': { note: 'aiTone', bounds: [423, 640, 0, 0, 423, 499] },
  'zaruhi-kavaljyan': { image: 'restored', note: 'colorized' },
  'zoryan': { note: 'aiColor', bounds: [422, 640, 11, 8, 333, 391] },
}

const reviewedPath = (id: string) => '/images/armenian-people/reviewed/' + id + '.webp'

// Only a recorded edit of this exact file warrants a generated caption.
// Resizing, encoding, a crop or the presence of an older file is not an edit record.
const generatedNotes = new Set<string>([
  ...Object.values(notes),
  'Դիմանկարը վերականգնվել է ԱԲ-ով։ Որոշ մանրամասներ մոտավոր են։',
])

export function publishedPortraitNote(id: unknown, portrait: unknown, note: string) {
  // Older CMS records can still contain this sentence after the catalog changes.
  const caption = note.replace(/(?:^|\s+)Գույներն ու որոշ մանրամասներ մոտավոր են։(?=\s|$)/gu, '').trim()
  if (!generatedNotes.has(caption)) return caption
  if (typeof id !== 'string' || typeof portrait !== 'string' || !Object.hasOwn(reviews, id)) return
  const review = reviews[id]
  if (!review.note) return
  const source = review.image ? reviewedPath(id) : directoryPortraits[id]?.portrait ?? armenianPortraits[id]
  if (source === portrait) return notes[review.note]
}

// Keep the archived source available to editors even when it isn't offered on the profile.
export function showPortraitComparison(id: unknown, portrait: unknown) {
  return typeof id !== 'string' || reviews[id]?.compare !== false || portrait !== reviewedPath(id)
}

type PortraitFields = Pick<Person, 'id' | 'portrait' | 'portraitFrame' | 'portraitNote' | 'portraitOriginal' | 'portraitCredit'>

// Only a deliberate selection of the subject's own reviewed file in the CMS
// can reuse its catalog frame, attribution and comparison image.
export function directoryRestoration(id: string, portrait: unknown) {
  if (reviews[id]?.image !== 'restored' || portrait !== reviewedPath(id)) return
  const source = directoryPortraits[id]
  if (!source) return
  const { portraitFrame, portraitCredit, portraitOriginal } = reviewedPortrait({ id, ...source })
  return { portraitCredit, portraitOriginal, ...(portraitFrame?.src === portrait && { portraitFrame }) }
}

export function reviewedPortrait(person: Person): Person
export function reviewedPortrait(person: PortraitFields): PortraitFields
export function reviewedPortrait(person: PortraitFields): PortraitFields {
  const review = reviews[person.id]
  if (!review || !person.portrait?.startsWith('/images/armenian-people/')) return person
  const portrait = review.image ? reviewedPath(person.id) : person.portrait
  const profile = { ...person, portrait }
  if (review.note) profile.portraitNote = notes[review.note]
  if (review.bounds) profile.portraitFrame = { src: portrait, bounds: review.bounds }
  if (review.image === 'restored' && person.portrait !== portrait) {
    profile.portraitOriginal = { forPortrait: portrait, src: person.portrait, bounds: person.portraitFrame?.bounds }
  }
  return profile
}
