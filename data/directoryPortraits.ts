import type { Person } from './personTypes'

// CMS publication data. The browser gets just the portrait paths for visible cards.
export const directoryPortraits: Record<string, Required<Pick<Person, 'portrait' | 'portraitCredit'>> & Pick<Person, 'portraitFrame'>> = {
  "proshyan": {
    portrait: "/images/armenian-people/directory/proshyan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Perch_Proshyan.JPG"
    }
  },
  "sundukyan": {
    portrait: "/images/armenian-people/directory/sundukyan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Gabriel_Sundukyan.jpg"
    }
  },
  "paronyan": {
    portrait: "/images/armenian-people/directory/paronyan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · PDM",
      url: "https://commons.wikimedia.org/wiki/File:%D5%85%D5%A1%D5%AF%D5%B8%D5%A2_%D5%8A%D5%A1%D6%80%D5%B8%D5%B6%D5%A5%D5%A1%D5%B6.jpg"
    }
  },
  "nar-dos": {
    portrait: "/images/armenian-people/directory/nar-dos.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · PDM",
      url: "https://commons.wikimedia.org/wiki/File:Nar-Dos.jpeg"
    }
  },
  "shirvanzade": {
    portrait: "/images/armenian-people/directory/shirvanzade.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · PDM",
      url: "https://commons.wikimedia.org/wiki/File:Shirvanzade.jpg"
    }
  },
  "demirchyan": {
    portrait: "/images/armenian-people/directory/demirchyan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Հայագիտարան Հայաստան archive · PDM",
      url: "https://commons.wikimedia.org/wiki/File:Derenik_Demirchyan.jpg"
    }
  },
  "zoryan": {
    portrait: "/images/armenian-people/directory/zoryan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Վիքիպեդիա · ոչ ազատ պատկեր",
      url: "https://en.wikipedia.org/wiki/File:Stepan_Zoryan.jpg"
    }
  },
  "mahari": {
    portrait: "/images/armenian-people/directory/mahari.webp",
    portraitCredit: {
      label: "Փանոս Թերլեմեզյան · Գուրգեն Մահարի, 1932 · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Terlemezian-Mahari.jpg"
    }
  },
  "totovents": {
    portrait: "/images/armenian-people/directory/totovents.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Jsm2197 · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Young_Totovents%2C_c._1912.png"
    }
  },
  "shiraz": {
    portrait: "/images/armenian-people/directory/shiraz.webp",
    portraitCredit: {
      label: "Գույները վերականգնվել են ԱԲ-ով · Tzolag Hovsepian · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Hovhannes_Shiraz_2.JPG"
    }
  },
  "kaputikyan": {
    portrait: "/images/armenian-people/directory/kaputikyan.webp",
    portraitCredit: {
      label: "Գույները վերականգնվել են ԱԲ-ով · Tzolag Hovsepian · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Silva_Kaputikyan.JPG"
    }
  },
  "sahyan": {
    portrait: "/images/armenian-people/directory/sahyan.webp",
    portraitCredit: {
      label: "Գույները վերականգնվել են ԱԲ-ով · Tzolag Hovsepian · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Hamo_Sahyan.JPG"
    }
  },
  "matevosyan": {
    portrait: "/images/armenian-people/directory/matevosyan.webp",
    portraitCredit: {
      label: "Գույները վերականգնվել են ԱԲ-ով · Tzolag Hovsepian · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Hrant_Matevosyan_2.JPG"
    }
  },
  "yesayan": {
    portrait: "/images/armenian-people/directory/yesayan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · PD-1923",
      url: "https://commons.wikimedia.org/wiki/File:%D4%B6%D5%A1%D5%BA%D5%A7%D5%AC_%D4%B5%D5%BD%D5%A1%D5%B5%D5%A5%D5%A1%D5%B6.jpg"
    }
  },
  "dussap": {
    portrait: "/images/armenian-people/directory/dussap.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · PDM",
      url: "https://commons.wikimedia.org/wiki/File:%D5%8F%D5%B5%D5%B8%D6%82%D5%BD%D5%A1%D5%A2.jpg"
    }
  },
  "siamanto": {
    portrait: "/images/armenian-people/directory/siamanto.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Անհայտ · PDM",
      url: "https://commons.wikimedia.org/wiki/File:Siamanto-in-his-cabinet.jpg"
    }
  },
  "varoujan": {
    portrait: "/images/armenian-people/directory/varoujan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · PDM",
      url: "https://commons.wikimedia.org/wiki/File:Daniel_Varuzhan.jpg"
    }
  },
  "metsarents": {
    portrait: "/images/armenian-people/directory/metsarents.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Metsarents.jpg"
    }
  },
  "ruben-sevak": {
    portrait: "/images/armenian-people/directory/ruben-sevak.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:%D5%8C%D5%B8%D6%82%D5%A2%D5%A5%D5%B6_%D5%8D%D6%87%D5%A1%D5%AF.JPG"
    }
  },
  "chamchian": {
    portrait: "/images/armenian-people/directory/chamchian.webp",
    portraitCredit: {
      label: "PDM",
      url: "https://commons.wikimedia.org/wiki/File:Mikayel_Chamchian_1.jpg"
    }
  },
  "yeghishe": {
    portrait: "/images/armenian-people/directory/yeghishe.webp",
    portraitCredit: {
      label: "Մարկոս Պատկերահան · գեղարվեստական պատկեր · PDM",
      url: "https://commons.wikimedia.org/wiki/File:Yeghishe_vardapet.jpg"
    }
  },
  "sureniants": {
    portrait: "/images/armenian-people/directory/sureniants.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · PDM",
      url: "https://commons.wikimedia.org/wiki/File:Vardkes.png"
    }
  },
  "terlemezyan": {
    portrait: "/images/armenian-people/directory/terlemezyan.webp",
    portraitCredit: {
      label: "Փանոս Թերլեմեզյան · ինքնանկար · PDM",
      url: "https://commons.wikimedia.org/wiki/File:Terlemezian-Selfportrait.jpg"
    }
  },
  "kojoyan": {
    portrait: "/images/armenian-people/directory/kojoyan.webp",
    portraitCredit: {
      label: "Նամականիշ · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Hakob_Kojoyan_2013_Armenian_stamp.jpg"
    }
  },
  "gorky": {
    portrait: "/images/armenian-people/directory/gorky.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Von Urban · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Archives_of_American_Art_-_Arshile_Gorky_-_3044.jpg"
    }
  },
  "minas": {
    portrait: "/images/armenian-people/directory/minas.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Vahan Kochar · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:%D5%84%D5%AB%D5%B6%D5%A1%D5%BD_%D4%B1%D5%BE%D5%A5%D5%BF%D5%AB%D5%BD%D5%B5%D5%A1%D5%B6.jpg"
    }
  },
  "kochar": {
    portrait: "/images/armenian-people/directory/kochar.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Վիքիպեդիա · ոչ ազատ պատկեր",
      url: "https://hy.wikipedia.org/wiki/File:%D4%B5%D6%80%D5%BE%D5%A1%D5%B6%D5%A4_%D5%94%D5%B8%D5%B9%D5%A1%D6%80.jpg"
    }
  },
  "ara-sargsyan": {
    portrait: "/images/armenian-people/directory/ara-sargsyan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Vahan Kochar · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:%D4%B1%D6%80%D5%A1_%D5%8D%D5%A1%D6%80%D5%A3%D5%BD%D5%B5%D5%A1%D5%B6_1.jpg"
    }
  },
  "tchakmakchian": {
    portrait: "/images/armenian-people/directory/tchakmakchian.webp",
    portraitCredit: {
      label: "Armineaghayan · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Arto_Chakmakchyan.jpg"
    }
  },
  "israelyan": {
    portrait: "/images/armenian-people/directory/israelyan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Վիքիպեդիա · ոչ ազատ պատկեր",
      url: "https://hy.wikipedia.org/wiki/File:%D5%8C%D5%A1%D6%86%D5%A1%D5%B5%D5%A5%D5%AC_%D4%BB%D5%BD%D6%80%D5%A1%D5%B5%D5%A5%D5%AC%D5%B5%D5%A1%D5%B6.jpg"
    }
  },
  "chukhajian": {
    portrait: "/images/armenian-people/directory/chukhajian.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · PDM",
      url: "https://commons.wikimedia.org/wiki/File:Dikran_Tchouhadjian_%283%29.jpg"
    }
  },
  "yekmalyan": {
    portrait: "/images/armenian-people/directory/yekmalyan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · PDM",
      url: "https://commons.wikimedia.org/wiki/File:Makar_Yekmalyan.jpg"
    }
  },
  "spendiaryan": {
    portrait: "/images/armenian-people/directory/spendiaryan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · ԱՍՏԹ · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:%D4%B1%D5%AC%D5%A5%D6%84%D5%BD%D5%A1%D5%B6%D5%A4%D6%80_%D5%8D%D5%BA%D5%A5%D5%B6%D5%A4%D5%AB%D5%A1%D6%80%D5%B5%D5%A1%D5%B6_1.jpg"
    }
  },
  "armen-tigranyan": {
    portrait: "/images/armenian-people/directory/armen-tigranyan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Use:GAK wiki · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Armen_Tigranyan_portrait.jpg"
    }
  },
  "mirzoyan": {
    portrait: "/images/armenian-people/directory/mirzoyan.webp",
    portraitCredit: {
      label: "Գույները վերականգնվել են ԱԲ-ով · Tzolag Hovsepian · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Eduard_Mirzoyan.JPG"
    }
  },
  "arutiunian": {
    portrait: "/images/armenian-people/directory/arutiunian.webp",
    portraitCredit: {
      label: "Գույները վերականգնվել են ԱԲ-ով · Tzolag Hovsepian · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Alexander_Harutyunyan.JPG"
    }
  },
  "terterian": {
    portrait: "/images/armenian-people/directory/terterian.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Վիքիպեդիա · ոչ ազատ պատկեր",
      url: "https://hy.wikipedia.org/wiki/File:%D4%B1%D5%BE%D5%A5%D5%BF_%D5%8F%D5%A5%D6%80%D5%BF%D5%A5%D6%80%D5%B5%D5%A1%D5%B6.jpg"
    }
  },
  "zakaryan": {
    portrait: "/images/armenian-people/directory/zakaryan.webp",
    portraitCredit: {
      label: "Գույները վերականգնվել են ԱԲ-ով · Tzolag Hovsepian · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Lusine_Zakaryan_2.JPG"
    }
  },
  "gohar-gasparyan": {
    portrait: "/images/armenian-people/directory/gohar-gasparyan.webp",
    portraitCredit: {
      label: "Վիքիպեդիա · ոչ ազատ պատկեր",
      url: "https://hy.wikipedia.org/wiki/File:%D4%B3%D5%B8%D5%B0%D5%A1%D6%80_%D4%B3%D5%A1%D5%BD%D5%BA%D5%A1%D6%80%D5%B5%D5%A1%D5%B6.jpg"
    }
  },
  "beknazarian": {
    portrait: "/images/armenian-people/directory/beknazarian.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Վիքիպեդիա · ոչ ազատ պատկեր",
      url: "https://hy.wikipedia.org/wiki/File:%D5%80%D5%A1%D5%B4%D5%B8_%D4%B2%D5%A5%D5%AF%D5%B6%D5%A1%D5%A6%D5%A1%D6%80%D5%B5%D5%A1%D5%B6.jpg"
    }
  },
  "sos-sargsyan": {
    portrait: "/images/armenian-people/directory/sos-sargsyan.webp",
    portraitCredit: {
      label: "Նամականիշ · Post of Artsakh · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Sos_Sargsyan_2019_stamp_of_Artsakh.jpg"
    }
  },
  "papazian": {
    portrait: "/images/armenian-people/directory/papazian.webp",
    portraitFrame: { src: "/images/armenian-people/directory/papazian.webp", bounds: [500, 616, 10, 0, 409, 414] },
    portraitCredit: {
      label: "La Patrie, 1909 · Wikimedia Commons · PDM",
      url: "https://commons.wikimedia.org/wiki/File:Vahram_Papazian_%281909%29.jpg"
    }
  },
  "hrachya-nersisyan": {
    portrait: "/images/armenian-people/portraits/hrachya-nersisyan.webp",
    portraitCredit: {
      label: "Նամականիշ · David Dovlatyan (HayPost) · Հանրային սեփականություն · մակագրությունները հեռացվել են ԱԲ-ով",
      url: "https://commons.wikimedia.org/wiki/File:Hrachia_Nersisyan_2020_stamp_of_Armenia.jpg"
    }
  },
  "malyan": {
    portrait: "/images/armenian-people/directory/malyan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Վիքիպեդիա · ոչ ազատ պատկեր",
      url: "https://hy.wikipedia.org/wiki/File:%D5%80%D5%A5%D5%B6%D6%80%D5%AB%D5%AF_%D5%84%D5%A1%D5%AC%D5%B5%D5%A1%D5%B6.jpg"
    }
  },
  "peleshyan": {
    portrait: "/images/armenian-people/directory/peleshyan.webp",
    portraitCredit: {
      label: "Dmitry Rozhkov · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Artavazd_Peleshyan1.jpg"
    }
  },
  "adamian": {
    portrait: "/images/armenian-people/directory/adamian.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · PDM",
      url: "https://commons.wikimedia.org/wiki/File:Adamian3.jpg"
    }
  },
  "artem-alikhanian": {
    portrait: "/images/armenian-people/directory/artem-alikhanian.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Վիքիպեդիա · ոչ ազատ պատկեր",
      url: "https://hy.wikipedia.org/wiki/File:%D4%B1%D6%80%D5%BF%D5%A5%D5%B4_%D4%B1%D5%AC%D5%AB%D5%AD%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6.jpg"
    }
  },
  "mergelyan": {
    portrait: "/images/armenian-people/directory/mergelyan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · CC BY 3.0",
      url: "https://commons.wikimedia.org/wiki/File:SN_Mergelyan_SAE.jpg"
    }
  },
  "babayan": {
    portrait: "/images/armenian-people/directory/babayan.webp",
    portraitCredit: {
      label: "Ggbabayan · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Boris_bababayn.jpg"
    }
  },
  "iosifyan": {
    portrait: "/images/armenian-people/directory/iosifyan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Վիքիպեդիա · ոչ ազատ պատկեր",
      url: "https://hy.wikipedia.org/wiki/File:%D4%B1%D5%B6%D5%A4%D6%80%D5%A1%D5%B6%D5%AB%D5%AF_%D4%BB%D5%B8%D5%BD%D5%AB%D6%86%D5%B5%D5%A1%D5%B6.jpg"
    }
  },
  "terian": {
    portrait: "/images/armenian-people/directory/terian.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:%D4%B1%D5%AC%D5%A5%D5%B6%D5%B8%D6%82%D5%B7_%D5%8F%D5%A7%D6%80%D5%A5%D5%A1%D5%B6.jpg"
    }
  },
  "herouni": {
    portrait: "/images/armenian-people/directory/herouni.webp",
    portraitCredit: {
      label: "Վիքիպեդիա · ոչ ազատ պատկեր",
      url: "https://hy.wikipedia.org/wiki/File:%D5%8A%D5%A1%D6%80%D5%AB%D5%BD_%D5%80%D5%A5%D6%80%D5%B8%D6%82%D5%B6%D5%AB.jpg"
    }
  },
  "markarian": {
    portrait: "/images/armenian-people/directory/markarian.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Վիքիպեդիա · ոչ ազատ պատկեր",
      url: "https://hy.wikipedia.org/wiki/File:%D4%B2%D5%A5%D5%B6%D5%AB%D5%A1%D5%B4%D5%AB%D5%B6_%D5%84%D5%A1%D6%80%D5%A3%D5%A1%D6%80%D5%B5%D5%A1%D5%B6.jpg"
    }
  },
  "patapoutian": {
    portrait: "/images/armenian-people/directory/patapoutian.webp",
    portraitCredit: {
      label: "Christopher Michel (1967–) · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Ardem_Patapoutian_at_Scripps_in_2022_03.jpg"
    }
  },
  "aronian": {
    portrait: "/images/armenian-people/portraits/aronian-2023.webp",
    portraitFrame: {
      src: "/images/armenian-people/portraits/aronian-2023.webp",
      bounds: [660, 649, 0, 0, 660, 595],
    },
    portraitCredit: {
      label: "Frans Peeters · CC BY-SA 2.0",
      url: "https://commons.wikimedia.org/wiki/File:Levon_Aronian_in_2023.jpg"
    }
  },
  "shahinyan": {
    portrait: "/images/armenian-people/directory/shahinyan.webp",
    portraitCredit: {
      label: "Նամականիշ · S. Azaryan · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Hrant_Shahinyan_stamp.jpg"
    }
  },
  "azaryan": {
    portrait: "/images/armenian-people/directory/azaryan.webp",
    portraitCredit: {
      label: "Նամականիշ · S. Azaryan · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Albert_Azaryan_stamp.jpg"
    }
  },
  "vardanyan": {
    portrait: "/images/armenian-people/directory/vardanyan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Vitaliy Saveliev · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Yurik_Vardanian.jpg"
    }
  },
  "nazaryan": {
    portrait: "/images/armenian-people/directory/nazaryan.webp",
    portraitCredit: {
      label: "Biser Todorov · CC BY 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Armen_Nazarian.jpg"
    }
  },
  "aleksanyan": {
    portrait: "/images/armenian-people/directory/aleksanyan.webp",
    portraitCredit: {
      label: "Mohammad Hassanzadeh / Tasnimnews · CC BY 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Artur_Aleksanyan_2016-08-16.jpg"
    }
  },
  "vazgen-sargsyan": {
    portrait: "/images/armenian-people/directory/vazgen-sargsyan.webp",
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · Hovhannes Armenakyan · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:%D5%8E%D5%A1%D5%A6%D5%A3%D5%A5%D5%B6_%D5%8D%D5%A1%D6%80%D5%A3%D5%BD%D5%B5%D5%A1%D5%B6.jpg"
    }
  },
  "karen-demirchyan": {
    portrait: "/images/armenian-people/directory/karen-demirchyan.webp",
    portraitCredit: {
      label: "Aravot Daily · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Karen_Demirchyan_1999.png"
    }
  },
  "nikol-pashinyan": {
    portrait: "/images/armenian-people/directory/nikol-pashinyan.webp",
    portraitCredit: {
      label: "kremlin.ru · CC BY 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Nikol_Pashinyan_2026-04-01.png"
    }
  },
  "hovhannes-kajaznuni": {
    portrait: "/images/armenian-people/directory/hovhannes-kajaznuni.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Hovhannes_Katchaznouni_hat.jpg"
    }
  },
  "alexander-khatisyan": {
    portrait: "/images/armenian-people/directory/alexander-khatisyan.webp",
    portraitCredit: {
      label: "Auguste Léon · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:1921_Alexander_Khatisian.jpg"
    }
  },
  "hamo-ohanjanyan": {
    portrait: "/images/armenian-people/directory/hamo-ohanjanyan.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:045_hamo_ohanjanyan.jpg"
    }
  },
  "simon-vratsian": {
    portrait: "/images/armenian-people/directory/simon-vratsian.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Simon_Vratsian.jpg"
    }
  },
  "aram-manukyan": {
    portrait: "/images/armenian-people/directory/aram-manukyan.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Aram_Manukian.jpg"
    }
  },
  "andranik-ozanyan": {
    portrait: "/images/armenian-people/directory/andranik-ozanyan.webp",
    portraitCredit: {
      label: "The New Armenia, Նյու Յորք · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Andranik_Ozanyan%2C_ca._1919.png"
    }
  },
  "garegin-nzhdeh": {
    portrait: "/images/armenian-people/directory/garegin-nzhdeh.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Garegin_Nzhdeh_3.jpg"
    }
  },
  "hovhannes-bagramyan": {
    portrait: "/images/armenian-people/directory/hovhannes-bagramyan.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · CC BY 4.0",
      url: "https://commons.wikimedia.org/wiki/File:%D0%91%D0%B0%D0%B3%D1%80%D0%B0%D0%BC%D1%8F%D0%BD_%D0%98%D0%B2%D0%B0%D0%BD_%D0%A5%D1%80%D0%B8%D1%81%D1%82%D0%BE%D1%84%D0%BE%D1%80%D0%BE%D0%B2%D0%B8%D1%87.jpg"
    }
  },
  "avetis-aharonian": {
    portrait: "/images/armenian-people/directory/avetis-aharonian.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Avetis_Aharonian.jpg"
    }
  },
  "monte-melkonian": {
    portrait: "/images/armenian-people/directory/monte-melkonian.webp",
    portraitCredit: {
      label: "Armenian Museum of Photo and Video Materials · CC BY-SA 2.0",
      url: "https://commons.wikimedia.org/wiki/File:Monte_Melkonyan%2C_1992_%28cropped%29.jpg"
    }
  },
  "alexander-mantashyants": {
    portrait: "/images/armenian-people/directory/alexander-mantashyants.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Alexander_Mantashev.jpg"
    }
  },
  "mikael-aramyants": {
    portrait: "/images/armenian-people/directory/mikael-aramyants.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Mikael-Aramyants-portrait2.jpg"
    }
  },
  "calouste-gulbenkian": {
    portrait: "/images/armenian-people/directory/calouste-gulbenkian.webp",
    portraitCredit: {
      label: "Calouste Gulbenkian Foundation · CC0",
      url: "https://commons.wikimedia.org/wiki/File:Calouste_Gulbenkian_photo.jpg"
    }
  },
  "boghos-nubar": {
    portrait: "/images/armenian-people/directory/boghos-nubar.webp",
    portraitCredit: {
      label: "G. Lekegian · CC BY-SA 2.5",
      url: "https://commons.wikimedia.org/wiki/File:Boghos_Nubar_Pasha_%281906%29_-_TIMEA.jpg"
    }
  },
  "gerard-cafesjian": {
    portrait: "/images/armenian-people/directory/gerard-cafesjian.webp",
    portraitCredit: {
      label: "Cafesjian Museum Foundation · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Gerard_Cafesjian_public_photo.jpg"
    }
  },
  "hovhannes-lazaryan": {
    portrait: "/images/armenian-people/directory/hovhannes-lazaryan.webp",
    portraitCredit: {
      label: "Յոհան Բապտիստ Լամպի Ավագ · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Ivan_Lazarev_by_Lampi.jpg"
    }
  },
  "mkrtich-sanasaryan": {
    portrait: "/images/armenian-people/directory/mkrtich-sanasaryan.webp",
    portraitCredit: {
      label: "«Փոքրիկ ճամբորդը Արեւելքի մէջ» · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Mkrtichsanasarian.jpg"
    }
  },
  "noubar-afeyan": {
    portrait: "/images/armenian-people/directory/noubar-afeyan.webp",
    portraitFrame: {
      src: "/images/armenian-people/directory/noubar-afeyan.webp",
      bounds: [500, 436, 0, 0, 417, 436],
    },
    portraitCredit: {
      label: "Voice of America · Հայկական ծառայություն · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Noubar_Afeyan_July_2022_%282%29.jpg"
    }
  },
  "eduardo-eurnekian": {
    portrait: "/images/armenian-people/directory/eduardo-eurnekian.webp",
    portraitCredit: {
      label: "Mpkstroff84 · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Eduardo_Eurnekian_4.png"
    }
  },
  "ruben-vardanyan": {
    portrait: "/images/armenian-people/directory/ruben-vardanyan.webp",
    portraitCredit: {
      label: "Moscow School of Management SKOLKOVO · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Ruben_Vardanyan.jpg"
    }
  },
  "mkhitar-heratsi": {
    portrait: "/images/armenian-people/directory/mkhitar-heratsi.webp",
    portraitCredit: {
      label: "ՀՀ ԳԱԱ · «Գիտության աշխարհում», 2010, № 1, էջ 46 · Մխիթար Հերացու գծանկար · Ազատ արտոնագիր նշված չէ",
      url: "https://www.flib.sci.am/journal/World_Science/2010%281%29.pdf#page=48"
    }
  },
  "varaztad-kazanjian": {
    portrait: "/images/armenian-people/directory/varaztad-kazanjian.webp",
    portraitCredit: {
      label: "Վարազդատ Կազանջյան · անգլերեն Վիքիպեդիայի արխիվ · Աղբյուրում նշված է ոչ ազատ օգտագործում",
      url: "https://en.wikipedia.org/wiki/File:Varaztad_kazanjian.jpg"
    }
  },
  "hrachya-acharyan": {
    portrait: "/images/armenian-people/directory/hrachya-acharyan.webp",
    portraitCredit: {
      label: "մի մարդ · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Hrachia_Adjarian.jpg"
    }
  },
  "manuk-abeghyan": {
    portrait: "/images/armenian-people/directory/manuk-abeghyan.webp",
    portraitCredit: {
      label: "ՀՀ ԳԱԱ · Fundamental Armenology, «Manuk Abeghyan» · CC BY-NC",
      url: "https://fundamentalarmenology.am/datas/pdfs/634.pdf#page=1"
    }
  },
  "yousuf-karsh": {
    portrait: "/images/armenian-people/directory/yousuf-karsh.webp",
    portraitCredit: {
      label: "Chris Lund · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Yousuf_Karsh_1958.jpg"
    }
  },
  "ara-guler": {
    portrait: "/images/armenian-people/directory/ara-guler.webp",
    portraitCredit: {
      label: "Francis Payne · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Ara_G%C3%BCler_B%26W.jpg"
    }
  },
  "vanush-khanamiryan": {
    portrait: "/images/armenian-people/directory/vanush-khanamiryan.webp",
    portraitCredit: {
      label: "Վանուշ Խանամիրյան · հայերեն Վիքիպեդիայի արխիվ · Աղբյուրում նշված է ոչ ազատ օգտագործում",
      url: "https://hy.wikipedia.org/wiki/File:%D5%8E%D5%A1%D5%B6%D5%B8%D6%82%D5%B7_%D4%BD%D5%A1%D5%B6%D5%A1%D5%B4%D5%AB%D6%80%D5%B5%D5%A1%D5%B6.jpg"
    }
  },
  "vilen-galstyan": {
    portrait: "/images/armenian-people/directory/vilen-galstyan.webp",
    portraitCredit: {
      label: "Varsenik Danielyan · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Vilen_Galstyan.jpg"
    }
  },
  "harutyun-martirosyan": {
    portrait: "/images/armenian-people/directory/harutyun-martirosyan.webp",
    portraitCredit: {
      label: "ՀՀ ԳԱԱ · «Հարություն Մարտիրոսյան. անվանի հնագետի 100-ամյակի կապակցությամբ», էջ 1 · Ազատ արտոնագիր նշված չէ",
      url: "https://arar.sci.am/Content/292142/19%20P.%20Avetisyan%2C%20R.%20Badalyan%2C%20%20A.pdf"
    }
  },
  "babken-arakelyan": {
    portrait: "/images/armenian-people/directory/babken-arakelyan.webp",
    portraitCredit: {
      label: "ՀՀ գիտությունների ազգային ակադեմիա · Ազատ արտոնագիր նշված չէ",
      url: "https://www.sci.am/membersview.php?d=1&id=61&l=1&langid=1"
    }
  },
  "hakob-meghapart": {
    portrait: "/images/armenian-people/directory/hakob-meghapart.webp",
    portraitCredit: {
      label: "Հակոբ Մեղապարտի պայմանական պատկերը · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:HMekhapart.jpg"
    }
  },
  "voskan-yerevantsi": {
    portrait: "/images/armenian-people/directory/voskan-yerevantsi.webp",
    portraitFrame: {
      src: "/images/armenian-people/directory/voskan-yerevantsi.webp",
      bounds: [1063, 827, 75, 103, 394, 511],
    },
    portraitCredit: {
      label: "Ոսկան Երևանցու ծննդյան 400-ամյակին նվիրված նամականիշ · «Հայազգ» հանրագիտարան · Ազատ արտոնագիր նշված չէ",
      url: "https://ru.hayazg.info/%D0%92%D0%BE%D1%81%D0%BA%D0%B0%D0%BD_%D0%95%D1%80%D0%B5%D0%B2%D0%B0%D0%BD%D1%86%D0%B8"
    }
  },
  "levon-orbeli": {
    portrait: "/images/armenian-people/directory/levon-orbeli.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:%D0%9B%D0%B5%D0%BE%D0%BD_%D0%90%D0%B1%D0%B3%D0%B0%D1%80%D0%BE%D0%B2%D0%B8%D1%87_%D0%9E%D1%80%D0%B1%D0%B5%D0%BB%D0%B8.jpg"
    }
  },
  "ghevond-alishan": {
    portrait: "/images/armenian-people/directory/ghevond-alishan.webp",
    portraitCredit: {
      label: "Սէրուժ Ուրիշեան (Serouj Ourishian) · CC0",
      url: "https://commons.wikimedia.org/wiki/File:Ghevont_Alishan.jpg"
    }
  },
  "ida-kar": {
    portrait: "/images/armenian-people/directory/ida-kar.webp",
    portraitCredit: {
      label: "Johanna.bayer · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Portrait_Ida_Kar.jpg"
    }
  },
  "armen-ohanian": {
    portrait: "/images/armenian-people/directory/armen-ohanian.webp",
    portraitCredit: {
      label: "Chupmessahi · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Armen_Ohanyan_%28dancer%29.jpg"
    }
  },
  "toros-toramanyan": {
    portrait: "/images/armenian-people/directory/toros-toramanyan.webp",
    portraitCredit: {
      label: "Նիկողայոս Մառի արշավախմբի արխիվ · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Toros_Toramanyan_in_1907.jpg"
    }
  },
  "harutyun-shmavonyan": {
    portrait: "/images/armenian-people/directory/harutyun-shmavonyan.webp",
    portraitCredit: {
      label: "«Ազդարար» հանդես · Հարություն Շմավոնյանը պարբերականը ձեռքին · Ազատ արտոնագիր նշված չէ",
      url: "https://azdararmagazine.wordpress.com/about/"
    }
  },
  "levon-ter-petrosyan": {
    portrait: "/images/armenian-people/directory/levon-ter-petrosyan.webp",
    portraitCredit: {
      label: "Satanik · Wikimedia Commons · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:%D4%BC%D5%A5%D6%82%D5%B8%D5%B6_%D5%8F%D5%A5%D6%80%D6%8A%D5%8A%D5%A5%D5%BF%D6%80%D5%B8%D5%BD%D5%B5%D5%A1%D5%B6.jpg"
    }
  },
  "robert-kocharyan": {
    portrait: "/images/armenian-people/directory/robert-kocharyan.webp",
    portraitCredit: {
      label: "Hasmiktergulanyan12 · Wikimedia Commons · CC0",
      url: "https://commons.wikimedia.org/wiki/File:Khocharyan12.jpg"
    }
  },
  "serzh-sargsyan": {
    portrait: "/images/armenian-people/directory/serzh-sargsyan.webp",
    portraitCredit: {
      label: "president.am · Wikimedia Commons · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Serzh_Sargsyan_184.jpg"
    }
  },
  "armen-sarkissian": {
    portrait: "/images/armenian-people/directory/armen-sarkissian.webp",
    portraitCredit: {
      label: "ՀՀ նախագահի աշխատակազմ · Wikimedia Commons · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:President_of_the_Republic_of_Armenia_Armen_Sarkissian_%28cropped%29.jpg"
    }
  },
  "vahagn-khachaturyan": {
    portrait: "/images/armenian-people/directory/vahagn-khachaturyan.webp",
    portraitCredit: {
      label: "ՀՀ նախագահի աշխատակազմ · Wikimedia Commons · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:President_of_the_RA_Vahagn_Khachaturyan.jpg"
    }
  },
  "vazgen-manukyan": {
    portrait: "/images/armenian-people/directory/vazgen-manukyan.webp",
    portraitFrame: {
      src: "/images/armenian-people/directory/vazgen-manukyan.webp",
      bounds: [
        500,
        488,
        68,
        0,
        447,
        488
      ]
    },
    portraitCredit: {
      label: "hovikmusayelyan · Wikimedia Commons · CC BY-SA 2.0",
      url: "https://commons.wikimedia.org/wiki/File:Vazgen_Manukyan.jpg"
    }
  },
  "hrant-bagratyan": {
    portrait: "/images/armenian-people/directory/hrant-bagratyan.webp",
    portraitFrame: {
      src: "/images/armenian-people/directory/hrant-bagratyan.webp",
      bounds: [
        500,
        564,
        136,
        47,
        423,
        554
      ]
    },
    portraitCredit: {
      label: "infomartuni · Wikimedia Commons · CC BY 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Hrant_Bagratyan_cropped.jpg"
    }
  },
  "tigran-sargsyan": {
    portrait: "/images/armenian-people/directory/tigran-sargsyan.webp",
    portraitFrame: {
      src: "/images/armenian-people/directory/tigran-sargsyan.webp",
      bounds: [
        500,
        333,
        24,
        8,
        186,
        257
      ]
    },
    portraitCredit: {
      label: "517design · Wikimedia Commons · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Tigran-Sargsyan-portrait03.jpg"
    }
  },
  "karen-karapetyan": {
    portrait: "/images/armenian-people/directory/karen-karapetyan.webp",
    portraitCredit: {
      label: "ՀՀ նախագահի աշխատակազմ · Wikimedia Commons · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:%D0%9A%D0%B0%D1%80%D0%B0%D0%BD_%D0%9A%D0%B0%D1%80%D0%B0%D0%BF%D0%B5%D1%82%D1%8F%D0%BD_%2809-04-2018%29_%28cropped%29.jpg"
    }
  },
  "anahit-aghabekyan": {
    portrait: "/images/armenian-people/directory/anahit-aghabekyan.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Diana_Aghabegyan.jpg"
    }
  },
  "perchuhi-partizpanyan-barseghyan": {
    portrait: "/images/armenian-people/directory/perchuhi-partizpanyan-barseghyan.webp",
    portraitFrame: {
      src: "/images/armenian-people/directory/perchuhi-partizpanyan-barseghyan.webp",
      bounds: [
        500,
        588,
        209,
        10,
        416,
        280
      ]
    },
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Berdjouhi_et_son_fils_Armen.jpg"
    }
  },
  "katarine-zalyan-manukyan": {
    portrait: "/images/armenian-people/directory/katarine-zalyan-manukyan.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Katarine_Zalyan-Manukyan.jpg"
    }
  },
  "varvara-sahakyan": {
    "portrait": "/images/armenian-people/directory/varvara-sahakyan.webp",
    "portraitCredit": {
      "label": "Women of Armenia · Wikimedia · Ազատ արտոնագիր նշված չէ",
      "url": "https://en.wikipedia.org/wiki/File:Varvara_Sahakyan.png"
    }
  },
  "soghomon-tehlirian": {
    "portrait": "/images/armenian-people/directory/soghomon-tehlirian.webp",
    "portraitCredit": {
      "label": "The New Armenia, հ․ 13, 1921, էջ 43 · Wikimedia Commons · Հանրային սեփականություն ԱՄՆ-ում",
      "url": "https://commons.wikimedia.org/wiki/File:Soghomon_Tehlirian_1921.jpg"
    }
  },
  "garegin-pastrmachyan": {
    portrait: "/images/armenian-people/directory/garegin-pastrmachyan.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Karekin_Pastermadjian.jpg"
    }
  },
  "mikayel-papajanyan": {
    portrait: "/images/armenian-people/directory/mikayel-papajanyan.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Papadjanov_Mikael.jpg"
    }
  },
  "tovmas-nazarbekyan": {
    portrait: "/images/armenian-people/directory/tovmas-nazarbekyan.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:General_Nazarbekian.jpg"
    }
  },
  "hamazasp-babajanyan": {
    portrait: "/images/armenian-people/directory/hamazasp-babajanyan.webp",
    portraitCredit: {
      label: "ՌԴ պաշտպանության նախարարություն · Wikimedia Commons · CC BY 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Hamazasp_Babadzhanian_4.jpg"
    }
  },
  "armenak-khanperiants": {
    portrait: "/images/armenian-people/directory/armenak-khanperiants.webp",
    portraitCredit: {
      label: "ՌԴ պաշտպանության նախարարության արխիվ · Wikimedia Commons · CC BY 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Sergei_Khudyakov.jpg"
    }
  },
  "anastas-mikoyan": {
    portrait: "/images/armenian-people/directory/anastas-mikoyan.webp",
    portraitCredit: {
      label: "G. Weil / TASS · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:A.I._Mikoyan_TASS_Portrait_Trim_Edit.jpg"
    }
  },
  "yervand-otian": {
    portrait: "/images/armenian-people/directory/yervand-otian.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:%D4%B5%D6%80%D5%BE%D5%A1%D5%B6%D5%A4_%D5%95%D5%BF%D5%B5%D5%A1%D5%B6.jpg"
    }
  },
  "levon-nahashpetyan": {
    portrait: "/images/armenian-people/directory/levon-nahashpetyan.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Levon_Shant_1.jpg"
    }
  },
  "shushanik-kurghinyan": {
    portrait: "/images/armenian-people/directory/shushanik-kurghinyan.webp",
    portraitCredit: {
      label: "Shushan Avagyan · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Kurghinians.jpg"
    }
  },
  "zaruhi-kavaljyan": {
    portrait: "/images/armenian-people/directory/zaruhi-kavaljyan.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Dr._Zaruhi_Kavaljian_-_1903_portrait.png"
    }
  },
  "yuri-oganessian": {
    portrait: "/images/armenian-people/directory/yuri-oganessian.webp",
    portraitCredit: {
      label: "VPRO · Wikimedia Commons · CC BY-SA 3.0 nl",
      url: "https://commons.wikimedia.org/wiki/File:Yuri_Oganessian.jpg"
    }
  },
  "hakob-manandyan": {
    portrait: "/images/armenian-people/directory/hakob-manandyan.webp",
    portraitFrame: {
      src: "/images/armenian-people/directory/hakob-manandyan.webp",
      bounds: [
        500,
        678,
        4,
        0,
        496,
        531
      ]
    },
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Hakob_Manandyan_Archive.jpg"
    }
  },
  "stepan-malkhasyants": {
    portrait: "/images/armenian-people/directory/stepan-malkhasyants.webp",
    portraitCredit: {
      label: "Constantin Shapiro · Wikimedia Commons · CC BY 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Stepan_Malkhasyants_2.jpg"
    }
  },
  "rouben-mamoulian": {
    portrait: "/images/armenian-people/directory/rouben-mamoulian.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Rouben_Mamoulian_-_publicity.JPG"
    }
  },
  "atom-egoyan": {
    portrait: "/images/armenian-people/directory/atom-egoyan.webp",
    portraitFrame: {
      src: "/images/armenian-people/directory/atom-egoyan.webp",
      bounds: [
        500,
        666,
        3,
        0,
        497,
        592
      ]
    },
    portraitCredit: {
      label: "SedaGrig · Wikimedia Commons · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Atom_Egoyan_in_Stepanakert_%28cropped%29.jpg"
    }
  },
  "arsinee-khanjian": {
    portrait: "/images/armenian-people/directory/arsinee-khanjian.webp",
    portraitCredit: {
      label: "Canadian Film Centre · Wikimedia Commons · CC BY 2.0",
      url: "https://commons.wikimedia.org/wiki/File:Arsin%C3%A9e_Khanjian_at_a_CFC_event_%289263601974%29.jpg"
    }
  },
  "armen-dzhigarkhanyan": {
    portrait: "/images/armenian-people/directory/armen-dzhigarkhanyan.webp",
    portraitCredit: {
      label: "mos.ru · Wikimedia Commons · CC BY 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Armen_Dzigarkhanyan_%28cropped%29.jpg"
    }
  },
  "hovhannes-abelyan": {
    portrait: "/images/armenian-people/directory/hovhannes-abelyan.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Hovhannes_Harutyuni_Abelian.jpg"
    }
  },
  "edgar-chahine": {
    portrait: "/images/armenian-people/directory/edgar-chahine.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Edgar_Chahine.jpg"
    }
  },
  "georgy-yakulov": {
    portrait: "/images/armenian-people/directory/georgy-yakulov.webp",
    portraitCredit: {
      label: "Պյոտր Կոնչալովսկի · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:George_Yakulov_by_P.Konchalovsky_%281910%2C_GTG%29.jpg"
    }
  },
  "serj-tankian": {
    portrait: "/images/armenian-people/directory/serj-tankian.webp",
    portraitCredit: {
      label: "Californipedia · Wikimedia Commons · CC0",
      url: "https://commons.wikimedia.org/wiki/File:Serj_Tankian_performing_2026.png"
    }
  },
  "daron-malakian": {
    portrait: "/images/armenian-people/directory/daron-malakian.webp",
    portraitCredit: {
      label: "DM · Wikimedia Commons · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:DM-photo.jpg"
    }
  },
  "tigran-hamasyan": {
    portrait: "/images/armenian-people/directory/tigran-hamasyan.webp",
    portraitCredit: {
      label: "Vahan Stepanyan · Wikimedia Commons · CC BY 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Tigran-Hamasyan-Portrait.jpg"
    }
  },
  "isabel-bayrakdarian": {
    portrait: "/images/armenian-people/directory/isabel-bayrakdarian.webp",
    portraitCredit: {
      label: "ArmenianEmbassy · Wikimedia Commons · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:CT7Q0680.jpg"
    }
  },
  "hasmik-papian": {
    portrait: "/images/armenian-people/directory/hasmik-papian.webp",
    portraitCredit: {
      label: "Konrad Kuhn · Wikimedia Commons · CC BY 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Hasmik_Papian_07.jpg"
    }
  },
  "avetik-abrahamyan": {
    portrait: "/images/armenian-people/directory/avetik-abrahamyan.webp",
    portraitCredit: {
      label: "Sven Mandel · Wikimedia Commons · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Arthur_Abraham%2C_2016209185710_2016-07-27_Champions_for_Charity_-_Sven_-_1D_X_-_0128_-_DV3P4721_mod.jpg"
    }
  },
  "elina-danielian": {
    portrait: "/images/armenian-people/directory/elina-danielian.webp",
    portraitCredit: {
      label: "Frank Hoppe · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Danieljan_elina_20081119_olympiade_dresden.jpg"
    }
  },
  "lilit-mkrtchian": {
    portrait: "/images/armenian-people/directory/lilit-mkrtchian.webp",
    portraitCredit: {
      label: "Yunfan Zhao / lichess.org · Wikimedia Commons · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Lilit_Mkrtchian_2026_Olympiad_%28cropped%29.jpg"
    }
  },
  "gabriel-sargissian": {
    portrait: "/images/armenian-people/directory/gabriel-sargissian.webp",
    portraitCredit: {
      label: "karpidis · Wikimedia Commons · CC BY 2.0",
      url: "https://commons.wikimedia.org/wiki/File:Sargissian_Gabriel.jpg"
    }
  },
  "simon-martirosyan": {
    portrait: "/images/armenian-people/directory/simon-martirosyan.webp",
    portraitFrame: {
      src: "/images/armenian-people/directory/simon-martirosyan.webp",
      bounds: [
        500,
        333,
        105,
        2,
        389,
        305
      ]
    },
    portraitCredit: {
      label: "Hrant Khachatryan · Wikimedia Commons · CC BY 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Simon_Martirosyan.jpg"
    }
  },
  "nazik-avdalyan": {
    portrait: "/images/armenian-people/directory/nazik-avdalyan.webp",
    portraitCredit: {
      label: "Nazik Avdalyan · Wikimedia Commons · CC0",
      url: "https://commons.wikimedia.org/wiki/File:Nazik_Avdalyan.jpg"
    }
  },
  "susianna-kentikian": {
    portrait: "/images/armenian-people/directory/susianna-kentikian.webp",
    portraitFrame: {
      src: "/images/armenian-people/directory/susianna-kentikian.webp",
      bounds: [
        500,
        750,
        171,
        7,
        478,
        495
      ]
    },
    portraitCredit: {
      label: "9EkieraM1 · Wikimedia Commons · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:AV0A1110_Susianna_Kentikian.jpg"
    }
  },
  "alexis-ohanian": {
    portrait: "/images/armenian-people/directory/alexis-ohanian.webp",
    portraitFrame: {
      src: "/images/armenian-people/directory/alexis-ohanian.webp",
      bounds: [
        500,
        889,
        126,
        89,
        470,
        507
      ]
    },
    portraitCredit: {
      label: "Xuthoria · Wikimedia Commons · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:CES_2026_-_Alexis_Ohanian_02.jpg"
    }
  },
  "vartan-gregorian": {
    portrait: "/images/armenian-people/directory/vartan-gregorian.webp",
    portraitCredit: {
      label: "Financial Times · Wikimedia Commons · CC BY 2.0",
      url: "https://commons.wikimedia.org/wiki/File:Vartan_Gregorian_and_Lionel_Barber_%285122576496%29_%28cropped%29.jpg"
    }
  },
  "grigor-zohrab": {
    portrait: "/images/armenian-people/directory/grigor-zohrab.webp",
    portraitCredit: {
      label: "Հեղինակն անհայտ է · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Krikor_Zohrab.JPG"
    }
  },
  "yervand-lalayan": {
    portrait: "/images/armenian-people/directory/yervand-lalayan.webp",
    portraitCredit: {
      label: "Փանոս Թերլեմեզյան · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Terlemezian-Lalayan.jpg"
    }
  },
  "zabel-boyajian": {
    portrait: "/images/armenian-people/directory/zabel-boyajian.webp",
    portraitCredit: {
      label: "John Furley Lewis · Wikimedia Commons · Հանրային սեփականություն",
      url: "https://commons.wikimedia.org/wiki/File:Portrait_of_Zabelle_C._Boyajian.jpg"
    }
  },
  "harout-pamboukjian": {
    portrait: "/images/armenian-people/directory/harout-pamboukjian.webp",
    portraitCredit: {
      label: "Kevorkmail · Wikimedia Commons · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Harout_Pamboukjian_in_Aleppo%2C_2007.jpg"
    }
  },
  "hayk-hakobyan": {
    portrait: "/images/armenian-people/directory/hayk-hakobyan.webp",
    portraitCredit: {
      label: "Indrek Galetin · Wikimedia Commons · Nagi BY SA",
      url: "https://commons.wikimedia.org/wiki/File:ESC_2007_Armenia_-_Hayko.jpg"
    }
  },
  "shushan-petrosyan": {
    portrait: "/images/armenian-people/directory/shushan-petrosyan.webp",
    portraitCredit: {
      label: "ՀՀ Ազգային ժողով",
      url: "https://www.parliament.am/hy/parliament-members/parliament-members/1061/biography/"
    }
  },
  "ofelya-hambardzumyan": {
    portrait: "/images/armenian-people/directory/ofelya-hambardzumyan.webp",
    portraitCredit: {
      label: "Vahan Kochar · Wikimedia Commons · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:OFELYA_HAMBARCUMYAN.jpg"
    }
  },
  "hovhannes-badalyan": {
    portrait: "/images/armenian-people/directory/hovhannes-badalyan.webp",
    portraitCredit: {
      label: "Tzolag Hovsepian · Wikimedia Commons · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Hovhannes_Badalyan.JPG"
    }
  },
  "sergey-khachatryan": {
    portrait: "/images/armenian-people/directory/sergey-khachatryan.webp",
    portraitCredit: {
      label: "Vahag851 · Wikimedia Commons · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:%D5%8D%D5%A5%D6%80%D5%A3%D5%A5%D5%B5.jpg"
    }
  },
  "sevak-khanagyan": {
    portrait: "/images/armenian-people/directory/sevak-khanagyan.webp",
    portraitFrame: {
      src: "/images/armenian-people/directory/sevak-khanagyan.webp",
      bounds: [
        500,
        333,
        161,
        46,
        336,
        299
      ]
    },
    portraitCredit: {
      label: "Wouter van Vliet, EuroVisionary · Wikimedia Commons · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:ESC2018_-_Armenia_02.jpg"
    }
  },
  "sona-rubenyan": {
    portrait: "/images/armenian-people/directory/sona-rubenyan.webp",
    portraitCredit: {
      label: "Զինուժ Media · Wikimedia Commons · CC BY 3.0",
      url: "https://commons.wikimedia.org/wiki/File:Sona_Rubenyan_2019.jpg"
    }
  },
  "aram-sargsyan": {
    portrait: "/images/armenian-people/directory/aram-sargsyan.webp",
    portraitFrame: {
      src: "/images/armenian-people/directory/aram-sargsyan.webp",
      bounds: [
        500,
        334,
        152,
        51,
        339,
        298
      ]
    },
    portraitCredit: {
      label: "Albin Olsson · Wikimedia Commons · CC BY-SA 3.0",
      url: "https://commons.wikimedia.org/wiki/File:ESC2014_-_Armenia_01.jpg"
    }
  },
  "gegham-grigoryan": {
    portrait: "/images/armenian-people/directory/gegham-grigoryan.webp",
    portraitCredit: {
      label: "Astghik.dallakyan2015 · Wikimedia Commons · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Gegam_Grigorian.jpg"
    }
  },
  "asmik-grigorian": {
    portrait: "/images/armenian-people/directory/asmik-grigorian.webp",
    portraitCredit: {
      label: "Augustas Didžgalvis · Wikimedia Commons · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Asmik_Grigorian_by_Augustas_Didzgalvis.jpg"
    }
  },
  "varduhi-vardanyan": {
    portrait: "/images/armenian-people/directory/varduhi-vardanyan.webp",
    portraitCredit: {
      label: "«Զարկ» հիմնադրամ · Հայարտիստ · Ազատ արտոնագիր նշված չէ",
      url: "https://zarkfoundation.com/library/%D5%BE%D5%A1%D6%80%D5%A4%D5%B8%D6%82%D5%B0%D5%AB-%D5%BE%D5%A1%D6%80%D5%A4%D5%A1%D5%B6%D5%B5%D5%A1%D5%B6/"
    }
  },
}
