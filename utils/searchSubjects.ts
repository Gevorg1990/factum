import { subjects, collectionSubjects } from '../data/subjects'
import type { SearchSubject } from './searchRecords'

const subjectBySlug = new Map([...subjects, ...collectionSubjects].map(subject => [subject.slug, {name:subject.name,url:`/subjects/${subject.slug}`}]))
// Old search responses only include the URL. The original seven questions
// predate the subject-prefixed IDs used by the rest of the local catalog.
const shortIds = new Map([
  ['c1', 'chemistry'], ['c2', 'chemistry'], ['c3', 'chemistry'], ['c4', 'chemistry'],
  ['c5', 'chemistry'], ['p1', 'physics'], ['s1', 'space'],
])
const sections: Record<string,SearchSubject> = {
  people: {name:'Նշանավոր մարդիկ',url:'/people'},
  history: {name:'Հայոց պատմություն',url:'/history'},
  facts: {name:'Հետաքրքիր փաստեր',url:'/facts'},
  library: {name:'Գրադարան',url:'/library'},
  bible: {name:'Աստվածաշունչ',url:'/bible'},
  globe: {name:'Աշխարհագրություն',url:'/globe'},
  art: {name:'Պատկերասրահ',url:'/art'},
}

/** Also resolves section labels for results loaded before metadata was added. */
export function getSearchSubject(url: string): SearchSubject | undefined {
  try {
    const path = url.split(/[?#]/u)[0]!.split('/').filter(Boolean).map(segment=>decodeURIComponent(segment))
    if (path[0] === 'articles') {
      const id = path[1] || ''
      const separator = id.indexOf('-')
      const slug = shortIds.get(id) ?? (separator > 0 ? id.slice(0, separator) : '')
      return subjectBySlug.get(slug)
    }
    if (path[0] === 'subjects') return subjectBySlug.get(path[1] ?? '')
    return sections[path[0] ?? '']
  } catch {
    return undefined
  }
}
