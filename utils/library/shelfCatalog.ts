import {bookGroups,shuffle} from './shuffle'
import {shelfAngle} from './navigation'
import {libraryBooks,libraryTopics} from '../../data/library/catalog'
export const STACK_BAYS=8
export const STACK_LEVELS=3
export const STACK_ROWS=3
export const BOOKS_PER_ROW=36
export const DIVIDER_WIDTH=.17
export const BOOK_WIDTH=.25
export const BOOK_DEPTH=.55
export const SHELF_FRONT=1.15
const FRAME_WIDTH=10.9
const BOOK_PITCH=.28
const columnsPerPanel=(columns:number)=>columns===BOOKS_PER_ROW?columns/3:columns

// A two-subject bay has one partition down the middle. Other bays use thirds.
export function shelfDividers(bay:number,showBiography=false){
 const angle=-Math.PI/2+bay*Math.PI/4
 const subjects=libraryTopics.filter(topic=>shelfAngle(topic.shelf)===angle&&(showBiography||topic.id!=='biography'))
 const panels=subjects.length===2?2:3
 return Array.from({length:panels+1},(_,i)=>(i/panels-.5)*FRAME_WIDTH)
}
export const SLOTS_PER_TOPIC=STACK_LEVELS*STACK_ROWS*BOOKS_PER_ROW
export type ShelfPlacements=Record<string,number>
// Start at eye height and use the nearest rows before filling the top shelves.
const defaultRowOrder=[3,2,4,1,5,0,6,7,8]
/** Keep the row and level of books placed before new subjects shared their bay. */
export function migrateLibraryShelfPlacement(topicId:string,index:number){
 const topic=libraryTopics.find(item=>item.id===topicId)
 if(!topic||topic.shelf>8||!Number.isInteger(index)||index<0)return null
 const oldPerRow=['novels','detective'].includes(topicId)?18:36
 const oldCapacity=STACK_LEVELS*STACK_ROWS*oldPerRow
 if(index>=oldCapacity)return null
 const newPerRow=shelfSection(topic.shelf).columns
 const level=Math.floor(index/(STACK_ROWS*oldPerRow)),row=Math.floor(index/oldPerRow)%STACK_ROWS,column=index%oldPerRow
 const newColumn=Math.round(column*(newPerRow-1)/(oldPerRow-1))
 const migrated=level*STACK_ROWS*newPerRow+row*newPerRow+newColumn
 return shelfSlot(topicId,migrated)?migrated:null
}
export function shelfSection(shelf:number,showBiography=false){
 const angle=shelfAngle(shelf),rot=-angle-Math.PI/2
 const shared=libraryTopics.filter(item=>shelfAngle(item.shelf)===angle&&(showBiography||shelf===7||item.id!=='biography'))
 const width=10.8/shared.length
 const center=(shared.findIndex(topic=>topic.shelf===shelf)-(shared.length-1)/2)*width
 return {angle,rot,width,center,columns:Math.floor(BOOKS_PER_ROW/shared.length)}
}
export function shelfSectionPoint(shelf:number,radius:number,lateralScale=1,showBiography=false){
 const {angle,rot,center}=shelfSection(shelf,showBiography)
 return {x:Math.cos(angle)*radius+Math.cos(rot)*center*lateralScale,z:Math.sin(angle)*radius-Math.sin(rot)*center*lateralScale}
}
export function shelfSlot(topicId:string,index:number,showBiography=false){
 const topic=libraryTopics.find(item=>item.id===topicId)
 if(!topic||!Number.isInteger(index)||index<0||index>=SLOTS_PER_TOPIC)return null
 const {angle,center,columns:perRow}=shelfSection(topic.shelf,showBiography)
 const bay=Math.round((angle+Math.PI/2)/(Math.PI/4))
 if(index>=STACK_LEVELS*STACK_ROWS*perRow)return null
 // Centre a separate run inside each wooden panel, leaving the divider itself free.
 const perPanel=columnsPerPanel(perRow),column=index%perRow
 const panelOffset=Math.floor(column/perPanel)-(perRow/perPanel-1)/2
 const panelCenter=center*FRAME_WIDTH/10.8+panelOffset*FRAME_WIDTH/3
 const lateral=panelCenter+(column%perPanel-(perPanel-1)/2)*BOOK_PITCH
 return {bay,level:Math.floor(index/(STACK_ROWS*perRow)),row:Math.floor(index/perRow)%STACK_ROWS,lateral}
}
/** One physical copy per catalogue record. Empty slots await real additions. */
export function libraryShelfEntries(books:readonly typeof libraryBooks[number][]=libraryBooks,placements:ShelfPlacements={}){
 const showBiography=books.some(book=>book.topic==='biography')
 return libraryTopics.flatMap(topic=>{
  const topicBooks=books.filter(book=>book.topic===topic.id)
  const used=new Set<number>()
  const reserved=new Map<string,number>()
  for(const book of topicBooks){const index=placements[book.id];if(shelfSlot(topic.id,index,showBiography)&&!used.has(index)){used.add(index);reserved.set(book.id,index)}}
  const {columns}=shelfSection(topic.shelf,showBiography)
  const center=Math.floor((columns-1)/2)
  const columnsFromCenter=Array.from({length:columns},(_,index)=>center+(index%2?Math.ceil(index/2):-index/2))
  const available=defaultRowOrder.flatMap(row=>columnsFromCenter.map(column=>row*columns+column)).filter(index=>!used.has(index))
  let next=0
  return topicBooks.flatMap(book=>{
   let index=reserved.get(book.id)
   if(index===undefined)index=available[next++]
   if(index===undefined)return []
   return [{...shelfSlot(topic.id,index,showBiography)!,book,slot:index}]
  })
 })
}

