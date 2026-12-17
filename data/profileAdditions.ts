// Server-side publication data. Existing work positions are permanent URLs.
import expandedWorks from '../server/data/personWorkAdditions.json'
import type { Person, PersonWork } from './personTypes'
import { reviewedPortrait } from './portraitDisplay'
import { localPortraits, portraitCredits } from './personPortraits'

export const additionalWorks: Record<string, Record<string, PersonWork>> = {
  abovyan: {
    "Գարուն": {
      description: "Աբովյանի դորպատյան շրջանի բանաստեղծության մեջ բնության զարթոնքը դիտողին հիշեցնում է նաև իր սեփական կյանքի փոփոխությունները։",
      significance: "Վաղ շրջանի քնարական այս գործը լրացնում է վիպասան ու մանկավարժ Աբովյանի դիմանկարը։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Խաչատուր Աբովյան",
          url: "https://hy.wikipedia.org/wiki/%D4%BD%D5%A1%D5%B9%D5%A1%D5%BF%D5%B8%D6%82%D6%80_%D4%B1%D5%A2%D5%B8%D5%BE%D5%B5%D5%A1%D5%B6"
        }
      ],
      type: "Բանաստեղծություն"
    }
  },
  "abraham-alikhanov": {
    "Արագածի բարձրալեռնային կայանի հիմնադրումը": {
      description: "Աբրահամ Ալիխանովը եղբոր՝ Արտեմ Ալիխանյանի հետ Արագածում հիմք դրեց տիեզերական ճառագայթների մշտական դիտարկման կայանին։",
      significance: "Բարձրալեռնային պայմաններում կատարվող համատեղ փորձերը Հայաստանում փորձարարական ֆիզիկայի դպրոցի ձևավորման սկիզբներից էին։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Աբրահամ Ալիխանով",
          url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%A2%D6%80%D5%A1%D5%B0%D5%A1%D5%B4_%D4%B1%D5%AC%D5%AB%D5%AD%D5%A1%D5%B6%D5%B8%D5%BE"
        },
        {
          name: "Հայերեն Վիքիպեդիա · Արտեմ Ալիխանյան",
          url: "https://hy.wikipedia.org/wiki/%D4%B1%D6%80%D5%BF%D5%A5%D5%B4_%D4%B1%D5%AC%D5%AB%D5%AD%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6"
        }
      ],
      date: "1942",
      type: "Գիտական նախաձեռնություն"
    }
  },
  aghayan: {
    "Բաժանություն": {
      description: "Աղայանը հետևում է, թե սեփականության բաժանման ժամանակ ինչ է պատահում ընտանիքի անդամների հարաբերություններին։",
      significance: "Կենցաղային վեճի միջոցով գրողը հարց է բարձրացնում աշխատանքի արդյունքն արդար բաժանելու մասին։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Ղազարոս Աղայան",
          url: "https://hy.wikipedia.org/wiki/%D5%82%D5%A1%D5%A6%D5%A1%D6%80%D5%B8%D5%BD_%D4%B1%D5%B2%D5%A1%D5%B5%D5%A1%D5%B6"
        }
      ],
      date: "1890",
      type: "Արձակ"
    }
  },
  ayvazovsky: {
    "Ալիքների մեջ": {
      description: "Ամբողջ կտավը գրավում են փոթորկվող ծովը, իրար բախվող ալիքների փրփուրն ու ամպերի միջից ջրին ընկնող լույսը։",
      significance: "Այվազովսկու ուշ շրջանի այս գործի առջև դիտողի հայացքը շարժվում է ալիքի բարձրանալու և փլվելու ընթացքով։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Հովհաննես Այվազովսկի",
          url: "https://hy.wikipedia.org/wiki/%D5%80%D5%B8%D5%BE%D5%B0%D5%A1%D5%B6%D5%B6%D5%A5%D5%BD_%D4%B1%D5%B5%D5%BE%D5%A1%D5%A6%D5%B8%D5%BE%D5%BD%D5%AF%D5%AB"
        }
      ],
      date: "1898",
      type: "Յուղանկար"
    }
  },
  aznavour: {
    "Sur ma vie": {
      description: "Շանսոնում երգի հերոսը հիշում է իր տված սիրո երդումն ու սիրելիի հետ սպասված հանդիպումը։",
      significance: "Սա Ազնավուրի վաղ շրջանի այն երգերից է, որոնցով ֆրանսիական հանդիսատեսը ճանաչեց նրան նաև որպես իր երգերի կատարող։",
      sources: [
        {
          name: "Ազնավուր հիմնադրամ · Կենսագրություն",
          url: "https://www.aznavourfoundation.org/en/charles_aznavour/biography"
        },
        {
          name: "Հայերեն Վիքիպեդիա · Շառլ Ազնավուր",
          url: "https://hy.wikipedia.org/wiki/%D5%87%D5%A1%D5%BC%D5%AC_%D4%B1%D5%A6%D5%B6%D5%A1%D5%BE%D5%B8%D6%82%D6%80"
        }
      ],
      type: "Երգ"
    }
  },
  babajanyan: {
    "Հայկական ռապսոդիա": {
      description: "Առնո Բաբաջանյանի և Ալեքսանդր Հարությունյանի համատեղ գործը գրված է երկու դաշնամուրի համար։ Պարային թեմաները մեկից մյուսին են փոխանցվում։",
      significance: "Երկը երկու հեղինակներին միևնույն բեմում է հանդիպեցնում նաև որպես երաժշտական երկխոսության մասնակիցների։",
      sources: [
        {
          name: "Երաժշտություն · Հայկական ռապսոդիա",
          url: "https://lib.mskh.am/images/books/erg-7.pdf#page=29"
        },
        {
          name: "Հայերեն Վիքիպեդիա · Առնո Բաբաջանյան",
          url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%BC%D5%B6%D5%B8_%D4%B2%D5%A1%D5%A2%D5%A1%D5%BB%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6"
        }
      ],
      date: "1950",
      type: "Ռապսոդիա"
    }
  },
  bakunts: {
    "Սև ցելերի սերմնացանը": {
      description: "Այս գրքում հավաքված պատմվածքներում Բակունցի հերոսների կյանքը սերտորեն կապված է հողի, գյուղական աշխատանքի և փոխվող կենցաղի հետ։",
      significance: "Ժողովածուն ներկայացնում է «Մթնաձորից» հետո գրված փոքր արձակի մի ամբողջ շրջան։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Ակսել Բակունց",
          url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%AF%D5%BD%D5%A5%D5%AC_%D4%B2%D5%A1%D5%AF%D5%B8%D6%82%D5%B6%D6%81"
        }
      ],
      date: "1933",
      type: "Պատմվածքների ժողովածու"
    }
  },
  charents: {
    "Ես իմ անուշ Հայաստանի": {
      description: "Բանաստեղծն իր սիրելի լեզվի, երգերի, բնության ու հին կառույցների պատկերները միավորում է կրկնվող խոստովանությամբ։",
      significance: "Անձնական հիշողությունների շարքն ավարտվում է Արարատի պատկերով, որը նախորդ բոլոր տեսարաններին ընդհանուր հորիզոն է տալիս։",
      sources: [
        {
          name: "Վիքիդարան · Տաղարան",
          url: "https://hy.wikisource.org/wiki/Տաղարան"
        },
        {
          name: "Հայերեն Վիքիպեդիա · Եղիշե Չարենց",
          url: "https://hy.wikipedia.org/wiki/%D4%B5%D5%B2%D5%AB%D5%B7%D5%A5_%D5%89%D5%A1%D6%80%D5%A5%D5%B6%D6%81"
        }
      ],
      date: "1920",
      type: "Բանաստեղծություն"
    },
    "Երեք երգ տխրադալուկ աղջկան": {
      description: "Պատանի Չարենցի առաջին փոքր գրքում երեք բանաստեղծություն միավորված են նույն աղջկան ուղղված քնարական դիմումով։",
      significance: "Կարսում տպագրված գրքույկով սկսվեց Չարենցի ստեղծագործությունների առանձին հրատարակությունների պատմությունը։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Եղիշե Չարենց",
          url: "https://hy.wikipedia.org/wiki/%D4%B5%D5%B2%D5%AB%D5%B7%D5%A5_%D5%89%D5%A1%D6%80%D5%A5%D5%B6%D6%81"
        }
      ],
      date: "1914",
      type: "Բանաստեղծական շարք"
    }
  },
  "david-anhaght": {
    "Արիստոտելի «Վերլուծականների» մեկնությունը": {
      description: "Դավիթ Անհաղթին վերագրվող մեկնությունը ներկայացնում է արիստոտելյան տրամաբանության հարցեր, այդ թվում՝ ինչպես է նախադրյալներից բխում հետևությունը։",
      significance: "Մեկնությունն օգնում է հասկանալ հին հունական տրամաբանության ուսուցումը հայերեն փիլիսոփայական ավանդույթում։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Դավիթ Անհաղթ",
          url: "https://hy.wikipedia.org/wiki/%D4%B4%D5%A1%D5%BE%D5%AB%D5%A9_%D4%B1%D5%B6%D5%B0%D5%A1%D5%B2%D5%A9"
        }
      ],
      type: "Վերագրվող մեկնություն"
    }
  },
  "djivan-gasparyan": {
    "Դուդուկը «Գլադիատոր» ֆիլմի երաժշտության մեջ": {
      description: "Գասպարյանի դուդուկի կատարումը հնչում է Ռիդլի Սքոթի ֆիլմի համար Հանս Ցիմմերի ու Լիզա Ջերարդի ստեղծած երաժշտության մեջ։",
      significance: "Միջազգային կինոլսարանը հայկական դուդուկը լսեց սիմֆոնիկ նվագախմբի ու երգող ձայնի հարևանությամբ։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Ջիվան Գասպարյան",
          url: "https://hy.wikipedia.org/wiki/%D5%8B%D5%AB%D5%BE%D5%A1%D5%B6_%D4%B3%D5%A1%D5%BD%D5%BA%D5%A1%D6%80%D5%B5%D5%A1%D5%B6"
        }
      ],
      date: "2000",
      type: "Կատարում ֆիլմում"
    }
  },
  frunzik: {
    "Իսային «Խաթաբալայում»": {
      description: "Գաբրիել Սունդուկյանի կատակերգության էկրանավորման մեջ Մհեր Մկրտչյանը մարմնավորել է Իսայուն՝ թիֆլիսյան միջավայրի խոսքն ու շարժուձևը փոխանցելով էկրանին։",
      significance: "Երկխոսության մեջ նրա դադարներն ու շեշտերը բացահայտում են ամուսնական գործարքի շուրջ հյուսվող խաբեության զավեշտը։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Մհեր Մկրտչյան",
          url: "https://hy.wikipedia.org/wiki/%D5%84%D5%B0%D5%A5%D6%80_%D5%84%D5%AF%D6%80%D5%BF%D5%B9%D5%B5%D5%A1%D5%B6"
        }
      ],
      date: "1971",
      type: "Կինոդեր"
    },
    "Գրիգոր աղան «Կտոր մը երկինք» ֆիլմում": {
      description: "Մալյանի ֆիլմում Գրիգոր աղան իր հարկի տակ է մեծացնում որբացած Թորիկին և պատրաստվում է նրան փոխանցել սեփական արհեստը։",
      significance: "Մկրտչյանի խաղը առանձնացնում է կերպարի հայրական ջերմությունն ու հարևանների կարծիքից կախվածությունը։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Մհեր Մկրտչյան",
          url: "https://hy.wikipedia.org/wiki/%D5%84%D5%B0%D5%A5%D6%80_%D5%84%D5%AF%D6%80%D5%BF%D5%B9%D5%B5%D5%A1%D5%B6"
        }
      ],
      date: "1980",
      type: "Կինոդեր"
    }
  },
  gosh: {
    "Շարք հայրապետացն Աղուանից": {
      description: "Գոշը մեկտեղել է Աղվանից եկեղեցու առաջնորդների մասին տեղեկություններն ու նրանց պաշտոնավարման ընթացքում կատարված դեպքերը։",
      significance: "Գրությունն արժեքավոր սկզբնաղբյուր է հատկապես 11–12-րդ դարերի տարածաշրջանային պատմության ուսումնասիրության համար։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Մխիթար Գոշ",
          url: "https://hy.wikipedia.org/wiki/%D5%84%D5%AD%D5%AB%D5%A9%D5%A1%D6%80_%D4%B3%D5%B8%D5%B7"
        }
      ],
      type: "Ժամանակագրություն"
    }
  },
  hambardzumyan: {
    "Հայաստանի գիտությունների ակադեմիայի նախագահությունը": {
      description: "Վիկտոր Համբարձումյանը Հովսեփ Օրբելուց հետո ընտրվեց ակադեմիայի նախագահ և տասնամյակներ շարունակ համակարգեց տարբեր մասնագիտությունների գիտնականների աշխատանքը։",
      significance: "Այս տարիներին նա Բյուրականում իր հետազոտությունները համատեղեց հանրապետության գիտական հաստատությունների զարգացման հետ։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Վիկտոր Համբարձումյան",
          url: "https://hy.wikipedia.org/wiki/%D5%8E%D5%AB%D5%AF%D5%BF%D5%B8%D6%80_%D5%80%D5%A1%D5%B4%D5%A2%D5%A1%D6%80%D5%B1%D5%B8%D6%82%D5%B4%D5%B5%D5%A1%D5%B6"
        }
      ],
      date: "1947–1993",
      type: "Գիտակազմակերպական աշխատանք"
    }
  },
  isahakyan: {
    "Երգեր ու վերքեր": {
      description: "Իսահակյանի առաջին ժողովածուում սիրո, բաժանման և պանդխտության թեմաները հնչում են ժողովրդական երգին մոտ տողերով։",
      significance: "Գրքում զետեղված բանաստեղծություններից մի քանիսը տարածվեցին նաև երգի ձևով՝ ընթերցողից հասնելով ունկնդրին։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Ավետիք Իսահակյան",
          url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%BE%D5%A5%D5%BF%D5%AB%D6%84_%D4%BB%D5%BD%D5%A1%D5%B0%D5%A1%D5%AF%D5%B5%D5%A1%D5%B6"
        }
      ],
      date: "1897",
      type: "Բանաստեղծությունների ժողովածու"
    }
  },
  khachaturian: {
    "Դաշնամուրի կոնցերտ": {
      description: "Երեք մասից կազմված կոնցերտում մենակատարի հարվածային հնչողությունը հերթագայվում է մեղմ, երգեցիկ դրվագներով և նվագախմբի արձագանքներով։",
      significance: "Գործը Խաչատրյանի գործիքային կոնցերտներից առաջինն էր և երաժշտի անունը ճանաչելի դարձրեց արտասահմանյան համերգասրահներում։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Արամ Խաչատրյան",
          url: "https://hy.wikipedia.org/wiki/%D4%B1%D6%80%D5%A1%D5%B4_%D4%BD%D5%A1%D5%B9%D5%A1%D5%BF%D6%80%D5%B5%D5%A1%D5%B6"
        }
      ],
      date: "1936",
      type: "Կոնցերտ"
    },
    "Դիմակահանդես": {
      description: "Լերմոնտովի դրամայի ներկայացման համար գրված երաժշտությունից Խաչատրյանը հետագայում կազմեց նվագախմբային սյուիտ՝ վալսով, նոկտյուրնով և այլ համարներով։",
      significance: "Բեմական գործողության հետ կապված վալսն առանձին կյանք ստացավ սիմֆոնիկ համերգների ծրագրերում։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Արամ Խաչատրյան",
          url: "https://hy.wikipedia.org/wiki/%D4%B1%D6%80%D5%A1%D5%B4_%D4%BD%D5%A1%D5%B9%D5%A1%D5%BF%D6%80%D5%B5%D5%A1%D5%B6"
        }
      ],
      date: "1941",
      type: "Թատերական երաժշտություն"
    }
  },
  khorenatsi: {
    "Ողբ": {
      description: "«Հայոց պատմության» եզրափակիչ հատվածում պատմիչն անդրադառնում է Սահակ Պարթևի ու Մեսրոպ Մաշտոցի կորստին և հասարակության վիճակին։",
      significance: "Պատմագրական շարադրանքն ավարտվում է անձնական վշտով ու ժամանակակիցների բարքերի խիստ քննությամբ։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Մովսես Խորենացի",
          url: "https://hy.wikipedia.org/wiki/%D5%84%D5%B8%D5%BE%D5%BD%D5%A5%D5%BD_%D4%BD%D5%B8%D6%80%D5%A5%D5%B6%D5%A1%D6%81%D5%AB"
        }
      ],
      type: "«Հայոց պատմության» հատված"
    }
  },
  "kirk-kerkorian": {
    "«Los Angeles Air Service» և չարտերային թռիչքները": {
      description: "1947 թվականին Քըրքորյանը ձեռնամուխ եղավ չարտերային օդային փոխադրումների գործին։ Ընկերությունը հետագայում հայտնի դարձավ «Trans International Airlines» անունով։",
      significance: "Լոս Անջելեսի ու Լաս Վեգասի միջև թռիչքները նրան մոտիկից ծանոթացրին այն քաղաքի հետ, որտեղ նա հետագայում մեծ հյուրանոցներ կառուցեց։",
      sources: [
        {
          name: "Նևադայի բարձրագույն կրթության համակարգ · Քըրք Քըրքորյան",
          url: "https://nshe.nevada.edu/wp-content/uploads/file/BoardOfRegents/Agendas/2021/04-apr-mtgs/bor16-refs/BOR-3.pdf#page=3"
        },
        {
          name: "Հայերեն Վիքիպեդիա · Քըրք Քըրքորյան",
          url: "https://hy.wikipedia.org/wiki/%D5%94%D5%A8%D6%80%D6%84_%D5%94%D5%A8%D6%80%D6%84%D5%B8%D6%80%D5%B5%D5%A1%D5%B6"
        }
      ],
      date: "1947-ից",
      type: "Գործարար նախաձեռնություն",
      group: "Գործարար գործունեություն"
    }
  },
  komitas: {
    "Անտունի": {
      description: "Հայրենի տնից զրկված մարդու մենախոսության մեջ Կոմիտասը երկար շունչ պահանջող մեղեդուն զուգադրում է դաշնամուրի ընդհատվող հնչյունները։",
      significance: "Հեռավորության ու մենության զգացումը փոխանցվում է նաև այն պահերին, երբ ձայնը լռում է և շարունակում է դաշնամուրը։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Կոմիտաս",
          url: "https://hy.wikipedia.org/wiki/%D4%BF%D5%B8%D5%B4%D5%AB%D5%BF%D5%A1%D5%BD"
        }
      ],
      type: "Մեներգի մշակում"
    },
    "Կռունկ": {
      description: "Պանդուխտը չվող թռչնից լուր է հարցնում հայրենիքից։ Կոմիտասի մշակման մեջ ամեն նոր դիմում փոխում է մեղեդու շեշտը։",
      significance: "Երգը պահպանել է պանդխտության բանահյուսական պատկերը և դարձել հայ մեներգիչների համերգային երկացանկի մաս։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Կոմիտաս",
          url: "https://hy.wikipedia.org/wiki/%D4%BF%D5%B8%D5%B4%D5%AB%D5%BF%D5%A1%D5%BD"
        }
      ],
      type: "Մեներգի մշակում"
    }
  },
  mansurian: {
    "Հավատով խոստովանիմ": {
      description: "Մանսուրյանի ստեղծագործության մեջ Ներսես Շնորհալու աղոթքի խոսքերը հնչում են մեներգող ձայնի, ալտի և տղամարդկանց երգչախմբի մասնակցությամբ։",
      significance: "Ալտի և մարդու ձայնի երկխոսությունը փոխում է աղոթքի հնչողությունը՝ առանձնացնելով անձնական ու խմբային խոսքը։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Տիգրան Մանսուրյան",
          url: "https://hy.wikipedia.org/wiki/%D5%8F%D5%AB%D5%A3%D6%80%D5%A1%D5%B6_%D5%84%D5%A1%D5%B6%D5%BD%D5%B8%D6%82%D6%80%D5%B5%D5%A1%D5%B6"
        }
      ],
      type: "Վոկալ-գործիքային ստեղծագործություն"
    }
  },
  mashtots: {
    "Առակաց գրքի թարգմանության սկիզբը": {
      description: "Կորյունի վկայությամբ Մաշտոցը հայերեն թարգմանության առաջին փորձը սկսեց Սողոմոնի Առակաց գրքի՝ իմաստություն ճանաչելու մասին տողով։",
      significance: "Նորաստեղծ գրերով արձանագրված այս դրվագը համարվում է հայերեն թարգմանական գրականության խորհրդանշական սկիզբը։",
      sources: [
        {
          url: "https://www.iranicaonline.org/articles/mesrop-mastoc%CA%BF/",
          name: "Encyclopaedia Iranica · Մեսրոպ Մաշտոց"
        },
        {
          name: "Հայերեն Վիքիպեդիա · Մեսրոպ Մաշտոց",
          url: "https://hy.wikipedia.org/wiki/%D5%84%D5%A5%D5%BD%D6%80%D5%B8%D5%BA_%D5%84%D5%A1%D5%B7%D5%BF%D5%B8%D6%81"
        }
      ],
      date: "5-րդ դարի սկիզբ",
      type: "Թարգմանություն"
    },
    "Հայերեն դպրոցների կազմակերպումը": {
      description: "Սահակ Պարթևի հետ Մաշտոցը պատրաստեց ուսուցիչներ և իր աշակերտներին ուղարկեց տարբեր գավառներ՝ նոր գրերով ընթերցանություն ու գիր սովորեցնելու։",
      significance: "Դպրոցների շնորհիվ նոր գրային համակարգը տարածվեց այն բնակավայրերում, որտեղ մինչ այդ ուսուցումն այլ լեզուներով էր կատարվում։",
      sources: [
        {
          url: "https://www.iranicaonline.org/articles/mesrop-mastoc%CA%BF/",
          name: "Encyclopaedia Iranica · Մեսրոպ Մաշտոց"
        },
        {
          name: "Հայերեն Վիքիպեդիա · Մեսրոպ Մաշտոց",
          url: "https://hy.wikipedia.org/wiki/%D5%84%D5%A5%D5%BD%D6%80%D5%B8%D5%BA_%D5%84%D5%A1%D5%B7%D5%BF%D5%B8%D6%81"
        }
      ],
      date: "5-րդ դար",
      type: "Կրթական նախաձեռնություն"
    }
  },
  momik: {
    "1307 թվականի Ավետարանի համաբարբառը": {
      description: "Հարթֆորդում պահվող անավարտ Ավետարանում Մոմիկը գրել է համաբարբառը՝ չորս Ավետարանների համապատասխան հատվածները գտնելու աղյուսակները։",
      significance: "Ձեռագիրն արժեքավոր է Մոմիկի գրչական աշխատանքն ուսումնասիրելու համար։ Մեզ հասած այս մասը չի ենթադրում ամբողջ մատյանի հեղինակություն։",
      sources: [
        {
          name: "Մեծանուն հայեր · Մոմիկի ձեռագրերը",
          url: "https://haymard.am/index.php/persons/p1387543510"
        },
        {
          name: "Հայերեն Վիքիպեդիա · Մոմիկ",
          url: "https://hy.wikipedia.org/wiki/%D5%84%D5%B8%D5%B4%D5%AB%D5%AF"
        }
      ],
      date: "1307",
      type: "Ձեռագրի մաս"
    }
  },
  nalbandian: {
    "Մինին խոսք, մյուսին հարս": {
      description: "Ամուսնության խոստման շուրջ կառուցված պատմության մեջ ընտանիքների հաշվարկներն ու երիտասարդների զգացմունքները բախվում են իրար։",
      significance: "Նալբանդյանի աշխարհաբար արձակի այս փորձը ցույց է տալիս, թե ինչպես է ընտանեկան կենցաղը նրա համար դառնում հասարակական քննադատության նյութ։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Միքայել Նալբանդյան",
          url: "https://hy.wikipedia.org/wiki/%D5%84%D5%AB%D6%84%D5%A1%D5%B5%D5%A5%D5%AC_%D5%86%D5%A1%D5%AC%D5%A2%D5%A1%D5%B6%D5%A4%D5%B5%D5%A1%D5%B6"
        }
      ],
      type: "Վիպակ"
    }
  },
  narekatsi: {
    "Տաղ Վարդավառի": {
      description: "Վարդի, շուշանի, ցողի և արևի պատկերները միախառնվում են Հիսուսի պայծառակերպությանը նվիրված տոնական երգում։",
      significance: "Բնության ամեն մի մանրամասն այստեղ միաժամանակ գույն, շարժում և հոգևոր խորհրդանիշ է հաղորդում տաղին։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Գրիգոր Նարեկացի",
          url: "https://hy.wikipedia.org/wiki/%D4%B3%D6%80%D5%AB%D5%A3%D5%B8%D6%80_%D5%86%D5%A1%D6%80%D5%A5%D5%AF%D5%A1%D6%81%D5%AB"
        }
      ],
      type: "Տաղ"
    }
  },
  parajanov: {
    "Սուրամի ամրոցի լեգենդը": {
      description: "Փարաջանովն ու Դոդո Աբաշիձեն վրացական ավանդության հիման վրա պատմում են անընդհատ փլվող ամրոցի և այն կանգուն պահելու համար վճարվող գնի մասին։",
      significance: "Երկար ընդմիջումից հետո մեծ կինո վերադարձած Փարաջանովն այս ֆիլմում շարունակեց իր փորձերը բեմադրված պատկերների և գույնի հետ։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Սերգեյ Փարաջանով",
          url: "https://hy.wikipedia.org/wiki/%D5%8D%D5%A5%D6%80%D5%A3%D5%A5%D5%B5_%D5%93%D5%A1%D6%80%D5%A1%D5%BB%D5%A1%D5%B6%D5%B8%D5%BE"
        }
      ],
      date: "1984",
      type: "Խաղարկային ֆիլմ"
    }
  },
  petrosian: {
    "ԽՍՀՄ առաջնության չորս հաղթանակները": {
      description: "Տիգրան Պետրոսյանը երկրի անհատական առաջնությունում առաջին տեղը գրավել է 1959, 1961, 1969 և 1975 թվականներին։",
      significance: "Առաջին ու վերջին հաղթանակների միջև տասնվեց տարի է։ Տիտղոսների շարքը ընդգրկում է աշխարհի չեմպիոն դառնալուց առաջ և հետո անցկացրած մրցաշրջանները։",
      sources: [
        {
          url: "https://museum.fide.com/champions/tigran-petrosian",
          name: "ՖԻԴԵ · Շախմատի թանգարան"
        }
      ],
      date: "1959–1975",
      type: "Շախմատի առաջնություններ"
    }
  },
  raffi: {
    "Սով": {
      description: "Պարսկահայ միջավայրի մասին արձակ երկում Րաֆֆին հետևում է, թե հացի պակասն ինչպես է փոխում մարդկանց կենցաղն ու փոխադարձ պարտավորությունները։",
      significance: "Գործը ներկայացնում է ժամանակակից գյուղի ցավերն ուսումնասիրող Րաֆֆուն՝ նախքան նրա պատմավեպերի շրջանը։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Րաֆֆի",
          url: "https://hy.wikipedia.org/wiki/%D5%90%D5%A1%D6%86%D6%86%D5%AB"
        }
      ],
      type: "Արձակ"
    }
  },
  saroyan: {
    "Իմ սիրտը լեռներում է": {
      description: "Ֆրեզնոյում ապրող տղայի և նրա բանաստեղծ հոր կյանքը փոխվում է, երբ նրանց տանը հայտնվում է ծեր դերասան ու փողահար Մեք-Գրեգորը։",
      significance: "Երաժշտությունը պիեսում փոխում է հարևանների վերաբերմունքը աղքատ ընտանիքի հանդեպ և միավորում տարբեր ծագում ունեցող մարդկանց։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Վիլյամ Սարոյան",
          url: "https://hy.wikipedia.org/wiki/%D5%8E%D5%AB%D5%AC%D5%B5%D5%A1%D5%B4_%D5%8D%D5%A1%D6%80%D5%B8%D5%B5%D5%A1%D5%B6"
        }
      ],
      date: "1939",
      type: "Պիես"
    }
  },
  saryan: {
    "Մրգեղենի կրպակ": {
      description: "Արևելյան քաղաքի կրպակում իրար կողքի շարված մրգերը Սարյանը պատկերում է խոշոր, պարզ գունաբծերով։",
      significance: "Կտավը միավորում է փողոցային տեսարանն ու նատյուրմորտը։ Դիտողը քաղաքի առօրյան տեսնում է վաճառասեղանի շուրջ։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Մարտիրոս Սարյան",
          url: "https://hy.wikipedia.org/wiki/%D5%84%D5%A1%D6%80%D5%BF%D5%AB%D6%80%D5%B8%D5%BD_%D5%8D%D5%A1%D6%80%D5%B5%D5%A1%D5%B6"
        }
      ],
      type: "Գեղանկար"
    }
  },
  "sayat-nova": {
    "Աշխարումս ախ չիմ քաշի": {
      description: "Սիրելիի ներկայությունը երգչի համար աշխարհի վիշտը մոռանալու պայման է։ Ամեն տուն վերադառնում է այդ պայմանին՝ նոր պատկեր ավելացնելով։",
      significance: "Խաղի մեջ թիֆլիսահայ խոսքը, կրկնվող հանգերն ու երաժշտական շեշտերը պահպանում են կենդանի կատարման ընթացքը։",
      sources: [
        {
          name: "Վիքիդարան · Սայաթ-Նովայի տաղեր",
          url: "https://hy.wikisource.org/wiki/Սայաթ-Նովայի_տաղեր"
        },
        {
          name: "Հայերեն Վիքիպեդիա · Սայաթ-Նովա",
          url: "https://hy.wikipedia.org/wiki/%D5%8D%D5%A1%D5%B5%D5%A1%D5%A9-%D5%86%D5%B8%D5%BE%D5%A1"
        }
      ],
      type: "Խաղ"
    }
  },
  sebastatsi: {
    "Դուռն քերականութեան աշխարհաբար լեզուին հայոց": {
      description: "Մխիթար Սեբաստացին աշխարհաբար հայերեն սովորողներին ներկայացնում է խոսքի մասերն ու առօրյա լեզվի քերականական ձևերը։",
      significance: "Գրաբարի դասագրքի կողքին այս աշխատանքը վկայում է կենդանի խոսակցական հայերենը համակարգված ուսուցանելու վաղ փորձի մասին։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Մխիթար Սեբաստացի",
          url: "https://hy.wikipedia.org/wiki/%D5%84%D5%AD%D5%AB%D5%A9%D5%A1%D6%80_%D5%8D%D5%A5%D5%A2%D5%A1%D5%BD%D5%BF%D5%A1%D6%81%D5%AB"
        }
      ],
      type: "Քերականություն"
    }
  },
  sevak: {
    "Նորից քեզ հետ": {
      description: "Այս գրքի սիրային բանաստեղծություններում Սևակը հաճախ դիմում է կոնկրետ զրուցակցի՝ զգացմունքն արտահայտելով առօրյա խոսքին բնորոշ հարցերով ու ընդհատումներով։",
      significance: "Ժողովածուում ձևավորվում է այն զրույցի հնչերանգը, որը հետագայում զարգացավ «Մարդը ափի մեջ» գրքում։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Պարույր Սևակ",
          url: "https://hy.wikipedia.org/wiki/%D5%8A%D5%A1%D6%80%D5%B8%D6%82%D5%B5%D6%80_%D5%8D%D6%87%D5%A1%D5%AF"
        }
      ],
      date: "1957",
      type: "Բանաստեղծությունների ժողովածու"
    }
  },
  shirakatsi: {
    "Ամպերի և մթնոլորտային նշանների մասին": {
      description: "Շիրակացին դիտարկում է երկնքում առաջացող ամպերն ու եղանակի փոփոխությունն ուղեկցող տեսանելի երևույթները։",
      significance: "Գրությունը ցույց է տալիս, թե ինչպես էին վաղ միջնադարի հայ բնագետները փորձում բացատրել ամենօրյա դիտարկումները։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Անանիա Շիրակացի",
          url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%B6%D5%A1%D5%B6%D5%AB%D5%A1_%D5%87%D5%AB%D6%80%D5%A1%D5%AF%D5%A1%D6%81%D5%AB"
        }
      ],
      type: "Բնագիտական գրություն"
    }
  },
  shnorhali: {
    "Ողբ Եդեսիոյ": {
      description: "1144 թվականի անկումից հետո Եդեսիա քաղաքը պոեմում ստանում է մարդու ձայն և իր կորուստը պատմում մյուս քաղաքներին։",
      significance: "Քաղաքի անձնավորման շնորհիվ պատմական իրադարձությունը վերածվում է լսարանին ուղղված ողբի։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Ներսես Դ Կլայեցի",
          url: "https://hy.wikipedia.org/wiki/%D5%86%D5%A5%D6%80%D5%BD%D5%A5%D5%BD_%D4%B4_%D4%BF%D5%AC%D5%A1%D5%B5%D5%A5%D6%81%D5%AB"
        }
      ],
      type: "Ողբերգական պոեմ"
    }
  },
  tamanyan: {
    "Երևանի բժշկական ինստիտուտի անատոմիկումը": {
      description: "Ուսումնական շենքի նախագծում Թամանյանը լուծել է մեծ լսարաններն ու բժշկական գործնական պարապմունքների համար նախատեսված սենյակները տեղավորելու խնդիրը։",
      significance: "Կառույցը ծանոթացնում է ճարտարապետի աշխատանքին Երևանի բարձրագույն կրթության համար ձևավորվող թաղամասում։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Ալեքսանդր Թամանյան",
          url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%AC%D5%A5%D6%84%D5%BD%D5%A1%D5%B6%D5%A4%D6%80_%D4%B9%D5%A1%D5%B4%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6"
        }
      ],
      type: "Ուսումնական շենք"
    }
  },
  tatevatsi: {
    "Ոսկեփորիկ": {
      description: "Տաթևացին մեկ երկում ի մի է բերել հավատքի, իմացության և մարդու վարքի մասին հարցերի իր բացատրությունները։",
      significance: "Գրքի թեմաների բազմազանությունը պատկերացում է տալիս Տաթևի դպրոցում դասավանդվող առարկաների և վարդապետի ուսուցման եղանակի մասին։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Գրիգոր Տաթևացի",
          url: "https://hy.wikipedia.org/wiki/%D4%B3%D6%80%D5%AB%D5%A3%D5%B8%D6%80_%D5%8F%D5%A1%D5%A9%D6%87%D5%A1%D6%81%D5%AB"
        }
      ],
      type: "Հանրագիտական աշխատություն"
    }
  },
  teryan: {
    "«Պեպոյի» ռուսերեն թարգմանությունը": {
      description: "Տերյանը ռուսերեն է թարգմանել Գաբրիել Սունդուկյանի կատակերգությունը՝ փոխանցելով թիֆլիսահայ հերոսների խոսքի առանձնահատկությունները։",
      significance: "Թարգմանությունը հայ գրականությունը ռուսալեզու ընթերցողին ներկայացնելու Տերյանի հրատարակչական աշխատանքների մաս էր։",
      sources: [
        {
          name: "Հայերեն Վիքիպեդիա · Վահան Տերյան",
          url: "https://hy.wikipedia.org/wiki/%D5%8E%D5%A1%D5%B0%D5%A1%D5%B6_%D5%8F%D5%A5%D6%80%D5%B5%D5%A1%D5%B6"
        }
      ],
      type: "Թարգմանություն"
    }
  },
  tumanyan: {
    "Լոռեցի Սաքոն": {
      description: "Լոռու ձորում գիշերը մենակ մնացած հովվի հիշողության մեջ կենդանանում են մանկության տարիներին լսած վախեցնող պատմությունները։",
      significance: "Պոեմում ընթերցողը հետևում է, թե ինչպես են գիշերվա սովորական ձայները հերոսի մտքում դառնում սպառնալիք։",
      sources: [
        {
          name: "Վիքիդարան · Հովհաննես Թումանյան",
          url: "https://hy.wikisource.org/wiki/Հեղինակ:Հովհաննես_Թումանյան"
        },
        {
          name: "Հայերեն Վիքիպեդիա · Հովհաննես Թումանյան",
          url: "https://hy.wikipedia.org/wiki/%D5%80%D5%B8%D5%BE%D5%B0%D5%A1%D5%B6%D5%B6%D5%A5%D5%BD_%D4%B9%D5%B8%D6%82%D5%B4%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6"
        }
      ],
      type: "Պոեմ"
    },
    "Մարոն": {
      description: "Գյուղի մարդիկ պատմում են վաղ տարիքում ամուսնացրած աղջկա, հայրական տուն վերադառնալու նրա փորձի և մերժման ողբերգական հետևանքների մասին։",
      significance: "Երեխայի պատմության միջոցով Թումանյանը ընթերցողին ստիպում է վերանայել համայնքի ընդունած սովորույթները։",
      sources: [
        {
          name: "Վիքիդարան · Հովհաննես Թումանյան",
          url: "https://hy.wikisource.org/wiki/Հեղինակ:Հովհաննես_Թումանյան"
        },
        {
          name: "Հայերեն Վիքիպեդիա · Հովհաննես Թումանյան",
          url: "https://hy.wikipedia.org/wiki/%D5%80%D5%B8%D5%BE%D5%B0%D5%A1%D5%B6%D5%B6%D5%A5%D5%BD_%D4%B9%D5%B8%D6%82%D5%B4%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6"
        }
      ],
      type: "Պոեմ"
    }
  }
}

