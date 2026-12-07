import type { Person } from './personTypes'
import { biography as biography0 } from './biographies/Albert_Einstein_Biography'
import { biography as biography1 } from './biographies/Mesrop_Mashtots_Biography'
import { biography as biography2 } from './biographies/Khachatur_Abovyan_Biography'
import { biography as biography3 } from './biographies/Mikayel_Nalbandyan_Biography'
import { biography as biography4 } from './biographies/Ghazaros_Aghayan_Biography'
import { biography as biography11 } from './biographies/Vahan_Teryan_Biography'
import { biography as biography15 } from './biographies/Aksel_Bakunts_Biography'
import { biography as biography54 } from './biographies/Momik_Biography'
import { biography as biography68 } from './biographies/Charles_Aznavour_Biography'
import { biography as biography80 } from './biographies/Abraham_Alikhanov_Biography'
import { tumanyanBiography } from './biographies/Hovhannes_Tumanyan_Biography'
import { raffiBiography } from './biographies/Raffi_Biography'
import { komitasBiography } from './biographies/Komitas_Biography'
import { hambardzumyanBiography } from './biographies/Viktor_Hambardzumyan_Biography'
import { biography as khachaturian } from './biographies/Aram_Khachaturyan_Biography'
import { biography as saryan } from './biographies/Martiros_Saryan_Biography'
import { biography as tamanyan } from './biographies/Alexander_Tamanyan_Biography'
import { biography as petrosian } from './biographies/Tigran_Petrosyan_Biography'
import { babajanyanBiography } from './biographies/Arno_Babajanyan_Biography'
import { biography as ayvazovsky } from './biographies/Hovhannes_Ayvazovsky_Biography'
import { biography as charents } from './biographies/Yeghishe_Charents_Biography'
import { biography as isahakyan } from './biographies/Avetik_Isahakyan_Biography'
import { biography as parajanov } from './biographies/Sergey_Parajanov_Biography'
import { biography as frunzik } from './biographies/Mher_Mkrtchyan_Biography'

import { biography as WilliamSaroyan } from './biographies/William_Saroyan_Biography'
import { biography as ParuyrSevak } from './biographies/Paruyr_Sevak_Biography'
import { biography as HenrikhMkhitaryan } from './biographies/Henrikh_Mkhitaryan_Biography'
import { biography as DjivanGasparyan } from './biographies/Djivan_Gasparyan_Biography'
import { biography as TigranMansuryan } from './biographies/Tigran_Mansuryan_Biography'

import { historicalProfileSources } from './historicalArmenianWorks'
import { biography as MovsesKhorenatsi } from './biographies/Movses_Khorenatsi_Biography'
import { biography as AnaniaShirakatsi } from './biographies/Anania_Shirakatsi_Biography'
import { biography as DavitAnhaght } from './biographies/Davit_Anhaght_Biography'
import { biography as GrigorTatevatsi } from './biographies/Grigor_Tatevatsi_Biography'
import { biography as GrigorNarekatsi } from './biographies/Grigor_Narekatsi_Biography'
import { biography as NersesShnorhali } from './biographies/Nerses_Shnorhali_Biography'
import { biography as MkhitarGosh } from './biographies/Mkhitar_Gosh_Biography'
import { biography as TorosRoslin } from './biographies/Toros_Roslin_Biography'
import { biography as MkhitarSebastatsi } from './biographies/Mkhitar_Sebastatsi_Biography'
import { biography as SayatNova } from './biographies/Sayat_Nova_Biography'

// Only published profiles are included in browser-facing catalog bundles.
export const publishedBiographies: Record<string, Partial<Person>> = {
  'khorenatsi': { ...MovsesKhorenatsi, source: historicalProfileSources['khorenatsi'] },
  'shirakatsi': { ...AnaniaShirakatsi, source: historicalProfileSources['shirakatsi'] },
  'david-anhaght': { ...DavitAnhaght, source: historicalProfileSources['david-anhaght'] },
  'tatevatsi': { ...GrigorTatevatsi, source: historicalProfileSources['tatevatsi'] },
  'narekatsi': { ...GrigorNarekatsi, source: historicalProfileSources['narekatsi'] },
  'shnorhali': { ...NersesShnorhali, source: historicalProfileSources['shnorhali'] },
  'gosh': { ...MkhitarGosh, source: historicalProfileSources['gosh'] },
  'roslin': { ...TorosRoslin, source: historicalProfileSources['roslin'] },
  'sebastatsi': { ...MkhitarSebastatsi, source: historicalProfileSources['sebastatsi'] },
  'sayat-nova': { ...SayatNova, source: historicalProfileSources['sayat-nova'] },
  'abovyan': biography2,
  'abraham-alikhanov': biography80,
  'aghayan': biography4,
  'aznavour': biography68,
  'bakunts': biography15,
  'einstein': biography0,
  'hambardzumyan': hambardzumyanBiography,
  'komitas': komitasBiography,
  'mashtots': biography1,
  'momik': biography54,
  'nalbandian': biography3,
  'raffi': raffiBiography,
  'teryan': biography11,
  'tumanyan': tumanyanBiography,
  ayvazovsky,
  babajanyan: babajanyanBiography,
  charents,
  frunzik,
  isahakyan,
  khachaturian,
  parajanov,
  petrosian,
  saryan,
  tamanyan,
  saroyan: WilliamSaroyan,
  sevak: ParuyrSevak,
  mkhitaryan: HenrikhMkhitaryan,
  'djivan-gasparyan': DjivanGasparyan,
  mansurian: TigranMansuryan,
}
