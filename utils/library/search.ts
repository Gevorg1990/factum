type SearchableBook={id:string;title:string;originalTitle?:string;author:string}

export function normalizeBookSearch(value:string){
 return value.normalize('NFC').toLocaleLowerCase('hy-AM').replace(/եւ/g,'և').trim().replace(/\s+/gu,' ')
}
export function bookSearchTerms(query:string){
 return [...new Set(normalizeBookSearch(query).split(' ').filter(Boolean))]
}
export function bookSearchText(book:SearchableBook){
 return normalizeBookSearch([book.title,book.author,book.originalTitle].filter(Boolean).join(' '))
}

// The remote pages can overlap an in-flight hall request. Keep the local
// ordering and the hall version of the card (it includes a shelf preview).
export function mergeBookResults<T extends {id:string}>(local:readonly T[],remote:readonly T[]){
 if(!remote.length)return local
 const known=new Set(local.map(book=>book.id))
 const result=[...local]
 for(const book of remote){
  if(known.has(book.id))continue
  known.add(book.id)
  result.push(book)
 }
 return result
}
