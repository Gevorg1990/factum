// Work with the visible text of this page only, even for a long CMS document.
export function searchExcerpt(...fields: Array<string | undefined>) {
  const text = fields.map(value => value?.slice(0, 600).trim()).filter(Boolean)
    .join(' ').replace(/\s+/gu, ' ')
  if (text.length <= 170) return text
  const start = text.slice(0, 169)
  const stop = start.lastIndexOf('։')
  if (stop >= 75) return start.slice(0, stop + 1)
  const end = start.lastIndexOf(' ')
  return (end > 0 ? start.slice(0, end) : start.replace(/[\uD800-\uDBFF]$/, '')).replace(/[,՝․]+$/, '') + '…'
}

export function structuredData(key: string, fields: Record<string, unknown>) {
  return {
    key, type: 'application/ld+json',
    textContent: JSON.stringify({ '@context': 'https://schema.org', ...fields }).replace(/</g, '\\u003c'),
  }
}

export function articleSearchHead(article: {
  id: string; title: string; answer?: string; detail?: string; image?: string; listed?: boolean
}, subject: string, siteUrl: string) {
  const description = searchExcerpt(article.answer, article.detail) || article.title
  const origin = siteUrl && new URL(siteUrl).origin
  const url = origin ? origin + '/articles/' + encodeURIComponent(article.id) : undefined
  const source = article.image || (article.id === 'c1' ? '/images/physics-art.jpg' : '')
  // The CMS stores absolute HayHost media URLs. Built-in illustrations use site paths.
  const path = origin && source.startsWith(origin + '/') ? source.slice(origin.length) : source
  const image = origin && /^\/(?:images|factum)\/(?:[\w-]+\/)*[\w-]+\.(?:webp|png|jpe?g|avif)$/i.test(path)
    ? origin + path : undefined
  return {
    title: article.title + ' — COGNITIO',
    meta: [
      { name: 'description', content: description },
      { property: 'og:type', content: 'article' },
      ...(article.listed === false ? [{ name: 'robots', content: 'noindex, nofollow' }] : []),
    ],
    script: [structuredData('article', {
      '@type': 'Article', headline: article.title, description, articleSection: subject,
      mainEntityOfPage: url, image, inLanguage: 'hy',
    })],
  }
}
