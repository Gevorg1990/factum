// Shuffle each topic within a fetched page. Retain the topic at every position
// and keep the server's page boundaries intact as the reader loads more books.
export function shuffleByTopic<T extends { topic: string }>(books: readonly T[], random = Math.random): T[] {
  const result = [...books]
  const positions = new Map<string, number[]>()
  for (const [index, book] of books.entries()) {
    const group = positions.get(book.topic) ?? []
    if (!group.length) positions.set(book.topic, group)
    group.push(index)
    const target = group[Math.floor(random() * group.length)]!
    result[index] = result[target]!
    result[target] = book
  }
  return result
}