const scans: Record<string, NonNullable<Person['portraitFrame']>['bounds']> = {
  // Include the gymnasts' medals below the faces, inside the stamp lettering.
  azaryan: [500, 498, 95, 15, 365, 478],
  shahinyan: [500, 499, 92, 15, 394, 479],
  kojoyan: [
    481,
    640,
    51,
    100,
    459,
    532
  ],
  "sos-sargsyan": [
    500,
    300,
    300,
    35,
    485,
    248
  ],
  zoryan: [
    422,
    640,
    7,
    10,
    411,
    503
  ]
}

const portraits: Record<string, Pick<Person, 'portrait' | 'portraitCredit'>> = {
  khorenatsi: {
    portrait: "/images/armenian-people/portraits/khorenatsi.webp",
    portraitCredit: {
      url: "https://b6p5zrawyqivjl1w.public.blob.vercel-storage.com/factum/a8e4f20f-085b-4446-aa8f-e253b39ac4da.webp",
      label: "FACTUM-ի արխիվ · մակագրությունը հեռացվել է ԱԲ-ով"
    }
  },
  narekatsi: {
    portrait: "/images/armenian-people/portraits/narekatsi.webp",
    portraitCredit: {
      url: "https://b6p5zrawyqivjl1w.public.blob.vercel-storage.com/factum/529613f0-d601-41cf-8901-2ba6e6d6650a.webp",
      label: "FACTUM-ի արխիվ · մակագրությունը հեռացվել է ԱԲ-ով"
    }
  }
}

