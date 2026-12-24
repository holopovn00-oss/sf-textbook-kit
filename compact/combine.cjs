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

const d = json('catalog.json')
const S = json('special.json'),
  R = json('back.json')
d.metrics = { refs: S.refs, back: R }
for (const x of Object.values(d.pages)) {
  const v = x.head.match(/<img (.*?)>/)
  if (v) {
    if (!d.logo) d.logo = v[0]
    else assert.equal(d.logo, v[0])
    x.head = x.head.replace(d.logo, '{LOGO}')
  }
}

for (const [k, it] of Object.entries(R)) {
  const c = d.topics.find((c) => c.id === k)
  for (const [which, z] of Object.entries(it))
    if (['a12', 'a3', 'ref', 'test'].includes(which)) {
      const n =
        which === 'test' ? c.test : which === 'ref' ? c.end : which === 'a3' ? c.test + 2 : c.test + 1
      assert.equal(d.pages[n].body, z.html)
      assert(Math.abs(d.pages[n].h * 64 - z.h) < 5.2)
      delete z.html
    }
}
for (const sec of d.sections) {
  sec.topics = sec.topics.map(({ id, title }) => ({ id, title }))
}
for (const p of Object.values(d.pages))
  if (p.merged && Math.abs(p.refHeight - S.refs.normal[p.k]) > 66) throw Error('Source diff ' + p.k)
out('bookdata.json', d)
