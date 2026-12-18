import test from 'node:test'
import assert from 'node:assert/strict'
import { finishedBookPrefix, loadFinishedBooks, saveBookFinished } from '../utils/library/finishedBooks'

function fakeStorage() {
  const items = new Map<string,string>()
  return {
    get length() { return items.size },
    key: (i:number) => [...items.keys()][i] ?? null,
    getItem: (key:string) => items.get(key) ?? null,
    setItem: (key:string,v:string) => { items.set(key,v) },
    removeItem: (key:string) => { items.delete(key) }
  }
}

test('finishing a book is manual, reversible, independent of position, heart and article history', () => {
  const db=fakeStorage()
  db.setItem('factum-reading:a','{"page":4,"line":9,"bookmarks":[{"page":1}]}')
  db.setItem('factum-library','["a"]')
  db.setItem('factum-read','["a"]')
  assert.equal(loadFinishedBooks(db).size,0)
  saveBookFinished(db,'a',true)
  saveBookFinished(db,'b',true)
  assert.deepEqual(loadFinishedBooks(db),new Set(['a','b']))
  saveBookFinished(db,'a',false)
  assert.deepEqual(loadFinishedBooks(db),new Set(['b']))
  assert.equal(db.getItem('factum-reading:a'),'{"page":4,"line":9,"bookmarks":[{"page":1}]}')
  assert.equal(db.getItem('factum-library'),'["a"]')
  assert.equal(db.getItem('factum-read'),'["a"]')
  assert.equal(db.length,4)
})

test('account restore ignores malformed values and does not parse unrelated progress records',()=>{
  const db=fakeStorage()
  db.setItem(finishedBookPrefix,'1')
  db.setItem(finishedBookPrefix+'x','false')
  db.setItem(finishedBookPrefix+'y','0')
  db.setItem('factum-reading:z','{"updatedAt":100}')
  saveBookFinished(db,'myth-ariadne-thread',true)
  const get=db.getItem
  db.getItem=key=>{ assert.ok(key.startsWith(finishedBookPrefix)); return get(key) }
  assert.deepEqual(loadFinishedBooks(db),new Set(['myth-ariadne-thread']))
})
