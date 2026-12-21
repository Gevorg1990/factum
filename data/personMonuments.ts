import { armenianPortraits } from './personPortraits'

export interface PersonMonument {
  id: string
  personId: string
  name: string
  city: string
  location: string
  openedYear?: number
  openedDate?: string
  installedYear?: number
  installedPeriod?: string
  sculptor?: string
  architect?: string
  image?: {
    src: string
    alt: string
    credit: string
    sourceUrl: string
    license: string
    licenseUrl: string
    fit?: 'contain' | 'cover'
    position?: string
  }
  source: { name: string; url: string }
}

// A person can have multiple monuments. Each record represents one actual site;
// installation and public opening dates are kept separate when they differ.
function commonsImage(filename: string, alt: string, author: string, license = 'CC BY-SA 4.0'): NonNullable<PersonMonument['image']> {
  const file = encodeURIComponent(filename.replaceAll(' ', '_'))
  const sourceUrl = `https://commons.wikimedia.org/wiki/File:${file}`
  return {
    src: `https://commons.wikimedia.org/wiki/Special:FilePath/${file}?width=960`,
    alt, credit: `${author} / Wikimedia Commons`, sourceUrl, license,
    licenseUrl: license === 'CC BY-SA 4.0' ? 'https://creativecommons.org/licenses/by-sa/4.0/' : license === 'CC BY-SA 3.0' ? 'https://creativecommons.org/licenses/by-sa/3.0/' : license === 'CC BY 2.0' ? 'https://creativecommons.org/licenses/by/2.0/' : license === 'CC BY 4.0' ? 'https://creativecommons.org/licenses/by/4.0/' : license === 'CC0' ? 'https://creativecommons.org/publicdomain/zero/1.0/' : `${sourceUrl}#Licensing`,
  }
}

