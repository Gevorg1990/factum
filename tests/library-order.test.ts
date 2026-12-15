import { test } from 'node:test'
import assert from 'node:assert/strict'
import { shuffleByTopic } from '../utils/library/shuffle'
import {libraryBooks,libraryTopics} from '../data/library/catalog'
import {BOOK_WIDTH,DIVIDER_WIDTH,libraryShelfEntries,randomShelfPlacements,shelfDividers,shelfSection,shelfSlot} from '../utils/library/shelfCatalog'

test('the draw swaps books only within their topic without changing the source or losing books', () => {
  const books = ['verse','fiction','verse','tales','fiction'].map((topic,id) => ({topic,id}))
  const draw = shuffleByTopic(books, () => 0)
  assert.deepEqual(draw.map(b => b.id), [2,4,0,3,1])
  assert.deepEqual(draw.map(b => b.topic), books.map(b => b.topic))
  assert.deepEqual(books.map(b => b.id), [0,1,2,3,4])
  assert.deepEqual(shuffleByTopic(books, () => 0.999), books)
  assert.deepEqual(shuffleByTopic([]), [])
})


const books = (titles:string[],topic='poetry')=>titles.map((title,i)=>({
  ...libraryBooks[0]!,title,id:'copy-'+i,topic,shelf:libraryTopics.find(t=>t.id===topic)!.shelf
}))

test('a visit spreads singles across rows and levels without moving pinned books or changing drag targets',()=>{
  const poems=books(Array.from({length:25},(_,i)=>'Պոեմ '+i))
  const pinned={'copy-0':28,'copy-1':28,'copy-2':-1}
  const layout=randomShelfPlacements(poems,pinned,()=>0)
  const entries=libraryShelfEntries(poems,layout)
  assert.equal(entries.length,25)
  assert.equal(layout['copy-0'],28)
  assert.equal(new Set(entries.map(e=>e.slot)).size,25)
  assert.equal(new Set(entries.map(e=>e.level+':'+e.row)).size,9)
  assert.deepEqual(libraryShelfEntries(poems,layout),entries)
  assert.notDeepEqual(layout,randomShelfPlacements(poems,pinned,()=>0.95))
  const moved=entries[5]!.book.id
  layout[moved]=[...Array(325).keys()].find(i=>!Object.values(layout).includes(i))!
  for(const {book,slot} of libraryShelfEntries(poems,layout)) {
    if(book.id!==moved)assert.equal(slot,entries.find(e=>e.book.id===book.id)!.slot)
  }
})

test('numbered volumes are contiguous in a subject list and share one shelf in reading order',()=>{
  const series=books(['Անի․ Հատոր III','Այլ գիրք','Անի, հատոր Ա','Անի. երկրորդ հատոր','Անի. հատոր 4'],'novels')
  const ids=['copy-2','copy-3','copy-0','copy-4']
  const draw=shuffleByTopic(series,()=>0)
  assert.deepEqual(draw.map(b=>b.id),['copy-1',...ids])
  const layout=randomShelfPlacements(draw,{'copy-3':39})
  assert.deepEqual(ids.map(id=>layout[id]),[38,39,40,41])
  const columns=shelfSection(series[0]!.shelf).columns
  assert.equal(new Set(ids.map(id=>Math.floor(layout[id]!/columns))).size,1)
  assert.ok(!ids.some(id=>layout[id]===layout['copy-1']))
})

test('the seven individually titled volumes stay together and neighbouring subjects never overlap',()=>{
  const ids=['book-81618ec0','book-0eb6fbdd','book-696b79d3','book-16468116','book-90f7ccb3','book-ec1a4ec2','book-c692a917']
  const series=books(ids,'fantasy').map((b,i)=>({...b,id:ids[i]!})).reverse()
  const all=[...series,...books(['Ա','Բ','Գ'],'tales')]
  const layout=randomShelfPlacements(all)
  const placed=libraryShelfEntries(all,layout)
  assert.equal(new Set(placed.map(e=>[e.bay,e.level,e.row,e.lateral].join('/'))).size,all.length)
  const row=placed.filter(e=>e.book.topic==='fantasy').sort((a,b)=>a.lateral-b.lateral)
  assert.equal(new Set(row.map(e=>e.level+':'+e.row)).size,1)
  assert.deepEqual(row.map(e=>e.book.id),ids)
  assert.deepEqual(shuffleByTopic(series).map(b=>b.id),ids)
})

test('all slots and drag targets clear the wood, including both layouts of the shared bays',()=>{
  for(const biography of [false,true]){
    const rows=new Map<string,number[]>()
    for(const topic of libraryTopics){
      if(!biography&&topic.id==='biography')continue
      const {columns}=shelfSection(topic.shelf,biography)
      for(let i=0;i<columns*9;i++){
        const {bay,level,row,lateral}=shelfSlot(topic.id,i,biography)!
        for(const board of shelfDividers(bay,biography)){
          assert.ok(Math.abs(board-lateral)>(DIVIDER_WIDTH+BOOK_WIDTH)/2+.02,topic.id+' '+i)
        }
        const key=[bay,level,row].join('/')
        const positions=rows.get(key)??[]
        assert.ok(positions.every(p=>Math.abs(p-lateral)>BOOK_WIDTH+.02))
        positions.push(lateral)
        rows.set(key,positions)
      }
    }
  }
})
