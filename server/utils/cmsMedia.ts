import { hasHostMedia, hostOrigin, previousOrigin } from './hostMedia'
import { Prisma, type ContentKind } from '@prisma/client'

function object(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function nestedImages(value: unknown) {
  return Array.isArray(value) ? value.map(section => object(section).image) : []
}

export async function classifyContentImages(tx: Prisma.TransactionClient, kind: ContentKind, data: Record<string, unknown>) {
  const references = [
    data.cover, data.portrait, data.creatorPortrait, data.image, data.heroImage, object(data.image).src,
    data.img, data.preview, data.cardVideoPoster,
    ...nestedImages(data.sections), ...nestedImages(object(data.details).sections),
  ]
  const urls = [...new Set(references.filter((url): url is string =>
    typeof url === 'string' && url.length <= 2000 && /^(?:\/(?!\/)|https:\/\/)/.test(url),
  ))]
  if (!urls.length) return
  // Records created before the move still use the original media URLs.
  if (hasHostMedia()) {
    for (const url of [...urls]) {
      if (url.startsWith(hostOrigin + '/factum/')) urls.push(previousOrigin + url.slice(hostOrigin.length))
    }
  }
  if(process.env.FACTUM_DB_DRIVER==='mariadb'){
    await tx.$executeRaw`UPDATE Media SET sections=JSON_ARRAY_APPEND(sections,'$',${kind})
      WHERE url IN (${Prisma.join(urls)}) AND NOT JSON_CONTAINS(sections,JSON_QUOTE(${kind}))`
    return
  }
  await tx.$executeRaw`
    UPDATE "Media"
      SET sections = array_append(sections, ${kind}::"ContentKind")
    WHERE url = ANY(${urls}::text[])
      AND NOT sections @> ARRAY[${kind}::"ContentKind"]
  `
}
