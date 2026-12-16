// Server-side publication records. Avoid importing the biography archive in views.
import { additionalArmenianPeople } from './armenianPeople'
import { biographies, directoryBiographies } from './biographies/index'
import { biography as karen } from './biographies/Karen_Demirchyan_Biography'
import { biography as nikol } from './biographies/Nikol_Pashinyan_Biography'
import { directoryPortraits } from './directoryPortraits'
import { directoryMonuments, monumentRecords } from './personMonuments'
import type { Person } from './personTypes'

export const directoryPeople: Person[] = [...additionalArmenianPeople, karen, nikol, ...directoryBiographies]
  .filter(person => Object.hasOwn(directoryPortraits, person.id))
  .map(person => {
    const profile = biographies[person.id]
    const workInformation = { ...person.workInformation, ...profile?.workInformation }
    // The position is part of /works/:id/:index. Append titles only.
    const works = [...new Set([...person.works, ...Object.keys(workInformation)])]
    return { ...person, ...profile, ...directoryPortraits[person.id], works, workInformation }
  })

export const extraMonuments = [
  ...directoryMonuments,
  ...monumentRecords.filter(m => m.id === 'vazgen-sargsyan-yerevan').map(m => ({
    ...m,
    image: {
      src: '/images/monuments/people/vazgen-sargsyan-yerevan.webp',
      alt: 'Վազգեն Սարգսյանի կիսանդրին Երևանի համանուն փողոցում',
      credit: 'Armineaghayan · Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:%D5%8E%D5%A1%D5%A6%D5%A3%D5%A5%D5%B6_%D5%8D%D5%A1%D6%80%D5%A3%D5%BD%D5%B5%D5%A1%D5%B6%D5%AB_%D5%AF%D5%AB%D5%BD%D5%A1%D5%B6%D5%A4%D6%80%D5%AB_%285%29.jpg',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    },
  })),
]
