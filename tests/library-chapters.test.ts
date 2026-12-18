import test from 'node:test'
import assert from 'node:assert/strict'
import { bookChapters, splitBookPages } from '../utils/library/navigation'

test('myth chapters start on their own pages, with the book title on the first one', () => {
 const titles=['Գլուխ 1 · Թեսևսի խոստումը','Գլուխ 2 · Լաբիրինթոսը','Գլուխ 3 · Վերադարձը']
 const book=['Արիադնեի թելը',titles[0],'Նավն ափին էր։',titles[1],'Ա'.repeat(65),'Բ'.repeat(68),titles[2],'Նավը վերադարձավ։'].join('\n\n')
 const pages=splitBookPages(book.replace(/\n/g,'\r\n'),'myths',120)
 assert.equal(pages.join('\n\n'),book)
 assert.equal(pages.length,4)
 assert.deepEqual(bookChapters(pages,'myths'),[
  {page:0,title:titles[0]},{page:1,title:titles[1]},{page:3,title:titles[2]}
 ])
})

test('leave ordinary paragraphs and books outside myths alone',()=>{
 const text='Գլուխ 1 · Առաջին\n\nԲառեր։\n\nԳլուխ 2 · Երկրորդ\n\nՎերջ։'
 assert.deepEqual(splitBookPages(text,'history'),[text])
 assert.deepEqual(bookChapters([text],'history'),[])
 const story='Առասպել\n\nՆա ձայն տվեց եղբորը։\n\nՊատասխան չեղավ։'
 assert.deepEqual(splitBookPages(story,'myths'),[story])
 assert.deepEqual(bookChapters([story],'myths'),[])
})
