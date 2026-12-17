import type { Person, PersonWork } from '../personTypes'

const workSources = [
  {
    name: "Ձայնագրման ակադեմիա · հարցազրույց Սերժ Թանկյանի հետ",
    url: "https://www.grammy.com/news/serj-tankian-interview-system-of-a-down-memoir-politics-new-music/"
  },
  {
    name: "Գրեմմի · 2006 թ. հարդ ռոք կատարում",
    url: "https://www.grammy.com/awards/categories/best-hard-rock-performance/2006/"
  },
  {
    name: "«Զարկ» հիմնադրամ · Սերժ Թանկյան",
    url: "https://zarkfoundation.com/library/%D5%BD%D5%A5%D6%80%D5%AA-%D5%A9%D5%A1%D5%B6%D5%AF%D5%B5%D5%A1%D5%B6/"
  },
  {
    name: "Հայերեն Վիքիպեդիա · Սերժ Թանկյան",
    url: "https://hy.wikipedia.org/wiki/Սերժ_Թանկյան"
  },
  {
    name: "Անգլերեն Վիքիպեդիա · Serj Tankian",
    url: "https://en.wikipedia.org/wiki/Serj_Tankian"
  }
]

const workInformation: Record<string, PersonWork> = {
  "«Toxicity»": {
    type: "Խմբային ալբոմ",
    date: "2001",
    description: "Խմբի երկրորդ ալբոմում Թանկյանը կատարում է «Chop Suey!», «Toxicity» և «Aerials» երգերի հիմնական վոկալը։",
    significance: "Ալբոմում ռիթմի կտրուկ փոփոխություններն ու բազմաձայն կրկներգերը դարձան խմբի ամենաճանաչելի հնարքներից։",
    sources: workSources,
  },
  "«B.Y.O.B.»": {
    type: "Համահեղինակային երգ",
    date: "2005",
    description: "«Mezmerize» ալբոմի երգում Թանկյանի ու Մալաքյանի ձայները փոխարինում են իրար՝ հակադրելով խնջույքի ու պատերազմի տեսարանները։",
    significance: "2006-ին այս կատարման համար խումբն արժանացավ «Գրեմմիի»՝ հարդ ռոքի անվանակարգում։",
    sources: workSources,
  },
  "«Elect the Dead»": {
    type: "Մենահամերգային երգացանկ և ալբոմ",
    date: "2007",
    description: "Առաջին մենալբոմի երգերից են «Empty Walls»-ը և «Sky Is Over»-ը։ Դրանց նվագախմբային տարբերակները տեղ գտան «Elect the Dead Symphony» ծրագրում։",
    significance: "Երկու ձայնագրություններում նույն երգի կիթառային հատվածն ու լարայինների մեկնաբանությունը կարելի է լսել կողք կողքի։",
    sources: workSources,
  },
}

export const biography: Person = {
  id: "serj-tankian",
  name: "Սերժ Թանկյան",
  years: "1967–",
  role: "Ռոք երգիչ, երգահան և «System of a Down» խմբի համահիմնադիր",
  category: "Երաժշտություն",
  isArmenian: true,
  bio: "Սերժ Թանկյանի երգեցողությունը հեշտ է ճանաչել մի քանի տակտից։ Նա կարող է արագ արտասանվող տողից անցնել երկար մեղեդու, փոխել ձայնի երանգը և նույն երգի մեջ զրուցել կարծես մի քանի տարբեր կերպարների անունից։",
  biographySections: [
    {
      title: "Մանկությունն ու խմբի ստեղծումը",
      text: "Ծնվել է Բեյրութում։ Ութ տարեկանում ընտանիքի հետ տեղափոխվել է Լոս Անջելես, հաճախել Ռոզ և Ալեքս Փիլիպոս հայկական դպրոցը։ Տարոն Մալաքյանի հետ սկզբում ստեղծել է «Soil» խումբը։ Հաջորդ նախագծին՝ «System of a Down»-ին, միացել են Շավո Օդաջյանն ու Էնդի Խաչատուրյանը։"
    },
    {
      title: "Խմբի ձայնագրություններն ու հյուրախաղերը",
      text: "Հարվածային գործիքների մոտ Խաչատուրյանին փոխարինեց Ջոն Դոլմայանը։ Այս կազմով խումբը ձայնագրեց իր ամենահայտնի ալբոմները։ Համերգային գործունեությանը զուգահեռ Թանկյանը Թոմ Մորելլոյի հետ ստեղծեց «Axis of Justice» նախաձեռնությունը։ Իր երգերում հաճախ անդրադարձել է պատերազմի ու հասարակական անտարբերության թեմաներին։"
    },
    {
      title: "Մենակատարի ճանապարհը",
      text: "Խմբի գործունեության ընդմիջմանը Թանկյանն իր անունով սկսեց թողարկել ձայնագրություններ։ Նրան հետաքրքրում էր, թե ռոք երգերը ինչպես կհնչեն դասական նվագախմբի կատարմամբ։ Նոր Զելանդիայում այդ գաղափարը փորձեց Օքլենդի ֆիլհարմոնիկ նվագախմբի հետ։ Հետագայում գրեց նաև «Orca» սիմֆոնիան։"
    }
  ],
  timeline: [
    {
      date: "2001",
      text: "«Toxicity»։"
    },
    {
      date: "2005",
      text: "«B.Y.O.B.»։"
    },
    {
      date: "2007",
      text: "«Elect the Dead»։"
    }
  ],
  works: Object.keys(workInformation),
  workInformation,
  source: workSources[0],
  sources: workSources.slice(1),
}
