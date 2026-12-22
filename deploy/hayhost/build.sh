#!/usr/bin/env bash
set -euo pipefail
export NITRO_PRESET=node-listener
export NUXT_PUBLIC_SITE_URL=https://cognitio.am
# Keep Prisma's portable JS engine on CloudLinux, independently of the runner OpenSSL ABI.
sed -i '/provider = "prisma-client-js"/a\  engineType = "client"' prisma/schema.prisma
npx --no-install prisma generate
bash -n scripts/Sonabo.command
bash -n scripts/fetch-sonabo.sh
node deploy/hayhost/test.cjs
node --test tests/local-database.test.cjs tests/bible-reader.test.mjs
if git log -1 --format=%s | grep -qF '[verify-bible]'; then
  node --import tsx --input-type=module <<'BIBLE'
import { resolveBibleChapter, parseEasternArmenianChapter } from './server/utils/bibleChapter.ts'
const check = async (id, chapter, count) => {
  const {book,sourceUrl} = resolveBibleChapter(id, String(chapter))
  for (const url of [sourceUrl,sourceUrl.replace('/hy/bible/', '/bible/')]) {
    try {
      const res = await fetch(url, {signal:AbortSignal.timeout(6500), headers:{accept:'text/html,application/xhtml+xml','accept-language':'hy-AM,hy;q=0.9,en;q=0.5'}})
      const html = await res.text()
      const n = parseEasternArmenianChapter(html,book.code,chapter).length
      console.log('Bible verification',book.code,chapter,res.status,n,'verses')
      if (n === count) return
    } catch (e) { console.warn('Bible check',book.code,chapter,e.message.slice(0,100)) }
  }
  throw Error('Could not verify '+book.code+'.'+chapter)
}
await Promise.all([check('genesis',1,31),check('psalms',23,6)])
BIBLE
fi
node --test --test-concurrency=2 --test-name-pattern='^subject pagination|^article header|^article routes|^the (literature|health) page|^the finance list|^44 legacy health|^history page opens' \
  tests/encyclopedia.test.mjs tests/literature.test.mjs tests/health-content.test.mjs tests/finance-content.test.mjs tests/search.test.mjs
node --test tests/card-video.test.mjs tests/people.test.mjs tests/monuments.test.mjs tests/hayhost-images.test.cjs tests/contact-confirmation.test.cjs tests/hayhost-retained-assets.test.cjs
FACTUM_NEON_WSS=1 DATABASE_URL=postgresql://test@invalid.invalid/build node --import tsx --test \
  tests/gallery-thumbnails.test.ts tests/library-cover-tone.test.ts tests/library-room.test.ts \
  tests/hall-performance.test.ts tests/library-book-front.test.ts tests/library-shelf-covers.test.ts tests/library-book-pullout.test.ts \
  tests/hayhost-mail.test.ts tests/hayhost-performance.test.ts tests/hayhost-search.test.ts tests/people-portraits.test.ts tests/cms-speech-export.test.ts tests/biography-sonabo.test.ts \
  tests/sonabo-cms-connector.test.ts tests/registration.test.ts tests/google-link.test.ts tests/cms-editor.test.ts
npm run build
cp deploy/hayhost/{app,check,test,images,retained-assets}.cjs .output/
cp deploy/hayhost/soon.html .output/
node_modules/.bin/esbuild server/utils/siteMail.ts --bundle --platform=node --target=node24 \
  --external:nodemailer --outfile=.output/server/mail.cjs
node_modules/.bin/esbuild deploy/hayhost/notices.ts --bundle --platform=node --target=node24 \
  --external:nodemailer --external:@neondatabase/serverless --external:../app.cjs --outfile=.output/server/notices.cjs
modules=.output/server/node_modules
mkdir -p "$modules/@prisma" "$modules/.prisma"
# A complete generated client is needed at runtime, including the query compiler.
cp -rL node_modules/.prisma/client "$modules/.prisma/"
for package in @prisma/client @prisma/adapter-neon @prisma/driver-adapter-utils @prisma/debug @neondatabase/serverless postgres-array ffmpeg-static sharp nodemailer; do
  mkdir -p "$modules/$(dirname "$package")"
  cp -rL "node_modules/$package" "$modules/$(dirname "$package")/"
done
cp -rL node_modules/@img "$modules/"
# Keep the PostgreSQL client intact. The second client is only used after a local cutover.
npx --no-install prisma generate --schema prisma/mariadb/schema.prisma
cp -rL node_modules/.prisma/client .output/server/local-client
mkdir -p .output/server/local-deps
npm install --prefix .output/server/local-deps --no-audit --no-fund --ignore-scripts --no-save \
  @prisma/adapter-mariadb@6.19.3
cp deploy/hayhost/{local-database,book-card}.cjs .output/server/
npx --no-install prisma migrate diff --from-empty --to-schema-datamodel prisma/mariadb/schema.prisma --script \
  | sed 's/utf8mb4_unicode_ci/utf8mb4_bin/g' > .output/server/local-schema.sql
cat prisma/mariadb/extra.sql >> .output/server/local-schema.sql
node -e "require('./.output/server/local-client');require('./.output/server/local-deps/node_modules/@prisma/adapter-mariadb');require('./.output/server/local-deps/node_modules/mariadb')"

chmod +x "$modules/ffmpeg-static/ffmpeg"
printf '%s\n' "$GITHUB_SHA" > .output/revision
# Only this explicitly tagged content release carries the reviewed Kochar batch.
if git log -1 --format=%s | grep -qF '[publish-kochar]'; then
  node --import tsx --input-type=module <<'KOCHAR'
import { directoryMonuments } from './data/personMonuments.ts'
import { writeFileSync, statSync } from 'node:fs'
import assert from 'node:assert/strict'
const ids = ['kochar-tbilisi-pushkin', 'kochar-yerevan-demirchyan', 'kochar-yerevan-pantheon']
const sites = directoryMonuments.filter(site => ids.includes(site.id))
assert.deepEqual(sites.map(site => site.id).sort(), ids)
for (const site of sites) {
  assert.equal(site.personId, 'kochar')
  assert.equal(site.image.src, '/images/monuments/people/' + site.id + '.webp')
  assert.ok(statSync('.output/public' + site.image.src).size > 0)
}
writeFileSync('.output/server/kochar-monuments.json', JSON.stringify(sites))
KOCHAR
fi
node .output/check.cjs
# Run the CPU model only for explicitly requested speech integration checks.
if git log -1 --format=%s | grep -qF '[verify-sonabo]'; then
  bash deploy/hayhost/verify-sonabo.sh
fi
du -sh .output/public .output/server
find .output/public -type f -printf '%s %p\n' | sort -rn | sed -n '1,12p'
tar -C .output -czf "$RUNNER_TEMP/site.tgz" .
openssl cms -encrypt -binary -aes-256-cbc -in "$RUNNER_TEMP/site.tgz" -outform DER -out "$RUNNER_TEMP/site.cms" deploy/hayhost/bundle-cert.pem
(cd "$RUNNER_TEMP"; sha256sum site.cms > site.sha256)