export const monumentRecords: PersonMonument[] = [
  {
    id: 'bierstadt-new-bedford-grave', personId: 'albert-bierstadt',
    name: 'Ալբերտ Բիրշտադտի գերեզմանը', city: 'Նյու Բեդֆորդ',
    location: 'Rural Cemetery, 149 Dartmouth Street, Մասաչուսեթս, ԱՄՆ',
    source: { name: 'ԱՄՆ Ազգային պարկերի ծառայություն · Ալբերտ Բիրշտադտ', url: 'https://www.nps.gov/nebe/learn/historyculture/albertbierstadt.htm' },
  },
  {
    id: 'botticelli-ognissanti-tomb', personId: 'sandro-botticelli',
    name: 'Սանդրո Բոտիչելլիի ընտանեկան դամբարանը', city: 'Ֆլորենցիա',
    location: 'Սան Սալվատորե ին Օնիսանտի եկեղեցի, Ֆիլիպեպի ընտանիքի տապանաքար',
    image: { ...commonsImage('Lapide Sandro Botticelli (chiesa di Ognissanti).JPG', 'Ֆիլիպեպի ընտանիքի տապանաքարը Ֆլորենցիայի Օնիսանտի եկեղեցում', 'Sailko', 'CC BY-SA 3.0'), src: '/images/monuments/historical/botticelli-ognissanti-tomb.webp', credit: 'Sailko / Wikimedia Commons · չափափոխված լուսանկար' },
    source: { name: 'Visit Tuscany · Օնիսանտի եկեղեցի', url: 'https://www.visittuscany.com/it/attrazioni/chiesa-di-san-salvatore-in-ognissanti/' },
  },
  {
    id: 'botticelli-florence-home-plaque', personId: 'sandro-botticelli',
    name: 'Բոտիչելլիի տան և արվեստանոցի հուշատախտակը', city: 'Ֆլորենցիա',
    location: 'Via del Porcellana 2, Via di San Paolino-ի անկյուն',
    installedYear: 2026,
    source: { name: 'Ֆլորենցիայի քաղաքապետարան · հուշատախտակի տեղադրման արարողություն', url: 'https://www.comune.firenze.it/vivere-il-comune/eventi/cerimonia/cerimonia-di-apposizione-di-una-targa-ricordo-della-casa-cui' },
  },
  {
    id: 'mashtots-oshakan', personId: 'mashtots',
    name: 'Մեսրոպ Մաշտոցի դամբարան', city: 'Օշական',
    location: 'Սուրբ Մեսրոպ Մաշտոց եկեղեցու ներքևի սրահ, Արագածոտնի մարզ',
    image: { ...commonsImage('Tomb of Mesrop Mashtots, Mesrop Mashtots Church, Oshakan2.jpg', 'Մեսրոպ Մաշտոցի տապանաքարը Օշականի եկեղեցում', 'Armen Manukov', 'CC BY-SA 3.0'), src: '/images/monuments/historical/mashtots-oshakan.webp' },
    source: { name: 'ՀՀ նախագահի պաշտոնական կայք · Օշականի Սուրբ Մեսրոպ Մաշտոց եկեղեցի', url: 'https://president.am/en/press-release/item/2020/08/22/President-Armen-Sarkissian-visited-Oshakan/' },
  },
  {
    id: 'isahakyan-gyumri-museum-bust', personId: 'isahakyan',
    name: 'Ավետիք Իսահակյանի կիսանդրին տուն-թանգարանի բակում', city: 'Գյումրի',
    location: 'Ավետիք Իսահակյանի տուն-թանգարանի բակ, Վարպետաց փողոց',
    installedYear: 1975, sculptor: 'Խաչատուր Իսկանդարյան',
    image: { ...commonsImage('Avetik Isahakyan statue near museum 26-04-2019 v2.jpg', 'Ավետիք Իսահակյանի կիսանդրին Գյումրու տուն-թանգարանի բակում', 'Armenak Margarian'), src: '/images/monuments/historical/isahakyan-gyumri-museum-bust.webp' },
    source: { name: 'ՀՀ հուշարձանների պետական ցուցակ · 8.1/4.882', url: 'https://www.arlis.am/en/acts/210719' },
  },
  {
    id: 'frunzik-dilijan-mimino', personId: 'frunzik',
    name: '«Միմինո» ֆիլմի հերոսների հուշարձան', city: 'Դիլիջան',
    location: 'Քաղաքի կենտրոն, Մյասնիկյան փողոցի շրջանաձև խաչմերուկ',
    openedYear: 2011, sculptor: 'Արմեն Վարդանյան',
    image: { ...commonsImage('"MIMINO" statue in Dilijan.jpg', 'Դիլիջանի «Միմինո» հուշարձանը՝ Մհեր Մկրտչյանի, Վախթանգ Կիկաբիձեի և Եվգենի Լեոնովի կերպարներով', 'Armineaghayan', 'CC BY-SA 3.0'), src: '/images/monuments/historical/frunzik-dilijan-mimino.webp' },
    source: { name: 'Գոլոս Արմենիի · Դիլիջանի հուշարձանի բացումն ու հեղինակները', url: 'https://golosarmenii.am/tri-dnya-v-dilizhane/' },
  },
  {
    id: 'khorenatsi-matenadaran', personId: 'khorenatsi', name: 'Մովսես Խորենացու հուշարձան',
    city: 'Երևան', location: 'Մատենադարանի գլխավոր շենքի դիմաց', installedYear: 1964, sculptor: 'Երեմ Վարդանյան',
    image: { ...commonsImage('Movses Khorenatsi (1).jpg', 'Խորենացու բազալտե արձանը Մատենադարանի դիմաց', '23artashes', 'CC BY-SA 3.0'), src: '/images/monuments/historical/khorenatsi-matenadaran.webp' },
    source: { name: 'Visit Yerevan · Մատենադարան', url: 'https://visityerevan.am/places/details/52/en/' },
  },
  {
    id: 'shirakatsi-matenadaran', personId: 'shirakatsi', name: 'Անանիա Շիրակացու հուշարձան',
    city: 'Երևան', location: 'Մատենադարանի գլխավոր շենքի դիմաց', installedYear: 1963, sculptor: 'Գրիգոր Բադալյան',
    image: { ...commonsImage('Անանիա Շիրակացու հուշարձանը Մատենադարանի մոտ.jpg', 'Շիրակացու բազալտե արձանը Մատենադարանի դիմաց', 'Մաղաք Խաչատրյան'), src: '/images/monuments/historical/shirakatsi-matenadaran.webp' },
    source: { name: 'Visit Yerevan · Մատենադարան', url: 'https://visityerevan.am/places/details/52/en/' },
  },
  {
    id: 'shirakatsi-ysu', personId: 'shirakatsi', name: 'Անանիա Շիրակացու արձան Երևանի պետական համալսարանում',
    city: 'Երևան', location: 'Երևանի պետական համալսարանի տարածք, Ալեք Մանուկյան փողոց',
    image: { ...commonsImage('YSU Shirakatsi statue.jpg', 'Անանիա Շիրակացու արձանը Երևանի պետական համալսարանի տարածքում', 'H-dayan', 'CC BY-SA 3.0'), src: '/images/monuments/historical/shirakatsi-ysu.webp' },
    source: { name: 'Հուշարձանի տեղադրության լուսանկարներ', url: 'https://commons.wikimedia.org/wiki/Category:Statue_of_Anania_Shirakatsi,_Yerevan' },
  },
  {
    id: 'david-anhaght-yerevan', personId: 'david-anhaght', name: 'Դավիթ Անհաղթի հուշարձան',
    city: 'Երևան', location: 'Դավիթ Անհաղթի փողոց, Քանաքեռ-Զեյթուն', installedYear: 1985,
    sculptor: 'Սերժ Մեհրաբյան', architect: 'Էդուարդ Սաֆարյան',
    image: { ...commonsImage('David the Invincible statue (1985), Yerevan, Armenia.jpg', 'Դավիթ Անհաղթի նստած արձանը Երևանի Զեյթուն թաղամասում', 'Yerevantsi'), src: '/images/monuments/historical/david-anhaght-yerevan.webp' },
    source: { name: 'Visit Yerevan · Դավիթ Անհաղթի անվան զբոսայգի', url: 'https://www.visityerevan.am/places/details/290/am/' },
  },
  {
    id: 'tatevatsi-matenadaran', personId: 'tatevatsi', name: 'Գրիգոր Տաթևացու հուշարձան',
    city: 'Երևան', location: 'Մատենադարանի գլխավոր շենքի դիմաց', installedYear: 1967, sculptor: 'Ադիբեկ Գրիգորյան',
    image: { ...commonsImage('Grigor Tatevatsi statue, Matenadaran, Yerevan, Armenia.jpg', 'Տաթևացու արձանը Մատենադարանի պատի առջև', 'Benoît Prieur', 'CC0'), src: '/images/monuments/historical/tatevatsi-matenadaran.webp' },
    source: { name: 'Visit Yerevan · Մատենադարան', url: 'https://visityerevan.am/places/details/52/en/' },
  },
  {
    id: 'tatevatsi-tatev', personId: 'tatevatsi', name: 'Գրիգոր Տաթևացու դամբարան',
    city: 'Տաթև', location: 'Տաթևի վանք, Սուրբ Պողոս-Պետրոս տաճարին կից',
    image: { ...commonsImage('Grigor Tatevatsi Mausoleum, Tatev Monastery.jpg', 'Տաթևացու դամբարանը Տաթևի վանական համալիրում', 'WikiLiis'), src: '/images/monuments/historical/tatevatsi-tatev.webp' },
    source: { name: 'Հայաստանի հաշվառված հուշարձան · 9.97/9.6', url: 'https://commons.wikimedia.org/wiki/Category:Tatev_(tomb_of_Grigor_Tatevatsi)' },
  },
  {
    id: 'narekatsi-malatia', personId: 'narekatsi', name: 'Գրիգոր Նարեկացու հուշարձան',
    city: 'Երևան', location: 'Մալաթիայի պուրակ, Սեբաստիայի փողոց',
    image: { ...commonsImage('Statue of Gregory of Narek, Yerevan (2).jpg', 'Նարեկացու հուշարձանը Մալաթիայի պուրակում', 'Armineaghayan', 'CC BY-SA 3.0'), src: '/images/monuments/historical/narekatsi-malatia.webp' },
    source: { name: 'Visit Yerevan', url: 'https://www.visityerevan.am/places/details/165/en/' },
  },
  {
    id: 'gosh-matenadaran', personId: 'gosh', name: 'Մխիթար Գոշի հուշարձան Մատենադարանի դիմաց',
    city: 'Երևան', location: 'Մատենադարանի գլխավոր շենքի դիմաց', installedYear: 1967, sculptor: 'Ղուկաս Չուբարյան',
    image: { ...commonsImage('2014 Erywań, Matenadaran (08).jpg', 'Մխիթար Գոշի բազալտե արձանը Մատենադարանի դիմաց', 'Marcin Konsek'), src: '/images/monuments/historical/gosh-matenadaran.webp' },
    source: { name: 'Visit Yerevan · Մատենադարան', url: 'https://visityerevan.am/places/details/52/en/' },
  },
  {
    id: 'gosh-goshavank', personId: 'gosh', name: 'Մխիթար Գոշի արձան Գոշավանքում',
    city: 'Գոշ', location: 'Գոշավանքի վանական համալիր, Տավուշի մարզ',
    image: { ...commonsImage('Mkhitar Gosh Statue 2015 jun pic 02.JPG', 'Մխիթար Գոշի նստած արձանը Գոշավանքի տարածքում', 'Arman musikyan'), src: '/images/monuments/historical/gosh-goshavank.webp' },
    source: { name: 'Հայաստանի զբոսաշրջության կոմիտե', url: 'https://armenia.travel/destination/goshavank-monastery/' },
  },
  {
    id: 'roslin-matenadaran', personId: 'roslin', name: 'Թորոս Ռոսլինի հուշարձան',
    city: 'Երևան', location: 'Մատենադարանի գլխավոր շենքի դիմաց', installedYear: 1967, sculptor: 'Արշամ Շահինյան',
    image: { ...commonsImage('Toros Roslin statue in Yerevan 01.JPG', 'Թորոս Ռոսլինի բազալտե արձանը Մատենադարանի դիմաց', 'Arman musikyan', 'CC BY-SA 3.0'), src: '/images/monuments/historical/roslin-matenadaran.webp' },
    source: { name: 'Visit Yerevan', url: 'https://visityerevan.am/places/details/453/en/' },
  },
  {
    id: 'sebastatsi-venice', personId: 'sebastatsi', name: 'Մխիթար Սեբաստացու արձան Սուրբ Ղազար կղզում',
    city: 'Վենետիկ', location: 'Սուրբ Ղազար կղզի, Մխիթարյան միաբանության վանքի բակ',
    image: { ...commonsImage('La statue de Mekhitar à San Lazzaro degli Armeni (lagune de Venise) (1620734998).jpg', 'Մխիթար Սեբաստացու արձանը Սուրբ Ղազարի միաբանության բակում', 'Jean-Pierre Dalbéra', 'CC BY 2.0'), src: '/images/monuments/historical/sebastatsi-venice.webp' },
    source: { name: 'Աշխարհի հայկական հուշարձանները', url: 'https://www.viva.am/docs/default-source/csr-books/armenian-monuments-of-the-world_1.pdf#page=26' },
  },
  {
    id: 'sayat-nova-yerevan', personId: 'sayat-nova', name: 'Սայաթ-Նովայի հուշաղբյուր',
    city: 'Երևան', location: 'Սայաթ-Նովայի պողոտայի և Նալբանդյան փողոցի խաչմերուկ',
    image: { ...commonsImage('Sayat-Nova 02.jpg', 'Սայաթ-Նովայի Երևանի հուշաղբյուրի դիմաքանդակը և ջուրը', 'H-dayan', 'CC BY-SA 3.0'), src: '/images/monuments/historical/sayat-nova-yerevan.webp' },
    source: { name: 'Visit Yerevan', url: 'https://www.visityerevan.am/places/details/452/en/' },
  },
  {
    id: 'sayat-nova-tbilisi-grave', personId: 'sayat-nova', name: 'Սայաթ-Նովայի տապանաքար և հուշատախտակ',
    city: 'Թբիլիսի', location: 'Հին Թբիլիսի, Սուրբ Գևորգ առաջնորդանիստ եկեղեցու բակ',
    image: { ...commonsImage('Sayat Nova memorial.jpg', 'Սայաթ-Նովայի հուշատախտակն ու տապանաքարը Թբիլիսիի Սուրբ Գևորգ եկեղեցու մոտ', 'Yerevantsi'), src: '/images/monuments/historical/sayat-nova-tbilisi-grave.webp' },
    source: { name: 'Հայաստանի հանրային ռադիո', url: 'https://hy.armradio.am/archives/92102' },
  },
  {
    id: 'khachaturian-concert-hall', personId: 'khachaturian',
    name: 'Արամ Խաչատրյանի հուշարձան', city: 'Երևան',
    location: 'Արամ Խաչատրյան համերգասրահի գլխավոր մուտքի դիմաց, Սայաթ-Նովայի պողոտա',
    openedYear: 1999, openedDate: '1999 թ. հուլիսի 31', sculptor: 'Յուրի Պետրոսյան', architect: 'Ռոմեն Մարտիրոսյան',
    image: commonsImage('Aram Khachaturian statue near Opera House, Yerevan.jpg', 'Արամ Խաչատրյանի արձանը համերգասրահի դիմաց', 'IM3847'),
    source: { name: 'Visit Yerevan', url: 'https://visityerevan.am/places/details/103/en/' },
  },
  {
    id: 'khachaturian-moscow-bryusov', personId: 'khachaturian',
    name: 'Արամ Խաչատրյանի հուշարձան', city: 'Մոսկվա',
    location: 'Բրյուսովի նրբանցք, Կոմպոզիտորների տան մոտ, Ռուսաստան',
    installedYear: 2006, sculptor: 'Գեորգի Ֆրանգուլյան', architect: 'Իգոր Վոսկրեսենսկի',
    image: commonsImage('A statue of Aram Khachaturian in Moscow(2).jpg', 'Արամ Խաչատրյանի հուշարձանը Մոսկվայի Բրյուսովի նրբանցքում', 'Mealisland'),
    source: { name: 'Արամ Խաչատրյանի տուն-թանգարան', url: 'https://akhachaturianmuseum.am/en/khachaturian/famous/sculptures/' },
  },
  {
    id: 'saryan-yerevan-park', personId: 'saryan',
    name: 'Մարտիրոս Սարյանի հուշարձան', city: 'Երևան',
    location: 'Մարտիրոս Սարյանի անվան պուրակ, Մաշտոցի և Բաղրամյան պողոտաների հարևանությամբ',
    installedYear: 1986, sculptor: 'Լևոն Թոքմաջյան', architect: 'Արթուր Թարխանյան',
    image: commonsImage('Painter Martiros Saryan.jpg', 'Մարտիրոս Սարյանի մարմարե արձանի դիմային տեսքը Երևանի Սարյանի պուրակում', 'Anahit.Hakobjanyan'),
    source: { name: 'Visit Yerevan', url: 'https://www.visityerevan.am/places/details/95/en/' },
  },
  {
    id: 'tamanyan-yerevan-cascade', personId: 'tamanyan',
    name: 'Ալեքսանդր Թամանյանի հուշարձան', city: 'Երևան',
    location: 'Կասկադի համալիրի դիմաց, Թամանյան և Մոսկովյան փողոցների խաչմերուկ',
    openedYear: 1974, openedDate: '1974 թ. հունիսի 26', sculptor: 'Արտաշես Հովսեփյան', architect: 'Սեդա Պետրոսյան',
    image: commonsImage('Alexander Tamanian statue near Yerevan Cascade (1).jpg', 'Ալեքսանդր Թամանյանի հուշարձանը Կասկադի մոտ', 'IM3847'),
    source: { name: 'Visit Yerevan', url: 'https://visityerevan.am/places/details/87/en/' },
  },
  {
    id: 'petrosian-yerevan-chess-house', personId: 'petrosian',
    name: 'Տիգրան Պետրոսյանի հուշարձան', city: 'Երևան',
    location: 'Տիգրան Պետրոսյանի անվան շախմատի տան մոտ, Օղակաձև զբոսայգի',
    installedYear: 1989, sculptor: 'Արա Շիրազ',
    image: commonsImage('Statue Tigran Petrosian 01.JPG', 'Տիգրան Պետրոսյանի հուշարձանը Երևանի շախմատի տան մոտ', 'Beko', 'CC BY-SA 3.0'),
    source: { name: 'Երևանի պատմության և մշակույթի անշարժ հուշարձանների պետական ցուցակ', url: 'https://www.arlis.am/hy/acts/198065' },
  },
  {
    id: 'petrosian-aparan', personId: 'petrosian',
    name: 'Տիգրան Պետրոսյանի հուշարձան', city: 'Ապարան',
    location: 'Տիգրան Պետրոսյանի անվան կենտրոնական հրապարակ',
    image: {
      ...commonsImage('Tigran Petrossian Statue, Aparan.jpg', 'Տիգրան Պետրոսյանի հուշարձանն Ապարանի կենտրոնում', 'Armineaghayan'),
      src: 'https://upload.wikimedia.org/wikipedia/commons/8/89/Tigran_Petrossian_Statue%2C_Aparan.jpg',
    },
    source: { name: 'Արմենպրես · Տիգրան Պետրոսյանի հոբելյանական միջոցառումներ', url: 'https://armenpress.am/hy/article/395815' },
  },
  {
    id: 'babajanyan-mashtots-plaque', personId: 'babajanyan',
    name: 'Առնո Բաբաջանյանի հուշատախտակ', city: 'Երևան',
    location: 'Մեսրոպ Մաշտոցի պողոտա', sculptor: 'Աշոտ Արամյան',
    image: commonsImage('Arno Babajanyan Yerevan.jpg', 'Առնո Բաբաջանյանի հուշատախտակը Մաշտոցի պողոտայում', 'Ապատ63'),
    source: { name: 'Վիքիպահեստ · Հուշատախտակի լուսանկար և նկարագրություն', url: 'https://commons.wikimedia.org/wiki/File:Arno_Babajanyan_Yerevan.jpg' },
  },
  {
    id:'van-gogh-nuenen-memorial',personId:'vincent-van-gogh',name:'Վինսենթ վան Գոգի հուշաքար',city:'Նյունեն',location:'Berg 44, Նյունեն, Նիդեռլանդներ',
    openedYear:1932,openedDate:'1932 թ. հուլիսի 30',sculptor:'Հիլդո Կրոպ',
    image:commonsImage('Nuenen-Berg-Gedenksteen-Van-Gogh.jpg','Վան Գոգի հուշաքարը Նյունենի Բերգ հրապարակում','Wammes Waggel','CC BY-SA 3.0'),
    source:{name:'Նիդեռլանդների մշակութային ժառանգության պետական ռեեստր',url:'https://monumentenregister.cultureelerfgoed.nl/monumenten/518014'},
  },
  {
    id:'van-gogh-auvers-zadkine',personId:'vincent-van-gogh',name:'Վան Գոգի արձան',city:'Օվեր սյուր Ուազ',location:'Վան Գոգի հանրային այգի, Օվեր սյուր Ուազ, Ֆրանսիա',sculptor:'Օսիպ Զադկին',
    image:commonsImage('Statue de Zadkine de Vincent Van Gogh à Auvers-sur-Oise.jpg','Օսիպ Զադկինի Վան Գոգի արձանը Օվերի այգում','LERUSTE','CC BY 4.0'),
    source:{name:'Ֆրանսիայի պատմական հուշարձանների ռեեստր · PM95000851',url:'https://pop.culture.gouv.fr/notice/palissy/PM95000851'},
  },
  {
    id:'monet-giverny-bust',personId:'claude-monet',name:'Կլոդ Մոնեի կիսանդրի',city:'Ժիվեռնի',location:'Parking de la Prairie, Էպտ գետի ափ, Ժիվեռնի, Ֆրանսիա',installedYear:2007,sculptor:'Դանիել Գուպիլ',
    image:commonsImage('Statue du buste de Claude Monet.jpg','Կլոդ Մոնեի կիսանդրին Ժիվեռնիում','XioNoX'),
    source:{name:'Նորմանդիայի զբոսաշրջության ծառայություն',url:'https://www.normandie-tourisme.fr/sites-lieux-de-visites/buste-de-claude-monet/'},
  },
  {
    id:'monet-giverny-grave',personId:'claude-monet',name:'Կլոդ Մոնեի ընտանեկան գերեզման',city:'Ժիվեռնի',location:'Սուրբ Ռադեգոնդ եկեղեցու գերեզմանատուն, Ժիվեռնի, Ֆրանսիա',
    image:commonsImage('Grave of impressionist painter Claude Monet (1).jpg','Կլոդ Մոնեի գերեզմանը Ժիվեռնիի գերեզմանատանը','Ibex73'),
    source:{name:'Wikimedia Commons · տեղանքի լուսանկար',url:'https://commons.wikimedia.org/wiki/File:Grave_of_impressionist_painter_Claude_Monet_(1).jpg'},
  },
  {
    id:'leonardo-milan-scala',personId:'leonardo-da-vinci',name:'Լեոնարդո դա Վինչիի հուշարձան',city:'Միլան',location:'Պիացա դելա Սկալա, Միլան, Իտալիա',installedYear:1872,sculptor:'Պիետրո Մանի',
    image:commonsImage('Monumento Leonardo da Vinci PIazza della Scala Milano dic2024.jpg','Լեոնարդո դա Վինչիի հուշարձանը Միլանի Սկալա հրապարակում','AriannaGuaglione'),
    source:{name:'Միլանի հանրային արվեստի տեղեկատու · MUDEC',url:'https://www.mudec.it/en/2022/05/10/monumento-a-leonardo-da-vinci/'},
  },
  {
    id:'cassatt-mesnil-theribus-grave',personId:'mary-cassatt',name:'Մերի Կասատի ընտանեկան գերեզման',city:'Լե Մենիլ Տերիբյուս',location:'Սեն Լուի գերեզմանատուն, Լե Մենիլ Տերիբյուս, Ֆրանսիա',
    image:commonsImage('2018 08 15 - Le Mesnil-Théribus - Tombe de Mary Cassatt et famille.jpg','Մերի Կասատի ընտանեկան գերեզմանը Լե Մենիլ Տերիբյուսում','Daniel Volpatti'),
    source:{name:'Wikimedia Commons · տեղանքի լուսանկար',url:'https://commons.wikimedia.org/wiki/File:2018_08_15_-_Le_Mesnil-Th%C3%A9ribus_-_Tombe_de_Mary_Cassatt_et_famille.jpg'},
  },
  {
    id:'seurat-pere-lachaise',personId:'georges-seurat',name:'Ժորժ Սյորայի ընտանեկան դամբարան',city:'Փարիզ',location:'Պեր Լաշեզ գերեզմանատուն, բաժին 66, Փարիզ, Ֆրանսիա',
    image:commonsImage('Père-Lachaise - Division 66 - Seurat 01.jpg','Ժորժ Սյորայի ընտանեկան դամբարանը Պեր Լաշեզում','Pierre-Yves Beaudouin','CC BY-SA 3.0'),
    source:{name:'Մետրոպոլիտեն թանգարանի Սյորայի կատալոգ',url:'https://libmma.contentdm.oclc.org/digital/api/collection/p15324coll10/id/73114/download'},
  },
  {
    id:'caillebotte-pere-lachaise',personId:'gustave-caillebotte',name:'Գյուստավ Կայբոտի ընտանեկան դամբարան',city:'Փարիզ',location:'Պեր Լաշեզ գերեզմանատուն, բաժին 70, Փարիզ, Ֆրանսիա',
    image:commonsImage('Père-Lachaise - Division 70 - Caillebotte 01.jpg','Գյուստավ Կայբոտի ընտանեկան դամբարանը Պեր Լաշեզում','Pierre-Yves Beaudouin','CC BY-SA 3.0'),
    source:{name:'Պեր Լաշեզի բարեկամների ընկերակցություն',url:'https://www.appl-lachaise.net/caillebotte-gustave-1848-1894/'},
  },
  {
    id:'renoir-essoyes-grave',personId:'pierre-auguste-renoir',name:'Օգյուստ Ռենուարի գերեզման և կիսանդրի',city:'Էսուա',location:'Էսուայի գերեզմանատուն, Օբ, Ֆրանսիա',sculptor:'Ռիշար Գինո',
    image:commonsImage("Tombe d'Auguste Renoir (1841–1919), de Pierre Renoir (1885–1952) et de Jean Renoir (1894–1979) 2.jpg",'Օգյուստ Ռենուարի և նրա որդիների գերեզմանը Էսուայում','Antoine Rex','CC0'),
    source:{name:'Էսուայի Ռենուարի կենտրոն',url:'https://renoir-essoyes.fr/en/your-visite/cemetery/'},
  },
  {
    id: 'babajanyan-swan-lake', personId: 'babajanyan',
    name: 'Առնո Բաբաջանյանի հուշարձան', city: 'Երևան',
    location: 'Թումանյան և Տերյան փողոցների խաչմերուկ, Կարապի լճի հարևանությամբ',
    openedYear: 2003, openedDate: '2003 թ. հուլիսի 4',
    sculptor: 'Դավիթ Բեջանյան', architect: 'Լևոն Իգիթյան',
    image: commonsImage('Arno Babajanian statue, Yerevan 20.jpg', 'Առնո Բաբաջանյանի՝ դաշնամուրի առջև նստած հուշարձանը Կարապի լճի մոտ', '23artashes'),
    source: { name: 'Visit Yerevan', url: 'https://visityerevan.am/places/details/104/am/' },
  },
  {
    id: 'tumanyan-freedom-square', personId: 'tumanyan',
    name: 'Հովհաննես Թումանյանի հուշարձան', city: 'Երևան',
    location: 'Ազատության հրապարակ, Օպերայի և բալետի թատրոնի գլխավոր մուտքից ձախ',
    openedYear: 1957, openedDate: '1957 թ. նոյեմբերի 17',
    sculptor: 'Արա Սարգսյան', architect: 'Գրիգոր Աղաբաբյան',
    image: commonsImage('Hovhannes Tumanyan statue in Freedom Square, Yerevan.jpg', 'Հովհաննես Թումանյանի նստած արձանը Երևանի Ազատության հրապարակում', 'Yerevantsi'),
    source: { name: 'Visit Yerevan', url: 'https://visityerevan.am/places/details/101/am/' },
  },
  {
    id: 'teryan-school-bust', personId: 'teryan',
    name: 'Վահան Տերյանի կիսանդրին թիվ 60 դպրոցի մոտ', city: 'Երևան',
    location: 'Վահան Տերյանի անվան թիվ 60 դպրոցի առջև, Էրեբունի',
    installedYear: 1965, sculptor: 'Արշամ Շահինյան', architect: 'Բ. Հարությունյան',
    image: { ...commonsImage('Bust of Vahan Derian, Yerevan (2017, 10 September).jpg', 'Վահան Տերյանի կիսանդրին և քանդակված գրությունը Էրեբունու թիվ 60 դպրոցի առջև', 'Azniv Stepanian'), src: '/images/monuments/historical/teryan-school-bust.webp' },
    source: { name: 'Արդի · Տերյանի երևանյան հուշարձանները', url: 'https://ardi.am/teryani-erevanyan-hushardzannery/' },
  },
  {
    id: 'teryan-circular-park', personId: 'teryan',
    name: 'Վահան Տերյանի հուշարձան', city: 'Երևան',
    location: 'Օղակաձև զբոսայգի, Տերյան փողոցին հարող հատված',
    installedYear: 1999, openedYear: 2000, openedDate: '2000 թ. փետրվարի 9',
    sculptor: 'Նորայր Կարգանյան', architect: 'Համլետ Խաչատրյան',
    image: commonsImage('Statue of Armenian writer Vahan Teryan 01.jpg', 'Վահան Տերյանի հուշարձանը Երևանի Օղակաձև զբոսայգում', 'Violmsyan'),
    source: { name: 'Visit Yerevan', url: 'https://visityerevan.am/places/details/91/am/' },
  },
  {
    id: 'komitas-conservatory', personId: 'komitas',
    name: 'Կոմիտասի հուշարձան', city: 'Երևան',
    location: 'Սայաթ-Նովայի պողոտա, Կոմիտասի անվան պետական կոնսերվատորիայի առջևի պուրակ',
    openedYear: 1988, openedDate: '1988 թ. հունվարի 8',
    sculptor: 'Արա Հարությունյան', architect: 'Ֆենիքս Դարբինյան',
    image: commonsImage('Statue of Komitas, Yerevan.jpg', 'Կոմիտասի հուշարձանը Երևանի պետական կոնսերվատորիայի պուրակում', 'Kevorkmail', 'Հանրային սեփականություն'),
    source: { name: 'Visit Yerevan', url: 'https://visityerevan.am/places/details/92/am/' },
  },
  {
    id: 'komitas-pantheon', personId: 'komitas',
    name: 'Կոմիտասի մահարձան', city: 'Երևան',
    location: 'Կոմիտասի անվան զբոսայգու պանթեոն, Կոմիտասի գերեզմանի մոտ',
    installedYear: 1955,
    sculptor: 'Արա Հարությունյան', architect: 'Գրիգոր Աղաբաբյան',
    image: commonsImage('Komitas Grave, Komitas Pantheon, Yerevan 01.jpg', 'Կոմիտասի կիսանդրին նրա անվան պանթեոնում', 'GeoO'),
    source: { name: 'Visit Yerevan', url: 'https://www.visityerevan.am/places/details/309/am/' },
  },
  {
    id: 'mashtots-matenadaran', personId: 'mashtots',
    name: 'Մեսրոպ Մաշտոցի հուշարձան', city: 'Երևան',
    location: 'Մատենադարանի առջև, Մաշտոցի պողոտա',
    openedYear: 1962, openedDate: '1962 թ. մայիսի 26', sculptor: 'Ղուկաս Չուբարյան',
    image: commonsImage('2014 Erywań, Matenadaran (16).jpg', 'Մեսրոպ Մաշտոցի և նրա աշակերտ Կորյունի քանդակները Մատենադարանի առջև', 'Marcin Konsek'),
    source: { name: 'Visit Yerevan', url: 'https://visityerevan.am/places/details/89/am/' },
  },
  {
    id: 'vazgen-sargsyan-yerevan', personId: 'vazgen-sargsyan',
    name: 'Վազգեն Սարգսյանի կիսանդրի', city: 'Երևան', location: 'Վազգեն Սարգսյան փողոց',
    openedYear: 2007, sculptor: 'Տիգրան Հովումյան', architect: 'Ասլան Մխիթարյան',
    image: commonsImage('Bust of Vazgen Sargsyan, Yerevan 14.jpg', 'Վազգեն Սարգսյանի բրոնզե կիսանդրին Երևանի Վազգեն Սարգսյան փողոցում', '23artashes'),
    source: { name: 'Visit Yerevan', url: 'https://visityerevan.am/places/details/187/am/' },
  },
  {
    id: 'raffi-komitas-school', personId: 'raffi',
    name: 'Րաֆֆու կիսանդրի', city: 'Երևան',
    location: 'Արաբկիր, Կոմիտասի պողոտա 37, Րաֆֆու անվան թիվ 36 դպրոցի առջև',
    installedYear: 1987,
    sculptor: 'Արշամ Շահինյան',
    image: commonsImage('Raffi monument Yerevan.jpg', 'Րաֆֆու կիսանդրին Երևանի Կոմիտասի պողոտայում՝ թիվ 36 դպրոցի առջև', 'Vilnius', 'CC BY-SA 3.0'),
    source: { name: 'Հուշարձանների պետական ցուցակ · ARLIS', url: 'https://www.arlis.am/hy/acts/154750' },
  },
  {
    id: 'hambardzumyan-student-park', personId: 'hambardzumyan',
    name: 'Վիկտոր Համբարձումյանի հուշարձան', city: 'Երևան',
    location: 'Ուսանողական պուրակ, Աբովյան և Տերյան փողոցների միջև, Երևանի աստղադիտարանի հարևանությամբ',
    openedYear: 2009, openedDate: '2009 թ. դեկտեմբերի 15',
    sculptor: 'Տարիել Հակոբյան', architect: 'Հայկ Ասատրյան',
    image: commonsImage('Viktor Hambardzumyan statue, Yerevan, July 2023.jpeg', 'Վիկտոր Համբարձումյանի արձանը Երևանի Ուսանողական պուրակում՝ ցերեկային լուսավորությամբ', 'Textfabrikant'),
    source: { name: 'Visit Yerevan', url: 'https://visityerevan.am/places/details/111/am/' },
  },
  {
    id: 'hambardzumyan-baghramyan-memorial', personId: 'hambardzumyan',
    name: 'Վիկտոր Համբարձումյանի հուշակոթող', city: 'Երևան',
    location: 'Բաղրամյան պողոտա, գիտնականի երևանյան տան առջև',
    installedYear: 1996,
    image: commonsImage('Monument to Victor Hambardzumyan, Baghramyan street.jpg', 'Վիկտոր Համբարձումյանի սկավառակաձև հուշակոթողը Բաղրամյան պողոտայում', 'Armineaghayan'),
    source: { name: 'Visit Yerevan', url: 'https://visityerevan.am/places/details/438/am/' },
  },
  {
    id: 'bakunts-goris-square', personId: 'bakunts',
    name: 'Ակսել Բակունցի կիսանդրի', city: 'Գորիս',
    location: 'Ակսել Բակունցի անվան հրապարակ',
    openedYear: 1964,
    // The museum memoir dates the opening to 1964. Sculptor credits conflict
    // between sources, so omit that field until the attribution is resolved.
    image: commonsImage('Ակսել Բակունցի կիսանդրին Գորիսում.jpg', 'Ակսել Բակունցի կիսանդրին Գորիսում՝ նրա անվան հրապարակում', 'Արարատ Թրվանց'),
    source: { name: 'Ակսել Բակունցի տուն-թանգարան · հուշարձանի բացման հուշագրություն', url: 'https://bakuntsmuseum.blogspot.com/2024/12/Tehmina-Marutyan-Aksel-Bakuntsy-Sero-Xanzadyani-kyanqum.html' },
  },
  {
    id: 'momik-ijevan-sculpture-park', personId: 'momik',
    name: '«Մոմիկ» քանդակ', city: 'Իջևան',
    location: 'Քաղաքային զբոսայգի՝ «Քանդակների զբոսայգի», ժամանակակից քանդակի բացօթյա ցուցադրություն',
    installedYear: 1987, sculptor: 'Յուրի Սամվելյան',
    image: commonsImage('Մոմիկ.jpg', 'Յուրի Սամվելյանի «Մոմիկ» քանդակը Իջևանի քանդակների զբոսայգում', 'AKB7'),
    source: { name: 'Հուշարձանների պետական ցուցակ · ARLIS', url: 'https://www.arlis.am/hy/acts/210712' },
  },
  {
    id: 'nalbandyan-circular-park', personId: 'nalbandian',
    name: 'Միքայել Նալբանդյանի հուշարձան', city: 'Երևան',
    location: 'Օղակաձև զբոսայգի, Խանջյան, Մոսկովյան և Նալբանդյան փողոցների խաչմերուկ, ԱԱԾ շենքի դիմաց',
    openedYear: 1965, openedDate: '1965 թ. նոյեմբերի 29',
    sculptor: 'Նիկողայոս Նիկողոսյան', architect: 'Ջիմ Թորոսյան',
    image: commonsImage('Statue of Mikael Nalbandyan, Yerevan 21.jpg', 'Միքայել Նալբանդյանի հուշարձանը Երևանի Օղակաձև զբոսայգում', '23artashes'),
    source: { name: 'Visit Yerevan', url: 'https://visityerevan.am/places/details/132/am/' },
  },
  {
    id: "abovyan-kanaker",
    personId: "abovyan",
    name: "Խաչատուր Աբովյանի արձանը Քանաքեռում",
    city: "Երևան",
    location: "Քանաքեռ, Խաչատուր Աբովյանի տուն-թանգարանի բակ",
    installedYear: 1964,
    sculptor: "Անդրեաս Տեր-Մարուքյան",
    image: {
      src: "/images/monuments/people/abovyan-kanaker.webp",
      alt: "Խաչատուր Աբովյանի արձանը տուն-թանգարանի բակում",
      credit: "HovoYerevan / Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Khachatur_Abovian_in_Kanaker_Yerevan.jpg",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
      fit: "contain"
    },
    source: {
      name: "Visit Yerevan · Խաչատուր Աբովյանի տուն-թանգարան",
      url: "https://www.visityerevan.am/places/details/257/am/"
    }
  },
  {
    id: 'abovyan-yerevan-square', personId: 'abovyan',
    name: 'Խաչատուր Աբովյանի հուշարձան', city: 'Երևան',
    location: 'Խաչատուր Աբովյանի հրապարակ՝ Աբովյան փողոցի վերջնամասում',
    installedYear: 1950, sculptor: 'Սուրեն Ստեփանյան', architect: 'Գևորգ Թամանյան',
    image: commonsImage('Khachatur Abovyan statue.jpg', 'Խաչատուր Աբովյանի հուշարձանը Երևանի համանուն հրապարակում', 'Armenian World'),
    source: { name: 'Visit Yerevan', url: 'https://visityerevan.am/places/details/123/am/' },
  },
  {
    id: 'aghayan-yerevan-school-63', personId: 'aghayan',
    name: 'Ղազարոս Աղայանի կիսանդրի', city: 'Երևան',
    location: 'Կիևյան փողոց 9, Ղազարոս Աղայանի անվան թիվ 63 դպրոցի առջև',
    installedYear: 1955, sculptor: 'Երեմ Վարդանյան',
    image: { ...commonsImage('ՂԱԶԱՐՈՍ ԱՂԱՅԱՆ (1).JPG', 'Ղազարոս Աղայանի կիսանդրին Երևանի Կիևյան փողոցում՝ թիվ 63 դպրոցի առջև', 'Armineaghayan', 'CC BY-SA 3.0'), fit: 'cover', position: 'center 25%' },
    source: { name: 'Վիքիպեդիա · Ղազարոս Աղայանի կիսանդրի (Երևան)', url: 'https://hy.wikipedia.org/wiki/Ղազարոս_Աղայանի_կիսանդրի_(Երևան)' },
  },
  {
    id: 'aghayan-dilijan-library', personId: 'aghayan',
    name: 'Ղազարոս Աղայանի հուշարձան', city: 'Դիլիջան',
    location: 'Մյասնիկյան փողոց 61, նախկին քաղաքային գրադարանի շենքի մուտքի մոտ',
    installedYear: 1976,
    image: commonsImage('Akhaian, in Dilijan.JPG', 'Ղազարոս Աղայանի հուշարձանը Դիլիջանի նախկին գրադարանի առջև', 'Beko', 'CC BY-SA 3.0'),
    source: { name: 'Հուշարձանների պետական ցուցակ · ARLIS', url: 'https://www.arlis.am/hy/acts/210712' },
  },
  {
    id: 'aznavour-gyumri-square', personId: 'aznavour',
    name: 'Շառլ Ազնավուրի հուշարձան', city: 'Գյումրի',
    location: 'Շառլ Ազնավուրի հրապարակ՝ նախկին Աստղի հրապարակ',
    installedYear: 2001, sculptor: 'Սամվել Պետրոսյան', architect: 'Ջիմ Թորոսյան',
    image: commonsImage('Statue of Charles Aznavour in Gyumri.jpg', 'Շառլ Ազնավուրի հուշարձանը Գյումրիի համանուն հրապարակում', 'Rita Willaert', 'CC BY 2.0'),
    source: { name: 'Արմենպրես · հուշարձանի բացումը', url: 'https://armenpress.am/hy/article/374007' },
  },
  {
    id: 'aznavour-yerevan-la-boheme', personId: 'aznavour',
    name: 'Շառլ Ազնավուրի «Լա Բոհեմ» հուշարձան', city: 'Երևան',
    location: 'Շառլ Ազնավուրի հրապարակ, «Մոսկվա» կինոթատրոնի դիմաց',
    openedYear: 2025, openedDate: '2025 թ. հուլիսի 18', sculptor: 'Դավիթ Մինասյան',
    image: commonsImage('Charles Aznavour statue in Yerevan, Abovyan street.jpg', 'Շառլ Ազնավուրի «Լա Բոհեմ» հուշարձանը Երևանի Շառլ Ազնավուրի հրապարակում', 'Armenian World', 'CC BY 4.0'),
    source: { name: 'Visit Yerevan · «Լա Բոհեմ»', url: 'https://visityerevan.am/uobjects/details/152/am/' },
  },
  {
    id: 'abraham-alikhanov-itep-plaque', personId: 'abraham-alikhanov',
    name: 'Աբրահամ Ալիխանովի հուշատախտակ', city: 'Մոսկվա',
    location: 'Բոլշայա Չերյոմուշկինսկայա փողոց 25, շենք 1, Տեսական և փորձարարական ֆիզիկայի ինստիտուտ (ԻՏԷՖ)',
    // The inscription's 1945–1968 range refers to his work here, not installation.
    // A date and appropriately credited photograph have not yet been verified.
    source: { name: 'Մոսկվայի հայկական հուշատախտակները · լուսանկարչական ակնարկ', url: 'https://russia-artsakh.ru/node/3007' },
  },
  {
    id: 'ayvazovsky-yerevan-circular-park', personId: 'ayvazovsky',
    name: 'Հովհաննես Այվազովսկու հուշարձան', city: 'Երևան',
    location: 'Օղակաձև զբոսայգի, Մոսկովյան փողոցի սկիզբ, Կամերային երաժշտության տան մոտ',
    openedYear: 2003, openedDate: '2003 թ. մայիսի 1', sculptor: 'Յուրի Պետրոսյան', architect: 'Ստեփան Քյուրքչյան',
    image: commonsImage('Statue of Hovhannes Aivazovsky, Yerevan 02.jpg', 'Հովհաննես Այվազովսկու արձանը Երևանի Օղակաձև զբոսայգում', '23artashes'),
    source: { name: 'Visit Yerevan', url: 'https://www.visityerevan.am/places/details/105/en/' },
  },
  {
    id: 'ayvazovsky-feodosia-gallery', personId: 'ayvazovsky',
    name: 'Հովհաննես Այվազովսկու հուշարձան', city: 'Թեոդոսիա',
    location: 'Այվազովսկու պատկերասրահի մուտքի դիմաց, Պատկերասրահի փողոց 2, Ղրիմ',
    installedYear: 1930, sculptor: 'Իլյա Գինցբուրգ',
    image: commonsImage('Feodosia Aivazovsky Monument.JPG', 'Այվազովսկու հուշարձանը Թեոդոսիայի պատկերասրահի դիմաց', 'Haidamac'),
    source: { name: 'Տրետյակովյան պատկերասրահի հանդես', url: 'https://www.tg-m.ru/articles/1-2017-54/otets-goroda-ivan-aivazovskii-i-feodosiya-istoriya-vzaimootnoshenii' },
  },
  {
    id: 'charents-yerevan-circular-park', personId: 'charents',
    name: 'Եղիշե Չարենցի հուշարձան', city: 'Երևան',
    location: 'Օղակաձև զբոսայգի, Սայաթ-Նովայի պողոտայի և Խանջյան փողոցի խաչմերուկ',
    openedYear: 1985, sculptor: 'Նիկողայոս Նիկողոսյան', architect: 'Ջիմ Թորոսյան',
    image: commonsImage('Charents in Circular Park.JPG', 'Եղիշե Չարենցի հուշարձանը Երևանի Օղակաձև զբոսայգում', 'Armineaghayan', 'CC BY-SA 3.0'),
    source: { name: 'Visit Yerevan', url: 'https://www.visityerevan.am/places/details/128/en/' },
  },
  {
    id: 'charents-tsaghkadzor-writers-plaque', personId: 'charents',
    name: 'Եղիշե Չարենցի հուշատախտակ', city: 'Ծաղկաձոր',
    location: 'Գրողների ստեղծագործական տուն, Պահլավունյաց փողոց',
    image: commonsImage('Yeghishe Charents plaque portrait, Tsakhkadzor House of Writers.jpg', 'Եղիշե Չարենցի դիմաքանդակով հուշատախտակը Ծաղկաձորում', 'Armineaghayan'),
    source: { name: 'Վիքիպահեստ · Հուշատախտակի լուսանկար և նկարագրություն', url: 'https://commons.wikimedia.org/wiki/File:Yeghishe_Charents_plaque_portrait,_Tsakhkadzor_House_of_Writers.jpg' },
  },
  {
    id: 'isahakyan-yerevan-circular-park', personId: 'isahakyan',
    name: 'Ավետիք Իսահակյանի հուշարձան', city: 'Երևան',
    location: 'Օղակաձև զբոսայգի, Աբովյան և Իսահակյան փողոցների մոտ',
    openedYear: 1965, openedDate: '1965 թ. հունիսի 12', sculptor: 'Սարգիս Բաղդասարյան', architect: 'Լիպարիտ Սադոյան',
    image: commonsImage('Avetik Isahakyan statue, Yerevan 02.jpg', 'Ավետիք Իսահակյանի բրոնզե արձանը Երևանի Օղակաձև զբոսայգում', '23artashes'),
    source: { name: 'Visit Yerevan', url: 'https://visityerevan.am/places/details/90/am/' },
  },
  {
    id: 'isahakyan-gyumri-theatre-square', personId: 'isahakyan',
    name: 'Ավետիք Իսահակյանի հուշարձան', city: 'Գյումրի',
    location: 'Թատերական հրապարակ, Վարդան Աճեմյանի անվան դրամատիկական թատրոնի մոտ',
    installedYear: 1975, sculptor: 'Նիկողայոս Նիկողոսյան', architect: 'Ջիմ Թորոսյան',
    image: commonsImage('Avetik Isahakyan monument 14-05-2019.jpg', 'Ավետիք Իսահակյանի նստած արձանը Գյումրու Թատերական հրապարակում', 'Armenak Margarian'),
    source: { name: 'Վիքիպահեստ · Պետական ցուցիչ 8.1/4.880', url: 'https://commons.wikimedia.org/wiki/Category:Sitting_statue_of_Avetiq_Isahakyan,_Gyumri' },
  },
  {
    id: 'parajanov-tbilisi-chardin', personId: 'parajanov',
    name: 'Սերգեյ Փարաջանովի հուշարձան', city: 'Թբիլիսի',
    location: 'Հին Թբիլիսի, Շարդենի փողոց, Վրաստան',
    openedYear: 2004, openedDate: '2004 թ. նոյեմբերի 6', sculptor: 'Վաժա Միքաբերիձե',
    image: commonsImage('Monument to Sergei Parajanov, Tbilisi.jpg', 'Սերգեյ Փարաջանովի հուշարձանը Թբիլիսիի Շարդենի փողոցում', 'GeoO'),
    source: { name: 'Փարաջանով–Վարդանով ինստիտուտ', url: 'https://parajanov.com/monument/' },
  },
  {
    id: 'parajanov-yerevan-pantheon', personId: 'parajanov',
    name: 'Սերգեյ Փարաջանովի մահարձան', city: 'Երևան',
    location: 'Կոմիտասի անվան պանթեոն, Արշակունյաց պողոտա',
    installedYear: 1999, sculptor: 'Արա Շիրազ և Ասլան Մխիթարյան',
    image: commonsImage('Komitas Pantheon, Yerevan, Sergey Parajanov Grave (1).jpg', 'Սերգեյ Փարաջանովի մահարձանը Երևանի Կոմիտասի անվան պանթեոնում', '23artashes'),
    source: { name: 'Վիքիպահեստ · Մահարձանի լուսանկարներ և տվյալներ', url: 'https://commons.wikimedia.org/wiki/Category:Grave_of_Sergei_Parajanov' },
  },
  {
    id: 'frunzik-gyumri-theatre-square', personId: 'frunzik',
    name: 'Մհեր Մկրտչյանի հուշարձան', city: 'Գյումրի',
    location: 'Թատերական հրապարակ, Վարդան Աճեմյանի անվան դրամատիկական թատրոնի մոտ',
    installedYear: 2005, sculptor: 'Արա Շիրազ',
    image: commonsImage('Mher Mkrtchyan monument 15-05-2019.jpg', 'Մհեր Մկրտչյանի նստած արձանը Գյումրու Թատերական հրապարակում', 'Armenak Margarian'),
    source: { name: '168 ժամ · Հուշարձանի նկարագրություն և հարցազրույց քանդակագործի հետ', url: 'https://archive.168.am/en/articles/132' },
  },
  {
    id: 'frunzik-yerevan-shahumyan-park', personId: 'frunzik',
    name: 'Մհեր Մկրտչյանի հուշարձան', city: 'Երևան',
    location: 'Ստեփան Շահումյանի անվան պուրակ',
    openedYear: 2026, openedDate: '2026 թ. հոկտեմբերի 10',
    image: commonsImage('Mher Mkrtchyan monument, Yerevan 01.jpg', 'Մհեր Մկրտչյանի հուշարձանը Երևանի Շահումյանի անվան պուրակում', '23artashes', 'CC BY 4.0'),
    source: { name: 'Հայաստանի հանրային ռադիո', url: 'https://hy.armradio.am/archives/763383' },
  },
  {
    id: 'saryan-yerevan-pantheon', personId: 'saryan',
    name: 'Մարտիրոս Սարյանի մահարձան', city: 'Երևան',
    location: 'Կոմիտասի անվան պանթեոն, Արշակունյաց պողոտա',
    image: commonsImage('Komitas Pantheon, Yerevan, Martiros Saryan Grave (11).JPG', 'Մարտիրոս Սարյանի մահարձանը Երևանի Կոմիտասի անվան պանթեոնում', '23artashes'),
    source: { name: 'Վիքիպահեստ · Մահարձանի լուսանկարներ', url: 'https://commons.wikimedia.org/wiki/Category:Grave_of_Martiros_Saryan' },
  },
  {
    id: 'tamanyan-yerevan-pantheon', personId: 'tamanyan',
    name: 'Ալեքսանդր Թամանյանի մահարձան', city: 'Երևան',
    location: 'Կոմիտասի անվան պանթեոն, Արշակունյաց պողոտա',
    image: commonsImage('Komitas Pantheon, Yerevan, Alexander Tamanyan Grave 01.jpg', 'Ալեքսանդր Թամանյանի մահարձանը Երևանի Կոմիտասի անվան պանթեոնում', '23artashes'),
    source: { name: 'Վիքիպահեստ · Մահարձանի լուսանկարներ', url: 'https://commons.wikimedia.org/wiki/Category:Grave_of_Alexander_Tamanyan' },
  },
  {
    id: 'saroyan-yerevan-mashtots', personId: 'saroyan',
    name: 'Վիլյամ Սարոյանի հուշարձան', city: 'Երևան',
    location: 'Մաշտոցի պողոտայի և Մոսկովյան փողոցի խաչմերուկի մոտ',
    openedYear: 2008, sculptor: 'Դավիթ Երևանցի (Բաբայան)', architect: 'Լևոն Իգիթյան, Ռուբեն Հասրաթյան',
    image: commonsImage('Namrood-20241230-Yerevan-William-Saroyan-Monument-01.jpg', 'Վիլյամ Սարոյանի արձանը Երևանի կենտրոնում', 'Namrood'),
    source: { name: 'Visit Yerevan', url: 'https://visityerevan.am/places/details/96/en/' },
  },
  {
    id: 'saroyan-yerevan-pantheon', personId: 'saroyan',
    name: 'Վիլյամ Սարոյանի մահարձան', city: 'Երևան',
    location: 'Կոմիտասի անվան պանթեոն, Արշակունյաց պողոտա',
    image: commonsImage("William Saroyan's grave, Yerevan 01.jpg", 'Վիլյամ Սարոյանի մահարձանը Երևանի Կոմիտասի անվան պանթեոնում', 'GeoO'),
    source: { name: 'Ֆրեզնոյի հայկական թանգարան', url: 'https://armof.org/tours/william-saroyan-tour/' },
  },
  {
    id: 'sevak-yerevan-school', personId: 'sevak',
    name: 'Պարույր Սևակի հուշապատ', city: 'Երևան',
    location: 'Պարույր Սևակի անվան թիվ 123 դպրոցի պատին, Էրեբունի',
    installedYear: 1978, sculptor: 'Արա Շիրազ', architect: 'Ջիմ Թորոսյան',
    image: commonsImage('Հուշարձան Պարոյր Սևակին (4).jpg', 'Պարույր Սևակի բրոնզե կերպարը դպրոցի հուշապատին', 'Armineaghayan', 'CC BY-SA 3.0'),
    source: { name: 'Հայաստանի կենտրոնական բանկ · Պարույր Սևակի հուշարձանը', url: 'https://www.cba.am/file_manager/Currency/Programs/Dram-2018.pdf#page=42' },
  },
  {
    id: 'sevak-zangakatun-grave', personId: 'sevak',
    name: 'Պարույր Սևակի մահարձան', city: 'Զանգակատուն',
    location: 'Պարույր Սևակի տուն-թանգարանի բակ, Արարատի մարզ',
    image: commonsImage('Grave of Paruyr Sevak 04.jpg', 'Պարույր Սևակի մահարձանը Զանգակատան տուն-թանգարանի բակում', '23artashes'),
    source: { name: 'ՀՀ իրավական տեղեկատվական համակարգ · Արարատի մարզի հուշարձաններ', url: 'https://old.arlis.am/documentview.aspx?docID=210715' },
  },
  {
    id: 'djivan-gasparyan-yerevan-pantheon', personId: 'djivan-gasparyan',
    name: 'Ջիվան Գասպարյանի կիսանդրի-մահարձան', city: 'Երևան',
    location: 'Կոմիտասի անվան պանթեոն, Արշակունյաց պողոտա',
    openedYear: 2022, openedDate: '2022 թ. հուլիսի 6', sculptor: 'Ալեքսան Բաբայան', architect: 'Ալեքսան Բաբայան',
    image: commonsImage('Ջիվան Գասպարյանի հուշաքարը Կոմիտասի անվան զբոսայգու պանթեոնում.jpg', 'Ջիվան Գասպարյանի մահարձանը Երևանի Կոմիտասի անվան պանթեոնում', 'Արարատ Թրվանց'),
    source: { name: 'Հայաստանի հանրային ռադիո', url: 'https://en.armradio.am/2022/07/06/djivan-gasparyans-bronze-bust-unveiled-at-komitas-pantheon-in-yerevan/' },
  },
  {
    id: "khachaturian-arabkir",
    personId: "khachaturian",
    name: "Արամ Խաչատրյանի կիսանդրի",
    city: "Երևան",
    location: "Արաբկիր, Արամ Խաչատրյան փողոցի 19 շենքի հարևանությամբ",
    installedYear: 2013,
    sculptor: "Գևորգ Գևորգյան",
    image: {
      src: "/images/monuments/people/khachaturian-arabkir.webp",
      alt: "Արամ Խաչատրյանի կիսանդրի · Երևան · Արաբկիր, Արամ Խաչատրյան փողոցի 19 շենքի հարևանությամբ",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D4%B1%D6%80%D5%A1%D5%B4_%D4%BD%D5%A1%D5%B9%D5%A1%D5%BF%D6%80%D5%B5%D5%A1%D5%B6%D5%AB_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB_1.jpg",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Արամ Խաչատրյանի կիսանդրի (Երևան)",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D6%80%D5%A1%D5%B4_%D4%BD%D5%A1%D5%B9%D5%A1%D5%BF%D6%80%D5%B5%D5%A1%D5%B6%D5%AB_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB_%28%D4%B5%D6%80%D6%87%D5%A1%D5%B6%29"
    }
  },
  {
    id: "komitas-vagharshapat",
    personId: "komitas",
    name: "Կոմիտասի հուշարձան",
    city: "Վաղարշապատ",
    location: "Կոմիտասի հրապարակ",
    installedYear: 1969,
    sculptor: "Երվանդ Քոչար",
    image: {
      src: "/images/monuments/people/komitas-vagharshapat.webp",
      alt: "Կոմիտասի հուշարձան · Վաղարշապատ · Կոմիտասի հրապարակ",
      credit: "Arman musikyan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Komitas_Statues_in_Ejmicin_002.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Կոմիտասի հուշարձան (Վաղարշապատ)",
      url: "https://hy.wikipedia.org/wiki/%D4%BF%D5%B8%D5%B4%D5%AB%D5%BF%D5%A1%D5%BD%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%28%D5%8E%D5%A1%D5%B2%D5%A1%D6%80%D5%B7%D5%A1%D5%BA%D5%A1%D5%BF%29"
    }
  },
  {
    id: "komitas-paris",
    personId: "komitas",
    name: "Կոմիտասի հուշարձան",
    city: "Փարիզ",
    location: "8-րդ շրջան, Cours Albert-Ier, Place du Canada",
    openedYear: 2003,
    openedDate: "2003 թ. ապրիլի 24",
    sculptor: "Դավիթ Երևանցի",
    image: {
      src: "/images/monuments/people/komitas-paris.webp",
      alt: "Կոմիտասի հուշարձան · Փարիզ · 8-րդ շրջան, Cours Albert-Ier, Place du Canada",
      credit: "Enirack · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Monument_Komitas_%C3%A0_Paris.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Փարիզի քաղաքապետարան · Կոմիտասի հուշարձան",
      url: "https://a06-v7.apps.paris.fr/a06/jsp/site/Portal.jsp?id_document=11484&items_per_page=100&page=ods-solr.display_document&query=sdf&sort_name=&sort_order=&terms=sdf"
    }
  },
  {
    id: "sayat-nova-gyumri",
    personId: "sayat-nova",
    name: "Սայաթ-Նովայի հուշարձան",
    city: "Գյումրի",
    location: "Սայաթ-Նովա փողոց",
    installedYear: 2015,
    sculptor: "Արտուշ Պապոյան",
    image: {
      src: "/images/monuments/people/sayat-nova-gyumri.webp",
      alt: "Սայաթ-Նովայի հուշարձան · Գյումրի · Սայաթ-Նովա փողոց",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%8D%D5%A1%D5%B5%D5%A1%D5%A9-%D5%86%D5%B8%D5%BE%D5%A1%2C_%D4%B3%D5%B5%D5%B8%D6%82%D5%B4%D6%80%D5%AB.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Արմենպրես · Սայաթ-Նովայի արձանի տեղադրումը Գյումրիում",
      url: "https://armenpress.am/hy/article/804045"
    }
  },
  {
    id: "sayat-nova-khanjyan",
    personId: "sayat-nova",
    name: "Սայաթ-Նովայի կիսանդրի",
    city: "Երևան",
    location: "Սայաթ-Նովայի պողոտայի և Խանջյան փողոցի խաչմերուկ",
    installedYear: 2009,
    sculptor: "Թորոս Ռասթկելենյան",
    image: {
      src: "/images/monuments/people/sayat-nova-khanjyan.webp",
      alt: "Սայաթ-Նովայի կիսանդրի · Երևան · Սայաթ-Նովայի պողոտայի և Խանջյան փողոցի խաչմերուկ",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%C2%AB%D5%8D%D5%A1%D5%B5%D5%A1%D5%A9-%D5%86%D5%B8%D5%BE%D5%A1%D5%B5%D5%AB%C2%BB_%D5%A2%D6%80%D5%B8%D5%B6%D5%A6%D5%A1%D5%B1%D5%B8%D6%82%D5%B5%D5%AC_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB.jpg",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Սայաթ-Նովայի կիսանդրի (Երևան)",
      url: "https://hy.wikipedia.org/wiki/%D5%8D%D5%A1%D5%B5%D5%A1%D5%A9-%D5%86%D5%B8%D5%BE%D5%A1%D5%B5%D5%AB_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB_%28%D4%B5%D6%80%D6%87%D5%A1%D5%B6%29"
    }
  },
  {
    id: "tatevatsi-goris",
    personId: "tatevatsi",
    name: "Գրիգոր Տաթևացու հուշարձան",
    city: "Գորիս",
    location: "Գրիգոր Տաթևացու հրապարակ",
    openedYear: 2010,
    openedDate: "2010 թ. հոկտեմբերի 16",
    sculptor: "Նարեկ Օրդյան",
    architect: "Սևադա Զաքարյան",
    image: {
      src: "/images/monuments/people/tatevatsi-goris.webp",
      alt: "Գրիգոր Տաթևացու հուշարձան · Գորիս · Գրիգոր Տաթևացու հրապարակ",
      credit: "Արարատ Թրվանց · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D4%B3%D6%80%D5%AB%D5%A3%D5%B8%D6%80_%D5%8F%D5%A1%D5%A9%D6%87%D5%A1%D6%81%D5%B8%D6%82_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6%D5%A8_%D4%B3%D5%B8%D6%80%D5%AB%D5%BD%D5%B8%D6%82%D5%B4%D5%9D_%D4%B3%D6%80%D5%AB%D5%A3%D5%B8%D6%80_%D5%8F%D5%A1%D5%A9%D6%87%D5%A1%D6%81%D5%B8%D6%82_%D5%A1%D5%B6%D5%BE%D5%A1%D5%B6_%D5%B0%D6%80%D5%A1%D5%BA%D5%A1%D6%80%D5%A1%D5%AF%D5%B8%D6%82%D5%B4.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Գրիգոր Տաթևացու հուշարձան (Գորիս)",
      url: "https://hy.wikipedia.org/wiki/%D4%B3%D6%80%D5%AB%D5%A3%D5%B8%D6%80_%D5%8F%D5%A1%D5%A9%D6%87%D5%A1%D6%81%D5%B8%D6%82_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%28%D4%B3%D5%B8%D6%80%D5%AB%D5%BD%29"
    }
  },
  {
    id: "teryan-chinari",
    personId: "teryan",
    name: "Վահան Տերյանի արձան",
    city: "Երևան",
    location: "Մալաթիա-Սեբաստիա, Չինարի պուրակ",
    installedYear: 2007,
    sculptor: "Նիկողայոս Նիկողոսյան",
    image: {
      src: "/images/monuments/people/teryan-chinari.webp",
      alt: "Վահան Տերյանի արձան · Երևան · Մալաթիա-Սեբաստիա, Չինարի պուրակ",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%8E%D5%A1%D5%B0%D5%A1%D5%B6_%D5%8F%D5%A5%D6%80%D5%B5%D5%A1%D5%B6_%2811%29.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Վահան Տերյանի հուշարձան (Երևան, Մալաթիա-Սեբաստիա)",
      url: "https://hy.wikipedia.org/wiki/%D5%8E%D5%A1%D5%B0%D5%A1%D5%B6_%D5%8F%D5%A5%D6%80%D5%B5%D5%A1%D5%B6%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%28%D4%B5%D6%80%D6%87%D5%A1%D5%B6%2C_%D5%84%D5%A1%D5%AC%D5%A1%D5%A9%D5%AB%D5%A1-%D5%8D%D5%A5%D5%A2%D5%A1%D5%BD%D5%BF%D5%AB%D5%A1%29"
    }
  },
  {
    id: "tumanyan-dsegh",
    personId: "tumanyan",
    name: "Հովհաննես Թումանյանի հուշարձան",
    city: "Դսեղ",
    location: "Գյուղի կենտրոն",
    installedYear: 1969,
    sculptor: "Ղուկաս Չուբարյան",
    architect: "Լիպարիտ Սադոյան",
    image: {
      src: "/images/monuments/people/tumanyan-dsegh.webp",
      alt: "Հովհաննես Թումանյանի հուշարձան · Դսեղ · Գյուղի կենտրոն",
      credit: "A.arpi.a · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%80%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%D5%80%D5%B8%D5%BE%D5%B0%D5%A1%D5%B6%D5%B6%D5%A5%D5%BD_%D4%B9%D5%B8%D6%82%D5%B4%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6%D5%AB%D5%B6%2C_%D4%B4%D5%BD%D5%A5%D5%B2_02.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Հովհաննես Թումանյանի հուշարձան (Դսեղ)",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D5%B8%D5%BE%D5%B0%D5%A1%D5%B6%D5%B6%D5%A5%D5%BD_%D4%B9%D5%B8%D6%82%D5%B4%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%28%D4%B4%D5%BD%D5%A5%D5%B2%29"
    }
  },
  {
    id: "tumanyan-dsegh-museum",
    personId: "tumanyan",
    name: "Հովհաննես Թումանյանի կիսանդրի",
    city: "Դսեղ",
    location: "Հովհաննես Թումանյանի տուն-թանգարանի բակ",
    installedYear: 1953,
    sculptor: "Այծեմնիկ Ուրարտու",
    image: {
      src: "/images/monuments/people/tumanyan-dsegh-museum.webp",
      alt: "Հովհաննես Թումանյանի կիսանդրի · Դսեղ · Հովհաննես Թումանյանի տուն-թանգարանի բակ",
      credit: "A.arpi.a · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%80%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%D5%80%D5%B8%D5%BE%D5%B0%D5%A1%D5%B6%D5%B6%D5%A5%D5%BD_%D4%B9%D5%B8%D6%82%D5%B4%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6%D5%AB%D5%B6%2C_%D5%BF%D5%B8%D6%82%D5%B6-%D5%A9%D5%A1%D5%B6%D5%A3%D5%A1%D6%80%D5%A1%D5%B6%D5%AB_%D5%A2%D5%A1%D5%AF%D5%B8%D6%82%D5%B4%2C_%D5%A3._%D4%B4%D5%BD%D5%A5%D5%B2_01.jpg",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "ԱՐԼԻՍ · Լոռու մարզի հուշարձանների պետական ցուցակ, Դսեղ, կետ 41.1",
      url: "https://arlis.am/hy/acts/210717/print/act_changes"
    }
  },
  {
    id: "sayat-nova-tbilisi-old-town",
    personId: "sayat-nova",
    name: "Սայաթ-Նովայի հուշարձան",
    city: "Թբիլիսի",
    location: "Հին Թբիլիսի, Սուրբ Գևորգ եկեղեցու հյուսիսային պատի մոտ",
    openedYear: 2009,
    openedDate: "2009 թ. հունիսի 7",
    image: {
      src: "/images/monuments/people/sayat-nova-tbilisi-old-town.webp",
      alt: "Սայաթ-Նովայի հուշարձան · Թբիլիսի · Հին Թբիլիսի, Սուրբ Գևորգ եկեղեցու հյուսիսային պատի մոտ",
      credit: "Valen1988 · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%8D%D5%A1%D5%B5%D5%A1%D5%A9-%D5%86%D5%B8%D5%BE%D5%A1%D5%B5%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6%D5%A8.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Հետք · Բացումը Թբիլիսիում",
      url: "https://hetq.am/hy/article/37451"
    }
  },
]

