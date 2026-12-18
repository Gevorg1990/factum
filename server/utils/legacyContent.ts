import { expandBiography } from './biographyExpansions'
import {geographyLegacyRows} from './geographyLegacy'
import type { ContentKind } from '@prisma/client'
// Server-only imports: archive data never enter the admin bundle.
import { legacyLiteratureQuestions } from '../../data/encyclopedia/literatureLegacy'
import { legacyHealthQuestions } from '../../data/encyclopedia/healthLegacy'
import { allEncyclopediaQuestions, questions, subjects, collectionSubjects, people, timeline } from '../../data/content'
import { historyDetails, historySources } from '../../data/historyDetails'
import { facts } from '../../data/facts'
import additionalFacts from '../data/additionalFacts.json'
import { directoryPeople, extraMonuments } from '../../data/directoryPeople'
import { personMonuments } from '../../data/personMonuments'
import { workDetails } from '../../data/peopleWorks'
import { extendProfile, workReferences } from '../../data/profileAdditions'
import { geniusStatements } from '../../data/geniusStatements'
import { logicPuzzles } from '../../data/logicPuzzles'
import { millionaireQuestionPairs } from '../../data/factum_millionaire_45'
export type LegacyRecord = {kind:ContentKind;key:string;title:string;data:Record<string,any>}
export function legacyContent(): LegacyRecord[] {
  const profiles = [...people, ...directoryPeople].map(extendProfile)
  const visibleArticles=new Set(questions.map(x=>x.id))
  return [
    ...geographyLegacyRows(),
    ...[...subjects,...collectionSubjects].map(x=>({kind:'CATEGORY' as const,key:x.slug,title:x.name,data:x})),
    ...[...allEncyclopediaQuestions,...legacyLiteratureQuestions,...legacyHealthQuestions].map(x=>({kind:'ARTICLE' as const,key:x.id,title:x.title,data:{...x,listed:visibleArticles.has(x.id)}})),
    ...profiles.map(({workInformation, ...x}) => ({
      kind: 'PERSON' as const, key: x.id, title: x.name, data: expandBiography(x.id, x),
    })),
    ...[...facts,...additionalFacts].map(x=>({kind:'FACT' as const,key:x.id,title:x.title,data:x})),
    ...timeline.map(x=>({kind:'EVENT' as const,key:x.id,title:x.title,data:{...x,details:historyDetails[x.id],source:historySources[x.id]}})),
    ...[...personMonuments,...extraMonuments].map(x=>({kind:'MONUMENT' as const,key:x.id,title:x.name,data:x})),
    ...profiles.flatMap(person => person.works.map((title, index) => {
      const details = person.workInformation?.[title] || workDetails[person.id]?.[title]
      return { kind:'WORK' as const, key:`${person.id}:${index}`, title,
        data:{personId:person.id, index, title, ...details, sources:details?.sources ?? workReferences[person.id], description:details?.description || ''} }
    })),
    ...geniusStatements.map((x,i)=>({kind:'GAME' as const,key:`genius-${i}`,title:x.statement,data:{...x,mode:'genius'}})),
    ...logicPuzzles.map((x,i)=>({kind:'GAME' as const,key:`logic-${i}`,title:x.title,data:{...x,mode:'logic'}})),
    ...millionaireQuestionPairs.flatMap((level,l)=>level.flatMap((pair,i)=>Object.entries(pair).map(([variant,x])=>({kind:'GAME' as const,key:`million-${l}-${i}-${variant}`,title:x.question,data:{...x,mode:'million',difficulty:['easy','medium','hard'][l],slot:i,variant}})))),
  ]
}
let cache:LegacyRecord[]|undefined
export const getLegacyContent = () => cache ??= legacyContent()
