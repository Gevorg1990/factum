import type { Person, PersonWork } from '../personTypes'

const workSources = [
  {
    name: "NME · հարցազրույց Տարոն Մալաքյանի հետ",
    url: "https://www.nme.com/features/music-interviews/daron-malakian-scars-broadway-system-down-interview-2018-2359721"
  },
  {
    name: "Գրեմմի · 2006 թ. հարդ ռոք կատարում",
    url: "https://www.grammy.com/awards/categories/best-hard-rock-performance/2006/"
  },
  {
    name: "«Զարկ» հիմնադրամ · Տարոն Մալաքյան",
    url: "https://zarkfoundation.com/library/%D5%A4%D5%A1%D6%80%D5%B8%D5%B6-%D5%B4%D5%A1%D5%AC%D5%A1%D6%84%D5%B5%D5%A1%D5%B6/"
  },
  {
    name: "Հայերեն Վիքիպեդիա · Տարոն Մալաքյան",
    url: "https://hy.wikipedia.org/wiki/Դարոն_Մալաքյան"
  },
  {
    name: "Անգլերեն Վիքիպեդիա · Daron Malakian",
    url: "https://en.wikipedia.org/wiki/Daron_Malakian"
  }
]

const workInformation: Record<string, PersonWork> = {
  "«System of a Down»": {
    type: "Առաջին ստուդիական ալբոմ",
    date: "1998",
    description: "«System of a Down»-ի առաջին ալբոմում Մալաքյանը ձայնագրել է կիթառային մասերը և մասնակցել երգերի ստեղծմանը։",
    significance: "«Sugar» և «Spiders» երգերն արդեն ցույց էին տալիս նրա հետաքրքրությունը ծանր ռիթմի ու հանգիստ մեղեդու հերթագայության նկատմամբ։",
    sources: workSources,
  },
  "«Lost in Hollywood»": {
    type: "Երգ",
    date: "2005",
    description: "«Mezmerize» ալբոմի եզրափակիչ երգում գլխավոր վոկալը կատարում է Մալաքյանը, իսկ Թանկյանը միանում է երկրորդ ձայնով։",
    significance: "Հոլիվուդի մասին պատմությունը ներկայացված է այն մարդկանց տեսանկյունից, որոնց սպասելիքները քաղաքը չի արդարացրել։",
    sources: workSources,
  },
  "«Scars on Broadway»": {
    type: "Ալբոմ և առանձին խումբ",
    date: "2008",
    description: "Խմբի համանուն առաջին ալբոմի համար Մալաքյանը գրել և կատարել է երգերը։ Դրանցից է «They Say»-ը։",
    significance: "Ալբոմում կարելի է հետևել նրա աշխատանքին որպես երգերի հեղինակի, կիթառահարի և առաջատար մեներգչի։",
    sources: workSources,
  },
}

export const biography: Person = {
  id: "daron-malakian",
  name: "Տարոն Մալաքյան",
  years: "1975–",
  role: "Կիթառահար, երգիչ և ռոք երաժշտության հեղինակ",
  category: "Երաժշտություն",
  isArmenian: true,
  bio: "Տարոն Մալաքյանը միջազգային բեմում հայտնի է Դարոն Մալաքյան անունով։ «System of a Down» խմբում նա կիթառահար է, երգերի հիմնական հեղինակներից մեկը և երկրորդ մեներգիչը։ Նրա կիթառային կարճ դարձվածքները հաճախ հուշում են, թե ուր է փոխվելու երգի ռիթմը։",
  biographySections: [
    {
      title: "Առաջին կիթառն ու խմբի ստեղծումը",
      text: "Ծնվել է Լոս Անջելեսում՝ հայկական ընտանիքում։ Տասներկու տարեկանում ծնողներից նվեր է ստացել էլեկտրական կիթառ։ Սկսել է նվագել դպրոցական տարիներին և լսելով սովորել իր սիրած խմբերի գործերը։ 1990-ականների սկզբին Սերժ Թանկյանի հետ աշխատել է «Soil» խմբում։"
    },
    {
      title: "Ձայնագրություններն ու բեմական ելույթները",
      text: "Խմբի կազմում համերգներով շրջագայել է տարբեր մայրցամաքներում։ «Mezmerize» և «Hypnotize» ալբոմների վրա աշխատելիս ստանձնել է նաև գլխավոր երգչի դերը մի շարք երգերում։ Մի դեպքում նա Թանկյանի հետ երգում է երկու ձայնով, մեկ այլ դեպքում ամբողջ տունն ինքն է կատարում։"
    },
    {
      title: "Նոր խումբը",
      text: "«System of a Down»-ի ընդմիջման ընթացքում Մալաքյանը Ջոն Դոլմայանի հետ բեմ բարձրացավ նոր կազմով։ Այստեղ կենտրոնում արդեն Մալաքյանի ձայնն էր։ Հիմնական խմբի վերամիավորումից հետո էլ նա պահպանել է առանձին նախագծով նոր երգեր թողարկելու հնարավորությունը։"
    }
  ],
  timeline: [
    {
      date: "1998",
      text: "«System of a Down»։"
    },
    {
      date: "2005",
      text: "«Lost in Hollywood»։"
    },
    {
      date: "2008",
      text: "«Scars on Broadway»։"
    }
  ],
  works: Object.keys(workInformation),
  workInformation,
  source: workSources[0],
  sources: workSources.slice(1),
}
