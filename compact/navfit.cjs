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

const data = json('bookdata.json'),
  R = data.metrics.back,
  P = data.pages
async function inspect(pr) {
  const chosen = [],
    indexes = [],
    goal = 1034
  for (const c of data.topics) {
    for (const type of ['a12', 'a3', 'full']) {
      const r = R[c.id][type]

      let n = type === 'test' ? c.test : type === 'ref' ? c.end : type === 'a3' ? c.test + 2 : c.test + 1
      chosen.push(
        '<article class="sheet topic sf"><div class="leaf ' +
          r.cl +
          '" data-topic="' +
          c.id +
          '" data-unit="t" style="' +
          r.st +
          ';--air:0px">' +
          (r.html || P[n].body).replace(/<div class="jump">[\s\S]*?<\/div>/, '') +
          '</div></article>',
      )
      indexes.push([c.id, type, r.h / 64])
    }
  }
  const ctx =
    read('paper.css').replaceAll('.sf:not(.p1)', '.sf.leaf:not(.p1)') +
    '\n' +
    read(path.join(__dirname, 'ed.css'))
  await pr.set(ctx, chosen.join(''))
  await pr.p.evaluate(waitfonts)
  const prior = await pr.p.evaluate(() =>
    [...document.querySelectorAll('article>.leaf')].map((k) =>
      Math.round(k.getBoundingClientRect().height * 64),
    ),
  )
  const core = {}
  indexes.forEach(([k, t], i) => {
    ;(core[k] ??= {})[t] = prior[i]
    indexes[i][2] = prior[i] / 64
  })
  const layout = await pr.p.evaluate(
    ({ indexes, goal }) => {
      const all = [...document.querySelectorAll('article>.leaf')],
        num = all.length,
        hi = Array.from(indexes, ([k, t]) =>
          t === 'test' ? 18 : t === 'full' ? 14 : t === 'a3' ? 34 : 29,
        ),
        lo = Array(num).fill(0)
      all.forEach((e) => e.classList.add('room'))
      const on = (v) => all.forEach((e, i) => e.style.setProperty('--air', v[i] + 'px'))
      const height = (e) => Math.round(e.getBoundingClientRect().height * 64)
      for (let n = 0; n < 8; n++) {
        let mid = lo.map((a, i) => (a + hi[i]) * 0.5)
        on(mid)
        all.forEach((e, i) => {
          if (height(e) <= goal * 64) lo[i] = mid[i]
          else hi[i] = mid[i]
        })
      }
      on(lo)
      const result = {},
        bad = [],
        sizes = {}
      all.forEach((e, i) => {
        const [id, t, prior] = indexes[i],
          h = height(e)
        if (!['a12', 'a3', 'full'].includes(t) || h / 64 < prior || h / 64 > goal + 0.1) return
        const overflow = [...e.querySelectorAll('label,fieldset,table,tr,td,th,span,h1,h2,p,div')].some(
          (n) => n.clientWidth > 1 && n.scrollWidth > n.clientWidth + 1 && !n.classList.contains('head'),
        )
        if (overflow) {
          bad.push([id, t])
          return
        }
        ;(result[id] ??= {})[t] = { h, space: lo[i] }
        ;(sizes[t] ??= []).push(Math.round(h / 64))
      })
      return {
        result,
        bad,
        summary: Object.fromEntries(
          Object.entries(sizes).map(([k, v]) => [k, [v.length, Math.min(...v), Math.max(...v)]]),
        ),
      }
    },
    { indexes, goal },
  )
  console.log(layout.summary, layout.bad.length, layout.bad.slice(0, 3))
  out('navfit.json', { core, room: layout.result })
  console.log(
    'two pages',
    Object.entries(core)
      .filter(([k, t]) => t.full > 1054 * 64)
      .map(([k, t]) => [k, t.full / 64]),
  )
}
done(() => job(inspect))
