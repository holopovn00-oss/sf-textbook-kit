'use strict'
const root = require('node:path').resolve(__dirname, '..')
const { fs, path, assert, tokens, read, json, write, css, job } = require(root + '/engine/common.cjs')
const dir = process.env.SF_SOURCE,
  built = process.env.SF_BASE
const tmp = process.env.SF_RUN
fs.mkdirSync(tmp, { recursive: true })
process.chdir(tmp)
const out = (n, o) => fs.writeFileSync(n, JSON.stringify(o))
const waitfonts = async () => {
  await Promise.all([400, 500, 700].map((w) => document.fonts.load(w + ' 16px QFRatio', '%')))
  await document.fonts.ready
  await new Promise((r) => requestAnimationFrame(r))
}
const done = (fn) =>
  fn().catch((e) => {
    console.error(e)
    process.exitCode = 1
  })

const d = json('bookdata.json'),
  m = d.metrics,
  f = json('bands.json')
m.bands = f.sections
m.room = json('air.json')
m.navfit = json('navfit.json')
for (const [style, rows] of Object.entries(f.refs)) {
  for (const [key, h] of Object.entries(rows)) {
    if (Math.abs(m.refs[style][key] - h) > 8) m.refs[style][key] = h
  }
}
out('bookdata.json', d)
const E = require(path.join(__dirname, 'compact.js'))(d),
  p = E.compile(json(path.join(__dirname, 'recommended.json')))
const a = p.pages.filter((x) => x.kind === 'text'),
  q = a.filter((g) => g.h < E.cap(p.m) * 0.8),
  splits = a.filter((g) => g.a[0].tr1)
console.log(
  p.n,
  p.stats,
  p.splits,
  splits.length,
  Math.min(...a.map((z) => z.h / 64)),
  q.map((t) => t.pg),
)
out('riverplan.json', p)