/** Draw once per hall visit. Rendering and drag targets share this snapshot. */
export function randomShelfPlacements(books: readonly typeof libraryBooks[number][], manual: ShelfPlacements = {}, random = Math.random) {
 const result: ShelfPlacements = Object.create(null)
 const showBiography = books.some(book => book.topic === 'biography')
 for (const topic of libraryTopics) {
  const subject = books.filter(book => book.topic === topic.id)
  if (!subject.length) continue
  const {columns} = shelfSection(topic.shelf, showBiography)
  const used = new Set<number>()
  function assign(id: string, slot: number) {
   used.add(slot)
   result[id] = slot
  }
  for (const book of subject) {
   const slot = manual[book.id]
   if (slot !== undefined && shelfSlot(topic.id, slot, showBiography) && !used.has(slot)) assign(book.id,slot)
  }
  // Reserve uninterrupted runs for volumes, starting near eye level.
  for (const series of bookGroups(subject)) {
   if (series.length === 1) continue
   const perPanel=columnsPerPanel(columns)
   for (let i = 0; i < series.length; i += perPanel) {
    const group = series.slice(i,i+perPanel)
    const starts = Array.from({length:columns-group.length+1},(_,n)=>n)
     .filter(col=>col%perPanel+group.length<=perPanel)
    const center = (columns-group.length)/2
    starts.sort((a,b)=>Math.abs(a-center)-Math.abs(b-center))
    const candidates = defaultRowOrder.flatMap(row => starts.map(col => row*columns+col))
    const start = candidates.find(index => group.every(({id},offset) =>
     result[id] === undefined ? !used.has(index+offset) : result[id] === index+offset))
    if (start !== undefined) group.forEach(({id},offset) => assign(id,start+offset))
   }
  }
  // Draw without replacement from each row before repeating a row.
  const rows = defaultRowOrder.map(row => shuffle(Array.from({length:columns},(_,col)=>row*columns+col)
   .filter(slot=>!used.has(slot)),random))
  const free = subject.filter(book=>result[book.id]===undefined)
  let next = 0
  while (next < free.length && rows.some(row=>row.length)) {
   for (const row of shuffle(rows,random)) {
    const slot = row.pop()
    if (slot !== undefined) assign(free[next++]!.id,slot)
    if (next === free.length) break
   }
  }
 }
 return result
}
