export const factCategories = [
  {
    "id": "space",
    "name": "Տիեզերք",
    "symbol": "🌌"
  },
  {
    "id": "planets",
    "name": "Մոլորակներ",
    "symbol": "🪐"
  },
  {
    "id": "animals",
    "name": "Կենդանիներ",
    "symbol": "🐙"
  },
  {
    "id": "oceans",
    "name": "Օվկիանոսներ",
    "symbol": "🌊"
  },
  {
    "id": "plants",
    "name": "Բույսեր",
    "symbol": "🌿"
  },
  {
    "id": "insects",
    "name": "Միջատներ",
    "symbol": "🦋"
  },
  {
    "id": "body",
    "name": "Մարդու մարմին",
    "symbol": "🫀"
  },
  {
    "id": "genetics",
    "name": "Գենետիկա",
    "symbol": "🧬"
  },
  {
    "id": "geology",
    "name": "Երկիր և ապարներ",
    "symbol": "🌍"
  },
  {
    "id": "volcanoes",
    "name": "Հրաբուխներ",
    "symbol": "🌋"
  },
  {
    "id": "weather",
    "name": "Եղանակ",
    "symbol": "🌦️"
  },
  {
    "id": "water",
    "name": "Ջրի աշխարհ",
    "symbol": "💧"
  },
  {
    "id": "physics",
    "name": "Ֆիզիկա",
    "symbol": "⚛️"
  },
  {
    "id": "chemistry",
    "name": "Քիմիա",
    "symbol": "🧪"
  },
  {
    "id": "technology",
    "name": "Տեխնոլոգիա",
    "symbol": "💻"
  },
  {
    "id": "history",
    "name": "Պատմություն",
    "symbol": "🏺"
  },
  {
    "id": "art",
    "name": "Արվեստ",
    "symbol": "🎨"
  },
  {
    "id": "music",
    "name": "Երաժշտություն",
    "symbol": "🎵"
  },
  {
    "id": "language",
    "name": "Լեզու և գիր",
    "symbol": "📚"
  },
  {
    "id": "armenia",
    "name": "Հայկական մշակույթ",
    "symbol": "֎"
  },
  { id: 'geography', name: 'Աշխարհագրություն', symbol: '🌍' },
  { id: 'mathematics', name: 'Մաթեմատիկա', symbol: '📐' },
  { id: 'cinema', name: 'Կինո', symbol: '🎬' },
  { id: 'fossils', name: 'Հնաշխարհ', symbol: '🦕' },
  { id: 'people', name: 'Հայտնի մարդիկ', symbol: '👤' },
  { id: 'life', name: 'Կենդանի աշխարհ', symbol: '🌱' },
  { id: 'sport', name: 'Սպորտ', symbol: '🏅' },
  { id: 'literature', name: 'Գրականություն', symbol: '📖' }
] as const

export type FactCategoryId = typeof factCategories[number]['id']
export interface InterestingFact {
  id: string
  category: FactCategoryId
  title: string
  text: string
  image?: string
  source: { name: string; url: string }
}

