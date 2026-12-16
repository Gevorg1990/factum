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
      label: "Գունավորված է ԱԲ-ով · Vahan Kochar · CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:%D4%B3%D5%B8%D6%82%D6%80%D5%A3%D5%A5%D5%B6_%D5%84%D5%A1%D5%B0%D5%A1%D6%80%D5%AB.jpg"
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
    portraitCredit: {
      label: "Գունավորված է ԱԲ-ով · PDM",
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
  }
}
