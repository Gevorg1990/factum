import { parseEasternArmenianChapter, resolveBibleChapter } from '../../utils/bibleChapter'
import type { BibleChapterData } from '../../../shared/types/bibleReader'

const loadChapter = defineCachedFunction(async (bookId: string, chapter: string): Promise<BibleChapterData> => {
  const request = resolveBibleChapter(bookId,chapter)
  if (!request) throw new Error('Invalid Bible chapter')
  // Both pages serve the same edition, with a different interface locale.
  // If a locale only returns a shell, try the other page once.
  const urls = [request.sourceUrl, request.sourceUrl.replace('/hy/bible/', '/bible/')]
  let failure:unknown
  let receivedPage = false
  let format = 'no chapter'
  for (const url of urls) {
    try {
      const html = await $fetch<string>(url, {
        responseType:'text', timeout:6500, retry:0,
        headers:{accept:'text/html,application/xhtml+xml', 'accept-language':'hy-AM,hy;q=0.9,en;q=0.5'},
      })
      receivedPage = true
      format = html.includes('data-usfm') ? 'invalid verses' : html.includes('__next_f') ? 'empty chapter' : 'missing markup'
      const verses = parseEasternArmenianChapter(html,request.book.code,request.chapter)
      return { bookId:request.book.id, chapter:request.chapter, translation:'Արևելահայերեն · Նոր վերանայված Արարատ', sourceUrl:request.sourceUrl, verses }
    } catch (error) { failure = error }
  }
  console.error('[bible] Unable to load chapter',request.book.code,request.chapter,format,failure)
  if (receivedPage) throw createError({statusCode:502,statusMessage:'Bible source format unavailable ('+format+')',data:{code:'BIBLE_SOURCE_FORMAT'}})
  throw createError({statusCode:502,statusMessage:'Bible source unavailable',data:{code:'BIBLE_SOURCE_UNAVAILABLE'}})
}, { maxAge:86400, swr:true, name:'bible-eastern-armenian-nvaa-v4', getKey:(bookId: string, chapter: string) => `${bookId}-${chapter}` })

export default defineEventHandler(async event => {
  const {book,chapter} = getQuery(event)
  const request = resolveBibleChapter(book,chapter)
  if (!request) throw createError({statusCode:400,statusMessage:'Invalid Bible book or chapter'})
  try {
    return await loadChapter(request.book.id,String(request.chapter))
  } catch (error) {
    if (isError(error)) throw error
    console.error('[bible] Chapter loading failed', request.sourceUrl, error)
    throw createError({statusCode:502,statusMessage:'Bible chapter temporarily unavailable',data:{code:'BIBLE_CHAPTER_UNAVAILABLE'}})
  }
})
