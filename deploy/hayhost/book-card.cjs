'use strict'
// Compute once at import or publication. Never put the text or audio URLs in the shelf query.
function bookCard(snapshot) {
  if (!snapshot) return null
  const { text, audioRecordings, audioChapters, ...card } = snapshot
  const mp3 = recordings => [recordings?.male, recordings?.female].some(s => typeof s === 'string' && s.endsWith('.mp3'))
  const recorded = Array.isArray(audioChapters) ? audioChapters.filter(c => mp3(c.recordings)) : []
  card.hasAudio = typeof text === 'string' && (mp3(audioRecordings) || recorded.length > 0)
  if (card.topic === 'verse' && Array.isArray(audioChapters)) card.recordedPoems = recorded.map(c => c.title)
  return card
}
module.exports = { bookCard }
