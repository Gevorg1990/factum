// Local portraits determine which Armenian profiles are published.
export const armenianPortraits: Record<string, string> = {
  'tumanyan': '/images/armenian-people/Hovhannes_Tumanyan.jpg',
  'raffi': '/images/armenian-people/Raffi.jpg',
  'bakunts': '/images/armenian-people/Aksel_Bakunts.jpg',
  'momik': '/images/armenian-people/Momik.jpeg',
  'aznavour': '/images/armenian-people/Charles_Aznavour.jpg',
  'abraham-alikhanov': '/images/armenian-people/Abraham_Alikhanov.jpg',
  'aghayan': '/images/armenian-people/Ghazaros_Aghayan.jpg',
  'abovyan': '/images/armenian-people/Khachatur_Abovyan.jpg',
  'nalbandian': '/images/armenian-people/Mikayel_Nalbandyan.jpg',
  'teryan': '/images/armenian-people/Vahan_Teryan.jpg',
  'komitas': '/images/armenian-people/Komitas.jpg',
  'mashtots': '/images/armenian-people/Mesrop_Mashtots.jpg',
  'hambardzumyan': '/images/armenian-people/Viktor_Hambardzumyan.jpg',
  ayvazovsky: '/images/armenian-people/Hovhannes_Ayvazovsky.webp',
  babajanyan: '/images/armenian-people/Arno_Babajanyan.webp',
  charents: '/images/armenian-people/Yeghishe_Charents.webp',
  frunzik: '/images/armenian-people/Mher_Mkrtchyan.webp',
  isahakyan: '/images/armenian-people/Avetik_Isahakyan.webp',
  khachaturian: '/images/armenian-people/Aram_Khachaturyan.webp',
  parajanov: '/images/armenian-people/Sergey_Parajanov.webp',
  petrosian: '/images/armenian-people/Tigran_Petrosyan.webp',
  saryan: '/images/armenian-people/Martiros_Saryan.webp',
  tamanyan: '/images/armenian-people/Alexander_Tamanyan.webp',
}
export const localPortraits: Record<string, string> = {
  einstein: '/images/people/einstein.jpg', ...armenianPortraits,
  'vincent-van-gogh':'/images/art/self-portrait.webp',
  'claude-monet':'/images/art/artists/monet.webp',
  'leonardo-da-vinci':'/images/art/artists/leonardo.webp',
  'mary-cassatt':'/images/art/artists/cassatt.webp',
  'georges-seurat':'/images/art/artists/seurat.webp',
  'gustave-caillebotte':'/images/art/artists/caillebotte.webp',
  'pierre-auguste-renoir':'/images/art/artists/renoir.webp',
}

const commonsPortrait = (file: string, label: string) => ({
  url: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`,
  label,
})

export const portraitCredits: Partial<Record<string, ReturnType<typeof commonsPortrait>>> = {
  ayvazovsky: commonsPortrait('Aivazovsky - Self-portrait 1874 (cropped).jpg', 'Հովհաննես Այվազովսկի · ինքնադիմանկար, 1874 · հանրային սեփականություն'),
  babajanyan: commonsPortrait('Arno Babajanyan 2.JPG', 'Ցոլակ Հովսեփյան · CC BY-SA 4.0'),
  charents: commonsPortrait('Yeghishe Charents Armenian poet.jpg', 'Անհայտ լուսանկարիչ · հանրային սեփականություն'),
  frunzik: commonsPortrait('Mher Mkrtchyan monument 15-05-2019.jpg', 'Արմենակ Մարգարյան · Գյումրիի արձանից հատված · CC BY-SA 4.0'),
  isahakyan: commonsPortrait('Жандармская карточка на Аветика Исаакяна (1).jpg', 'Վրաստանի ազգային արխիվ · լուսանկարից հատված · CC BY-SA 4.0'),
  khachaturian: commonsPortrait('Aram Khachaturian 1971.jpg', 'Ռոբ Միերեմետ / Anefo · CC BY-SA 3.0 NL'),
  parajanov: commonsPortrait('Sergei Parajanov. 1. Yuri Mechitov.jpg', 'Յուրի Մեչիտով · CC BY-SA 4.0'),
  petrosian: commonsPortrait('Petrosian 1962 (cropped).jpg', 'Հարի Փոթ / Anefo · CC0'),
  saryan: commonsPortrait('Martiros Saryan.jpg', 'Անհայտ լուսանկարիչ · հանրային սեփականություն'),
  tamanyan: commonsPortrait('Alexander Tamanyan (1903).jpg', 'Անհայտ լուսանկարիչ, 1903 · հանրային սեփականություն'),
}
