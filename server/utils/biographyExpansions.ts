import { biographyExpansion as sevak } from '../../data/biographies/Paruyr_Sevak_Biography'
import { biographyExpansion as tatevatsi } from '../../data/biographies/Grigor_Tatevatsi_Biography'
import { biographyExpansion as djivanGasparyan } from '../../data/biographies/Djivan_Gasparyan_Biography'
import { biographyExpansion as isahakyan } from '../../data/biographies/Avetik_Isahakyan_Biography'
import { biographyExpansion as mansurian } from '../../data/biographies/Tigran_Mansuryan_Biography'
import { biographyExpansion as shnorhali } from '../../data/biographies/Nerses_Shnorhali_Biography'
import { biographyExpansion as shirakatsi } from '../../data/biographies/Anania_Shirakatsi_Biography'
import { biographyExpansion as gosh } from '../../data/biographies/Mkhitar_Gosh_Biography'
import { biographyExpansion as sebastatsi } from '../../data/biographies/Mkhitar_Sebastatsi_Biography'
import { biographyExpansion as frunzik } from '../../data/biographies/Mher_Mkrtchyan_Biography'
import { biographyExpansion as saroyan } from '../../data/biographies/William_Saroyan_Biography'
import { biographyExpansion as ayvazovsky } from '../../data/biographies/Hovhannes_Ayvazovsky_Biography'
import { biographyExpansion as parajanov } from '../../data/biographies/Sergey_Parajanov_Biography'
import { biographyExpansion as charents } from '../../data/biographies/Yeghishe_Charents_Biography'
import { biographyExpansion as sayatNova } from '../../data/biographies/Sayat_Nova_Biography'
import { biographyExpansion as teryan } from '../../data/biographies/Vahan_Teryan_Biography'
import { biographyExpansion as narekatsi } from '../../data/biographies/Grigor_Narekatsi_Biography'
import { biographyExpansion as davidAnhaght } from '../../data/biographies/Davit_Anhaght_Biography'
import { biographyExpansion as mashtots } from '../../data/biographies/Mesrop_Mashtots_Biography'
import { biographyExpansion as khorenatsi } from '../../data/biographies/Movses_Khorenatsi_Biography'
import { biographyExpansion as roslin } from '../../data/biographies/Toros_Roslin_Biography'
import { biographyExpansion as mkhitaryan } from '../../data/biographies/Henrikh_Mkhitaryan_Biography'

type Expansion = { source: { name: string; url: string }; biographySections: { title: string; text: string }[] }

export const biographyExpansions: Readonly<Record<string, Expansion>> = {
  sevak,
  tatevatsi,
  'djivan-gasparyan': djivanGasparyan,
  isahakyan,
  mansurian,
  shnorhali,
  shirakatsi,
  gosh,
  sebastatsi,
  frunzik,
  saroyan,
  ayvazovsky,
  parajanov,
  charents,
  'sayat-nova': sayatNova,
  teryan,
  narekatsi,
  'david-anhaght': davidAnhaght,
  mashtots,
  khorenatsi,
  roslin,
  mkhitaryan,
}

export function expandBiography<T extends { biographySections?: Expansion['biographySections']; source?: Expansion['source'] }>(personId: string, profile: T): T {
  const expansion = biographyExpansions[personId]
  if (!expansion) return profile

  const sections = profile.biographySections ?? []
  const additions = expansion.biographySections.filter(section => !sections.some(existing => existing.title === section.title))
  if (!additions.length) return profile

  return { ...profile, source: expansion.source, biographySections: [...sections, ...additions] }
}
