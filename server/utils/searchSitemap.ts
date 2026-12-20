// Use a fixed origin, never a Host header or an address supplied by the CMS.
const origin = 'https://cognitio.am'
const pages = [
  '/', '/subjects', '/people', '/library', '/history', '/facts', '/bible',
  '/art', '/globe', '/periodic-table', '/more', '/about', '/contact',
  '/support', '/terms', '/privacy',
]
const sections = { ARTICLE: 'articles', CATEGORY: 'subjects', PERSON: 'people' } as const
export type SearchEntry = {
  kind: keyof typeof sections
  key: string
  publishedAt: Date | null
  total: number
}
export const sitemapBatch = 10000

function xml(root: 'urlset' | 'sitemapindex', rows: string[]) {
  return '<?xml version="1.0" encoding="UTF-8"?>\n<' + root +
    ' xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + rows.join('\n') + '\n</' + root + '>\n'
}
function entry(path: string, changed?: Date | null) {
  const date = changed ? '<lastmod>' + changed.toISOString() + '</lastmod>' : ''
  return '<url><loc>' + origin + path + '</loc>' + date + '</url>'
}

// Use a plain urlset for the current collection, then split automatically as it grows.
export function searchSitemap(rows: SearchEntry[], part?: number) {
  const parts = Math.ceil((rows[0]?.total ?? 0) / sitemapBatch)
  if (part === undefined && parts > 1) {
    return xml('sitemapindex', Array.from({length: parts}, (_, index) =>
      '<sitemap><loc>' + origin + '/sitemap.xml?part=' + (index + 1) + '</loc></sitemap>'))
  }
  if (part !== undefined && (parts <= 1 || part < 1 || part > parts)) return null
  const urls = !part || part === 1 ? pages.map(path => entry(path)) : []
  for (const row of rows) {
    if (!Object.hasOwn(sections,row.kind) || !/^[\p{L}\p{M}\p{N}_-]{1,200}$/u.test(row.key)) continue
    const path = '/' + sections[row.kind] + '/' + encodeURIComponent(row.key)
    if (path.length + origin.length >= 2048) continue
    // A category can change when an article is added without editing the category itself.
    urls.push(entry(path, row.kind === 'CATEGORY' ? null : row.publishedAt))
  }
  return xml('urlset', urls)
}
