const {test} = require('node:test')
const assert = require('node:assert/strict')
const {bookCard} = require('../deploy/hayhost/book-card.cjs')
const {textColumns} = require('../deploy/hayhost/local-database.cjs')

test('book summaries cannot contain chapter URLs or text',()=>{
  const card=bookCard({text:'full text',title:'Գիրք',topic:'verse',shelfPreview:'preview',
    audioRecordings:{female:'full.mp3'},audioChapters:[
      {title:'Գիշեր',recordings:{male:'chapter.mp3'}},{title:'missing',recordings:{}}]})
  assert.deepEqual(card,{title:'Գիրք',topic:'verse',shelfPreview:'preview',hasAudio:true,recordedPoems:['Գիշեր']})
  assert.equal(bookCard(null),null)
  assert.equal(bookCard({editionUrl:'link',audioRecordings:{male:'stale.mp3'}}).hasAudio,false)
})

test('binary collation and binary payloads remain distinct inside transactions',async()=>{
  const types={Bytes:1,Text:2,Json:3}
  const image=Buffer.from([0,255,33])
  const queryRaw=async()=>({columnTypes:[1,1,3],rows:[[null,image,null],['Երևան',null,{id:5}]]})
  const wrapped=textColumns({queryRaw,startTransaction:async()=>({queryRaw})},types)
  for(const connection of [wrapped,await wrapped.startTransaction()]){
    const result=await connection.queryRaw({})
    assert.deepEqual(result.columnTypes,[2,1,3])
    assert.equal(result.rows[0][1],image)
  }
})
