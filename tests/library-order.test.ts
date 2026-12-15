import { test } from 'node:test'
import assert from 'node:assert/strict'
import { shuffleByTopic } from '../utils/library/shuffle'

test('the draw swaps books only within their topic without changing the source or losing books', () => {
  const books = ['verse','fiction','verse','tales','fiction'].map((topic,id) => ({topic,id}))
  const draw = shuffleByTopic(books, () => 0)
  assert.deepEqual(draw.map(b => b.id), [2,4,0,3,1])
  assert.deepEqual(draw.map(b => b.topic), books.map(b => b.topic))
  assert.deepEqual(books.map(b => b.id), [0,1,2,3,4])
  assert.deepEqual(shuffleByTopic(books, () => 0.999), books)
  assert.deepEqual(shuffleByTopic([]), [])
})