export const personMonuments = monumentRecords.filter(monument => Boolean(armenianPortraits[monument.personId]))

export { monumentMapUrl } from '../utils/monumentMap'

// CMS-managed profile: source records are retained here without inserting a
// second copy into the legacy client catalog. Publish these as MONUMENT records.
export const kirkKerkorianMonuments: PersonMonument[] = [
  {
    id: 'kirk-kerkorian-gyumri', personId: 'kirk-kerkorian',
    name: 'Քըրք Քըրքորյանի հուշարձան', city: 'Գյումրի',
    location: 'Քըրք Քըրքորյան (նախկին Աբովյան) փողոց, «Հոկտեմբեր» կինոթատրոնի հարևանությամբ',
    openedYear: 2018, openedDate: '2018 թ. հունիսի 24', sculptor: 'Արտուշ Պապոյան',
    image: commonsImage('Monument of Kirk Kerkorian in Gyumri.jpg', 'Քըրք Քըրքորյանի քայլող արձանը Գյումրիում', 'Violmsyan'),
    source: { name: 'Արմենպրես · Գյումրու հուշարձանի բացումը', url: 'https://armenpress.am/hy/article/938713' },
  },
  {
    id: 'kirk-kerkorian-spitak', personId: 'kirk-kerkorian',
    name: 'Քըրք Քըրքորյանի կիսանդրի', city: 'Սպիտակ',
    location: 'Սուրբ Հարություն եկեղեցու հարևանությամբ',
    openedYear: 2019, openedDate: '2019 թ. դեկտեմբերի 7', sculptor: 'Լևոն Թոքմաջյան',
    // The credited Public Radio photographs currently fail to load; retain
    // the verified site without publishing a broken image URL.
    source: { name: 'Արմենպրես · Սպիտակի կիսանդրու բացումը', url: 'https://armenpress.am/hy/article/998064' },
  },
]

