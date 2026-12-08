import type { EarthLayerId } from './interior'

export const elementNames = {
  O: 'Թթվածին', Si: 'Սիլիցիում', Al: 'Ալյումին', Fe: 'Երկաթ',
  Ca: 'Կալցիում', Na: 'Նատրիում', Mg: 'Մագնեզիում', K: 'Կալիում',
  Ni: 'Նիկել', S: 'Ծծումբ', C: 'Ածխածին', H: 'Ջրածին',
}

type Element = keyof typeof elementNames
type Source = { name: string; url: string }
type LifeExample = { place: string; title: string; text: string; species?: string; source: Source }
type LayerGuide = {
  elements: readonly { symbol: Element; percent?: number }[]
  candidates?: readonly Element[]
  chemistry: string
  chemistrySource: Source
  life: string
  examples?: readonly LifeExample[]
}

const coreSource = {
  name: 'Hirose և համահեղինակներ · միջուկի կազմը',
  url: 'https://www.ucl.ac.uk/~uccghlv/papers/104.pdf',
}

export const earthLayerGuide: Record<EarthLayerId, LayerGuide> = {
  crust: {
    elements: [
      { symbol: 'O', percent: 46.1 }, { symbol: 'Si', percent: 28.2 },
      { symbol: 'Al', percent: 8.23 }, { symbol: 'Fe', percent: 5.63 },
      { symbol: 'Ca', percent: 4.15 }, { symbol: 'Na', percent: 2.36 },
      { symbol: 'Mg', percent: 2.33 }, { symbol: 'K', percent: 2.09 },
    ],
    chemistry: 'Թթվածինն ու սիլիցիումը կազմում են երկրակեղևի զանգվածի մոտ երեք քառորդը։ Երկուսն էլ մտնում են քվարցի (SiO₂) բաղադրության մեջ։',
    chemistrySource: { name: 'Jefferson Lab · տարրերի զանգվածային բաժինները', url: 'https://stem-tools.jlab.org/glossary/abund_ele' },
    life: 'Այո՛։ Կյանք կա հողում, քարանձավներում և նույնիսկ երկրակեղևի խորքում՝ ջրով լցված որոշ ճեղքերում։',
    examples: [
      {
        place: 'Մակերևույթին մոտ', title: 'Անձրևորդեր և մրջյուններ',
        text: 'Անձրևորդերը շարժվում են հողի միջով, իսկ մրջյունները գետնի տակ թունելներ ու բներ են կառուցում։',
        source: { name: 'USDA · հողի կենդանական աշխարհը', url: 'https://directives.nrcs.usda.gov/sites/default/files2/1716910933/TN%20470-05.pdf#page=21' },
      },
      {
        place: 'Քարանձավներում', title: 'Բզեզներ, ծղրիդներ և քարանձավային ձկներ',
        text: 'Որոշ տեսակներ իրենց ամբողջ կյանքն անցկացնում են քարանձավում։ Մամոնտի քարանձավի ջրերում ապրում են նաև տեսողությունը կորցրած ձկներ։',
        source: { name: 'USGS · Մամոնտի քարանձավի էկոլոգիան', url: 'https://www.usgs.gov/geology-and-ecology-of-national-parks/ecology-mammoth-cave-national-park' },
      },
      {
        place: '1,3 կմ խորության վրա', title: 'Մանրադիտակային կլոր որդ',
        species: 'Halicephalobus mephisto',
        text: 'Այս մանր կենդանին հայտնաբերվել է Հարավային Աֆրիկայի ստորգետնյա ջրերում։ Այն սնվում է բակտերիաներով։',
        source: { name: 'Nature Communications · ստորգետնյա կլոր որդը', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6872716/' },
      },
      {
        place: '2,8 կմ խորության վրա', title: 'Բակտերիաներ ապարների ճեղքերում',
        species: 'Candidatus Desulforudis audaxviator',
        text: 'Հարավային Աֆրիկայի ոսկու հանքի մի ճեղքի ջրում այս բակտերիան կազմում էր հայտնաբերված միկրոօրգանիզմների գրեթե ամբողջ համայնքը։',
        source: { name: 'Science · խորքային միկրոօրգանիզմները', url: 'https://pubmed.ncbi.nlm.nih.gov/18845759/' },
      },
    ],
  },
  mantle: {
    elements: [{ symbol: 'O' }, { symbol: 'Mg' }, { symbol: 'Si' }, { symbol: 'Fe' }],
    chemistry: 'Վերին թիկնոցի բնորոշ հանքանյութերից է օլիվինը՝ (Mg,Fe)₂SiO₄։ Ստորին թիկնոցում ամենատարածված հանքանյութը բրիջմանիտն է, որի պարզեցված բանաձևը MgSiO₃ է։',
    chemistrySource: { name: 'Communications Chemistry · թիկնոցի հանքանյութերը', url: 'https://www.nature.com/articles/s42004-024-01389-8' },
    life: 'Թիկնոցում կյանքի հաստատված հայտնաբերում չկա։ Ստորգետնյա որդերի և բակտերիաների հայտնի այս օրինակները երկրակեղևի ջրով լցված ճեղքերից են։',
  },
  'outer-core': {
    elements: [{ symbol: 'Fe' }, { symbol: 'Ni' }],
    candidates: ['S', 'Si', 'O', 'C', 'H'],
    chemistry: 'Արտաքին միջուկը երկաթով հարուստ հեղուկ համաձուլվածք է։ Սեյսմիկ տվյալներն ու բարձր ճնշման փորձերն օգնում են գնահատել թեթև տարրերի հնարավոր բաժինները։',
    chemistrySource: coreSource,
    life: 'Արտաքին միջուկում կյանքի հաստատված հայտնաբերում չկա։ Այն կազմված է հազարավոր աստիճան տաքության հեղուկ մետաղից։',
  },
  'inner-core': {
    elements: [{ symbol: 'Fe' }, { symbol: 'Ni' }],
    chemistry: 'Ներքին միջուկը երկաթով հարուստ պինդ համաձուլվածք է։ Նրա խտությունը հուշում է նաև թեթև տարրերի առկայության մասին։ Դրանց ճշգրիտ համամասնությունները դեռ ուսումնասիրվում են։',
    chemistrySource: coreSource,
    life: 'Ներքին միջուկում կյանքի հաստատված հայտնաբերում չկա։ Երկրի կենտրոնում ճնշումը մոտ 364 ԳՊա է, իսկ ջերմաստիճանը՝ հազարավոր աստիճան։',
  },
}
