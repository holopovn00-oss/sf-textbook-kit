'use strict'
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const root = path.resolve(__dirname, '..')
const tokens = require('../design/tokens.json')
const read = (p) =>
  fs
    .readFileSync(p, 'utf8')
    .replace(/^\uFEFF/, '')
    .trim()
const json = (p) => JSON.parse(read(p))
const write = (p, obj) => fs.writeFileSync(p, JSON.stringify(obj, null, 2) + '\n')
const asset = (type, ...ps) =>
  'data:' + type + ';base64,' + fs.readFileSync(path.join(...ps)).toString('base64')

function local(dir, name) {
  assert(typeof name === 'string' && name.length && !path.isAbsolute(name), 'Нужен относительный путь')
  const file = fs.realpathSync(path.join(dir, name))
  assert(file.startsWith(fs.realpathSync(dir) + path.sep), 'Путь вне проекта: ' + name)
  return file
}
const escaped = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
const nonbreak = (s) =>
  s
    .replace(
      /(^|[ \n])(в|из|во|и|или|к|с|по|о|а|от|на|из|об|без|до|у|при|под|его|за|не|над|со|для|как|их|это|ли|все|но) /giu,
      '$1$2\u00a0',
    )
    .replace(/(?<=\p{L})-(?=\p{L})/gu, '‑')
const nb = (s) => nonbreak(escaped(s))
const arrow = (forward = true, w = 16) =>
  '<svg width="' +
  w +
  '" height="' +
  w +
  '" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="' +
  (forward ? 'M3 12H21M14 5L21 12L14 19' : 'M21 12H3M10 5L3 12L10 19') +
  '" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'

// CSS uses logical pixels. Native PDF controls use the same tokens in points.
function properties() {
  const pairs = []
  const bare = [
    'type.headingWeight',
    'type.subheadWeight',
    'type.mainWeight',
    'type.mainLeading',
    'type.sample',
  ]
  for (const [group, map] of Object.entries(tokens)) {
    if (typeof map !== 'object') continue
    for (const [key, value] of Object.entries(map)) {
      if (typeof value === 'object') continue
      const unit =
        typeof value !== 'number' || bare.includes(group + '.' + key)
          ? ''
          : key.endsWith('Pt')
            ? 'pt'
            : 'px'
      pairs.push('--' + group + '-' + key + ':' + value + unit)
    }
  }
  return ':root{' + pairs.join(';') + '}'
}
function css(name) {
  const skin = read(path.join(root, 'design', name + '.css'))
  let faces = ''
  const add = (family, file, weight, extra = '') => {
    faces +=
      '@font-face{font-family:' +
      family +
      ';font-weight:' +
      weight +
      ';' +
      extra +
      'src:url("' +
      asset('font/ttf', root, 'assets', 'fonts', file) +
      '") format("truetype");font-display:block;}\n'
  }
  if (name === 'contents') {
    add('Golos', 'golostext.ttf', '400 900')
    add('Flex', 'robotoflex.ttf', '100 1000')
  } else {
    for (const [face, weights] of Object.entries(tokens.type.sample)) {
      for (const weight of weights) {
        const file =
          face === 'QFRatio'
            ? 'percent' + weight + '.ttf'
            : face === 'Plex'
              ? 'IBMPlexMono-Medium.ttf'
              : face + '-' + weight + '.ttf'
        add(face, file, weight, face === 'QFRatio' ? 'unicode-range:U+0025;' : '')
      }
    }
    // Полные файлы страхуют символы, которых нет в компактных начертаниях.
    add('GolosFull', 'golostext.ttf', '400 900')
    add('FlexFull', 'robotoflex.ttf', '100 1000')
  }
  const base = read(path.join(root, 'design', 'base.css')).replace(
    '510pt 722.25pt',
    tokens.paper.canvasWidth * 0.75 + 'pt ' + tokens.paper.canvasHeight * 0.75 + 'pt',
  )
  return properties() + base + faces + skin
}
function logo(project) {
  if (project.brand !== 'sf') return '<strong class="publisher">' + nb(project.publisher) + '</strong>'
  const svg = read(path.join(root, 'assets', 'brand', 'sf.svg')).replaceAll('#ffffff', tokens.text.brand)
  return (
    '<img src="data:image/svg+xml;base64,' +
    Buffer.from(svg).toString('base64') +
    '" alt="SF Education">'
  )
}
async function job(fn) {
  const opts = {
    headless: true,
    args: ['--disable-gpu', '--disable-background-networking', '--disable-extensions'],
  }
  if (process.env.LAYOUT_ENGINE) opts.channel = process.env.LAYOUT_ENGINE
  const browser = await chromium.launch(opts)
  try {
    const ctx = await browser.newContext({
      offline: true,
      viewport: { width: tokens.paper.canvasWidth, height: tokens.paper.articleHeight },
      deviceScaleFactor: 1,
    })
    const p = await ctx.newPage(),
      errs = []
    p.on('pageerror', (e) => errs.push(e.message.slice(0, 150)))
    await p.emulateMedia({ media: 'print' })
    const set = async (styles, body) => {
      await p.setContent(
        '<!doctype html><html lang="ru"><head><meta charset="utf-8">' +
          '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; font-src data:; img-src data:">' +
          '<style>' +
          styles +
          '</style></head><body>' +
          body +
          '</body></html>',
      )
      await p.evaluate(async () => {
        await Promise.all([...document.images].map((z) => z.decode()))
        await document.fonts.ready
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))
      })
    }
    const print = async (file) =>
      p.pdf({
        path: file,
        preferCSSPageSize: true,
        printBackground: true,
        tagged: false,
        timeout: 180000,
      })
    await fn({ p, set, print, version: browser.version() })
    assert.deepEqual(errs, [])
  } finally {
    await browser.close()
  }
}
module.exports = {
  root,
  path,
  assert,
  fs,
  tokens,
  local,
  read,
  json,
  write,
  asset,
  escaped,
  nb,
  arrow,
  css,
  logo,
  job,
}
