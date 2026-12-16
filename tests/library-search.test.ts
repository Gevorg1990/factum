import {test} from 'node:test'
import assert from 'node:assert/strict'
import {bookSearchTerms,bookSearchText,mergeBookResults} from '../utils/library/search'

test('Armenian search supports title and author in either order and both forms of և',()=>{
 const row=bookSearchText({id:'a',title:'Ալեք և Մարի',author:'Հովհաննես Թումանյան'})
 assert.ok(bookSearchTerms('  ԹՈւՄԱՆՅԱՆ  Ալեք  ԵՒ ').every(term=>row.includes(term)))
 assert.deepEqual(bookSearchTerms('   '),[])
 assert.deepEqual(bookSearchTerms('Մարի մարի'),['մարի'])
})

test('late search pages preserve the local draw and do not duplicate a shelf book',()=>{
 const local=Array.from({length:128},(_,i)=>({id:String(i),preview:true}))
 const unseen={id:'183',preview:false}
 const result=mergeBookResults(local,[{id:'97',preview:false},unseen,unseen])
 assert.equal(result.length,129)
 assert.equal(result[97],local[97])
 assert.equal(result.at(-1),unseen)
 assert.equal(local.length,128)
})