export const facts: InterestingFact[] = [
  {
    "id": "fact-space-1",
    "category": "space",
    "title": "Լուսինը պտտվում է հենց այնքան արագ, որ միշտ նույն երեսը տեսնենք",
    "text": "Իր առանցքի շուրջ մեկ պտույտի ընթացքում Լուսինը մեկ շրջան է կատարում Երկրի շուրջ։ Այդ համընկնման շնորհիվ է, որ գրեթե միշտ նույն կողմն ենք տեսնում։",
    "source": {
      "url": "https://science.nasa.gov/moon/facts/",
      "name": "NASA"
    },
    "image": "/images/facts/moon.jpg"
  },
  {
    "id": "fact-space-2",
    "category": "space",
    "title": "Լուսինը մարդու կյանքի ընթացքում մի քանի մետր հեռանում է մեզնից",
    "text": "Տարեկան մոտ 3,8 սանտիմետր արագությամբ հեռանալը 80 տարում մոտ երեք մետր է կազմում։ Դա կարելի է չափել Լուսնի վրա թողած անդրադարձիչներով։",
    "source": {
      "url": "https://science.nasa.gov/moon/facts/",
      "name": "NASA"
    }
  },
  {
    "id": "fact-space-3",
    "category": "space",
    "title": "Լուսնի շուրջն էլ գազային թաղանթ կա",
    "text": "Լուսնի էկզոսֆերան այնքան նոսր է, որ մասնիկները մեծ տարածություն են անցնում՝ գրեթե չբախվելով իրար։ Այդ թաղանթը շնչելու համար բավարար օդ չունի։",
    "source": {
      "url": "https://science.nasa.gov/moon/facts/",
      "name": "NASA"
    }
  },
  {
    "id": "fact-space-4",
    "category": "space",
    "title": "Լուսնի ցնցումները գրանցվել են հենց Լուսնի վրա",
    "text": "«Ապոլոն» առաքելությունների մասնակիցները մակերևույթին սեյսմաչափեր տեղադրեցին։ Դրանք գրանցեցին նաև Լուսնի խորքում առաջացած ցնցումներ։",
    "source": {
      "url": "https://science.nasa.gov/moon/facts/",
      "name": "NASA"
    }
  },
  {
    "id": "fact-space-5",
    "category": "space",
    "title": "Արեգակնային համակարգում միայն չորս արբանյակ է Լուսնից մեծ",
    "text": "Երկրի միակ բնական արբանյակն իր տրամագծով հինգերորդն է։ Նրանից մեծ չորսից երեքը պտտվում են Յուպիտերի շուրջ, մեկը՝ Սատուրնի։",
    "source": {
      "url": "https://science.nasa.gov/moon/facts/",
      "name": "NASA"
    }
  },
  {
    "id": "f2",
    "category": "planets",
    "title": "Վեներան տարին ավարտում է՝ դեռ մեկ լրիվ պտույտ չարած",
    "text": "Արեգակի շուրջ մեկ շրջան կատարելուն Վեներային բավական է մոտ 225 երկրային օր։ Սեփական առանցքի շուրջ մեկ պտույտին պետք է մոտ 243 օր։",
    "source": {
      "url": "https://science.nasa.gov/venus/venus-facts/",
      "name": "NASA"
    },
    "image": "/images/facts/venus.jpg"
  },
  {
    "id": "fact-planets-2",
    "category": "planets",
    "title": "Վեներան Մերկուրիից շոգ է, թեև Արեգակից ավելի հեռու է",
    "text": "Ածխաթթու գազով հարուստ խիտ մթնոլորտը պահում է ջերմությունը։ Մակերևույթի միջին ջերմաստիճանը մոտ 465 °C է՝ բավական բարձր կապարը հալեցնելու համար։",
    "source": {
      "url": "https://science.nasa.gov/venus/venus-facts/",
      "name": "NASA"
    }
  },
  {
    "id": "fact-planets-3",
    "category": "planets",
    "title": "Վեներայի վրա Արեգակը ծագում է արևմուտքից",
    "text": "Վեներան իր առանցքի շուրջ պտտվում է Երկրի հակառակ ուղղությամբ։ Եթե խիտ ամպերը չխանգարեին, Արեգակին կտեսնեինք արևելքում մայր մտնելիս։",
    "source": {
      "url": "https://science.nasa.gov/venus/venus-facts/",
      "name": "NASA"
    }
  },
  {
    "id": "fact-planets-4",
    "category": "planets",
    "title": "Ձեռագիրն ընթերցելիս արված սխալը դարձավ աստերոիդի անուն",
    "text": "Մանկական պաստառի հեղինակը Վեներային ուղեկցող աստերոիդի «2002 VE» նշումը կարդաց «Zoozve»։ 2024-ին այդ անսովոր անունը պաշտոնապես տրվեց աստերոիդին։",
    "source": {
      "name": "NASA",
      "url": "https://science.nasa.gov/venus/venus-facts/"
    }
  },
  {
    "id": "f3",
    "category": "planets",
    "title": "Սատուրնի նյութի միջին խտությունն ավելի փոքր է, քան ջրինը",
    "text": "Եթե Սատուրնի ամբողջ զանգվածը հավասարաչափ բաշխվեր նրա ծավալում, մեկ լիտրին բաժին կընկներ մոտ 690 գրամ։ Մեկ լիտր ջուրը կշռում է մոտ մեկ կիլոգրամ։",
    "source": {
      "url": "https://science.nasa.gov/saturn/facts/",
      "name": "NASA"
    },
    "image": "/images/facts/saturn.jpg"
  },
  {
    "id": "f1",
    "category": "animals",
    "title": "Ութոտնուկի երեք սրտերից երկուսը միայն խռիկների համար են",
    "text": "Երկուսը արյուն են մղում դեպի խռիկները, որտեղ այն թթվածին է ստանում։ Երրորդն այդ արյունը հասցնում է մարմնի մնացած մասերին։",
    "source": {
      "url": "https://www.nhm.ac.uk/discover/octopuses-keep-surprising-us-here-are-eight-examples-how.html",
      "name": "Բնագիտության թանգարան, Լոնդոն"
    },
    "image": "/images/facts/octopus.jpg"
  },
  {
    "id": "fact-animals-2",
    "category": "animals",
    "title": "Ութոտնուկի կապույտ արյան գաղտնիքը պղինձն է",
    "text": "Թթվածինը տեղափոխող հեմոցիանին սպիտակուցը պղինձ է պարունակում։ Թթվածնին միանալիս այն կապույտ երանգ է ստանում։",
    "source": {
      "url": "https://www.nhm.ac.uk/discover/octopuses-keep-surprising-us-here-are-eight-examples-how.html",
      "name": "Բնագիտության թանգարան, Լոնդոն"
    }
  },
  {
    "id": "fact-animals-3",
    "category": "animals",
    "title": "Ութոտնուկի նեյրոնների մեծ մասը թևերում է",
    "text": "Թևերը կարող են տեղում մշակել հպման մասին տեղեկությունների մի մասը։ Ամեն մանր շարժման համար գլխուղեղի առանձին հրահանգի կարիք չկա։",
    "source": {
      "url": "https://www.nhm.ac.uk/discover/octopuses-keep-surprising-us-here-are-eight-examples-how.html",
      "name": "Բնագիտության թանգարան, Լոնդոն"
    }
  },
  {
    "id": "fact-animals-4",
    "category": "animals",
    "title": "Կոկոսի երկու կեսը կարող է դառնալ ութոտնուկի շարժական տունը",
    "text": "Հետազոտողները տեսել են, թե ինչպես է ութոտնուկը ծովի հատակով կեղևներ տեղափոխում, ապա դրանք իր շուրջը հավաքում որպես թաքստոց։",
    "source": {
      "url": "https://www.nhm.ac.uk/discover/octopuses-keep-surprising-us-here-are-eight-examples-how.html",
      "name": "Բնագիտության թանգարան, Լոնդոն"
    }
  },
  {
    "id": "fact-animals-5",
    "category": "animals",
    "title": "Ութոտնուկի մաշկի գունավոր կետերը կարող են մեծանալ",
    "text": "Գունանյութ պարունակող փոքրիկ պարկիկների շուրջ մկաններ կան։ Կծկվելիս դրանք ձգում են պարկիկները, և մաշկին նոր նախշ է հայտնվում։",
    "source": {
      "url": "https://www.nhm.ac.uk/discover/octopuses-keep-surprising-us-here-are-eight-examples-how.html",
      "name": "Բնագիտության թանգարան, Լոնդոն"
    }
  },
  {
    "id": "fact-oceans-1",
    "category": "oceans",
    "title": "Օվկիանոսի աղի մի մասն իր ճանապարհն սկսել է լեռներում",
    "text": "Անձրևաջուրը դանդաղ քայքայում է ցամաքի ապարները։ Գետերը լուծված հանքային նյութերը տանում են ծով, որտեղ ջուրը գոլորշիանում է, իսկ աղերի մի մասը մնում։",
    "source": {
      "url": "https://oceanservice.noaa.gov/facts/whysalty.html",
      "name": "NOAA"
    }
  },
  {
    "id": "fact-oceans-2",
    "category": "oceans",
    "title": "Օվկիանոսի ջուրն անցնում է նաև ծովի հատակի ներսով",
    "text": "Այն թափանցում է ապարների ճեղքեր, տաքանում ու փոխազդում հանքանյութերի հետ։ Ստորջրյա տաք աղբյուրներից դուրս եկող ջուրն արդեն այլ քիմիական կազմ ունի։",
    "source": {
      "url": "https://oceanservice.noaa.gov/facts/whysalty.html",
      "name": "NOAA"
    }
  },
  {
    "id": "fact-oceans-3",
    "category": "oceans",
    "title": "Երկրի ջուրը 100 բաժակով պատկերելու դեպքում մոտ 97-ը օվկիանոսին կբաժին ընկներ",
    "text": "Մնացած մոտ երեք բաժակի մեջ պիտի տեղավորվեին նաև սառցադաշտերը, ստորգետնյա ջրերը, լճերը, գետերն ու ամպերի ջուրը։",
    "source": {
      "url": "https://oceanservice.noaa.gov/facts/oceanwater.html",
      "name": "NOAA"
    }
  },
  {
    "id": "fact-oceans-4",
    "category": "oceans",
    "title": "Տասը մետր ջուրը ճնշում է գրեթե այնքան, որքան ամբողջ մթնոլորտը",
    "text": "Ծովի մակերևույթին արդեն գործում է մթնոլորտի ճնշումը։ Յուրաքանչյուր մոտ 10 մետր խորանալիս ջուրը դրան ավելացնում է ևս մեկ մթնոլորտ։",
    "source": {
      "url": "https://oceanservice.noaa.gov/facts/pressure.html",
      "name": "NOAA"
    }
  },
  {
    "id": "fact-oceans-5",
    "category": "oceans",
    "title": "Մարջանի գույնը հաճախ գալիս է նրա ներսում ապրող ջրիմուռներից",
    "text": "Մարջանի հյուսվածքներում ապրող մանր ջրիմուռները լույսի օգնությամբ սնունդ են պատրաստում։ Դրա մի մասը ստանում է նաև մարջանը։",
    "source": {
      "url": "https://oceanservice.noaa.gov/facts/coral.html",
      "name": "NOAA"
    },
    "image": "/images/facts/coral.jpg"
  },
  {
    "id": "fact-plants-1",
    "category": "plants",
    "title": "Քամով փոշոտվող բույսերի ծաղիկները հաճախ աննկատ են",
    "text": "Նրանց պետք չէ վառ գույներով գրավել միջատներին։ Թեթև ծաղկափոշին օդի հոսանքով է հասնում մեկ այլ ծաղկի։",
    "source": {
      "name": "USDA",
      "url": "https://www.fs.usda.gov/wildflowers/pollinators/documents/simpletruthbrochure.pdf#page=2"
    }
  },
  {
    "id": "fact-plants-2",
    "category": "plants",
    "title": "Ծաղկափոշին կարող է ջրով ճանապարհորդել",
    "text": "Որոշ ջրային բույսերի ծաղկափոշին տեղափոխվում է հոսանքով։ Այդպես բույսը կարող է փոշոտվել նույնիսկ ջրի տակ։",
    "source": {
      "name": "USDA",
      "url": "https://www.fs.usda.gov/wildflowers/pollinators/documents/simpletruthbrochure.pdf#page=2"
    }
  },
  {
    "id": "fact-plants-3",
    "category": "plants",
    "title": "Մեկ ծաղիկը կարող է իր իսկ ծաղկափոշին ընդունել",
    "text": "Ինքնափոշոտման դեպքում փոշին առէջից հասնում է նույն ծաղկի վարսանդին կամ նույն բույսի մեկ այլ ծաղկին։",
    "source": {
      "name": "Օրեգոնի պետական համալսարան",
      "url": "https://extension.oregonstate.edu/catalog/em-9900-reproductive-plant-parts"
    }
  },
  {
    "id": "fact-plants-4",
    "category": "plants",
    "title": "Ծաղկափոշին հենց սերմը չէ",
    "text": "Ծաղկափոշու հատիկը վարսանդի վրա ծլելիս խողովակ է առաջացնում։ Բեղմնավորումից հետո սերմն առաջանում է ծաղկի ներսի սերմնաբողբոջից։",
    "source": {
      "name": "Օրեգոնի պետական համալսարան",
      "url": "https://extension.oregonstate.edu/catalog/em-9900-reproductive-plant-parts"
    }
  },
  {
    "id": "fact-plants-5",
    "category": "plants",
    "title": "Չղջիկի մորթին կարող է մի ծաղկից մյուսը ծաղկափոշի հասցնել",
    "text": "Գիշերը նեկտարով սնվող չղջիկները գլուխը մտցնում են ծաղկի մեջ։ Դեմքին կպած ծաղկափոշու մի մասը մնում է հաջորդ ծաղկին։",
    "source": {
      "name": "ԱՄՆ ազգային պարկերի ծառայություն",
      "url": "https://www.nps.gov/articles/lesser-long-nose-bat.htm"
    }
  },
  {
    "id": "fact-insects-1",
    "category": "insects",
    "title": "Ծաղկի վրա նստած միջատը երբեմն այնտեղ է գիշերում",
    "text": "Ծաղիկը միջատի համար կարող է լինել և՛ սննդի աղբյուր, և՛ թաքստոց։ Մի ծաղկից մյուսը տեղափոխվելիս միջատն իր հետ տանում է նաև ծաղկափոշի։",
    "source": {
      "name": "USDA",
      "url": "https://www.fs.usda.gov/wildflowers/pollinators/documents/simpletruthbrochure.pdf#page=3"
    }
  },
  {
    "id": "fact-insects-2",
    "category": "insects",
    "title": "Որոշ ծաղիկներ բույրն ուժեղացնում են մութն ընկնելուն պես",
    "text": "Գիշերային թիթեռներն ակտիվ են հենց այդ ժամերին։ Մթության մեջ նրանց գրավում են ուժեղ բույրն ու բաց գույնի ծաղկաթերթերը։",
    "source": {
      "name": "USDA",
      "url": "https://www.fs.usda.gov/wildflowers/pollinators/documents/simpletruthbrochure.pdf#page=3"
    }
  },
  {
    "id": "fact-insects-3",
    "category": "insects",
    "title": "Շոկոլադի պատմությունը սկսվում է մի շատ փոքր ճանճից",
    "text": "Կակաոյի փոքրիկ ծաղիկների փոշոտողներից են մանր մժեղները։ Փոշոտված ծաղկից կարող է պտուղ գոյանալ, որի սերմերից էլ ստանում են շոկոլադը։",
    "source": {
      "name": "Քյուի թագավորական բուսաբանական այգիներ",
      "url": "https://www.kew.org/read-and-watch/chocolate-cacao-kew-gardens"
    }
  },
  {
    "id": "fact-insects-4",
    "category": "insects",
    "title": "Մագնոլիայի մեծ ծաղիկները բզեզների հյուրասեղանն են",
    "text": "Որոշ մագնոլիաների ծաղիկներում բզեզները սնվում են ծաղկափոշով։ Կերակուր փնտրելիս նրանք նաև փոշոտում են հաջորդ ծաղիկը։",
    "source": {
      "name": "USDA",
      "url": "https://research.fs.usda.gov/download/treesearch/42429.pdf#page=13"
    }
  },
  {
    "id": "fact-insects-5",
    "category": "insects",
    "title": "Փոշոտողների աշխատանքը կարելի է տեսնել նախաճաշի սեղանին",
    "text": "Խնձոր ուտելիս տեսնում ես նաև միջատի աշխատանքի արդյունքը։ Ծաղկի փոշոտումից հետո է, որ սերմերն ու դրանց շուրջ պտուղը սկսում են զարգանալ։",
    "source": {
      "url": "https://www.nps.gov/grsm/learn/nature/pollinators.htm",
      "name": "ԱՄՆ ազգային պարկերի ծառայություն"
    }
  },
  {
    "id": "fact-body-1",
    "category": "body",
    "title": "Հացի մարսումն սկսվում է առաջին պատառը կուլ տալուց առաջ",
    "text": "Բերանում հացը խառնվում է թքին։ Թքի ֆերմենտներից մեկն արդեն այդ պահին սկսում է քայքայել հացի օսլան։",
    "source": {
      "url": "https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works",
      "name": "NIH · NIDDK"
    }
  },
  {
    "id": "fact-body-2",
    "category": "body",
    "title": "Կուլ տված պատառը ստամոքս է հասնում մկանային ալիքով",
    "text": "Կերակրափողի մկանները պատառի հետևում կծկվում են, առջևում՝ թուլանում։ Կծկումների այս ալիքը կոչվում է գալարակծկանք։",
    "source": {
      "url": "https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works",
      "name": "NIH · NIDDK"
    }
  },
  {
    "id": "fact-body-3",
    "category": "body",
    "title": "Սննդանյութերի մեծ մասն արյան մեջ է անցնում ստամոքսից հետո",
    "text": "Ներծծման հիմնական տեղը բարակ աղիքն է։ Այստեղ քայքայված սննդանյութերի մի մասն անցնում է արյան մեջ, մյուս մասը՝ ավշային համակարգ։",
    "source": {
      "url": "https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works",
      "name": "NIH · NIDDK"
    }
  },
  {
    "id": "fact-body-4",
    "category": "body",
    "title": "Ճարպերը մարսելուն օգնում է մի օրգան, որի միջով սնունդը չի անցնում",
    "text": "Լյարդը լեղի է արտադրում։ Այն առանձին ծորանով հասնում է բարակ աղիք ու օգնում այնտեղ քայքայել ճարպերը։",
    "source": {
      "url": "https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works",
      "name": "NIH · NIDDK"
    }
  },
  {
    "id": "fact-body-5",
    "category": "body",
    "title": "Աղիքների մանրէները մասնակցում են K վիտամինի արտադրությանը",
    "text": "Հաստ աղիքում ապրող մանրէները վերամշակում են մարսումից հետո մնացած նյութերի մի մասը։ Այդ ընթացքում որոշ տեսակներ նաև վիտամիններ են արտադրում։",
    "source": {
      "url": "https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works",
      "name": "NIH · NIDDK"
    }
  },
  {
    "id": "fact-genetics-1",
    "category": "genetics",
    "title": "Մարդու ԴՆԹ-ի ամբողջ հաջորդականությունը կարելի է գրել ընդամենը չորս տառով",
    "text": "A, T, G և C տառերը նշանակում են չորս տարբեր հիմքեր։ Միլիարդավոր դիրքերում փոխվում է դրանց հերթականությունը։",
    "source": {
      "url": "https://www.genome.gov/about-genomics/fact-sheets/Deoxyribonucleic-Acid-Fact-Sheet",
      "name": "NIH · NHGRI"
    }
  },
  {
    "id": "fact-genetics-2",
    "category": "genetics",
    "title": "Մարդու բջջում ԴՆԹ-ի մի փոքր օղակ կա նաև միջուկից դուրս",
    "text": "Բջջին էներգիա մատակարարող միտոքոնդրիումներն ունեն իրենց փոքր, օղակաձև ԴՆԹ-ն։ Այն առանձնացված է միջուկի քրոմոսոմներից։",
    "source": {
      "url": "https://www.genome.gov/about-genomics/fact-sheets/Deoxyribonucleic-Acid-Fact-Sheet",
      "name": "NIH · NHGRI"
    }
  },
  {
    "id": "fact-genetics-3",
    "category": "genetics",
    "title": "ԴՆԹ-ի սանդուղքի մի կողմը հուշում է մյուսի հերթականությունը",
    "text": "Յուրաքանչյուր աստիճանի վրա A-ն զույգ է կազմում T-ի հետ, իսկ G-ն՝ C-ի։ Մի շղթայի հաջորդականությունն իմանալով՝ կարելի է վերականգնել մյուսը։",
    "source": {
      "url": "https://www.genome.gov/about-genomics/fact-sheets/Deoxyribonucleic-Acid-Fact-Sheet",
      "name": "NIH · NHGRI"
    },
    "image": "/images/facts/dna.jpg"
  },
  {
    "id": "fact-genetics-4",
    "category": "genetics",
    "title": "Մարդու ԴՆԹ-ն վայրկյանում մեկ տառ կարդալու դեպքում մոտ 95 տարի կպահանջվեր",
    "text": "Մարդու գենոմի մեկ հավաքածուում մոտ երեք միլիարդ զույգ հիմք կա։ Եթե ամեն վայրկյան մեկ զույգ նշենք իր տառով, ստիպված կլինենք գրեթե մի դար կարդալ՝ առանց գիշերային դադարի։",
    "source": {
      "url": "https://www.genome.gov/about-genomics/fact-sheets/Deoxyribonucleic-Acid-Fact-Sheet",
      "name": "NIH · NHGRI"
    }
  },
  {
    "id": "fact-genetics-5",
    "category": "genetics",
    "title": "Մոտ երկու մետր ԴՆԹ-ն տեղավորվում է աչքով անտեսանելի միջուկում",
    "text": "Մարդու սովորական կորիզավոր բջջի ԴՆԹ-ն փաթաթվում է սպիտակուցների շուրջ։ Այդ կառուցվածքներն էլ իրենց հերթին ծալվում ու խտանում են։",
    "source": {
      "url": "https://www.genome.gov/about-genomics/fact-sheets/Deoxyribonucleic-Acid-Fact-Sheet",
      "name": "NIH · NHGRI"
    }
  },
  {
    "id": "fact-geology-1",
    "category": "geology",
    "title": "Նույն սալի վրա կարող են լինել և՛ մայրցամաք, և՛ օվկիանոսի հատակ",
    "text": "Տեկտոնական սալերի սահմանները հաճախ անցնում են օվկիանոսի խորքով։ Ափամերձ գիծը միշտ չէ, որ համընկնում է սալի եզրին։",
    "source": {
      "name": "USGS",
      "url": "https://pubs.usgs.gov/gip/dynamic/understanding.html"
    }
  },
  {
    "id": "fact-geology-2",
    "category": "geology",
    "title": "Ատլանտյան օվկիանոսը տարեցտարի լայնանում է",
    "text": "Օվկիանոսի միջնամասում սալերը հեռանում են միմյանցից, և բացված տարածքում նոր երկրակեղև է գոյանում։",
    "source": {
      "name": "USGS",
      "url": "https://pubs.usgs.gov/gip/dynamic/understanding.html"
    }
  },
  {
    "id": "fact-geology-3",
    "category": "geology",
    "title": "Հիմալայները դեռ բարձրանում են",
    "text": "Հնդկական սալի շարժումը դեպի Եվրասիա շարունակվում է։ Երկրակեղևը սեղմվում և հաստանում է, մինչ հողմահարումը քայքայում է լեռնագագաթները։",
    "source": {
      "name": "USGS",
      "url": "https://pubs.usgs.gov/gip/dynamic/understanding.html"
    }
  },
  {
    "id": "fact-geology-4",
    "category": "geology",
    "title": "Նոր օվկիանոսային հատակ է ծնվում ստորջրյա լեռնաշղթաների երկայնքով",
    "text": "Սալերի միջև բացվող ճեղքերում մագման բարձրանում է, սառչում ու պնդանում։ Այդպես օվկիանոսի հատակին նոր ապար է ավելանում։",
    "source": {
      "name": "USGS",
      "url": "https://pubs.usgs.gov/gip/dynamic/understanding.html"
    }
  },
  {
    "id": "fact-geology-5",
    "category": "geology",
    "title": "Երկու սալ կարող են անցնել կողք կողքի՝ առանց նոր կեղև ստեղծելու",
    "text": "Կալիֆոռնիայի Սան Անդրեասի խզվածքի երկայնքով սալերը հիմնականում սահում են իրար կողքով։ Շարժման ընթացքում դրանց եզրերը երբեմն կպչում են իրար։",
    "source": {
      "name": "USGS",
      "url": "https://pubs.usgs.gov/gip/dynamic/understanding.html"
    }
  },
  {
    "id": "fact-volcanoes-1",
    "category": "volcanoes",
    "title": "Նույն հալույթի անունը փոխվում է մակերևույթ հասնելուն պես",
    "text": "Երկրի ընդերքում հալված ապարը մագմա է կոչվում։ Երբ այն դուրս է հոսում հրաբխի բացվածքից, արդեն լավա է։",
    "source": {
      "url": "https://www.usgs.gov/programs/VHP/about-volcanoes",
      "name": "ԱՄՆ երկրաբանական ծառայություն"
    },
    "image": "/images/facts/lava.jpg"
  },
  {
    "id": "fact-volcanoes-2",
    "category": "volcanoes",
    "title": "Հալված ապարի մեջ կարող են լողալ պինդ բյուրեղներ",
    "text": "Մագմայի տարբեր բաղադրիչները տարբեր ջերմաստիճաններում են պնդանում։ Դեռ հոսող հալույթում արդեն կարող են բյուրեղներ լինել։",
    "source": {
      "url": "https://www.usgs.gov/programs/VHP/about-volcanoes",
      "name": "ԱՄՆ երկրաբանական ծառայություն"
    }
  },
  {
    "id": "fact-volcanoes-3",
    "category": "volcanoes",
    "title": "Հրաբխային մոխրի մեջ ապակու մանր բեկորներ կան",
    "text": "Ժայթքելիս ապարն ու հալույթը կարող են փշրվել մանր հատիկների։ Արագ սառած հալույթի մի մասը դառնում է հրաբխային ապակի։",
    "source": {
      "name": "USGS",
      "url": "https://volcano.wr.usgs.gov/volcanic_ash/ash.html"
    }
  },
  {
    "id": "fact-volcanoes-4",
    "category": "volcanoes",
    "title": "Լավան կարող է ժայթքել առանց մեծ պայթյունի",
    "text": "Հոսուն մագմայից գազերը երբեմն հեշտությամբ դուրս են գալիս։ Այդ ժամանակ լավան կարող է համեմատաբար հանգիստ հոսել հրաբխի լանջով։",
    "source": {
      "url": "https://www.usgs.gov/programs/VHP/about-volcanoes",
      "name": "ԱՄՆ երկրաբանական ծառայություն"
    }
  },
  {
    "id": "fact-volcanoes-5",
    "category": "volcanoes",
    "title": "Հրաբխից հազարավոր կիլոմետրեր հեռու էլ մոխիր կարող է տեղալ",
    "text": "Խոշոր բեկորներն ընկնում են հրաբխի մոտ, իսկ մոխրի մանրագույն հատիկները բարձրության վրա քամուն են հանձնվում ու երկար մնում օդում։",
    "source": {
      "name": "USGS",
      "url": "https://pubs.usgs.gov/fs/fs027-00/"
    }
  },
  {
    "id": "fact-weather-1",
    "category": "weather",
    "title": "Թաց հագուստը չորանում է եռման ջերմաստիճանից շատ ցածր պայմաններում",
    "text": "Նույնիսկ սենյակային ջերմաստիճանում ջրի մակերևույթի որոշ մոլեկուլներ բավականաչափ էներգիա ունեն օդ անցնելու համար։",
    "source": {
      "name": "USGS",
      "url": "https://www.usgs.gov/water-science-school/science/evaporation-and-water-cycle"
    }
  },
  {
    "id": "fact-weather-2",
    "category": "weather",
    "title": "Բաժակի արտաքին կաթիլները կարող են սենյակի օդից գալ",
    "text": "Սառը պատին դիպչող օդը սառչում է։ Երբ այն բավականաչափ սառի, ներսում եղած ջրային գոլորշու մի մասը կդառնա հեղուկ կաթիլներ։",
    "source": {
      "name": "USGS",
      "url": "https://www.usgs.gov/water-science-school/science/condensation-and-water-cycle"
    }
  },
  {
    "id": "fact-weather-3",
    "category": "weather",
    "title": "Մի ամպի կաթիլները կարող են մյուսների հաշվին մեծանալ",
    "text": "Փոքր կաթիլները օդի հոսանքներով շարժվելիս բախվում ու միանում են։ Բավական ծանրանալուց հետո դրանք արդեն կարող են անձրևի կաթիլների պես ցած ընկնել։",
    "source": {
      "name": "USGS",
      "url": "https://www.usgs.gov/water-science-school/science/precipitation-and-water-cycle"
    }
  },
  {
    "id": "fact-weather-4",
    "category": "weather",
    "title": "Անտառը ջուր է արձակում նույնիսկ այն ժամանակ, երբ չոր է թվում",
    "text": "Արմատներով կլանված ջրի մեծ մասը տերևների մանր անցքերով գոլորշու տեսքով վերադառնում է օդ։ Այս երևույթն անվանում են տրանսպիրացիա։",
    "source": {
      "name": "USGS",
      "url": "https://www.usgs.gov/water-science-school/science/evapotranspiration-and-water-cycle"
    }
  },
  {
    "id": "fact-weather-5",
    "category": "water",
    "title": "Հորից այսօր հանած ջուրը կարող է հազարավոր տարիներ առաջ տեղացած լինել",
    "text": "Անձրևաջրի մի մասը ներծծվում է հողի մեջ ու հասնում խորը շերտերին։ Այնտեղ ջուրը երբեմն այնքան դանդաղ է շարժվում, որ գետնի տակ անցկացնում է հազարամյակներ։",
    "source": {
      "name": "USGS",
      "url": "https://www.usgs.gov/water-science-school/science/groundwater-storage-and-water-cycle"
    }
  },
  {
    "id": "fact-water-1",
    "category": "water",
    "title": "Լճի սառցե կափարիչի տակ ջուրը կարող է հեղուկ մնալ",
    "text": "Սառույցը պակաս խիտ է, քան հեղուկ ջուրը։ Մակերևույթին լողացող շերտը դանդաղեցնում է տակի ջրի ջերմության կորուստը։",
    "source": {
      "url": "https://www.usgs.gov/water-science-school/science/water-density",
      "name": "ԱՄՆ երկրաբանական ծառայություն"
    },
    "image": "/images/facts/ice.jpg"
  },
  {
    "id": "fact-water-2",
    "category": "water",
    "title": "Չորս աստիճանի ջուրը կարող է սուզվել ավելի սառը ջրի տակ",
    "text": "Սովորական ճնշման պայմաններում քաղցրահամ ջուրն առավել խիտ է մոտ 4 °C-ում։ Հետագա սառեցման ընթացքում նրա խտությունն արդեն փոքրանում է։",
    "source": {
      "url": "https://www.usgs.gov/water-science-school/science/water-density",
      "name": "ԱՄՆ երկրաբանական ծառայություն"
    }
  },
  {
    "id": "fact-water-3",
    "category": "water",
    "title": "Մեկ լիտր ջուրը սառույց դառնալիս մեկ լիտրանոց տեղում չի տեղավորվի",
    "text": "Սառչելիս մոլեկուլները դասավորվում են ավելի բաց կառուցվածքով։ Նույն զանգվածով ջրի ծավալն աճում է մոտ 9 տոկոսով։",
    "source": {
      "url": "https://www.usgs.gov/water-science-school/science/water-density",
      "name": "ԱՄՆ երկրաբանական ծառայություն"
    }
  },
  {
    "id": "fact-water-4",
    "category": "water",
    "title": "Նույն մարդուն ծովաջուրը սովորաբար ավելի հեշտ է պահում մակերևույթին",
    "text": "Լուծված աղերը բարձրացնում են ջրի խտությունը։ Մարմնի նույն ծավալն ընկղմելիս այն ավելի մեծ զանգվածով ջուր է դուրս մղում։",
    "source": {
      "url": "https://www.usgs.gov/water-science-school/science/water-density",
      "name": "ԱՄՆ երկրաբանական ծառայություն"
    }
  },
  {
    "id": "fact-water-5",
    "category": "water",
    "title": "Նույն ծավալի տաք ու սառը ջուրը կարող են տարբեր զանգված ունենալ",
    "text": "Միևնույն բաժակի մեջ 4 °C ջրի մոլեկուլներն ավելի խիտ են դասավորված, քան 40 °C ջրինը։ Կշեռքը կարող է ցույց տալ տարբերությունը։",
    "source": {
      "url": "https://www.usgs.gov/water-science-school/science/water-density",
      "name": "ԱՄՆ երկրաբանական ծառայություն"
    }
  },
  {
    "id": "fact-physics-1",
    "category": "physics",
    "title": "Աչքը տեսնում է էլեկտրամագնիսական ալիքների մի նեղ շերտ",
    "text": "Մոտ 400-ից 700 նանոմետր երկարությամբ ալիքների մեջ տեղավորվում է մեզ տեսանելի գույների ամբողջ շարքը՝ մանուշակագույնից մինչև կարմիր։",
    "source": {
      "name": "NASA",
      "url": "https://science.nasa.gov/ems/01_intro/"
    }
  },
  {
    "id": "fact-physics-2",
    "category": "physics",
    "title": "Ռադիոազդանշանն ու լույսը դատարկ տարածությունում միաժամանակ տեղ կհասնեն",
    "text": "Եթե նույն վայրից նույն պահին արձակվեն կարճ ռադիոազդանշան և լույսի բռնկում, վակուումում դրանք կտարածվեն նույն արագությամբ։",
    "source": {
      "name": "NASA",
      "url": "https://science.nasa.gov/ems/01_intro/"
    }
  },
  {
    "id": "fact-physics-3",
    "category": "physics",
    "title": "Սենյակում լույսն անջատելուց հետո էլ մարդը ճառագայթում է",
    "text": "Մարմնի ջերմաստիճանի պատճառով մենք արձակում ենք ինֆրակարմիր ճառագայթում։ Ջերմային տեսախցիկը կարող է այն պատկերի վերածել մթության մեջ։",
    "source": {
      "name": "NASA",
      "url": "https://science.nasa.gov/ems/01_intro/"
    }
  },
  {
    "id": "fact-physics-4",
    "category": "physics",
    "title": "Ռենտգենյան ճառագայթն ու կարմիր լույսը նույն տեսակի ալիքներ են",
    "text": "Երկուսն էլ էլեկտրամագնիսական ալիքներ են։ Ռենտգենյան ալիքը հազարավոր անգամ ավելի կարճ կարող է լինել, իսկ դրա ֆոտոնը՝ ավելի մեծ էներգիա ունենալ։",
    "source": {
      "name": "NASA",
      "url": "https://science.nasa.gov/ems/01_intro/"
    }
  },
  {
    "id": "fact-physics-5",
    "category": "physics",
    "title": "Մանուշակագույն լույսի մեկ ֆոտոնն ավելի շատ էներգիա ունի, քան կարմիրինը",
    "text": "Մանուշակագույնի ալիքն ավելի կարճ է, իսկ հաճախականությունը՝ բարձր։ Հենց հաճախականությամբ է որոշվում առանձին ֆոտոնի էներգիան։",
    "source": {
      "name": "NASA",
      "url": "https://science.nasa.gov/ems/01_intro/"
    }
  },
  {
    "id": "fact-chemistry-1",
    "category": "chemistry",
    "title": "Բացասական լիցքեր կան նույնիսկ էլեկտրաչեզոք առարկայում",
    "text": "Ատոմի էլեկտրոնները բացասական լիցք ունեն։ Չեզոք նյութում դրանց գումարային լիցքը հավասարակշռում են միջուկների դրական լիցքերը։",
    "source": {
      "url": "https://www.energy.gov/science/doe-explainselectrons",
      "name": "ԱՄՆ էներգետիկայի նախարարություն"
    }
  },
  {
    "id": "fact-chemistry-2",
    "category": "chemistry",
    "title": "Պրոտոնն էլեկտրոնից շատ ավելի ծանր է, բայց նրանց լիցքերը չափով հավասար են",
    "text": "Մեկ պրոտոնի դրական և մեկ էլեկտրոնի բացասական լիցքերն իրար չեզոքացնում են։ Դրա համար ջրածնի սովորական ատոմն ընդհանուր լիցք չունի։",
    "source": {
      "url": "https://www.energy.gov/science/doe-explainselectrons",
      "name": "ԱՄՆ էներգետիկայի նախարարություն"
    }
  },
  {
    "id": "fact-chemistry-3",
    "category": "chemistry",
    "title": "Մի մասնիկ կորցնելով՝ ատոմը կարող է դրական լիցք ստանալ",
    "text": "Էլեկտրոնը բացասական լիցք ունի։ Երբ չեզոք ատոմից մեկ էլեկտրոն է հեռանում, մեկ դրական լիցք մնում է առանց զույգի։",
    "source": {
      "url": "https://www.energy.gov/science/doe-explainselectrons",
      "name": "ԱՄՆ էներգետիկայի նախարարություն"
    }
  },
  {
    "id": "fact-chemistry-4",
    "category": "chemistry",
    "title": "Ատոմի գծագրի օղակներն էլեկտրոնների անցած ճանապարհները չեն",
    "text": "Էլեկտրոնի վիճակը նկարագրելիս կարելի է հաշվարկել, թե տարածության որ մասում այն գտնելու հավանականությունն է մեծ։ Այստեղից էլ «էլեկտրոնային ամպ» պատկերը։",
    "source": {
      "url": "https://www.energy.gov/science/doe-explainselectrons",
      "name": "ԱՄՆ էներգետիկայի նախարարություն"
    }
  },
  {
    "id": "fact-chemistry-5",
    "category": "chemistry",
    "title": "Ատոմը էներգիա կորցնելիս կարող է լույս արձակել",
    "text": "Երբ էլեկտրոնն անցնում է ավելի ցածր էներգիական վիճակի, տարբերությունը կարող է հեռանալ լույսի մեկ մասնիկի՝ ֆոտոնի տեսքով։",
    "source": {
      "url": "https://www.energy.gov/science/doe-explainselectrons",
      "name": "ԱՄՆ էներգետիկայի նախարարություն"
    }
  },
  {
    "id": "fact-technology-1",
    "category": "technology",
    "title": "Վեբը ծնվել է մասնիկների ֆիզիկայի լաբորատորիայում",
    "text": "1989-ին Թիմ Բերներս-Լին CERN-ում առաջարկեց տարբեր երկրներում աշխատող գիտնականների փաստաթղթերը կապել հղումներով։ Այդ մտքից էլ զարգացավ համաշխարհային սարդոստայնը։",
    "source": {
      "url": "https://home.cern/science/computing/the-birth-of-the-web",
      "name": "CERN"
    }
  },
  {
    "id": "fact-technology-2",
    "category": "technology",
    "title": "Աշխարհի առաջին կայքը բացատրում էր՝ ինչպես կայք ստեղծել",
    "text": "Առաջին էջերում կարելի էր կարդալ վեբի գաղափարի մասին, պարզել՝ ինչպես օգտվել զննարկիչից և ինչպես տեղադրել սեփական սերվերը։",
    "source": {
      "url": "https://home.cern/science/computing/the-birth-of-the-web",
      "name": "CERN"
    }
  },
  {
    "id": "fact-technology-3",
    "category": "technology",
    "title": "1993 թվականի ապրիլի 30-ին վեբի ծրագրակազմը հասանելի դարձավ բոլորին",
    "text": "CERN-ը ծրագրակազմը հանձնեց հանրային սեփականությանը։ Ցանկացած մարդ կարող էր այն անվճար օգտագործել ու զարգացնել։",
    "source": {
      "url": "https://home.cern/science/computing/the-birth-of-the-web",
      "name": "CERN"
    }
  },
  {
    "id": "fact-technology-4",
    "category": "technology",
    "title": "Առաջին վեբ զննարկիչով հնարավոր էր նաև էջեր գրել",
    "text": "Թիմ Բերներս-Լիի ստեղծած ծրագրում ընթերցելու և խմբագրելու գործիքները կողք կողքի էին։ Հենց զննարկիչում կարելի էր էջ ստեղծել ու հղումներ ավելացնել։",
    "source": {
      "url": "https://home.cern/world-wide-web-35/",
      "name": "CERN"
    }
  },
  {
    "id": "fact-technology-5",
    "category": "technology",
    "title": "Վեբի առաջին հասցեն մինչ օրս հնարավոր է բացել",
    "text": "2013 թվականին CERN-ը սկսեց վերականգնել առաջին կայքը։ Նրա պատմական էջերին կարելի է հասնել info.cern.ch հասցեով։",
    "source": {
      "url": "https://home.cern/science/computing/the-birth-of-the-web",
      "name": "CERN"
    }
  },
  {
    "id": "fact-history-1",
    "category": "history",
    "title": "Պապիրուսի թերթի մեջ կարելի է տեսնել բույսի ցողունը",
    "text": "Հին եգիպտացիները պապիրուսի ցողունի միջուկը բարակ շերտերի էին բաժանում։ Այդ շերտերն իրար կողքի շարելով ու սեղմելով՝ ստանում էին գրելու մակերես։",
    "source": {
      "name": "Մետրոպոլիտեն թանգարան",
      "url": "https://www.metmuseum.org/essays/papyrus-in-ancient-egypt"
    }
  },
  {
    "id": "fact-history-2",
    "category": "history",
    "title": "Պապիրուսի երեսն ու դարձերեսը մատնում է թելերի ուղղությունը",
    "text": "Վարպետները ցողունից ստացված երկու շերտերը դնում էին իրար ուղղահայաց։ Արդյունքում մի կողմի գծերը հորիզոնական էին, մյուսինը՝ ուղղահայաց։",
    "source": {
      "name": "Մետրոպոլիտեն թանգարան",
      "url": "https://www.metmuseum.org/essays/papyrus-in-ancient-egypt"
    }
  },
  {
    "id": "fact-history-3",
    "category": "history",
    "title": "Հին գրքի երկարությունը կարելի էր չափել բացելով այն",
    "text": "Պապիրուսի առանձին թերթերը եզրերով միացնում էին իրար ու փաթաթում։ Հաջորդ հատվածը կարդալու համար ընթերցողը բացում էր գալարի հերթական մասը։",
    "source": {
      "name": "Մետրոպոլիտեն թանգարան",
      "url": "https://www.metmuseum.org/essays/papyrus-in-ancient-egypt"
    }
  },
  {
    "id": "fact-history-4",
    "category": "history",
    "title": "Մագաղաթե էջը երբեմն պահպանում է կենդանու մազապարկերի հետքերը",
    "text": "Մագաղաթ պատրաստելիս մաշկը մաքրում, ձգում ու հարթեցնում էին։ Մազածածկ կողմում երբեմն մանր անցքեր էին մնում։",
    "source": {
      "name": "Վիրջինիայի համալսարան",
      "url": "https://guides.lib.virginia.edu/medievalmanuscript/production"
    }
  },
  {
    "id": "fact-history-5",
    "category": "history",
    "title": "Հին եգիպտական նամակը նաև իր ծրարն էր",
    "text": "Մետրոպոլիտեն թանգարանում պահվող պապիրուսե նամակի հասցեն գրված է դարձերեսին։ Թերթը ծալելիս հասցեն մնում էր դրսում, իսկ գրությունը՝ ներսում։",
    "source": {
      "url": "https://www.metmuseum.org/art/collection/search/544847",
      "name": "Մետրոպոլիտեն թանգարան"
    }
  },
  {
    "id": "fact-art-1",
    "category": "art",
    "title": "Հայկական թռչնագրում թևը կարող է տառի մի մասը լինել",
    "text": "Նկարիչը թռչնի վիզը, կտուցը կամ պոչը հարմարեցնում է տառի գծերին։ Նույն պատկերը կարելի է և՛ դիտել որպես թռչուն, և՛ կարդալ։",
    "source": {
      "url": "https://ich.unesco.org/en/RL/armenian-letter-art-and-its-cultural-expressions-01513",
      "name": "UNESCO"
    }
  },
  {
    "id": "fact-art-2",
    "category": "art",
    "title": "Հայկական տառ կարելի է կարդալ նաև գորգի վրա",
    "text": "Հայկական տառարվեստի ձևերը ձեռագրերից անցել են տարբեր նյութերի վրա։ Գորգագործը գրի կորություններն ու անկյունները կառուցում է թելերով։",
    "source": {
      "url": "https://ich.unesco.org/en/RL/armenian-letter-art-and-its-cultural-expressions-01513",
      "name": "UNESCO"
    }
  },
  {
    "id": "fact-art-3",
    "category": "art",
    "title": "Մեկ տառի մեջ կարող են թաքնվել մի քանի կենդանիներ",
    "text": "Կենդանագրում պատկերները միանում են՝ կազմելով մեկ նշան։ Ամբողջ տառը տեսնելու համար երբեմն պետք է հայացքը հեռացնել մանրամասներից։",
    "source": {
      "url": "https://ich.unesco.org/en/RL/armenian-letter-art-and-its-cultural-expressions-01513",
      "name": "UNESCO"
    }
  },
  {
    "id": "fact-art-4",
    "category": "art",
    "title": "Ինչպե՞ս է ոսկերիչը տառ գրում առանց թանաքի",
    "text": "Հայկական տառարվեստի կրողների թվում կան նաև ոսկերիչներ։ Նրանք տառի ու զարդանախշի համադրությունը վերարտադրում են մետաղի վրա։",
    "source": {
      "url": "https://ich.unesco.org/en/RL/armenian-letter-art-and-its-cultural-expressions-01513",
      "name": "UNESCO"
    }
  },
  {
    "id": "fact-art-5",
    "category": "art",
    "title": "Հայկական տառարվեստը ՅՈՒՆԵՍԿՕ-ի ցանկում է 2019-ից",
    "text": "Ցանկում ներառվել է տառերը գեղարվեստորեն ձևավորելու կենդանի ավանդույթը։ Դրա մասն են նաև վարպետից աշակերտ փոխանցվող հմտությունները։",
    "source": {
      "url": "https://ich.unesco.org/en/RL/armenian-letter-art-and-its-cultural-expressions-01513",
      "name": "UNESCO"
    }
  },
  {
    "id": "fact-music-1",
    "category": "music",
    "title": "Ծիրանենու փայտից պատրաստված գործիքի անունը հենց «ծիրանափող» է",
    "text": "Դուդուկի այս հայկական անունը հուշում է, թե որ ծառի փայտից են վարպետներն ավանդաբար պատրաստում գործիքի իրանը։",
    "source": {
      "url": "https://ich.unesco.org/en/RL/duduk-and-its-music-00092",
      "name": "UNESCO"
    }
  },
  {
    "id": "fact-music-2",
    "category": "music",
    "title": "Դուդուկի հնչյունը սկսվում է երկու բարակ շերտերի միջև",
    "text": "Նվագողի արտաշնչած օդից եղեգնյա կրկնակի լեզվակի երկու շերտերը թրթռում են։ Գործիքի անցքերը փակելով կամ բացելով՝ երաժիշտը փոխում է հնչյունի բարձրությունը։",
    "source": {
      "url": "https://ich.unesco.org/en/RL/duduk-and-its-music-00092",
      "name": "UNESCO"
    }
  },
  {
    "id": "fact-music-3",
    "category": "music",
    "title": "Դուդուկի երկար, անընդհատ ձայնի հետևում երբեմն երկրորդ երաժիշտ կա",
    "text": "Մինչ մեկը նվագում է մեղեդին, մյուսը պահում է ձայնային հիմքը՝ դամը։ Երկրորդ կատարողի շնորհիվ մեղեդու դադարներին էլ երաժշտությունը շարունակվում է։",
    "source": {
      "url": "https://ich.unesco.org/en/RL/duduk-and-its-music-00092",
      "name": "UNESCO"
    }
  },
  {
    "id": "fact-music-4",
    "category": "music",
    "title": "Դուդուկահարը կարող է ներշնչել՝ հնչյունը չընդհատելով",
    "text": "Շրջանաձև շնչառության ժամանակ երաժիշտը քթով օդ է ներշնչում, մինչ այտերում պահած օդը շարունակում է անցնել գործիքի միջով։",
    "source": {
      "url": "https://ich.unesco.org/en/RL/duduk-and-its-music-00092",
      "name": "UNESCO"
    }
  },
  {
    "id": "fact-music-5",
    "category": "music",
    "title": "Դուդուկի երկարությունը հուշում է, թե որքան ցածր կհնչի այն",
    "text": "Ավանդական դուդուկները տարբեր չափերի են։ Ավելի երկար փողում օդի սյունն ավելի երկար է, և գործիքը կարող է ավելի ցածր հնչյուններ արձակել։",
    "source": {
      "url": "https://ich.unesco.org/en/RL/duduk-and-its-music-00092",
      "name": "UNESCO"
    }
  },
  {
    "id": "fact-language-1",
    "category": "language",
    "title": "Մաշտոցի այբուբենում 36 տառ կար",
    "text": "Մոտ 405 թվականին ստեղծված այբուբենը ժամանակի ընթացքում ընդլայնվել է։ Այսօր սովորական «օ» և «ֆ» տառերն ավելի ուշ են միացել շարքին։",
    "source": {
      "url": "https://ich.unesco.org/en/RL/armenian-letter-art-and-its-cultural-expressions-01513",
      "name": "UNESCO"
    }
  },
  {
    "id": "fact-language-2",
    "category": "language",
    "title": "Հայկական տառերով 2026-ը գրվում է ՍԻԶ",
    "text": "Տառերի թվային համակարգում Ս-ն 2000 է, Ի-ն՝ 20, Զ-ն՝ 6։ Գումարելով դրանք՝ ստանում ենք տարեթիվը։",
    "source": {
      "name": "ՀՀ վիճակագրական կոմիտե",
      "url": "https://www.armstat.am/file/article/school_book_2025en.pdf#page=16"
    }
  },
  {
    "id": "fact-language-3",
    "category": "language",
    "title": "Հայերեն միևնույն գրանշանը կարող էր և՛ ձայն նշանակել, և՛ թիվ թաքցնել",
    "text": "Տառերի թվային արժեքներն օգտագործվել են նաև գաղտնագրեր ու հանելուկներ կազմելու համար։ Ընթերցողը պետք է գուշակեր, թե երբ տառը որպես թիվ կարդալ։",
    "source": {
      "url": "https://ich.unesco.org/en/RL/armenian-letter-art-and-its-cultural-expressions-01513",
      "name": "UNESCO"
    }
  },
  {
    "id": "fact-language-4",
    "category": "language",
    "title": "Հայոց այբուբենի առաջին ինը տառերով կարելի է հաշվել մինչև ինը",
    "text": "Ա-ն նշանակում է մեկ, Բ-ն՝ երկու, իսկ Թ-ն՝ ինը։ Հաջորդ տառով՝ Ժ-ով, արդեն սկսվում է տասնյակների շարքը։",
    "source": {
      "name": "ՀՀ վիճակագրական կոմիտե",
      "url": "https://www.armstat.am/file/article/school_book_2025en.pdf#page=16"
    }
  },
  {
    "id": "fact-language-5",
    "category": "language",
    "title": "Հայոց թվանշանների դերում միևնույն տառը միշտ նույն արժեքն ունի",
    "text": "Ի-ն քսան է նշանակում՝ անկախ հարևան տառերից։ Այս սկզբունքով ԻԱ-ն 21 է, իսկ ԻԲ-ն՝ 22։",
    "source": {
      "name": "ՀՀ վիճակագրական կոմիտե",
      "url": "https://www.armstat.am/file/article/school_book_2025en.pdf#page=16"
    }
  },
  {
    "id": "fact-armenia-1",
    "category": "armenia",
    "title": "Երկու միանման խաչքար գտնելը դժվար է",
    "text": "Վարպետները հաճախ սկսում են նույն կենտրոնական խաչից։ Բուսական ու երկրաչափական զարդերի համադրությամբ յուրաքանչյուր քար իր ուրույն նախշն է ստանում։",
    "source": {
      "name": "UNESCO",
      "url": "https://ich.unesco.org/en/lists?RL=00434"
    }
  },
  {
    "id": "fact-armenia-2",
    "category": "armenia",
    "title": "Քոչարիի քայլերը հարևան պարողից էլ են սովորում",
    "text": "Պարողները բռնում են միմյանց ձեռքերից կամ ուսերից։ Շարքի շարժումը սկսնակին օգնում է զգալ, թե երբ փոխել քայլն ու ինչպես պահել ընդհանուր զարկը։",
    "source": {
      "name": "UNESCO",
      "url": "https://ich.unesco.org/en/rl/kochari-traditional-group-dance-01295"
    }
  },
  {
    "id": "fact-armenia-3",
    "category": "armenia",
    "title": "Թոնրի ուղղահայաց պատը լավաշի թխման մակերեսն է",
    "text": "Բարակ բացված խմորը փռում են օվալաձև բարձիկի վրա։ Մի արագ շարժումով այն փակցնում են թոնրի շիկացած պատին ու թխվելուց հետո պոկում։",
    "source": {
      "name": "UNESCO",
      "url": "https://ich.unesco.org/en/RL/lavash-the-preparation-meaning-and-appearance-of-traditional-bread-as-an-expression-of-culture-in-armenia-00985"
    }
  },
  {
    "id": "fact-armenia-4",
    "category": "armenia",
    "title": "«Սասնա ծռերը» լսելիս կարելի է անցնել խոսքից երգի",
    "text": "Էպոսի ավանդական կատարողը պատումի որոշ հատվածներ պատմում է, մյուսները՝ երգում։ Երգվող հատվածներն ունեն իրենց մեղեդիները։",
    "source": {
      "name": "UNESCO",
      "url": "https://ich.unesco.org/en/RL/performance-of-the-armenian-epic-of-daredevils-of-sassoun-or-david-of-sassoun-00743?RL=00743"
    }
  },
  {
    "id": "fact-armenia-5",
    "category": "armenia",
    "title": "Գյումրիի դարբինների գործերը կարելի է տեսնել հենց փողոցում",
    "text": "Քաղաքում շրջելիս նայիր հին տների դարպասներին, լուսամուտների ճաղերին ու պատշգամբներին։ Կռած երկաթի զարդանախշերը դարբինների մի քանի սերնդի ձեռքի գործն են։",
    "source": {
      "name": "UNESCO",
      "url": "https://ich.unesco.org/en/RL/tradition-of-blacksmithing-in-gyumri-01967"
    }
  }
]
