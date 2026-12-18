import test from 'node:test'
import assert from 'node:assert/strict'
import { sourceChapters, splitBookPages } from '../utils/library/navigation'

test('a modern retelling and the original chapters remain independently reachable and in order', () => {
 const intro='Արա Գեղեցիկ և Շամիրամ\n\nՀայերեն վերապատումը։'
 const book=[intro,'Գրաբար բնագիր','Մովսես Խորենացի · Հայոց պատմություն','Գիրք Ա · Գլուխ ԺԵ','Ա'.repeat(64),'Բ'.repeat(70),'Գիրք Ա · Գլուխ ԺԶ','Գրաբար տեքստ։'].join('\n\n')
 const pages=splitBookPages(book,'myths',154)
 assert.equal(pages.join('\n\n'),book)
 assert.deepEqual(sourceChapters(pages,'myths'),[
  {page:0,title:'Աշխարհաբար վերապատում'},{page:1,title:'Գիրք Ա · Գլուխ ԺԵ'},{page:3,title:'Գիրք Ա · Գլուխ ԺԶ'}
 ])
 assert.deepEqual(sourceChapters(splitBookPages(intro,'myths'),'myths'),[])
})
test('preserve unnumbered appendices and all three books, without inserting a blank title page',()=>{
 const titles=['Գիրք Ա · Գլուխ Ա','Գիրք Ա · Հավելված Ա','Գիրք Ա · Հավելված Բ','Գիրք Բ · Գլուխ Ա','Գիրք Գ · Գլուխ ԿԸ']
 const text='Հայոց պատմություն\n\n'+titles.map(t=>t+'\n\nԲնագիր։').join('\n\n')
 const pages=splitBookPages(text,'history')
 assert.equal(pages.length,5)
 assert.equal(pages.join('\n\n'),text)
 assert.deepEqual(sourceChapters(pages,'history').map(s=>s.title),titles)
 assert.equal(splitBookPages(text,'novels').length,1)
})
