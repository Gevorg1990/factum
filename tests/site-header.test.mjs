import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { runInNewContext } from 'node:vm'

const require = createRequire(import.meta.url)
const vue = require('vue')
const ts = require('typescript')
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc')
const { renderToString } = require('@vue/server-renderer')
const filename = 'components/SiteHeader.vue'
const { descriptor } = parse(readFileSync(new URL('../'+filename, import.meta.url), 'utf8'), { filename })
const compile = source => ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
}).outputText

function renderMenu(path) {
  const mod = {}
  const scope = {
    exports: mod, ref: vue.ref, onMounted() {}, onUnmounted() {}, useProgress() {},
    require: name => name === '~/utils/saveAnimation' ? {} : require(name)
  }
  runInNewContext(compile(compileScript(descriptor, { id: 'header' }).content), scope)
  const header = mod.default.setup({}, { expose() {} })
  header.mobile.value = true
  const template = compileTemplate({ source: descriptor.template.content, filename, id: 'header' })
  assert.deepEqual(template.errors, [])
  const output = {}
  runInNewContext(compile(template.code), { require, exports: output })
  const app = vue.createSSRApp({ setup: () => ({...header}), render: output.render })
  app.config.globalProperties.$route = { path }
  for (const icon of ['NavSculpture', 'Brain', 'UserRound', 'X', 'Menu', 'Check', 'ChevronRight']) app.component(icon, () => null)
  app.component('NuxtLink', { props: ['to'], setup: (props, { slots }) => () => vue.h('a', { href: props.to }, slots.default?.()) })
  return renderToString(app)
}

test('mobile navigation presents all seven Armenian labels without hover and identifies the current section', async () => {
  const html = await renderMenu('/library')
  const menu = html.split('id="mobile-site-nav"')[1]
  assert(menu)
  assert.deepEqual([...menu.matchAll(/class="mobile-section-name">([^<]+)</g)].map(m => m[1]), [
    'Գլխավոր', 'Հանրագիտարան', 'Մենդելեևի աղյուսակ', 'Երկրագունդ', 'Աստվածաշունչ', 'Գրադարան', 'Արվեստ'
  ])
  assert.doesNotMatch(menu, /nav-tooltip/)
  assert.match(menu, /href="\/library"[^>]+aria-current="page"/)
  assert.equal(menu.match(/aria-current=/g)?.length, 1)
})

test('the encyclopedia stays selected on a subject or an article, without highlighting home', async () => {
  for (const path of ['/articles/c1', '/subjects/kitchen']) {
    const menu = (await renderMenu(path)).split('id="mobile-site-nav"')[1]
    assert.match(menu, /href="\/subjects"[^>]+aria-current="location"/)
    assert.equal(menu.match(/aria-current=/g)?.length, 1)
  }
})