// Additional sites for the CMS directory. Keep the legacy filtered list intact.
export const directoryMonuments: PersonMonument[] = [
  {
    id: "kochar-tbilisi-pushkin",
    personId: "kochar",
    name: "Երվանդ Քոչարի հուշատախտակը Թբիլիսիում",
    city: "Թբիլիսի",
    location: "Ալեքսանդր Պուշկինի փողոց 13, Վրաստան",
    openedYear: 2025,
    openedDate: "2025 թ. նոյեմբերի 18",
    image: {
      src: "/images/monuments/people/kochar-tbilisi-pushkin.webp",
      alt: "Երվանդ Քոչարի վրացերեն և անգլերեն հուշատախտակի բացումը Թբիլիսիի Պուշկինի փողոցում",
      credit: "Ալիք մեդիա",
      sourceUrl: "https://www.aliq.ge/thbilisium-bacvec-metcanun-hay-nkarich-ev-khandakagortc-yervand-khochari-hushataxtakeh/",
      license: "© AliQ Media Georgia",
      licenseUrl: "https://www.aliq.ge/thbilisium-bacvec-metcanun-hay-nkarich-ev-khandakagortc-yervand-khochari-hushataxtakeh/",
      fit: "contain"
    },
    source: {
      name: "Հայկական կրթական միջավայր · ՀՀ ԿԳՄՍՆ",
      url: "https://www.armedu.am/index.php/am/news/view/12962"
    }
  },
  {
    id: "kochar-yerevan-demirchyan",
    personId: "kochar",
    name: "Երվանդ Քոչարի հուշատախտակը Երևանում",
    city: "Երևան",
    location: "Դերենիկ Դեմիրճյան փողոց",
    installedPeriod: "Ոչ ուշ, քան 2019 թ. փետրվարի 7-ը՝ ըստ թվագրված լուսանկարի",
    image: {
      src: "/images/monuments/people/kochar-yerevan-demirchyan.webp",
      alt: "Երվանդ Քոչարի անունով քանդակազարդ հուշատախտակը Դերենիկ Դեմիրճյան փողոցում",
      credit: "Armineaghayan / Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Yervand_Kochar%27s_plaque.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      fit: "contain"
    },
    source: {
      name: "Wikimedia Commons",
      url: "https://commons.wikimedia.org/wiki/File:Yervand_Kochar%27s_plaque.jpg"
    }
  },
  {
    id: "kochar-yerevan-pantheon",
    personId: "kochar",
    name: "Երվանդ Քոչարի շիրիմը",
    city: "Երևան",
    location: "Քաղաքային պանթեոն, Թոխմախի գերեզմանատուն",
    installedPeriod: "Ոչ ուշ, քան 2024 թ. հունիսը՝ ըստ հիշատակի արարողության լուսանկարի",
    image: {
      src: "/images/monuments/people/kochar-yerevan-pantheon.webp",
      alt: "Հիշատակի արարողություն Երվանդ Քոչարի ծաղկապատ շիրիմի մոտ՝ Երևանի քաղաքային պանթեոնում",
      credit: "Հայկական կրթական միջավայր / ՀՀ ԿԳՄՍՆ",
      sourceUrl: "https://www.armedu.am/index.php/am/news/view/10633",
      license: "Օգտագործումը՝ պարտադիր հղումով",
      licenseUrl: "https://www.armedu.am/index.php/am/news/view/10633",
      fit: "contain"
    },
    source: {
      name: "HUSH.am · Տապանաքարը",
      url: "https://hush.am/hy/grave/hush72ba2b4df264b00/qochar-ervan-ervan-yervand-ervan-qochar-kochar"
    }
  },
  {
    id: "boghos-nubar-paris",
    personId: "boghos-nubar",
    name: "Պողոս Նուբարի բրոնզե կիսանդրին (1974 թ.)",
    city: "Փարիզ",
    location: "Հայ ուսանողների տան նախասրահ, Ժուրդան պողոտա 57, Ֆրանսիա",
    installedPeriod: "Ոչ ուշ, քան 2009 թ. դեկտեմբերը՝ ըստ թվագրված լուսանկարի",
    sculptor: "Րաֆֆի Սարգսյան",
    image: {
      src: "/images/monuments/people/boghos-nubar-paris.webp",
      alt: "Պողոս Նուբարի կիսանդրին Փարիզի Հայ ուսանողների տանը",
      credit: "Varmin / Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Boghos_Nubar_Pacha_Buste.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
      fit: "contain"
    },
    source: {
      name: "Իլ դը Ֆրանսի մշակութային ժառանգության գույքացուցակ",
      url: "https://inventaire.iledefrance.fr/dossier/IA75000029"
    }
  },
  {
    id: "boghos-nubar-cairo",
    personId: "boghos-nubar",
    name: "Պողոս Նուբարի հուշակոթողը Կահիրեում",
    city: "Կահիրե",
    location: "Հելիոպոլիս, ՀՄԸՄ «Նուբար» մարզական ակումբի մուտքի մոտ, Եգիպտոս",
    openedYear: 2014,
    openedDate: "25 հոկտեմբերի 2014 թ.",
    architect: "Նաիրի Համբիկյանի «Heritage Management» ճարտարապետական ընկերություն",
    image: {
      src: "/images/monuments/people/boghos-nubar-cairo.webp",
      alt: "Հուշակոթողի բացումը Կահիրեի «Նուբար» ակումբի մուտքի մոտ",
      credit: "ՀԲԸՄ Եգիպտոս",
      sourceUrl: "https://agbuegypt.com/all-archives/?selected=2014&start=2005",
      license: "Ազատ արտոնագիր նշված չէ",
      licenseUrl: "https://agbuegypt.com/all-archives/?selected=2014&start=2005",
      fit: "contain"
    },
    source: {
      name: "ՀԲԸՄ Եգիպտոս · 2014 թվականի տարեգրություն",
      url: "https://agbuegypt.com/all-archives/?selected=2014&start=2005"
    }
  },
  {
    "id": "soghomon-tehlirian-maralik",
    "personId": "soghomon-tehlirian",
    "name": "Սողոմոն Թեհլիրյանի արձանը Մարալիկում",
    "city": "Մարալիկ",
    "location": "Մարալիկի կենտրոնական հրապարակ",
    "openedYear": 2015,
    "openedDate": "2015 թ. ապրիլի 22",
    "sculptor": "Սամվել Պետրոսյան",
    "image": {
      "src": "/images/monuments/people/soghomon-tehlirian-maralik.webp",
      "alt": "Սողոմոն Թեհլիրյան · Մարալիկ · Մարալիկի կենտրոնական հրապարակ",
      "credit": "Mila Antoni · Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Soghomon_Tehleryan_Statue_in_Maralik.jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "fit": "contain"
    },
    "source": {
      "name": "Հետք · Երանուհի Սողոյան",
      "url": "https://hetq.am/hy/article/59818"
    }
  },
  {
    "id": "soghomon-tehlirian-gyumri",
    "installedPeriod": "Ոչ ուշ, քան 2013 թ. օգոստոսը՝ ըստ թվագրված լուսանկարի",
    "personId": "soghomon-tehlirian",
    "name": "Սողոմոն Թեհլիրյանի կիսանդրին Հաղթանակի զբոսայգում",
    "city": "Գյումրի",
    "location": "Հաղթանակի զբոսայգի",
    "image": {
      "src": "/images/monuments/people/soghomon-tehlirian-gyumri.webp",
      "alt": "Սողոմոն Թեհլիրյան · Գյումրի · Հաղթանակի զբոսայգի",
      "credit": "Armineaghayan · Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Soghomon_Tehleryan.JPG",
      "license": "CC BY-SA 3.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
      "fit": "contain"
    },
    "source": {
      "name": "Հուշարձանի լուսանկար և տեղադրության տվյալներ · 8.1/4.876",
      "url": "https://commons.wikimedia.org/wiki/File:Soghomon_Tehleryan.JPG"
    }
  },
  {
    "id": "soghomon-tehlirian-yerevan",
    "personId": "soghomon-tehlirian",
    "name": "Սողոմոն Թեհլիրյանի կիսանդրին Աջափնյակում",
    "city": "Երևան",
    "location": "Աջափնյակ, Շինարարների, Էստոնական և Առաքելյան փողոցների խաչմերուկի հարավարևմտյան կողմ",
    "installedYear": 2003,
    "sculptor": "Լևոն Թոքմաջյան",
    "image": {
      "src": "/images/monuments/people/soghomon-tehlirian-yerevan.webp",
      "alt": "Սողոմոն Թեհլիրյան · Երևան · Աջափնյակ, Շինարարների, Էստոնական և Առաքելյան փողոցների խաչմերուկի հարավարևմտյան կողմ",
      "credit": "Visit Yerevan",
      "sourceUrl": "https://www.visityerevan.am/places/details/444/am/",
      "license": "Ազատ արտոնագիր նշված չէ",
      "licenseUrl": "https://www.visityerevan.am/places/details/444/am/",
      "fit": "contain"
    },
    "source": {
      "name": "Visit Yerevan · պետական ցուցիչ 1.1.17",
      "url": "https://www.visityerevan.am/places/details/444/am/"
    }
  },
  {
    "id": "soghomon-tehlirian-marseille",
    "personId": "soghomon-tehlirian",
    "name": "Սողոմոն Թեհլիրյանի կիսանդրին Մարսելում",
    "city": "Մարսել",
    "location": "Բոմոն թաղամաս, Մարսել, Ֆրանսիա",
    "openedYear": 2024,
    "openedDate": "2024 թ. մարտի 15",
    "image": {
      "src": "/images/monuments/people/soghomon-tehlirian-marseille.webp",
      "alt": "Սողոմոն Թեհլիրյան · Մարսել · Բոմոն թաղամաս, Մարսել, Ֆրանսիա",
      "credit": "Hayrenadarc · Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Soghomon_Tehlirian_Marseilles.jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "fit": "contain"
    },
    "source": {
      "name": "Alpha News · բացման լուսաբանում",
      "url": "https://alphanews.am/en/statue-honoring-soghomon-tehlirian-inaugurated-in-frances-marseille/"
    }
  },
  {
    "id": "soghomon-tehlirian-fresno",
    "installedYear": 1969,
    "personId": "soghomon-tehlirian",
    "name": "Սողոմոն Թեհլիրյանի գերեզմանի հուշարձանը",
    "city": "Ֆրեզնո",
    "location": "Մասիս-Արարատ հայկական գերեզմանատուն, Ֆրեզնո, Կալիֆոռնիա, ԱՄՆ",
    "image": {
      "src": "/images/monuments/people/soghomon-tehlirian-fresno.webp",
      "alt": "Սողոմոն Թեհլիրյան · Ֆրեզնո · Մասիս-Արարատ հայկական գերեզմանատուն, Ֆրեզնո, Կալիֆոռնիա, ԱՄՆ",
      "credit": "Asost · Wikimedia Commons",
      "sourceUrl": "https://commons.wikimedia.org/wiki/File:Soghomon_Tehlirian_Monument_Fresno_CA_March_20_2022.jpg",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "fit": "contain"
    },
    "source": {
      "name": "Cambridge University Press · The Talat-Tehlirian Complex",
      "url": "https://www.cambridge.org/core/journals/comparative-studies-in-society-and-history/article/talattehlirian-complex-contentious-narratives-of-martyrdom-and-revenge-in-postconflict-societies/152D0D8351F37E6952BECD0AEEB5E56B"
    }
  },
  {
    id: "hovhannes-lazaryan-moscow",
    personId: "hovhannes-lazaryan",
    name: "Լազարյան ճեմարանի հիմնադիրների հուշասյունը",
    city: "Մոսկվա",
    location: "Հայկական նրբանցք, նախկին Լազարյան ճեմարանի շենքի բակ, այժմ՝ ՌԴ-ում ՀՀ դեսպանություն",
    installedYear: 1822,
    image: {
      src: "/images/monuments/people/hovhannes-lazaryan-moscow.webp",
      alt: "Հովհաննես և Հովակիմ Լազարյանների դիմաքանդակներով հուշասյունը Մոսկվայի Լազարյան ճեմարանի առջև",
      credit: "NVO · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Moscow,_embassy_of_Armenia_(2).jpg",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
      fit: "contain"
    },
    source: {
      name: "Մոսկվայի հայկական թանգարան · Լազարյան ճեմարանի հիմնադիրների հուշասյունը",
      url: "https://www.armmuseum.ru/news-blog/2018/9/2/-"
    }
  },
  {
    id: "azaryan-school",
    personId: "azaryan",
    name: "Ալբերտ Ազարյանի կիսանդրին",
    city: "Երևան",
    location: "Մոսկովյան 3, Ալբերտ Ազարյանի անվան մարմնամարզության մարզադպրոցի բակ",
    installedYear: 2022,
    openedYear: 2022,
    sculptor: "Գերասիմ Շահվերդյան",
    image: {
      src: "/images/monuments/people/azaryan-school.webp",
      alt: "Մեդալներով պատկերված Ալբերտ Ազարյանի կիսանդրին մարզադպրոցի բակում",
      credit: "Երևանի քաղաքապետարան · Visit Yerevan",
      sourceUrl: "https://visityerevan.am/places/details/355/am/",
      license: "Ազատ արտոնագիր նշված չէ",
      licenseUrl: "https://visityerevan.am/places/details/355/am/",
      fit: "contain"
    },
    source: {
      name: "Երևանի քաղաքապետարան · Ալբերտ Ազարյանի կիսանդրու բացումը",
      url: "https://yerevan.am/hy/news/erewanowm-bats-vel-e-albert-azaryani-kisandrin/"
    }
  },
  {
    id: "azaryan-pantheon",
    personId: "azaryan",
    name: "Ալբերտ Ազարյանի արձանը Կոմիտասի անվան պանթեոնում",
    city: "Երևան",
    location: "Կոմիտասի անվան զբոսայգու պանթեոն, Ալբերտ Ազարյանի շիրիմ",
    openedYear: 2024,
    sculptor: "Գոռ Դավթյան",
    image: {
      src: "/images/monuments/people/azaryan-pantheon.webp",
      alt: "Օղակների վրա «Ազարյանական խաչ» վարժությունը կատարող մարզիկի բրոնզե արձանը",
      credit: "«Հետք»",
      sourceUrl: "https://hetq.am/en/article/169226",
      license: "Ազատ արտոնագիր նշված չէ",
      licenseUrl: "https://hetq.am/en/article/169226",
      fit: "contain"
    },
    source: {
      name: "«Հետք» · Ալբերտ Ազարյանի արձանը Կոմիտասի անվան պանթեոնում",
      url: "https://hetq.am/en/article/169226"
    }
  },
  {
    id: "sundukyan-yerevan",
    personId: "sundukyan",
    name: "Գաբրիել Սունդուկյանի հուշարձան",
    city: "Երևան",
    location: "Գաբրիել Սունդուկյանի անվան ազգային ակադեմիական թատրոնի առջև",
    installedYear: 1972,
    sculptor: "Արա Հարությունյան",
    image: {
      src: "/images/monuments/people/sundukyan-yerevan.webp",
      alt: "Գաբրիել Սունդուկյանի հուշարձան · Երևան",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%80%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%D4%B3%D5%A1%D5%A2%D6%80%D5%AB%D5%A5%D5%AC_%D5%8D%D5%B8%D6%82%D5%B6%D5%A4%D5%B8%D6%82%D5%AF%D5%B5%D5%A1%D5%B6%D5%AB_%282%29.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Գաբրիել Սունդուկյանի հուշարձան",
      url: "https://hy.wikipedia.org/wiki/%D4%B3%D5%A1%D5%A2%D6%80%D5%AB%D5%A5%D5%AC_%D5%8D%D5%B8%D6%82%D5%B6%D5%A4%D5%B8%D6%82%D5%AF%D5%B5%D5%A1%D5%B6%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%28%D4%B5%D6%80%D6%87%D5%A1%D5%B6%29"
    }
  },
  {
    id: "paronyan-yerevan",
    personId: "paronyan",
    name: "Հակոբ Պարոնյանի հուշարձան",
    city: "Երևան",
    location: "Ազատության պողոտայի 12 և 14 շենքերի միջև",
    installedYear: 1965,
    sculptor: "Սարգիս Բաղդասարյան",
    image: {
      src: "/images/monuments/people/paronyan-yerevan.webp",
      alt: "Հակոբ Պարոնյանի հուշարձան · Երևան",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Hakob_Paronyan_Monument.jpg",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Հակոբ Պարոնյանի հուշարձան",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D5%A1%D5%AF%D5%B8%D5%A2_%D5%8A%D5%A1%D6%80%D5%B8%D5%B6%D5%B5%D5%A1%D5%B6%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%28%D4%B5%D6%80%D6%87%D5%A1%D5%B6%29"
    }
  },
  {
    id: "nar-dos-yerevan",
    personId: "nar-dos",
    name: "Նար-Դոսի կիսանդրի",
    city: "Երևան",
    location: "Քաջազնունու փողոց 12/1, թիվ 14 դպրոցի առջև",
    installedYear: 1956,
    sculptor: "Սամվել Մանասյան, Ն. Վարդանյան",
    image: {
      src: "/images/monuments/people/nar-dos-yerevan.webp",
      alt: "Նար-Դոսի կիսանդրի · Երևան",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%80%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6%60_%D5%86%D5%A1%D6%80_%D4%B4%D5%B8%D5%BD%D5%AB_%281%29.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Նար-Դոսի կիսանդրի",
      url: "https://hy.wikipedia.org/wiki/%D5%86%D5%A1%D6%80-%D4%B4%D5%B8%D5%BD%D5%AB_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB_%28%D4%B5%D6%80%D6%87%D5%A1%D5%B6%29"
    }
  },
  {
    id: "shirvanzade-yerevan",
    personId: "shirvanzade",
    name: "Ալեքսանդր Շիրվանզադեի կիսանդրի",
    city: "Երևան",
    location: "Վաղարշյան փողոց, թիվ 21 դպրոցի առջև",
    installedYear: 1958,
    sculptor: "Արա Հարությունյան",
    architect: "Ֆենիքս Դարբինյան",
    image: {
      src: "/images/monuments/people/shirvanzade-yerevan.webp",
      alt: "Ալեքսանդր Շիրվանզադեի կիսանդրի · Երևան",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%87%D5%AB%D6%80%D5%BE%D5%A1%D5%B6%D5%A6%D5%A1%D5%A4%D5%A5.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Ալեքսանդր Շիրվանզադեի կիսանդրի",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%AC%D5%A5%D6%84%D5%BD%D5%A1%D5%B6%D5%A4%D6%80_%D5%87%D5%AB%D6%80%D5%BE%D5%A1%D5%B6%D5%A6%D5%A1%D5%A4%D5%A5%D5%AB_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB_%28%D4%B5%D6%80%D6%87%D5%A1%D5%B6%29"
    }
  },
  {
    id: "shiraz-yerevan",
    personId: "shiraz",
    name: "Հովհաննես Շիրազի հուշարձան",
    city: "Երևան",
    location: "Մալաթիա-Սեբաստիա, Երիտասարդություն զբոսայգի, Սուրբ Երրորդություն եկեղեցու մոտ",
    installedYear: 2005,
    sculptor: "Արա Շիրազ",
    architect: "Աշոտ Սմբատյան",
    image: {
      src: "/images/monuments/people/shiraz-yerevan.webp",
      alt: "Հովհաննես Շիրազի հուշարձան · Երևան",
      credit: "Mayer Hovann · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Statue_of_Hovhannes_Shiraz.png",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Visit Yerevan",
      url: "https://visityerevan.am/places/details/262/am/"
    }
  },
  {
    id: "sahyan-sisian",
    personId: "sahyan",
    name: "Համո Սահյանի հուշարձան",
    city: "Սիսիան",
    location: "Կենտրոնական հրապարակին հարող փողոց-զբոսայգում",
    installedYear: 2004,
    sculptor: "Գետիկ Բաղդասարյան",
    image: {
      src: "/images/monuments/people/sahyan-sisian.webp",
      alt: "Համո Սահյանի հուշարձան · Սիսիան",
      credit: "Albero · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%80%D5%A1%D5%B4%D5%B8_%D5%8D%D5%A1%D5%B0%D5%B5%D5%A1%D5%B6.jpg",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Համո Սահյանի հուշարձան",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D5%A1%D5%B4%D5%B8_%D5%8D%D5%A1%D5%B0%D5%B5%D5%A1%D5%B6%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%28%D5%8D%D5%AB%D5%BD%D5%AB%D5%A1%D5%B6%29"
    }
  },
  {
    id: "yesayan-proshyan",
    personId: "yesayan",
    name: "Զապել Եսայանի հուշարձան",
    city: "Պռոշյան",
    location: "Կոտայքի մարզ, Զապել Եսայան ագրոբիզնեսի կենտրոնի այգում",
    openedYear: 2022,
    openedDate: "2022 թ. հոկտեմբերի 9",
    sculptor: "Նունե Թումանյան",
    image: {
      src: "/images/monuments/people/yesayan-proshyan.webp",
      alt: "Զապել Եսայանի հուշարձան · Պռոշյան",
      credit: "Narek Avetisyan /Narek75/ · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Zabel_Yesayan_Statue.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Զապել Եսայանի հուշարձան",
      url: "https://hy.wikipedia.org/wiki/%D4%B6%D5%A1%D5%A2%D5%A5%D5%AC_%D4%B5%D5%BD%D5%A1%D5%B5%D5%A1%D5%B6%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6"
    }
  },
  {
    id: "varoujan-yerevan",
    personId: "varoujan",
    name: "Դանիել Վարուժանի կիսանդրի",
    city: "Երևան",
    location: "Սեբաստիայի փողոց 19, թիվ 89 դպրոցի առջև",
    installedYear: 1974,
    sculptor: "Թորգոմ Չորեքչյան",
    image: {
      src: "/images/monuments/people/varoujan-yerevan.webp",
      alt: "Դանիել Վարուժանի կիսանդրի · Երևան",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D4%B4%D5%A1%D5%B6%D5%AB%D5%A5%D5%AC_%D5%8E%D5%A1%D6%80%D5%B8%D6%82%D5%AA%D5%A1%D5%B6%D5%AB_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB%D5%B6_%D5%B6%D6%80%D5%A1_%D5%A1%D5%B6%D5%BE%D5%A1%D5%B6_%D5%A4%D5%BA%D6%80%D5%B8%D6%81%D5%AB_%D5%A1%D5%BC%D5%BB%D6%87_%284%29.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Դանիել Վարուժանի կիսանդրի",
      url: "https://hy.wikipedia.org/wiki/%D4%B4%D5%A1%D5%B6%D5%AB%D5%A5%D5%AC_%D5%8E%D5%A1%D6%80%D5%B8%D6%82%D5%AA%D5%A1%D5%B6%D5%AB_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB_%28%D4%B5%D6%80%D6%87%D5%A1%D5%B6%29"
    }
  },
  {
    id: "ruben-sevak-yerevan",
    personId: "ruben-sevak",
    name: "Ռուբեն Սևակի կիսանդրի",
    city: "Երևան",
    location: "Բաբայան փողոց 40, թիվ 151 դպրոցի առջև",
    installedYear: 1995,
    sculptor: "Լևոն Թոքմաջյան",
    image: {
      src: "/images/monuments/people/ruben-sevak-yerevan.webp",
      alt: "Ռուբեն Սևակի կիսանդրի · Երևան",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Ruben_Sevak_bust_%281%29.JPG",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Ռուբեն Սևակի կիսանդրի",
      url: "https://hy.wikipedia.org/wiki/%D5%8C%D5%B8%D6%82%D5%A2%D5%A5%D5%B6_%D5%8D%D6%87%D5%A1%D5%AF%D5%AB_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB_%28%D4%B5%D6%80%D6%87%D5%A1%D5%B6%29"
    }
  },
  {
    id: "minas-yerevan",
    personId: "minas",
    name: "Մինաս Ավետիսյանի կիսանդրի",
    city: "Երևան",
    location: "Քանաքեռ-Զեյթուն, Մինաս Ավետիսյանի անվան զբոսայգի",
    installedYear: 2005,
    sculptor: "Գևորգ Գևորգյան, Ռոբերտ Բալայան",
    image: {
      src: "/images/monuments/people/minas-yerevan.webp",
      alt: "Մինաս Ավետիսյանի կիսանդրի · Երևան",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Minas_Avetisyan_bust.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Մինաս Ավետիսյանի կիսանդրի",
      url: "https://hy.wikipedia.org/wiki/%D5%84%D5%AB%D5%B6%D5%A1%D5%BD_%D4%B1%D5%BE%D5%A5%D5%BF%D5%AB%D5%BD%D5%B5%D5%A1%D5%B6%D5%AB_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB_%28%D4%B5%D6%80%D6%87%D5%A1%D5%B6%29"
    }
  },
  {
    id: "spendiaryan-yerevan",
    personId: "spendiaryan",
    name: "Ալեքսանդր Սպենդիարյանի հուշարձան",
    city: "Երևան",
    location: "Ազատության հրապարակ, օպերայի և բալետի թատրոնի առջև",
    openedYear: 1957,
    openedDate: "1957 թ. նոյեմբերի 17",
    sculptor: "Արա Սարգսյան, Ղուկաս Չուբարյան",
    architect: "Գրիգոր Աղաբաբյան, Ֆենիքս Դարբինյան",
    image: {
      src: "/images/monuments/people/spendiaryan-yerevan.webp",
      alt: "Ալեքսանդր Սպենդիարյանի հուշարձան · Երևան",
      credit: "Armenak Margarian · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Alex_Spendiaryan.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Ալեքսանդր Սպենդիարյանի հուշարձան",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D5%AC%D5%A5%D6%84%D5%BD%D5%A1%D5%B6%D5%A4%D6%80_%D5%8D%D5%BA%D5%A5%D5%B6%D5%A4%D5%AB%D5%A1%D6%80%D5%B5%D5%A1%D5%B6%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%28%D4%B5%D6%80%D6%87%D5%A1%D5%B6%29"
    }
  },
  {
    id: "sos-sargsyan-stepanavan",
    personId: "sos-sargsyan",
    name: "Սոս Սարգսյանի հուշարձան",
    city: "Ստեփանավան",
    location: "Սոս Սարգսյանի փողոցին հարող այգի",
    openedYear: 2014,
    openedDate: "2014 թ. հոկտեմբերի 26",
    sculptor: "Դավիթ Մինասյան",
    image: {
      src: "/images/monuments/people/sos-sargsyan-stepanavan.webp",
      alt: "Սոս Սարգսյանի հուշարձան · Ստեփանավան",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Sos_Sargsyan%27s_Monument.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Սոս Սարգսյանի հուշարձան",
      url: "https://hy.wikipedia.org/wiki/%D5%8D%D5%B8%D5%BD_%D5%8D%D5%A1%D6%80%D5%A3%D5%BD%D5%B5%D5%A1%D5%B6%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%28%D5%8D%D5%BF%D5%A5%D6%83%D5%A1%D5%B6%D5%A1%D5%BE%D5%A1%D5%B6%29"
    }
  },
  {
    id: "papazian-yerevan",
    personId: "papazian",
    name: "Վահրամ Փափազյանի կիսանդրի",
    city: "Երևան",
    location: "Կոմիտասի պողոտայի և Վահրամ Փափազյան փողոցի խաչմերուկ",
    installedYear: 2012,
    openedYear: 2012,
    openedDate: "2012 թ. մայիսի 2",
    sculptor: "Լևոն Թոքմաջյան",
    image: {
      src: "/images/monuments/people/papazian-yerevan.webp",
      alt: "Վահրամ Փափազյանի կիսանդրի · Երևան",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Vahram_Papazyan_Statue.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Այցելեք Երևան · Վահրամ Փափազյանի հուշարձան",
      url: "https://visityerevan.am/places/details/133/am/"
    }
  },
  {
    id: "papazian-pantheon",
    personId: "papazian",
    name: "Վահրամ Փափազյանի մահարձանը",
    city: "Երևան",
    location: "Կոմիտասի անվան զբոսայգու պանթեոն",
    installedYear: 1980,
    sculptor: "Ռ. Քյուրքչյան",
    architect: "Ս. Քյուրքչյան",
    image: {
      src: "/images/monuments/people/papazian-pantheon.webp",
      alt: "Վահրամ Փափազյանի մահարձանը Կոմիտասի անվան պանթեոնում",
      credit: "23artashes · Wikimedia Commons · չափափոխված",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Komitas_Pantheon,_Yerevan,_Vahram_Papazyan_Grave_(14).JPG",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "ՀՀ կառավարության հուշարձանների պետական ցուցակ · Երևան, 1.11/19.36",
      url: "https://www.arlis.am/hy/acts/210714"
    }
  },
  {
    id: "shahinyan-yerevan",
    personId: "shahinyan",
    name: "Հրանտ Շահինյանի հուշարձան",
    city: "Երևան",
    location: "Հրանտ Շահինյանի անվան մարմնամարզության դպրոցին հարող տարածք",
    openedYear: 2014,
    openedDate: "2014 թ. հոկտեմբերի 9",
    sculptor: "Գերասիմ Շահվերդյան",
    architect: "Սարգիս Սարդարյան",
    image: {
      src: "/images/monuments/people/shahinyan-yerevan.webp",
      alt: "Հրանտ Շահինյանի հուշարձան · Երևան",
      credit: "23artashes · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%80%D6%80%D5%A1%D5%B6%D5%BF-%D5%87%D5%A1%D5%B0%D5%AB%D5%B6%D5%B5%D5%A1%D5%B6%D5%AB-%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_05.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Հրանտ Շահինյանի հուշարձան",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D6%80%D5%A1%D5%B6%D5%BF_%D5%87%D5%A1%D5%B0%D5%AB%D5%B6%D5%B5%D5%A1%D5%B6%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%28%D4%B5%D6%80%D6%87%D5%A1%D5%B6%29"
    }
  },
  {
    id: "vazgen-sargsyan-ararat",
    personId: "vazgen-sargsyan",
    name: "Վազգեն Սարգսյանի հուշարձան",
    city: "Արարատ",
    location: "Արարատ քաղաքի զբոսայգի",
    openedYear: 2009,
    openedDate: "2009 թ. սեպտեմբերի 21",
    sculptor: "Արայիկ Ալեքյան",
    architect: "Պարգև Սեդրակյան",
    image: {
      src: "/images/monuments/people/vazgen-sargsyan-ararat.webp",
      alt: "Վազգեն Սարգսյանի հուշարձան · Արարատ",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%C2%AB%D5%8E%D5%A1%D5%A6%D5%A3%D5%A5%D5%B6_%D5%8D%D5%A1%D6%80%D5%A3%D5%BD%D5%B5%D5%A1%D5%B6%D5%AB%C2%BB_%D5%A1%D6%80%D5%B1%D5%A1%D5%B6%D5%A8_%D4%B1%D6%80%D5%A1%D6%80%D5%A1%D5%BF%D5%B8%D6%82%D5%B4.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Վազգեն Սարգսյանի հուշարձան",
      url: "https://hy.wikipedia.org/wiki/%D5%8E%D5%A1%D5%A6%D5%A3%D5%A5%D5%B6_%D5%8D%D5%A1%D6%80%D5%A3%D5%BD%D5%B5%D5%A1%D5%B6%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%28%D4%B1%D6%80%D5%A1%D6%80%D5%A1%D5%BF%29"
    }
  },
  {
    id: "vazgen-sargsyan-kapan",
    personId: "vazgen-sargsyan",
    name: "Վազգեն Սարգսյանի կիսանդրի",
    city: "Կապան",
    location: "Բաղաբուրջի հուշահամալիր",
    openedYear: 2015,
    openedDate: "2015 թ. ապրիլի 2",
    image: {
      src: "/images/monuments/people/vazgen-sargsyan-kapan.webp",
      alt: "Վազգեն Սարգսյանի կիսանդրի · Կապան",
      credit: "Արմինե Ավագյան · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%8E%D5%A1%D5%A6%D5%A3%D5%A5%D5%B6_%D5%8D%D5%A1%D6%80%D5%A3%D5%BD%D5%B5%D5%A1%D5%B6%D5%AB_%D5%A2%D6%80%D5%B8%D5%B6%D5%A6%D5%A5_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB%D5%B6_%D4%BF%D5%A1%D5%BA%D5%A1%D5%B6%D5%B8%D6%82%D5%B4.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Վազգեն Սարգսյանի կիսանդրի",
      url: "https://hy.wikipedia.org/wiki/%D5%8E%D5%A1%D5%A6%D5%A3%D5%A5%D5%B6_%D5%8D%D5%A1%D6%80%D5%A3%D5%BD%D5%B5%D5%A1%D5%B6%D5%AB_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB_%28%D4%BF%D5%A1%D5%BA%D5%A1%D5%B6%29"
    }
  },
  {
    id: "karen-demirchyan-complex",
    personId: "karen-demirchyan",
    name: "Կարեն Դեմիրճյանի հուշարձան",
    city: "Երևան",
    location: "Լենինգրադյան փողոց, Կարեն Դեմիրճյանի անվան մարզահամերգային համալիրի դիմաց",
    openedYear: 2023,
    openedDate: "2023 թ. սեպտեմբերի 9",
    sculptor: "Սարգիս Բաբայան",
    architect: "Լևոն Առաքելյան",
    image: {
      src: "/images/monuments/people/karen-demirchyan-complex.webp",
      alt: "Կարեն Դեմիրճյանի հուշարձան · Երևան",
      credit: "Sargisbabayan1986 · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Karen_Demirchyan02.jpg",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/"
    },
    source: {
      name: "Visit Yerevan",
      url: "https://www.visityerevan.am/places/details/413/am/"
    }
  },
  {
    id: "karen-demirchyan-school-139",
    personId: "karen-demirchyan",
    name: "Կարեն Դեմիրճյանի կիսանդրի",
    city: "Երևան",
    location: "Նոր Նորք, Նելսոն Ստեփանյան փողոց 3, թիվ 139 դպրոցի առջև",
    installedYear: 2003,
    sculptor: "Համլետ Մատինյան",
    image: {
      src: "/images/monuments/people/karen-demirchyan-school-139.webp",
      alt: "Կարեն Դեմիրճյանի կիսանդրի · Երևան",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Karen_Demirchyan_bust_1.JPG",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Կարեն Դեմիրճյանի կիսանդրի",
      url: "https://hy.wikipedia.org/wiki/%D4%BF%D5%A1%D6%80%D5%A5%D5%B6_%D4%B4%D5%A5%D5%B4%D5%AB%D6%80%D5%B3%D5%B5%D5%A1%D5%B6%D5%AB_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB_%28%D4%B5%D6%80%D6%87%D5%A1%D5%B6%29"
    }
  },
  {
    id: "proshyan-ashtarak",
    personId: "proshyan",
    name: "Պերճ Պռոշյանի կիսանդրի",
    city: "Աշտարակ",
    location: "Պերճ Պռոշյանի տուն-թանգարանի բակ",
    installedYear: 1948,
    sculptor: "Սուրեն Ստեփանյան",
    image: {
      src: "/images/monuments/people/proshyan-ashtarak.webp",
      alt: "Պերճ Պռոշյանի կիսանդրի · Աշտարակ · Պերճ Պռոշյանի տուն-թանգարանի բակ",
      credit: "Vahagn Grigoryan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%8A%D5%A5%D6%80%D5%B3_%D5%8A%D5%BC%D5%B8%D5%B7%D5%B5%D5%A1%D5%B6.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Պերճ Պռոշյանի կիսանդրի (Աշտարակ)",
      url: "https://hy.wikipedia.org/wiki/%D5%8A%D5%A5%D6%80%D5%B3_%D5%8A%D5%BC%D5%B8%D5%B7%D5%B5%D5%A1%D5%B6%D5%AB_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB_%28%D4%B1%D5%B7%D5%BF%D5%A1%D6%80%D5%A1%D5%AF%29"
    }
  },
  {
    id: "tigranyan-yerevan",
    personId: "armen-tigranyan",
    name: "Արմեն Տիգրանյանի հուշարձան",
    city: "Երևան",
    location: "Օղակաձև զբոսայգի",
    installedYear: 1987,
    sculptor: "Արտաշես Հովսեփյան",
    architect: "Էդմոնդ Տիգրանյան",
    image: {
      src: "/images/monuments/people/tigranyan-yerevan.webp",
      alt: "Արմեն Տիգրանյանի հուշարձան · Երևան · Օղակաձև զբոսայգի",
      credit: "Beko · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D4%B1%D6%80%D5%B4%D5%A5%D5%B6_%D5%8F%D5%AB%D5%A3%D6%80%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%D4%B5%D6%80%D6%87%D5%A1%D5%B6%D5%AB_%D5%95%D5%B2%D5%A1%D5%AF%D5%A1%D5%B1%D6%87_%D5%A6%D5%A2%D5%B8%D5%BD%D5%A1%D5%B5%D5%A3%D5%B8%D6%82%D5%B4_01.png",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Արմեն Տիգրանյանի հուշարձան (Երևան)",
      url: "https://hy.wikipedia.org/wiki/%D4%B1%D6%80%D5%B4%D5%A5%D5%B6_%D5%8F%D5%AB%D5%A3%D6%80%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%28%D4%B5%D6%80%D6%87%D5%A1%D5%B6%29"
    }
  },
  {
    id: "tigranyan-gyumri",
    personId: "armen-tigranyan",
    name: "Արմեն Տիգրանյանի հուշարձան",
    city: "Գյումրի",
    location: "Արմեն Տիգրանյանի անվան զբոսայգի",
    installedPeriod: "1960-ական թթ.",
    sculptor: "Խաչատուր Իսկանդարյան",
    architect: "Էդմոնդ Տիգրանյան",
    image: {
      src: "/images/monuments/people/tigranyan-gyumri.webp",
      alt: "Արմեն Տիգրանյանի հուշարձան · Գյումրի · Արմեն Տիգրանյանի անվան զբոսայգի",
      credit: "Arman musikyan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D4%B1%D6%80%D5%B4%D5%A5%D5%B6_%D5%8F%D5%AB%D5%A3%D6%80%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6%D5%A8_%D4%B3%D5%B5%D5%B8%D6%82%D5%B4%D6%80%D5%AB%D5%B8%D6%82%D5%B4_01.jpg",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "ԱՐԼԻՍ · Շիրակի մարզի անշարժ հուշարձանների պետական ցուցակ",
      url: "https://www.arlis.am/hy/acts/12877"
    }
  },
  {
    id: "demirchyan-abovyan",
    personId: "demirchyan",
    name: "Դերենիկ Դեմիրճյանի հուշակոթող",
    city: "Երևան",
    location: "Աբովյան փողոց 29, տուն-թանգարան տանող ճանապարհին",
    installedYear: 1977,
    architect: "Ռազմիկ Ալավերդյան",
    image: {
      src: "/images/monuments/people/demirchyan-abovyan.webp",
      alt: "Դերենիկ Դեմիրճյանի հուշակոթող · Երևան · Աբովյան փողոց 29, տուն-թանգարան տանող ճանապարհին",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%80%D5%B8%D6%82%D5%B7%D5%A1%D5%AF%D5%B8%D5%A9%D5%B8%D5%B2%60_%D4%B4%D5%A5%D6%80%D5%A5%D5%B6%D5%AB%D5%AF_%D4%B4%D5%A5%D5%B4%D5%AB%D6%80%D5%B3%D5%B5%D5%A1%D5%B6%D5%AB.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "ԱՐԼԻՍ · Երևան, 1.6/17.2",
      url: "https://www.arlis.am/hy/acts/154750"
    }
  },
  {
    id: "aram-manukyan-yerevan",
    personId: "aram-manukyan",
    name: "Արամ Մանուկյանի արձան",
    city: "Երևան",
    location: "Արամի և Նալբանդյան փողոցների խաչմերուկի մոտ",
    openedYear: 2018,
    openedDate: "2018 թ. հուլիսի 17",
    sculptor: "Դավիթ Մինասյան",
    image: {
      src: "/images/monuments/people/aram-manukyan-yerevan.webp",
      alt: "Արամ Մանուկյանի արձան · Երևան · Արամի և Նալբանդյան փողոցների խաչմերուկի մոտ",
      credit: "Ben Men Lyun · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Statue_of_Aram_Manukyan_in_Yerevan_002.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "ՀՀ վարչապետի աշխատակազմ · Արձանի բացումը",
      url: "https://www.primeminister.am/hy/statements-and-messages/item/2018/07/17/Nikol-Pashinyan-opening-the-monument-to-Aram-Manukyan/"
    }
  },
  {
    id: "aram-manukyan-kapan",
    personId: "aram-manukyan",
    name: "Արամ Մանուկյանի կիսանդրի",
    city: "Կապան",
    location: "Քաղաքապետարանի մերձակա պուրակ",
    installedYear: 2009,
    sculptor: "Լևոն Թոքմաջյան",
    image: {
      src: "/images/monuments/people/aram-manukyan-kapan.webp",
      alt: "Արամ Մանուկյանի կիսանդրի · Կապան · Քաղաքապետարանի մերձակա պուրակ",
      credit: "Արարատ Թրվանց · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D4%B1%D6%80%D5%A1%D5%B4_%D5%84%D5%A1%D5%B6%D5%B8%D6%82%D5%AF%D5%B5%D5%A1%D5%B6%D5%AB_%D5%A1%D5%B6%D5%BE%D5%A1%D5%B6_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%D4%BF%D5%A1%D5%BA%D5%A1%D5%B6%D5%B8%D6%82%D5%B4.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Սյունյաց երկիր · Արամ Մանուկյան",
      url: "https://syuniacyerkir.am/hayots-mets-aramy-kapana-tnits"
    }
  },
  {
    id: "andranik-ozanyan-malatia",
    personId: "andranik-ozanyan",
    name: "Զորավար Անդրանիկի արձան",
    city: "Երևան",
    location: "Մալաթիա-Սեբաստիա, Վահան Զատիկյանի անվան զբոսայգի",
    installedPeriod: "1999 թ. աշուն։ Բացմանը ցուցադրվել է գիպսե տարբերակը, իսկ աշնանը տեղադրվել է քարե արձանը։",
    openedYear: 1999,
    openedDate: "1999 թ. փետրվարի 25",
    installedYear: 1999,
    sculptor: "Ռաֆիկ Սարգսյան",
    architect: "Աշոտ Սմբատյան",
    image: {
      src: "/images/monuments/people/andranik-ozanyan-malatia.webp",
      alt: "Զորավար Անդրանիկի արձան · Երևան · Մալաթիա-Սեբաստիա, Վահան Զատիկյանի անվան զբոսայգի",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D4%B6%D5%B8%D6%80%D5%A1%D5%BE%D5%A1%D6%80_%D4%B1%D5%B6%D5%A4%D6%80%D5%A1%D5%B6%D5%AB%D5%AF12.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Այցելեք Երևան · Անդրանիկի արձան",
      url: "https://visityerevan.am/places/details/136/am/"
    }
  },
  {
    id: "andranik-ozanyan-kentron",
    personId: "andranik-ozanyan",
    name: "Զորավար Անդրանիկի հուշարձան",
    city: "Երևան",
    location: "Տիգրան Մեծի պողոտա, Սուրբ Գրիգոր Լուսավորիչ մայր եկեղեցու մոտ",
    openedYear: 2002,
    openedDate: "2002 թ. դեկտեմբերի 25",
    sculptor: "Արա Շիրազ",
    architect: "Ասլան Մխիթարյան",
    image: {
      src: "/images/monuments/people/andranik-ozanyan-kentron.webp",
      alt: "Զորավար Անդրանիկի հուշարձան · Երևան · Տիգրան Մեծի պողոտա, Սուրբ Գրիգոր Լուսավորիչ մայր եկեղեցու մոտ",
      credit: "Marcin Konsek · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:2014_Erywa%C5%84%2C_Pomnik_genera%C5%82a_Andranika_Ozaniana.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Զորավար Անդրանիկի հուշարձան",
      url: "https://hy.wikipedia.org/wiki/Անդրանիկ_Օզանյանի_հուշարձան_(Երևան,_Կենտրոն)"
    }
  },
  {
    id: "andranik-ozanyan-gyumri",
    personId: "andranik-ozanyan",
    name: "Անդրանիկ Օզանյանի հուշարձան",
    city: "Գյումրի",
    location: "Հաղթանակի պողոտա",
    installedYear: 1989,
    image: {
      src: "/images/monuments/people/andranik-ozanyan-gyumri.webp",
      alt: "Անդրանիկ Օզանյանի հուշարձան · Գյումրի · Հաղթանակի պողոտա",
      credit: "Arman musikyan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D4%B1%D5%B6%D5%A4%D6%80%D5%A1%D5%B6%D5%AB%D5%AF%D5%AB_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6%D5%A8_%D4%B3%D5%B5%D5%B8%D6%82%D5%B4%D6%80%D5%AB%D5%B8%D6%82%D5%B4_02.jpg",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Անդրանիկ Օզանյանի հուշարձան",
      url: "https://hy.wikipedia.org/wiki/Անդրանիկ_Օզանյանի_հուշարձան_(Գյումրի)"
    }
  },
  {
    id: "garegin-nzhdeh-yerevan",
    personId: "garegin-nzhdeh",
    name: "Գարեգին Նժդեհի արձան",
    city: "Երևան",
    location: "Արամի, Բուզանդի, Նալբանդյան և Հանրապետության փողոցների միջև գտնվող պուրակ",
    openedYear: 2016,
    openedDate: "2016 թ. մայիսի 28",
    sculptor: "Գագիկ Ստեփանյան",
    architect: "Ասլան Մխիթարյան",
    image: {
      src: "/images/monuments/people/garegin-nzhdeh-yerevan.webp",
      alt: "Գարեգին Նժդեհի արձան · Երևան · Արամի, Բուզանդի, Նալբանդյան և Հանրապետության փողոցների միջև գտնվող պուրակ",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Garegin_Nzhdeh_monument%2C_Yerevan%2C_ArmAg_%284%29.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Արմենպրես · Բացման արարողությունը",
      url: "https://armenpress.am/hy/article/848927"
    }
  },
  {
    id: "garegin-nzhdeh-kapan",
    personId: "garegin-nzhdeh",
    name: "Գարեգին Նժդեհի հուշարձան",
    city: "Կապան",
    location: "Քաղաքի սարալանջին, անտառի բացատում",
    installedYear: 2001,
    sculptor: "Գևորգ Գևորգյան, Ռոբերտ Բալայան",
    image: {
      src: "/images/monuments/people/garegin-nzhdeh-kapan.webp",
      alt: "Գարեգին Նժդեհի հուշարձան · Կապան · Քաղաքի սարալանջին, անտառի բացատում",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D4%B3%D4%B1%D5%90%D4%B5%D4%B3%D4%BB%D5%86_%D5%86%D4%BA%D4%B4%D4%B5%D5%80%2C_%D4%BF%D5%A1%D5%BA%D5%A1%D5%B6.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Գարեգին Նժդեհի հուշարձան",
      url: "https://hy.wikipedia.org/wiki/Գարեգին_Նժդեհի_հուշարձան_(Կապան)"
    }
  },
  {
    id: "hovhannes-bagramyan-yerevan",
    personId: "hovhannes-bagramyan",
    name: "Մարշալ Հովհաննես Բաղրամյանի ձիարձան",
    city: "Երևան",
    location: "Մարշալ Բաղրամյանի պողոտա, Հայաստանի ամերիկյան համալսարանի դիմաց",
    installedYear: 2003,
    sculptor: "Նորայր Կարգանյան",
    architect: "Էդուարդ Արևշատյան",
    image: {
      src: "/images/monuments/people/hovhannes-bagramyan-yerevan.webp",
      alt: "Մարշալ Հովհաննես Բաղրամյանի ձիարձան · Երևան · Մարշալ Բաղրամյանի պողոտա, Հայաստանի ամերիկյան համալսարանի դիմաց",
      credit: "Marshal Bagramyan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bagramyan_equestrian_statue.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Այցելեք Երևան · Մարշալ Բաղրամյանի հուշարձանը",
      url: "https://visityerevan.am/places/details/100/am/"
    }
  },
  {
    id: "monte-melkonian-vardenis",
    personId: "monte-melkonian",
    name: "Մոնթե Մելքոնյանի կիսանդրին Վարդենիսում",
    city: "Վարդենիս",
    location: "Խաղաղության հրապարակ, Մոնթե Մելքոնյանի անվան պուրակ",
    openedYear: 2021,
    openedDate: "25 նոյեմբերի 2021 թ.",
    sculptor: "Արթուր Շահինյան",
    architect: "Համլետ Գասպարյան",
    image: {
      src: "/images/monuments/people/monte-melkonian-vardenis.webp",
      alt: "Մոնթե Մելքոնյանի կիսանդրու բացումը Վարդենիսի Խաղաղության հրապարակում",
      credit: "Usanogh.am",
      sourceUrl: "https://www.usanogh.am/glxavor/monte-melqonyan-hushardzan-vardenis/",
      license: "Օգտագործումը՝ պարտադիր հղումով",
      licenseUrl: "https://www.usanogh.am/glxavor/monte-melqonyan-hushardzan-vardenis/",
      fit: "contain"
    },
    source: {
      name: "Արմենպրես · Վարդենիսի համայնքապետարան",
      url: "https://armenpress.am/hy/article/1069158"
    }
  },
  {
    id: "monte-melkonian-victory-park",
    personId: "monte-melkonian",
    name: "Մոնթե Մելքոնյանի կիսանդրի",
    city: "Երևան",
    location: "Հաղթանակ զբոսայգի",
    openedYear: 2007,
    openedDate: "2007 թ. նոյեմբերի 25",
    sculptor: "Գևորգ Գևորգյան, Սեյրան Ալոյան",
    architect: "Ասլան Մխիթարյան",
    image: {
      src: "/images/monuments/people/monte-melkonian-victory-park.webp",
      alt: "Մոնթե Մելքոնյանի կիսանդրի · Երևան · Հաղթանակ զբոսայգի",
      credit: "Yerevantsi · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Monte_Melkonian_bust_Victory_Park%2C_Yerevan2.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Արմենպրես · Մոնթե Մելքոնյանի կիսանդրու բացումը",
      url: "https://armenpress.am/hy/article/440643/amp"
    }
  },
  {
    id: "monte-melkonian-mashtots",
    personId: "monte-melkonian",
    name: "Մոնթե Մելքոնյանի հուշակոթող",
    city: "Երևան",
    location: "Մեսրոպ Մաշտոցի պողոտա",
    installedPeriod: "Ոչ ուշ, քան 2017 թ. հուլիսը՝ ըստ լուսանկարի",
    image: {
      src: "/images/monuments/people/monte-melkonian-mashtots.webp",
      alt: "Մոնթե Մելքոնյանի հուշակոթող · Երևան · Մեսրոպ Մաշտոցի պողոտա",
      credit: "Benoît Prieur · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Monte_Melkonian_Monument%2C_Mashtots_Avenue_%28Yerevan%29_July_2017.jpg",
      license: "CC0",
      licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/"
    },
    source: {
      name: "Wikimedia Commons · լուսանկարի նկարագրություն",
      url: "https://commons.wikimedia.org/wiki/File:Monte_Melkonian_Monument%2C_Mashtots_Avenue_%28Yerevan%29_July_2017.jpg"
    }
  },
  {
    id: "alexander-mantashyants-abovyan",
    personId: "alexander-mantashyants",
    name: "Ալեքսանդր Մանթաշյանցի հուշարձան",
    city: "Երևան",
    location: "Աբովյան փողոց, Կաթողիկե և Սուրբ Աննա եկեղեցիների հարևանությամբ",
    openedYear: 2012,
    openedDate: "2012 թ. ապրիլի 18",
    sculptor: "Տիգրան Արզումանյան",
    image: {
      src: "/images/monuments/people/alexander-mantashyants-abovyan.webp",
      alt: "Ալեքսանդր Մանթաշյանցի հուշարձան · Երևան · Աբովյան փողոց, Կաթողիկե և Սուրբ Աննա եկեղեցիների հարևանությամբ",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D4%B1%D5%AC%D5%A5%D6%84%D5%BD%D5%A1%D5%B6%D5%A4%D6%80_%D5%84%D5%A1%D5%B6%D5%A9%D5%A1%D5%B7%D5%B5%D5%A1%D5%B6_%282%29.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "ՀՀ կառավարություն · Հուշարձանի բացումը",
      url: "https://www.gov.am/am/news/item/9564/"
    }
  },
  {
    id: "calouste-gulbenkian-lisbon",
    personId: "calouste-gulbenkian",
    name: "Գալուստ Գյուլբենկյանի հուշարձան",
    city: "Լիսաբոն",
    location: "Գալուստ Գյուլբենկյան հիմնադրամի պարտեզ",
    openedYear: 1965,
    openedDate: "1965 թ. հուլիսի 20",
    sculptor: "Լեոպոլդու դե Ալմեյդա",
    image: {
      src: "/images/monuments/people/calouste-gulbenkian-lisbon.webp",
      alt: "Գալուստ Գյուլբենկյանի հուշարձան · Լիսաբոն · Գալուստ Գյուլբենկյան հիմնադրամի պարտեզ",
      credit: "OsvaldoGago · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Fundacao_Calouste_Gulbenkian_Lisboa.JPG",
      license: "CC BY-SA 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/"
    },
    source: {
      name: "Գալուստ Գյուլբենկյան հիմնադրամ · Հանդիսավոր բացումը",
      url: "https://gulbenkian.pt/jardim/documents/vista-de-frente-para-a-multidao-e-sobre-o-lago/"
    }
  },
  {
    id: "mkhitar-heratsi-yerevan",
    personId: "mkhitar-heratsi",
    name: "Մխիթար Հերացու կիսանդրի",
    city: "Երևան",
    location: "Մխիթար Հերացու հրապարակ",
    openedYear: 2010,
    openedDate: "2010 թ. հունիսի 25",
    sculptor: "Յուրի Պետրոսյան",
    architect: "Ասլան Մխիթարյան",
    image: {
      src: "/images/monuments/people/mkhitar-heratsi-yerevan.webp",
      alt: "Մխիթար Հերացու կիսանդրի · Երևան · Մխիթար Հերացու հրապարակ",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%84%D5%AD%D5%AB%D5%A9%D5%A1%D6%80_%D5%80%D5%A5%D6%80%D5%A1%D6%81%D5%B8%D6%82_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB.jpg",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Մխիթար Հերացու կիսանդրի",
      url: "https://hy.wikipedia.org/wiki/Մխիթար_Հերացու_կիսանդրի_(Երևան)"
    }
  },
  {
    id: "hrachya-acharyan-avan",
    personId: "hrachya-acharyan",
    name: "Հրաչյա Աճառյանի կիսանդրի",
    city: "Երևան",
    location: "Ավան, Աճառյան փողոց, թիվ 16 շենքի բակի մոտ",
    openedYear: 2015,
    openedDate: "2015 թ. նոյեմբերի 19",
    image: {
      src: "/images/monuments/people/hrachya-acharyan-avan.webp",
      alt: "Հրաչյա Աճառյանի կիսանդրի · Երևան · Ավան, Աճառյան փողոց, թիվ 16 շենքի բակի մոտ",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Hrachya_Acharyan%27s_bust_%28Avan%29_%287%29.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Արմենպրես · Աճառյանի կիսանդրու բացումը",
      url: "https://armenpress.am/hy/article/826354"
    }
  },
  {
    id: "hrachya-acharyan-mashtots",
    personId: "hrachya-acharyan",
    name: "Հրաչյա Աճառյանի հուշակոթող",
    city: "Երևան",
    location: "Մեսրոպ Մաշտոցի պողոտա 45",
    installedYear: 1982,
    sculptor: "Ա. Հովնաթանյան",
    image: {
      src: "/images/monuments/people/hrachya-acharyan-mashtots.webp",
      alt: "Հրաչյա Աճառյանի հուշակոթող · Երևան · Մեսրոպ Մաշտոցի պողոտա 45",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%80%D5%B8%D6%82%D5%B7%D5%A1%D5%AF%D5%B8%D5%A9%D5%B8%D5%B2%D5%9D_%D5%80%D6%80%D5%A1%D5%B9%D5%B5%D5%A1_%D4%B1%D5%B3%D5%A1%D5%BC%D5%B5%D5%A1%D5%B6%D5%AB%2C_ArmAg.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "ԱՐԼԻՍ · Երևան, 1.6/104",
      url: "https://www.arlis.am/en/acts/198065/download/act_changes#page=21"
    }
  },
  {
    id: "yousuf-karsh-ottawa",
    personId: "yousuf-karsh",
    name: "Յուսուֆ Քարշի կիսանդրի",
    city: "Օտտավա",
    location: "Ռիդո փողոցի և Մաքենզի պողոտայի խաչմերուկ",
    openedYear: 2017,
    openedDate: "2017 թ. հունիսի 9",
    sculptor: "Մկրտիչ Թարաքճյան",
    image: {
      src: "/images/monuments/people/yousuf-karsh-ottawa.webp",
      alt: "Յուսուֆ Քարշի կիսանդրի · Օտտավա · Ռիդո փողոցի և Մաքենզի պողոտայի խաչմերուկ",
      credit: "Arm Photographer · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bust_of_Yousuf_Karsh_in_Ottawa_%281%29.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Կանադայի կառավարություն · Յուսուֆ Քարշի կիսանդրին",
      url: "https://www.canada.ca/en/canadian-heritage/services/art-monuments/monuments/yousuf-karsh.html"
    }
  },
  {
    id: "babken-arakelyan-yerevan",
    personId: "babken-arakelyan",
    name: "Բաբկեն Առաքելյանի դիմաքանդակով հուշատախտակ",
    city: "Երևան",
    location: "Մեսրոպ Մաշտոցի պողոտա 16, գիտնականի բնակելի տան պատին",
    installedPeriod: "Ոչ ուշ, քան 2025 թ. դեկտեմբերը՝ ըստ լուսանկարի",
    image: {
      src: "/images/monuments/people/babken-arakelyan-yerevan.webp",
      alt: "Բաբկեն Առաքելյանի դիմաքանդակով հուշատախտակ · Երևան · Մեսրոպ Մաշտոցի պողոտա 16, գիտնականի բնակելի տան պատին",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bust_of_Babken_Arakelyan_on_Mashtots_Avenue_Yerevan.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Երևանի քաղաքապետարան · Հուշատախտակի տեղադրման հասցեն",
      url: "https://www.yerevan.am/uploads/media/default/0002/04/9cef53db9d86f27112935b092eaeeb3f592d5c00.pdf#page=1"
    }
  },
  {
    id: "hakob-meghapart-yerevan",
    personId: "hakob-meghapart",
    name: "Հակոբ Մեղապարտի հուշարձան",
    city: "Երևան",
    location: "Իսահակյան փողոց, Գրքի պալատի շենքի դիմաց",
    installedYear: 1987,
    sculptor: "Խաչատուր Իսկանդարյան",
    architect: "Մ. Ավագյան",
    image: {
      src: "/images/monuments/people/hakob-meghapart-yerevan.webp",
      alt: "Հակոբ Մեղապարտի հուշարձան · Երևան · Իսահակյան փողոց, Գրքի պալատի շենքի դիմաց",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:H._Meghapart.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Հակոբ Մեղապարտի հուշարձան",
      url: "https://hy.wikipedia.org/wiki/Հակոբ_Մեղապարտի_հուշարձան_(Երևան)"
    }
  },
  {
    id: "levon-orbeli-yerevan",
    personId: "levon-orbeli",
    name: "Լևոն Օրբելու հուշարձան",
    city: "Երևան",
    location: "Օրբելի եղբայրների փողոց 22, Ֆիզիոլոգիայի ինստիտուտի շենքի առջև",
    installedYear: 1973,
    image: {
      src: "/images/monuments/people/levon-orbeli-yerevan.webp",
      alt: "Լևոն Օրբելու հուշարձան · Երևան · Օրբելի եղբայրների փողոց 22, Ֆիզիոլոգիայի ինստիտուտի շենքի առջև",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D4%BC%D6%87%D5%B8%D5%B6_%D5%95%D6%80%D5%A2%D5%A5%D5%AC%D5%B8%D6%82_%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6%D5%A8.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "ԱՐԼԻՍ · Երևան, 1.3/17",
      url: "https://www.arlis.am/hy/acts/210714/download/act_changes#page=7"
    }
  },
  {
    id: "levon-orbeli-tsaghkadzor",
    personId: "levon-orbeli",
    name: "Լևոն, Հովսեփ և Ռուբեն Օրբելիների հուշարձան",
    city: "Ծաղկաձոր",
    location: "Օրբելի եղբայրների տուն-թանգարանի հարևանությամբ",
    installedYear: 1997,
    sculptor: "Արտաշես Հովսեփյան",
    architect: "Ռոմեո Ջուլհակյան",
    image: {
      src: "/images/monuments/people/levon-orbeli-tsaghkadzor.webp",
      alt: "Լևոն, Հովսեփ և Ռուբեն Օրբելիների հուշարձան · Ծաղկաձոր · Օրբելի եղբայրների տուն-թանգարանի հարևանությամբ",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%80%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6_%D4%BC%D6%87%D5%B8%D5%B6%2C_%D5%80%D5%B8%D5%BE%D5%BD%D5%A5%D6%83_%D6%87_%D5%8C%D5%B8%D6%82%D5%A2%D5%A5%D5%B6_%D5%95%D6%80%D5%A2%D5%A5%D5%AC%D5%AB_%D5%A5%D5%B2%D5%A2%D5%A1%D5%B5%D6%80%D5%B6%D5%A5%D6%80%D5%AB%D5%B6.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Լևոն, Հովսեփ և Ռուբեն Օրբելիների հուշարձան",
      url: "https://hy.wikipedia.org/wiki/Օրբելի_եղբայրների_հուշարձան_(Ծաղկաձոր)"
    }
  },
  {
    id: "toros-toramanyan-zvartnots",
    personId: "toros-toramanyan",
    name: "Թորոս Թորամանյանի կիսանդրի",
    city: "Վաղարշապատ",
    location: "«Զվարթնոց» պատմամշակութային արգելոց-թանգարանի տարածքում",
    installedPeriod: "Ոչ ուշ, քան 2015 թ. հունիսը՝ ըստ լուսանկարի",
    image: {
      src: "/images/monuments/people/toros-toramanyan-zvartnots.webp",
      alt: "Թորոս Թորամանյանի կիսանդրի · Վաղարշապատ · «Զվարթնոց» պատմամշակութային արգելոց-թանգարանի տարածքում",
      credit: "Arman musikyan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Toros_Toramanyan_monument_2015_jun_pic_01.JPG",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Wikimedia Commons · լուսանկարի նկարագրություն",
      url: "https://commons.wikimedia.org/wiki/File:Toros_Toramanyan_monument_2015_jun_pic_01.JPG"
    }
  },
  {
    id: "harutyun-shmavonyan-yerevan",
    personId: "harutyun-shmavonyan",
    name: "Հարություն Շմավոնյանի հուշարձան",
    city: "Երևան",
    location: "Մամուլի շենքի առջև",
    installedYear: 2004,
    sculptor: "Լևոն Թոքմաջյան",
    image: {
      src: "/images/monuments/people/harutyun-shmavonyan-yerevan.webp",
      alt: "Հարություն Շմավոնյանի հուշարձան · Երևան · Մամուլի շենքի առջև",
      credit: "Armineaghayan · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%80%D5%A1%D6%80%D5%B8%D6%82%D5%A9%D5%B5%D5%B8%D6%82%D5%B6_%D5%87%D5%B4%D5%A1%D5%BE%D5%B8%D5%B6%D5%B5%D5%A1%D5%B6.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Հարություն Շմավոնյանի հուշարձան",
      url: "https://hy.wikipedia.org/wiki/Հարություն_Շմավոնյանի_հուշարձան_(Երևան)"
    }
  },
  {
    id: "harutyun-shmavonyan-kolkata",
    personId: "harutyun-shmavonyan",
    name: "Հարություն Շմավոնյանի կիսանդրի",
    city: "Կալկաթա",
    location: "Սուրբ Նազարեթ հայկական եկեղեցու տարածքում",
    openedYear: 2005,
    openedDate: "2005 թ. դեկտեմբեր",
    sculptor: "Լևոն Թոքմաջյան",
    image: {
      src: "/images/monuments/people/harutyun-shmavonyan-kolkata.webp",
      alt: "Հարություն Շմավոնյանի կիսանդրի · Կալկաթա · Սուրբ Նազարեթ հայկական եկեղեցու տարածքում",
      credit: "Rangan Datta Wiki · Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Harutyun_Shmavonyan.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Հարություն Շմավոնյանի կիսանդրի",
      url: "https://hy.wikipedia.org/wiki/Հարություն_Շմավոնյանի_հուշարձան_(Երևան)"
    }
  },
  {
    id: "manuk-abeghyan-ysu",
    personId: "manuk-abeghyan",
    name: "Մանուկ Աբեղյանի բրոնզե կիսանդրին",
    city: "Երևան",
    location: "Ալեք Մանուկյան 1, ԵՊՀ կենտրոնական մասնաշենքի նախասրահ",
    installedPeriod: "Կիսանդրին ԵՊՀ նախասրահում արդեն կար 2026 թ. դեկտեմբերին՝ ըստ համալսարանի հրապարակման։",
    image: {
      src: "/images/monuments/people/manuk-abeghyan-ysu.webp",
      alt: "Մանուկ Աբեղյանի բրոնզե կիսանդրին ԵՊՀ կենտրոնական մասնաշենքի նախասրահում",
      credit: "Երևանի պետական համալսարան",
      sourceUrl: "https://www.ysu.am/news/121622",
      license: "© ԵՊՀ · ազատ արտոնագիր նշված չէ",
      licenseUrl: "https://www.ysu.am/news/121622"
    },
    source: {
      name: "ԵՊՀ · Մանուկ Աբեղյանի համալսարանական ուղին",
      url: "https://www.ysu.am/news/121622"
    }
  },
  {
    id: "harutyun-shmavonyan-chennai",
    personId: "harutyun-shmavonyan",
    name: "Հարություն Շմավոնյանի շիրմաքարը",
    city: "Չեննայ (Մադրաս)",
    location: "Սուրբ Աստվածածին հայկական եկեղեցու բակ, Հնդկաստան",
    installedPeriod: "Սև մարմարե սալը տեղադրվել է 1965 թվականին՝ նախկին շիրմաքարի փոխարեն։",
    image: {
      src: "/images/monuments/people/harutyun-shmavonyan-chennai.webp",
      alt: "Հարություն Շմավոնյանի շիրմաքարը Մադրասի հայկական եկեղեցու բակում",
      credit: "«Հայազգ» հանրագիտարան",
      sourceUrl: "https://ru.hayazg.info/%D0%A8%D0%BC%D0%B0%D0%B2%D0%BE%D0%BD%D1%8F%D0%BD_%D0%90%D1%80%D1%83%D1%82%D1%8E%D0%BD",
      license: "Ազատ արտոնագիր նշված չէ",
      licenseUrl: "https://ru.hayazg.info/%D0%A8%D0%BC%D0%B0%D0%B2%D0%BE%D0%BD%D1%8F%D0%BD_%D0%90%D1%80%D1%83%D1%82%D1%8E%D0%BD",
      fit: "contain"
    },
    source: {
      name: "Հնդկաստանի հայկական եկեղեցի · Մադրասի հայերը",
      url: "https://armenianchurchindia.com/armenians-in-madras/"
    }
  },
  {
    id: "hamazasp-babajanyan-avan",
    personId: "hamazasp-babajanyan",
    name: "Համազասպ Բաբաջանյանի արձանը",
    city: "Երևան",
    location: "Ավան, Բաբաջանյան փողոցին հարակից պուրակ",
    sculptor: "Համլետ Մատինյան",
    architect: "Միքայել Միսակյան",
    openedYear: 2016,
    openedDate: "23 մայիսի 2016 թ.",
    image: {
      src: "/images/monuments/people/hamazasp-babajanyan-avan.webp",
      alt: "Համազասպ Բաբաջանյանի արձանը · Երևան",
      credit: "Armineaghayan / Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Hamazasp_Babajanyan%27s_Monument%2C_Avan_%289%29.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      fit: "contain"
    },
    source: {
      name: "ՀՀ նախագահի աշխատակազմ",
      url: "https://www.president.am/hy/press-release/item/2016/05/23/President-Serzh-Sargsyan-opening-ceremony-monument-Hamazasp-Babajanian/"
    }
  },
  {
    id: "hamazasp-babajanyan-moscow",
    personId: "hamazasp-babajanyan",
    name: "Համազասպ Բաբաջանյանի կիսանդրին",
    city: "Մոսկվա",
    location: "Ռուսաստան, Հայրենական մեծ պատերազմի կենտրոնական թանգարան",
    sculptor: "Աշոտ Թադևոսյան",
    openedYear: 2018,
    openedDate: "14 հունիսի 2018 թ.",
    image: {
      src: "/images/monuments/people/hamazasp-babajanyan-moscow.webp",
      alt: "Համազասպ Բաբաջանյանի կիսանդրին · Մոսկվա",
      credit: "ՀՀ վարչապետի աշխատակազմ",
      sourceUrl: "https://www.primeminister.am/en/press-release/item/2018/06/14/Nikol-Pashinyan-museum/",
      license: "Ազատ արտոնագիր նշված չէ",
      licenseUrl: "https://www.primeminister.am/en/press-release/item/2018/06/14/Nikol-Pashinyan-museum/",
      fit: "contain"
    },
    source: {
      name: "ՀՀ վարչապետի աշխատակազմ",
      url: "https://www.primeminister.am/en/press-release/item/2018/06/14/Nikol-Pashinyan-museum/"
    }
  },
  {
    id: "levon-nahashpetyan-beirut",
    personId: "levon-nahashpetyan",
    name: "Լևոն Շանթի կիսանդրին",
    city: "Բեյրութ",
    location: "Լիբանան, Համազգայինի ճեմարանի տարածք",
    installedPeriod: "Կիսանդրին տեղում լուսանկարվել է 2011 թ. հունիսի 18-ին։",
    image: {
      src: "/images/monuments/people/levon-nahashpetyan-beirut.webp",
      alt: "Լևոն Շանթի կիսանդրին · Բեյրութ",
      credit: "RaffiNJ / Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Levon_Shan%27t_Statue.JPG",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      fit: "contain"
    },
    source: {
      name: "Ճեմարանի կիսանդրու թվագրված լուսանկարը · Wikimedia Commons",
      url: "https://commons.wikimedia.org/wiki/File:Levon_Shan%27t_Statue.JPG"
    }
  },
  {
    id: "shushanik-kurghinyan-gyumri",
    personId: "shushanik-kurghinyan",
    name: "Շուշանիկ Կուրղինյանի կիսանդրին",
    city: "Գյումրի",
    location: "Թիվ 4 դպրոցի բակ",
    installedPeriod: "Ընդգրկված է Շիրակի մարզի հուշարձանների 2004 թ. պետական ցուցակում։",
    sculptor: "Ադիբեկ Գրիգորյան",
    image: {
      src: "/images/monuments/people/shushanik-kurghinyan-gyumri.webp",
      alt: "Շուշանիկ Կուրղինյանի կիսանդրին · Գյումրի",
      credit: "Armineaghayan / Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Shushanik_Kurghinyan_bust%2C_Gyumri_%281%29.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      fit: "contain"
    },
    source: {
      name: "Շիրակի մարզի հուշարձանների պետական ցուցակ · 8.1/4.884",
      url: "https://www.arlis.am/en/acts/210719"
    }
  },
  {
    id: "shushanik-kurghinyan-pantheon",
    personId: "shushanik-kurghinyan",
    name: "Շուշանիկ Կուրղինյանի կիսանդրին",
    city: "Երևան",
    location: "Կոմիտասի անվան զբոսայգու պանթեոն",
    installedPeriod: "Լուսանկարում 2017 թ. կիսանդրին է։ Գողացված քանդակը վերակերտվել և իր տեղն է վերադարձվել 2023 թ. օգոստոսի 30-ին։",
    sculptor: "Սարգիս Բաղդասարյան, վերակերտումը՝ Աշոտ Բաղդասարյանի",
    image: {
      src: "/images/monuments/people/shushanik-kurghinyan-pantheon.webp",
      alt: "Շուշանիկ Կուրղինյանի կիսանդրին · Երևան",
      credit: "GeoO / Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Shushanik_Kurghinyan%27s_bust%2C_Yerevan_01.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      fit: "contain"
    },
    source: {
      name: "Արմենպրես",
      url: "https://armenpress.am/hy/article/1118400"
    }
  },
  {
    id: "hakob-manandyan-teryan",
    personId: "hakob-manandyan",
    name: "Հակոբ Մանանդյանի հուշակոթողը",
    city: "Երևան",
    location: "Տերյան փողոց 62, «Մասնագետների տուն»",
    installedYear: 1965,
    architect: "Ռ․ Հասրաթյան",
    image: {
      src: "/images/monuments/people/hakob-manandyan-teryan.webp",
      alt: "Հակոբ Մանանդյանի հուշակոթողը · Երևան",
      credit: "Armineaghayan / Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Hakob_Manandyan%27s_plaque_%281%29.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      fit: "contain"
    },
    source: {
      name: "Երևանի հուշարձանների պետական ցուցակ · 60.2",
      url: "https://www.arlis.am/hy/acts/198065/download/act_changes#page=13"
    }
  },
  {
    id: "armen-dzhigarkhanyan-moscow",
    personId: "armen-dzhigarkhanyan",
    name: "Արմեն Ջիգարխանյանի հուշարձանը",
    city: "Մոսկվա",
    location: "Ռուսաստան, Վագանկովյան գերեզմանատուն, դերասանի շիրիմին",
    sculptor: "Վահե և Միքայել Սողոյաններ",
    openedYear: 2021,
    openedDate: "14 նոյեմբերի 2021 թ.",
    image: {
      src: "/images/monuments/people/armen-dzhigarkhanyan-moscow.webp",
      alt: "Արմեն Ջիգարխանյանի հուշարձանը · Մոսկվա",
      credit: "Театръ · հուշարձանի բացման հրապարակում",
      sourceUrl: "https://oteatre.info/pamyatnik-dzhigarhanyanu/",
      license: "Ազատ արտոնագիր նշված չէ",
      licenseUrl: "https://oteatre.info/pamyatnik-dzhigarhanyanu/",
      fit: "contain"
    },
    source: {
      name: "Театръ",
      url: "https://oteatre.info/pamyatnik-dzhigarhanyanu/"
    }
  },
  {
    id: "hovhannes-abelyan-vanadzor",
    personId: "hovhannes-abelyan",
    name: "Հովհաննես Աբելյանի հուշարձանը",
    city: "Վանաձոր",
    location: "Հովհաննես Աբելյանի անվան դրամատիկական թատրոնին հարակից պուրակ",
    installedYear: 1965,
    image: {
      src: "/images/monuments/people/hovhannes-abelyan-vanadzor.webp",
      alt: "Հովհաննես Աբելյանի հուշարձանը · Վանաձոր",
      credit: "Voskanyan1 / Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:%D5%80._%D4%B1%D5%A2%D5%A5%D5%AC%D5%B5%D5%A1%D5%B6%D5%AB_%D5%A1%D6%80%D5%B1%D5%A1%D5%B6%D5%A8_%D5%8E%D5%A1%D5%B6%D5%A1%D5%B1%D5%B8%D6%80%D5%AB_%D5%A4%D6%80%D5%A1%D5%B4%D5%A1%D5%BF%D5%AB%D5%AF%D5%A1%D5%AF%D5%A1%D5%B6_%D5%A9%D5%A1%D5%BF%D6%80%D5%B8%D5%B6%D5%AB_%D5%B7%D5%A5%D5%B6%D6%84%D5%AB_%D5%A4%D5%AB%D5%B4%D5%A1%D6%81_01.jpg",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
      fit: "contain"
    },
    source: {
      name: "Արմենպրես · լուսանկարչական արխիվ",
      url: "https://history.armenpress.am/photos/4401-%D5%B0%D5%B8%D5%BE%D5%B0%D5%A1%D5%B6%D5%B6%D5%A5%D5%BD-%D5%A1%D5%A2%D5%A5%D5%AC%D5%B5%D5%A1%D5%B6%D5%AB-%D5%B0%D5%B8%D6%82%D5%B7%D5%A1%D6%80%D5%B1%D5%A1%D5%B6%D5%A8-%D5%BE%D5%A1%D5%B6%D5%A1%D5%B1%D5%B8%D6%80%D5%B8%D6%82%D5%B4.html"
    }
  },
  {
    id: "ofelya-hambardzumyan-pantheon",
    personId: "ofelya-hambardzumyan",
    name: "Օֆելյա Համբարձումյանի հուշարձանը",
    city: "Երևան",
    location: "Կոմիտասի անվան զբոսայգու պանթեոն",
    openedYear: 2017,
    openedDate: "26 հուլիսի 2017 թ.",
    image: {
      src: "/images/monuments/people/ofelya-hambardzumyan-pantheon.webp",
      alt: "Օֆելյա Համբարձումյանի հուշարձանը · Երևան",
      credit: "Armineaghayan / Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Ofelya_Hambardzumyan%27s_Memorial.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      fit: "contain"
    },
    source: {
      name: "Արմենպրես",
      url: "https://armenpress.am/hy/article/899902"
    }
  },
  {
    id: "ofelya-hambardzumyan-tamanyan",
    personId: "ofelya-hambardzumyan",
    name: "Օֆելյա Համբարձումյանի և Նորայր Հովհաննիսյանի հուշատախտակը",
    city: "Երևան",
    location: "Թամանյան փողոց 6",
    openedYear: 2018,
    openedDate: "16 հունիսի 2018 թ.",
    image: {
      src: "/images/monuments/people/ofelya-hambardzumyan-tamanyan.webp",
      alt: "Օֆելյա Համբարձումյանի և Նորայր Հովհաննիսյանի հուշատախտակը · Երևան",
      credit: "Armineaghayan / Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Ofelya_Hambardzumyan%27s_%26_Norayr_Hovhannisyan%27s_plaque.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      fit: "contain"
    },
    source: {
      name: "Արմենպրես",
      url: "https://armenpress.am/en/article/1182110"
    }
  },
  {
    id: "hovhannes-badalyan-komitas",
    personId: "hovhannes-badalyan",
    name: "Հովհաննես Բադալյանի հուշատախտակը",
    city: "Երևան",
    location: "Կոմիտասի պողոտա, երգչի բնակության տուն",
    installedPeriod: "Հուշատախտակը տեղում լուսանկարվել է 2014 թ. սեպտեմբերի 13-ին։",
    image: {
      src: "/images/monuments/people/hovhannes-badalyan-komitas.webp",
      alt: "Հովհաննես Բադալյանի հուշատախտակը · Երևան",
      credit: "Armineaghayan / Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Hovhannes_Badalyan%27s_Plaque.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      fit: "contain"
    },
    source: {
      name: "Հայերեն Վիքիպեդիա · Հովհաննես Բադալյան, հուշատախտակի տեղադրությունը",
      url: "https://hy.wikipedia.org/wiki/%D5%80%D5%B8%D5%BE%D5%B0%D5%A1%D5%B6%D5%B6%D5%A5%D5%BD_%D4%B2%D5%A1%D5%A4%D5%A1%D5%AC%D5%B5%D5%A1%D5%B6"
    }
  },
  {
    id: "gegham-grigoryan-pantheon",
    personId: "gegham-grigoryan",
    name: "Գեղամ Գրիգորյանի հուշարձանը",
    city: "Երևան",
    location: "Կոմիտասի անվան զբոսայգու պանթեոն",
    sculptor: "Թեյմուրազ Մուրվանիձե",
    openedYear: 2018,
    openedDate: "29 հունվարի 2018 թ.",
    image: {
      src: "/images/monuments/people/gegham-grigoryan-pantheon.webp",
      alt: "Գեղամ Գրիգորյանի հուշարձանը · Երևան",
      credit: "Armineaghayan / Wikimedia Commons",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Gegham_Grigoryan%27s_Monument_%281%29.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      fit: "contain"
    },
    source: {
      name: "Արմենպրես",
      url: "https://armenpress.am/hy/article/920677"
    }
  },
]
