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
  P = data.pages
const style = (p) => '<div class="leaf ' + p.cl + '" style="' + p.st + ';position:relative">'
async function details(pr) {
  const ctx =
    read('paper.css').replaceAll('.sf:not(.p1)', '.sf.leaf:not(.p1)') +
    '\n' +
    read(path.join(__dirname, 'ed.css'))
  const v = [],
    small = [],
    set = [],
    types = []
  for (const p of Object.values(P)) {
    for (const x of p.parts)
      if (x.typ === 'table.qtab') {
        const rows = x.body.match(/<tr>[\s\S]*?<\/tr>/g)
        if (rows.length < 5 || x.h < 120 * 64) continue
        const chunks = []
        for (const t of ['normal']) {
          const head =
            x.body.replace(/<tbody>[\s\S]*$/, '').replace('class="qtab', 'class="' + t + ' qtab') +
            '<tbody>'
          function el(a, b) {
            const id = x.n + '_' + x.i
            set.push([id, t, a, b, rows.length - 1])
            v.push(
              style(p) +
                '<main>' +
                head +
                rows.slice(a + 1, b + 1).join('') +
                '</tbody></table></main></div>',
            )
          }
          el(0, rows.length - 1)
          for (let a = 2; a <= rows.length - 3; a++) {
            el(0, a)
            el(a, rows.length - 1)
          }
        }
      }
    if (p.merged) {
      for (const t of ['normal']) {
        small.push(
          '<div class="leaf topic sf refleaf" style="' +
            p.st +
            ';position:relative"><div class="docset ' +
            t +
            '">' +
            p.merged +
            '</div></div>',
        )
        types.push(['ref', t, p.k])
      }
    }
  }
  const measure = async (a) => {
    const items = []
    for (let i = 0; i < a.length; i += 500) {
      await pr.set(ctx, '<article class="sheet topic sf">' + a.slice(i, i + 500).join('') + '</article>')
      await pr.p.evaluate(waitfonts)
      const y = await pr.p.evaluate(() =>
        [...document.querySelectorAll('article>.leaf')].map((k) => {
          const g = k.querySelector('main>table') || k
          const w = [...(g.querySelector('thead tr')?.cells || [])].map((c) =>
            Math.round(c.getBoundingClientRect().width * 64),
          )
          return [Math.round(g.getBoundingClientRect().height * 64), w]
        }),
      )
      items.push(...y)
    }
    return items
  }
  const t = await measure(v),
    q = await measure(small)
  const sections = {},
    mismatch = [],
    rowCount = 0
  let align = 0,
    nr = 0
  for (let i = 0; i < t.length; i++) {
    const [key, cls, a, b, n] = set[i],
      z = (sections[key] ??= {}),
      [h, cols] = t[i]
    if (b - a === n) {
      const [no, j] = key.split('_')
      const orig = P[no].parts[j].h
      if (orig && h !== orig) mismatch.push([key, cls, h, orig])
      z[cls] = { n, h, cols, prefix: {}, suffix: {} }
    } else if (JSON.stringify(cols) !== JSON.stringify(z[cls].cols)) {
      align++
    } else if (a === 0) z[cls].prefix[b] = h
    else z[cls].suffix[a] = h
  }
  const refs = {},
    diff = []
  for (let i = 0; i < q.length; i++) {
    let [type, style, k] = types[i],
      h = q[i][0],
      m = data.metrics
    let h0 = m.refs[style][k]
    if (h0 !== h) diff.push([type, style, k, h / 64, h0 / 64])
    ;(refs[style] ??= {})[k] = h
  }
  out('bands.json', { sections, refs })
  out('bands-qa.json', { diff, mismatch, align })
  console.log(
    'rows',
    Object.keys(sections).length,
    align,
    'wrong',
    mismatch.length,
    mismatch.slice(0, 3),
    'diff',
    diff.length,
    diff.slice(0, 6),
  )
}
done(() => job(details))