const publishedWorks: Record<string, Record<string, PersonWork>> = expandedWorks

export function extendProfile(person: Person): Person {
  // Keep previous titles first. Their positions are used in public work URLs.
  const extra = publishedWorks[person.id]
  const works = extra ? { ...additionalWorks[person.id], ...extra } : additionalWorks[person.id]
  const portrait = portraits[person.id]?.portrait || person.portrait || localPortraits[person.id]
  const portraitCredit = portraits[person.id]?.portraitCredit ?? person.portraitCredit
    ?? (portrait === localPortraits[person.id] ? portraitCredits[person.id] : undefined)
  const bounds = scans[person.id]
  return reviewedPortrait({
    ...person, portrait, portraitCredit,
    ...(portrait && bounds && portrait === `/images/armenian-people/directory/${person.id}.webp`
      ? { portraitFrame: { src: portrait, bounds } } : {}),
    ...(works ? {
      works: [...new Set([...person.works, ...Object.keys(works)])],
      workInformation: { ...person.workInformation, ...works },
    } : {}),
  })
}

// Additional reading for the original entries that predate per-work sources.
// Preserve an edition-specific bibliography whenever it exists.
export const workReferences: Record<string, NonNullable<PersonWork['sources']>> = {
  khachaturian: [
    {
      url: "https://akhachaturianmuseum.am/en/khachaturian/works/",
      name: "Արամ Խաչատրյանի տուն-թանգարան"
    },
    {
      url: "https://www.cba.am/file_manager/Currency/Programs/Dram_2023.pdf#page=23",
      name: "ՀՀ կենտրոնական բանկ · հայկական դրամի տեղեկագիր"
    }
  ],
  abovyan: [
    {
      name: "Վիքիդարան · Խաչատուր Աբովյան",
      url: "https://hy.wikisource.org/wiki/Հեղինակ:Խաչատուր_Աբովյան"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Խաչատուր Աբովյան",
      url: "https://hy.wikipedia.org/wiki/%D4%BD%D5%A1%D5%B9%D5%A1%D5%BF%D5%B8%D6%82%D6%80_%D4%B1%D5%A2%D5%B8%D5%BE%D5%B5%D5%A1%D5%B6"
    }
  ],
  "abraham-alikhanov": [
    {
      url: "https://www.itep.ru/about/scientists_itep/detail.php?ID=1672",
      name: "ԻՏԷՖ · Աբրահամ Ալիխանով"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Աբրահամ Ալիխանով",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%A2%D6%80%D5%A1%D5%B0%D5%A1%D5%B4_%D4%B1%D5%AC%D5%AB%D5%AD%D5%A1%D5%B6%D5%B8%D5%BE"
    }
  ],
  adamian: [
    {
      name: "Հայերեն Վիքիպեդիա · Հովհաննես Ադամյան",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D5%B8%D5%BE%D5%B0%D5%A1%D5%B6%D5%B6%D5%A5%D5%BD_%D4%B1%D5%A4%D5%A1%D5%B4%D5%B5%D5%A1%D5%B6"
    }
  ],
  aghayan: [
    {
      name: "Վիքիդարան · Ղազարոս Աղայան",
      url: "https://hy.wikisource.org/wiki/Հեղինակ:Ղազարոս_Աղայան"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Ղազարոս Աղայան",
      url: "https://hy.wikipedia.org/wiki/%D5%82%D5%A1%D5%A6%D5%A1%D6%80%D5%B8%D5%BD_%D4%B1%D5%B2%D5%A1%D5%B5%D5%A1%D5%B6"
    }
  ],
  "ara-sargsyan": [
    {
      name: "Հայերեն Վիքիպեդիա · Արա Սարգսյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D6%80%D5%A1_%D5%8D%D5%A1%D6%80%D5%A3%D5%BD%D5%B5%D5%A1%D5%B6"
    }
  ],
  "armen-tigranyan": [
    {
      name: "Հայերեն Վիքիպեդիա · Արմեն Տիգրանյան (երգահան)",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D6%80%D5%B4%D5%A5%D5%B6_%D5%8F%D5%AB%D5%A3%D6%80%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6_%28%D5%A5%D6%80%D5%A3%D5%A1%D5%B0%D5%A1%D5%B6%29"
    }
  ],
  "artem-alikhanian": [
    {
      name: "Հայերեն Վիքիպեդիա · Արտեմ Ալիխանյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D6%80%D5%BF%D5%A5%D5%B4_%D4%B1%D5%AC%D5%AB%D5%AD%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6"
    }
  ],
  arutiunian: [
    {
      name: "Հայերեն Վիքիպեդիա · Ալեքսանդր Հարությունյան (կոմպոզիտոր)",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%AC%D5%A5%D6%84%D5%BD%D5%A1%D5%B6%D5%A4%D6%80_%D5%80%D5%A1%D6%80%D5%B8%D6%82%D5%A9%D5%B5%D5%B8%D6%82%D5%B6%D5%B5%D5%A1%D5%B6_%28%D5%AF%D5%B8%D5%B4%D5%BA%D5%B8%D5%A6%D5%AB%D5%BF%D5%B8%D6%80%29"
    }
  ],
  ayvazovsky: [
    {
      url: "https://www.tretyakovgallerymagazine.com/articles/1-2017-54/father-town-ivan-aivazovsky-and-feodosia-lifelong-attachment",
      name: "Տրետյակովյան պատկերասրահի հանդես"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Հովհաննես Այվազովսկի",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D5%B8%D5%BE%D5%B0%D5%A1%D5%B6%D5%B6%D5%A5%D5%BD_%D4%B1%D5%B5%D5%BE%D5%A1%D5%A6%D5%B8%D5%BE%D5%BD%D5%AF%D5%AB"
    }
  ],
  aznavour: [
    {
      url: "https://aznavourfoundation.org/am/charles_aznavour/biography",
      name: "«Ազնավուր» հիմնադրամ · կենսագրություն"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Շառլ Ազնավուր",
      url: "https://hy.wikipedia.org/wiki/%D5%87%D5%A1%D5%BC%D5%AC_%D4%B1%D5%A6%D5%B6%D5%A1%D5%BE%D5%B8%D6%82%D6%80"
    }
  ],
  babajanyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Առնո Բաբաջանյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%BC%D5%B6%D5%B8_%D4%B2%D5%A1%D5%A2%D5%A1%D5%BB%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6"
    }
  ],
  babayan: [
    {
      name: "Հայերեն Վիքիպեդիա · Բորիս Բաբայան",
      url: "https://hy.wikipedia.org/wiki/%D4%B2%D5%B8%D6%80%D5%AB%D5%BD_%D4%B2%D5%A1%D5%A2%D5%A1%D5%B5%D5%A1%D5%B6"
    }
  ],
  bakunts: [
    {
      name: "Վիքիդարան · Ակսել Բակունց",
      url: "https://hy.wikisource.org/wiki/Հեղինակ:Ակսել_Բակունց"
    },
    {
      url: "https://gatmuseum.am/hy/branches/bakunc",
      name: "Ակսել Բակունցի տուն-թանգարան · ԳԱԹ"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Ակսել Բակունց",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%AF%D5%BD%D5%A5%D5%AC_%D4%B2%D5%A1%D5%AF%D5%B8%D6%82%D5%B6%D6%81"
    }
  ],
  beknazarian: [
    {
      name: "Հայերեն Վիքիպեդիա · Համո Բեկնազարյան",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D5%A1%D5%B4%D5%B8_%D4%B2%D5%A5%D5%AF%D5%B6%D5%A1%D5%A6%D5%A1%D6%80%D5%B5%D5%A1%D5%B6"
    }
  ],
  chamchian: [
    {
      name: "Հայերեն Վիքիպեդիա · Միքայել Չամչյան",
      url: "https://hy.wikipedia.org/wiki/%D5%84%D5%AB%D6%84%D5%A1%D5%B5%D5%A5%D5%AC_%D5%89%D5%A1%D5%B4%D5%B9%D5%B5%D5%A1%D5%B6"
    }
  ],
  charents: [
    {
      url: "https://charents.am/en/",
      name: "Եղիշե Չարենցի տուն-թանգարան"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Եղիշե Չարենց",
      url: "https://hy.wikipedia.org/wiki/%D4%B5%D5%B2%D5%AB%D5%B7%D5%A5_%D5%89%D5%A1%D6%80%D5%A5%D5%B6%D6%81"
    }
  ],
  chukhajian: [
    {
      name: "Հայերեն Վիքիպեդիա · Տիգրան Չուխաջյան",
      url: "https://hy.wikipedia.org/wiki/%D5%8F%D5%AB%D5%A3%D6%80%D5%A1%D5%B6_%D5%89%D5%B8%D6%82%D5%AD%D5%A1%D5%BB%D5%B5%D5%A1%D5%B6"
    }
  ],
  demirchyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Դերենիկ Դեմիրճյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B4%D5%A5%D6%80%D5%A5%D5%B6%D5%AB%D5%AF_%D4%B4%D5%A5%D5%B4%D5%AB%D6%80%D5%B3%D5%B5%D5%A1%D5%B6"
    }
  ],
  "djivan-gasparyan": [
    {
      url: "https://realworldrecords.com/artists/djivan-gasparyan-michael-brook/",
      name: "Real World Records · Ջիվան Գասպարյան"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Ջիվան Գասպարյան",
      url: "https://hy.wikipedia.org/wiki/%D5%8B%D5%AB%D5%BE%D5%A1%D5%B6_%D4%B3%D5%A1%D5%BD%D5%BA%D5%A1%D6%80%D5%B5%D5%A1%D5%B6"
    }
  ],
  dussap: [
    {
      name: "Հայերեն Վիքիպեդիա · Սրբուհի Տյուսաբ",
      url: "https://hy.wikipedia.org/wiki/%D5%8D%D6%80%D5%A2%D5%B8%D6%82%D5%B0%D5%AB_%D5%8F%D5%B5%D5%B8%D6%82%D5%BD%D5%A1%D5%A2"
    }
  ],
  frunzik: [
    {
      url: "https://www.frunzikmkrtchyan.com/biography",
      name: "Մհեր Մկրտչյան · Կենսագրություն և թանգարան"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Մհեր Մկրտչյան",
      url: "https://hy.wikipedia.org/wiki/%D5%84%D5%B0%D5%A5%D6%80_%D5%84%D5%AF%D6%80%D5%BF%D5%B9%D5%B5%D5%A1%D5%B6"
    }
  ],
  "gohar-gasparyan": [
    {
      name: "Հայերեն Վիքիպեդիա · Գոհար Գասպարյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B3%D5%B8%D5%B0%D5%A1%D6%80_%D4%B3%D5%A1%D5%BD%D5%BA%D5%A1%D6%80%D5%B5%D5%A1%D5%B6"
    }
  ],
  gorky: [
    {
      name: "Հայերեն Վիքիպեդիա · Արշիլ Գորկի",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D6%80%D5%B7%D5%AB%D5%AC_%D4%B3%D5%B8%D6%80%D5%AF%D5%AB"
    }
  ],
  herouni: [
    {
      name: "Հայերեն Վիքիպեդիա · Պարիս Հերունի",
      url: "https://hy.wikipedia.org/wiki/%D5%8A%D5%A1%D6%80%D5%AB%D5%BD_%D5%80%D5%A5%D6%80%D5%B8%D6%82%D5%B6%D5%AB"
    }
  ],
  "hrachya-nersisyan": [
    {
      name: "Հայերեն Վիքիպեդիա · Հրաչյա Ներսիսյան",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D6%80%D5%A1%D5%B9%D5%B5%D5%A1_%D5%86%D5%A5%D6%80%D5%BD%D5%AB%D5%BD%D5%B5%D5%A1%D5%B6"
    }
  ],
  iosifyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Անդրանիկ Իոսիֆյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%B6%D5%A4%D6%80%D5%A1%D5%B6%D5%AB%D5%AF_%D4%BB%D5%B8%D5%BD%D5%AB%D6%86%D5%B5%D5%A1%D5%B6"
    }
  ],
  isahakyan: [
    {
      url: "https://isahakyanmuseum.am/htmls_eng/isahakyan_about.html",
      name: "Ավետիք Իսահակյանի տուն-թանգարան"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Ավետիք Իսահակյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%BE%D5%A5%D5%BF%D5%AB%D6%84_%D4%BB%D5%BD%D5%A1%D5%B0%D5%A1%D5%AF%D5%B5%D5%A1%D5%B6"
    }
  ],
  israelyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Ռաֆայել Իսրայելյան",
      url: "https://hy.wikipedia.org/wiki/%D5%8C%D5%A1%D6%86%D5%A1%D5%B5%D5%A5%D5%AC_%D4%BB%D5%BD%D6%80%D5%A1%D5%B5%D5%A5%D5%AC%D5%B5%D5%A1%D5%B6"
    }
  ],
  kaputikyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Սիլվա Կապուտիկյան",
      url: "https://hy.wikipedia.org/wiki/%D5%8D%D5%AB%D5%AC%D5%BE%D5%A1_%D4%BF%D5%A1%D5%BA%D5%B8%D6%82%D5%BF%D5%AB%D5%AF%D5%B5%D5%A1%D5%B6"
    }
  ],
  kochar: [
    {
      name: "Հայերեն Վիքիպեդիա · Երվանդ Քոչար",
      url: "https://hy.wikipedia.org/wiki/%D4%B5%D6%80%D5%BE%D5%A1%D5%B6%D5%A4_%D5%94%D5%B8%D5%B9%D5%A1%D6%80"
    }
  ],
  kojoyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Հակոբ Կոջոյան",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D5%A1%D5%AF%D5%B8%D5%A2_%D4%BF%D5%B8%D5%BB%D5%B8%D5%B5%D5%A1%D5%B6"
    }
  ],
  komitas: [
    {
      name: "Հայերեն Վիքիպեդիա · Կոմիտաս",
      url: "https://hy.wikipedia.org/wiki/%D4%BF%D5%B8%D5%B4%D5%AB%D5%BF%D5%A1%D5%BD"
    }
  ],
  mahari: [
    {
      name: "Հայերեն Վիքիպեդիա · Գուրգեն Մահարի",
      url: "https://hy.wikipedia.org/wiki/%D4%B3%D5%B8%D6%82%D6%80%D5%A3%D5%A5%D5%B6_%D5%84%D5%A1%D5%B0%D5%A1%D6%80%D5%AB"
    }
  ],
  malyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Հենրիկ Մալյան",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D5%A5%D5%B6%D6%80%D5%AB%D5%AF_%D5%84%D5%A1%D5%AC%D5%B5%D5%A1%D5%B6"
    }
  ],
  mansurian: [
    {
      url: "https://ecmrecords.com/artists/tigran-mansurian/",
      name: "ECM Records · Տիգրան Մանսուրյան"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Տիգրան Մանսուրյան",
      url: "https://hy.wikipedia.org/wiki/%D5%8F%D5%AB%D5%A3%D6%80%D5%A1%D5%B6_%D5%84%D5%A1%D5%B6%D5%BD%D5%B8%D6%82%D6%80%D5%B5%D5%A1%D5%B6"
    }
  ],
  markarian: [
    {
      name: "Հայերեն Վիքիպեդիա · Բենիամին Մարգարյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B2%D5%A5%D5%B6%D5%AB%D5%A1%D5%B4%D5%AB%D5%B6_%D5%84%D5%A1%D6%80%D5%A3%D5%A1%D6%80%D5%B5%D5%A1%D5%B6"
    }
  ],
  mashtots: [
    {
      url: "https://www.iranicaonline.org/articles/mesrop-mastoc%CA%BF/",
      name: "Encyclopaedia Iranica · Մեսրոպ Մաշտոց"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Մեսրոպ Մաշտոց",
      url: "https://hy.wikipedia.org/wiki/%D5%84%D5%A5%D5%BD%D6%80%D5%B8%D5%BA_%D5%84%D5%A1%D5%B7%D5%BF%D5%B8%D6%81"
    }
  ],
  matevosyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Հրանտ Մաթևոսյան",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D6%80%D5%A1%D5%B6%D5%BF_%D5%84%D5%A1%D5%A9%D6%87%D5%B8%D5%BD%D5%B5%D5%A1%D5%B6"
    }
  ],
  mergelyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Սերգեյ Մերգելյան",
      url: "https://hy.wikipedia.org/wiki/%D5%8D%D5%A5%D6%80%D5%A3%D5%A5%D5%B5_%D5%84%D5%A5%D6%80%D5%A3%D5%A5%D5%AC%D5%B5%D5%A1%D5%B6"
    }
  ],
  metsarents: [
    {
      name: "Հայերեն Վիքիպեդիա · Միսաք Մեծարենց",
      url: "https://hy.wikipedia.org/wiki/%D5%84%D5%AB%D5%BD%D5%A1%D6%84_%D5%84%D5%A5%D5%AE%D5%A1%D6%80%D5%A5%D5%B6%D6%81"
    }
  ],
  minas: [
    {
      name: "Հայերեն Վիքիպեդիա · Մինաս Ավետիսյան",
      url: "https://hy.wikipedia.org/wiki/%D5%84%D5%AB%D5%B6%D5%A1%D5%BD_%D4%B1%D5%BE%D5%A5%D5%BF%D5%AB%D5%BD%D5%B5%D5%A1%D5%B6"
    }
  ],
  mirzoyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Էդվարդ Միրզոյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B7%D5%A4%D5%BE%D5%A1%D6%80%D5%A4_%D5%84%D5%AB%D6%80%D5%A6%D5%B8%D5%B5%D5%A1%D5%B6"
    }
  ],
  momik: [
    {
      name: "Մեծանուն հայեր · Մոմիկ",
      url: "https://haymard.am/index.php/persons/p1387543510"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Մոմիկ",
      url: "https://hy.wikipedia.org/wiki/%D5%84%D5%B8%D5%B4%D5%AB%D5%AF"
    }
  ],
  nalbandian: [
    {
      name: "Վիքիդարան · Միքայել Նալբանդյան",
      url: "https://hy.wikisource.org/wiki/Հեղինակ:Միքայել_Նալբանդյան"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Միքայել Նալբանդյան",
      url: "https://hy.wikipedia.org/wiki/%D5%84%D5%AB%D6%84%D5%A1%D5%B5%D5%A5%D5%AC_%D5%86%D5%A1%D5%AC%D5%A2%D5%A1%D5%B6%D5%A4%D5%B5%D5%A1%D5%B6"
    }
  ],
  "nar-dos": [
    {
      name: "Հայերեն Վիքիպեդիա · Նար-Դոս",
      url: "https://hy.wikipedia.org/wiki/%D5%86%D5%A1%D6%80-%D4%B4%D5%B8%D5%BD"
    }
  ],
  papazian: [
    {
      name: "Հայերեն Վիքիպեդիա · Վահրամ Փափազյան (դերասան)",
      url: "https://hy.wikipedia.org/wiki/%D5%8E%D5%A1%D5%B0%D6%80%D5%A1%D5%B4_%D5%93%D5%A1%D6%83%D5%A1%D5%A6%D5%B5%D5%A1%D5%B6_%28%D5%A4%D5%A5%D6%80%D5%A1%D5%BD%D5%A1%D5%B6%29"
    }
  ],
  parajanov: [
    {
      url: "https://parajanov.com/maestro/",
      name: "Փարաջանով–Վարդանով ինստիտուտ · Ժամանակագրություն"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Սերգեյ Փարաջանով",
      url: "https://hy.wikipedia.org/wiki/%D5%8D%D5%A5%D6%80%D5%A3%D5%A5%D5%B5_%D5%93%D5%A1%D6%80%D5%A1%D5%BB%D5%A1%D5%B6%D5%B8%D5%BE"
    }
  ],
  paronyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Հակոբ Պարոնյան",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D5%A1%D5%AF%D5%B8%D5%A2_%D5%8A%D5%A1%D6%80%D5%B8%D5%B6%D5%B5%D5%A1%D5%B6"
    }
  ],
  patapoutian: [
    {
      url: "https://www.nobelprize.org/prizes/medicine/2021/advanced-information/",
      name: "Նոբելյան մրցանակ · գիտական հիմնավորում"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Արտեմ Փաթափության",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D6%80%D5%BF%D5%A5%D5%B4_%D5%93%D5%A1%D5%A9%D5%A1%D6%83%D5%B8%D6%82%D5%A9%D5%B5%D5%A1%D5%B6"
    }
  ],
  peleshyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Արտավազդ Փելեշյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D6%80%D5%BF%D5%A1%D5%BE%D5%A1%D5%A6%D5%A4_%D5%93%D5%A5%D5%AC%D5%A5%D5%B7%D5%B5%D5%A1%D5%B6"
    }
  ],
  petrosian: [
    {
      url: "https://museum.fide.com/champions/tigran-petrosian",
      name: "ՖԻԴԵ · Շախմատի թանգարան"
    }
  ],
  proshyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Պերճ Պռոշյան",
      url: "https://hy.wikipedia.org/wiki/%D5%8A%D5%A5%D6%80%D5%B3_%D5%8A%D5%BC%D5%B8%D5%B7%D5%B5%D5%A1%D5%B6"
    }
  ],
  raffi: [
    {
      name: "Վիքիդարան · Րաֆֆի",
      url: "https://hy.wikisource.org/wiki/Հեղինակ:Րաֆֆի"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Րաֆֆի",
      url: "https://hy.wikipedia.org/wiki/%D5%90%D5%A1%D6%86%D6%86%D5%AB"
    }
  ],
  "ruben-sevak": [
    {
      name: "Հայերեն Վիքիպեդիա · Ռուբեն Սևակ",
      url: "https://hy.wikipedia.org/wiki/%D5%8C%D5%B8%D6%82%D5%A2%D5%A5%D5%B6_%D5%8D%D6%87%D5%A1%D5%AF"
    }
  ],
  sahyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Համո Սահյան",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D5%A1%D5%B4%D5%B8_%D5%8D%D5%A1%D5%B0%D5%B5%D5%A1%D5%B6"
    }
  ],
  saroyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Վիլյամ Սարոյան",
      url: "https://hy.wikipedia.org/wiki/%D5%8E%D5%AB%D5%AC%D5%B5%D5%A1%D5%B4_%D5%8D%D5%A1%D6%80%D5%B8%D5%B5%D5%A1%D5%B6"
    }
  ],
  saryan: [
    {
      url: "https://sarian.am/index_eng.html",
      name: "Մարտիրոս Սարյանի տուն-թանգարան"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Մարտիրոս Սարյան",
      url: "https://hy.wikipedia.org/wiki/%D5%84%D5%A1%D6%80%D5%BF%D5%AB%D6%80%D5%B8%D5%BD_%D5%8D%D5%A1%D6%80%D5%B5%D5%A1%D5%B6"
    }
  ],
  sevak: [
    {
      url: "https://www.sevak.am/biography",
      name: "Պարույր Սևակ · Կենսագրություն"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Պարույր Սևակ",
      url: "https://hy.wikipedia.org/wiki/%D5%8A%D5%A1%D6%80%D5%B8%D6%82%D5%B5%D6%80_%D5%8D%D6%87%D5%A1%D5%AF"
    }
  ],
  shiraz: [
    {
      name: "Հայերեն Վիքիպեդիա · Հովհաննես Շիրազ",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D5%B8%D5%BE%D5%B0%D5%A1%D5%B6%D5%B6%D5%A5%D5%BD_%D5%87%D5%AB%D6%80%D5%A1%D5%A6"
    }
  ],
  shirvanzade: [
    {
      name: "Հայերեն Վիքիպեդիա · Ալեքսանդր Շիրվանզադե",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%AC%D5%A5%D6%84%D5%BD%D5%A1%D5%B6%D5%A4%D6%80_%D5%87%D5%AB%D6%80%D5%BE%D5%A1%D5%B6%D5%A6%D5%A1%D5%A4%D5%A5"
    }
  ],
  siamanto: [
    {
      name: "Հայերեն Վիքիպեդիա · Սիամանթո",
      url: "https://hy.wikipedia.org/wiki/%D5%8D%D5%AB%D5%A1%D5%B4%D5%A1%D5%B6%D5%A9%D5%B8"
    }
  ],
  "sos-sargsyan": [
    {
      name: "Հայերեն Վիքիպեդիա · Սոս Սարգսյան",
      url: "https://hy.wikipedia.org/wiki/%D5%8D%D5%B8%D5%BD_%D5%8D%D5%A1%D6%80%D5%A3%D5%BD%D5%B5%D5%A1%D5%B6"
    }
  ],
  spendiaryan: [
    {
      name: "Հայերեն Վիքիպեդիա · Ալեքսանդր Սպենդիարյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%AC%D5%A5%D6%84%D5%BD%D5%A1%D5%B6%D5%A4%D6%80_%D5%8D%D5%BA%D5%A5%D5%B6%D5%A4%D5%AB%D5%A1%D6%80%D5%B5%D5%A1%D5%B6"
    }
  ],
  sundukyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Գաբրիել Սունդուկյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B3%D5%A1%D5%A2%D6%80%D5%AB%D5%A5%D5%AC_%D5%8D%D5%B8%D6%82%D5%B6%D5%A4%D5%B8%D6%82%D5%AF%D5%B5%D5%A1%D5%B6"
    }
  ],
  sureniants: [
    {
      name: "Հայերեն Վիքիպեդիա · Վարդգես Սուրենյանց",
      url: "https://hy.wikipedia.org/wiki/%D5%8E%D5%A1%D6%80%D5%A4%D5%A3%D5%A5%D5%BD_%D5%8D%D5%B8%D6%82%D6%80%D5%A5%D5%B6%D5%B5%D5%A1%D5%B6%D6%81"
    }
  ],
  tamanyan: [
    {
      url: "https://www.ysu.am/en/museum/52793",
      name: "Երևանի պետական համալսարան"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Ալեքսանդր Թամանյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%AC%D5%A5%D6%84%D5%BD%D5%A1%D5%B6%D5%A4%D6%80_%D4%B9%D5%A1%D5%B4%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6"
    }
  ],
  tchakmakchian: [
    {
      name: "Հայերեն Վիքիպեդիա · Արտո Չաքմաքչյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D6%80%D5%BF%D5%B8_%D5%89%D5%A1%D6%84%D5%B4%D5%A1%D6%84%D5%B9%D5%B5%D5%A1%D5%B6"
    }
  ],
  terian: [
    {
      name: "Հայերեն Վիքիպեդիա · Ալենուշ Տերյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%AC%D5%A5%D5%B6%D5%B8%D6%82%D5%B7_%D5%8F%D5%A5%D6%80%D5%B5%D5%A1%D5%B6"
    }
  ],
  terlemezyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Փանոս Թերլեմեզյան",
      url: "https://hy.wikipedia.org/wiki/%D5%93%D5%A1%D5%B6%D5%B8%D5%BD_%D4%B9%D5%A5%D6%80%D5%AC%D5%A5%D5%B4%D5%A5%D5%A6%D5%B5%D5%A1%D5%B6"
    }
  ],
  terterian: [
    {
      name: "Հայերեն Վիքիպեդիա · Ավետ Տերտերյան",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%BE%D5%A5%D5%BF_%D5%8F%D5%A5%D6%80%D5%BF%D5%A5%D6%80%D5%B5%D5%A1%D5%B6"
    }
  ],
  teryan: [
    {
      name: "Վիքիդարան · Վահան Տերյան",
      url: "https://hy.wikisource.org/wiki/Հեղինակ:Վահան_Տերյան"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Վահան Տերյան",
      url: "https://hy.wikipedia.org/wiki/%D5%8E%D5%A1%D5%B0%D5%A1%D5%B6_%D5%8F%D5%A5%D6%80%D5%B5%D5%A1%D5%B6"
    }
  ],
  totovents: [
    {
      name: "Հայերեն Վիքիպեդիա · Վահան Թոթովենց",
      url: "https://hy.wikipedia.org/wiki/%D5%8E%D5%A1%D5%B0%D5%A1%D5%B6_%D4%B9%D5%B8%D5%A9%D5%B8%D5%BE%D5%A5%D5%B6%D6%81"
    }
  ],
  tumanyan: [
    {
      name: "Վիքիդարան · Հովհաննես Թումանյան",
      url: "https://hy.wikisource.org/wiki/Հեղինակ:Հովհաննես_Թումանյան"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Հովհաննես Թումանյան",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D5%B8%D5%BE%D5%B0%D5%A1%D5%B6%D5%B6%D5%A5%D5%BD_%D4%B9%D5%B8%D6%82%D5%B4%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6"
    }
  ],
  varoujan: [
    {
      name: "Հայերեն Վիքիպեդիա · Դանիել Վարուժան",
      url: "https://hy.wikipedia.org/wiki/%D4%B4%D5%A1%D5%B6%D5%AB%D5%A5%D5%AC_%D5%8E%D5%A1%D6%80%D5%B8%D6%82%D5%AA%D5%A1%D5%B6"
    }
  ],
  "vazgen-sargsyan": [
    {
      name: "ՀՀ կառավարություն · Վազգեն Սարգսյան",
      url: "https://www.gov.am/am/prime-ministers/info/90/"
    },
    {
      name: "Հայերեն Վիքիպեդիա · Վազգեն Սարգսյան",
      url: "https://hy.wikipedia.org/wiki/%D5%8E%D5%A1%D5%A6%D5%A3%D5%A5%D5%B6_%D5%8D%D5%A1%D6%80%D5%A3%D5%BD%D5%B5%D5%A1%D5%B6"
    }
  ],
  yeghishe: [
    {
      name: "Հայերեն Վիքիպեդիա · Եղիշե",
      url: "https://hy.wikipedia.org/wiki/%D4%B5%D5%B2%D5%AB%D5%B7%D5%A5"
    }
  ],
  yekmalyan: [
    {
      name: "Հայերեն Վիքիպեդիա · Մակար Եկմալյան",
      url: "https://hy.wikipedia.org/wiki/%D5%84%D5%A1%D5%AF%D5%A1%D6%80_%D4%B5%D5%AF%D5%B4%D5%A1%D5%AC%D5%B5%D5%A1%D5%B6"
    }
  ],
  yesayan: [
    {
      name: "Հայերեն Վիքիպեդիա · Զապել Եսայան",
      url: "https://hy.wikipedia.org/wiki/%D4%B6%D5%A1%D5%BA%D5%A5%D5%AC_%D4%B5%D5%BD%D5%A1%D5%B5%D5%A1%D5%B6"
    }
  ],
  zakaryan: [
    {
      name: "Հայերեն Վիքիպեդիա · Լուսինե Զաքարյան",
      url: "https://hy.wikipedia.org/wiki/%D4%BC%D5%B8%D6%82%D5%BD%D5%AB%D5%B6%D5%A5_%D4%B6%D5%A1%D6%84%D5%A1%D6%80%D5%B5%D5%A1%D5%B6"
    }
  ],
  zoryan: [
    {
      name: "Հայերեն Վիքիպեդիա · Ստեփան Զորյան (գրող)",
      url: "https://hy.wikipedia.org/wiki/%D5%8D%D5%BF%D5%A5%D6%83%D5%A1%D5%B6_%D4%B6%D5%B8%D6%80%D5%B5%D5%A1%D5%B6_%28%D5%A3%D6%80%D5%B8%D5%B2%29"
    }
  ]
}
