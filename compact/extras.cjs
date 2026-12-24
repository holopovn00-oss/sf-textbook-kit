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

const data = json('catalog.json'),
  P = data.pages,
  C = data.topics
function article(p) {
  return (
    '<article class="' +
    p.cl +
    '" data-topic="' +
    p.k +
    '" data-n="' +
    p.n +
    '" style="' +
    p.st +
    '">' +
    p.body +
    '</article>'
  )
}
function assemble(T) {
  const D = document,
    q = (p, s) => p.querySelector(s),
    qa = (p, s) => [...p.querySelectorAll(s)],
    get = (n) => q(D, 'article[data-n="' + n + '"]')
  const holder = D.createElement('div'),
    all = {}
  function make(c, key, s, cls, markup) {
    if (!all[c.id]) all[c.id] = {}
    let base = s.cloneNode(false)
    base.className += ' ' + cls
    base.append(markup)
    if (cls.includes('fullans') || cls.includes('practical')) base.style.setProperty('--g', '6px')
    base.style.height = 'auto'
    all[c.id][key] = base
    holder.append(base)
  }
  for (const c of T) {
    const p = get(c.test),
      a = get(c.test + 1),
      b = get(c.test + 2),
      ref = get(c.end)
    const joined = q(a, 'main').cloneNode(true),
      j = q(joined, '.jump')
    j.before(q(b, '.answer').cloneNode(true))
    j.replaceWith(q(b, '.jump').cloneNode(true))
    q(joined, 'h1').textContent = 'Результаты и разбор'
    make(c, 'full', a, 'fullans ', joined)
    for (const [name, sec] of [
      ['test', p],
      ['a12', a],
      ['a3', b],
      ['ref', ref],
    ])
      make(c, name, sec, '', q(sec, 'main').cloneNode(true))
  }
  D.body.replaceChildren(holder)
  const obj = {},
    keys = {},
    bad = [],
    r = (e) => e.getBoundingClientRect()
  for (const [k, items] of Object.entries(all)) {
    const dest = (obj[k] = {})
    for (const [key, s] of Object.entries(items)) {
      const m = q(s, 'main'),
        b = r(m),
        wide = qa(m, 'label,span,td,th,p,h1,h2,h3,div,fieldset').filter((n) => {
          if (!n.offsetWidth || n.classList.contains('head')) return false
          return (
            (n.clientWidth > 0 && n.scrollWidth > n.clientWidth + 1) ||
            (n.closest('.pretest') ? false : r(n).right > b.right + 1.1)
          )
        })
      if (wide.length)
        bad.push([k, key, wide.length, wide[0].className, wide[0].textContent.slice(0, 30)])
      dest[key] = {
        h: Math.round(b.height * 64),
        cl: s.className,
        st: s.getAttribute('style'),
        html: m.outerHTML,
      }
    }
  }
  return { obj, bad }
}
async function back(pr) {
  await pr.set(
    read('paper.css') + read(path.join(__dirname, 'ed.css')),
    C.map((c) => [c.test, c.test + 1, c.test + 2, c.end].map((n) => article(P[n])).join('')).join(''),
  )
  await pr.p.evaluate(waitfonts)
  const v = await pr.p.evaluate(assemble, C)
  const hist = {}
  for (const [k, d] of Object.entries(v.obj))
    for (const [l, x] of Object.entries(d)) (hist[l] ??= []).push(x.h / 64)
  out('back.json', v.obj)
  out('backqa.json', v.bad)
  for (const [l, h] of Object.entries(hist))
    console.log(
      l,
      Math.floor(Math.min(...h)),
      Math.ceil(Math.max(...h)),
      h.filter((i) => i <= 1054).length,
      h.filter((i) => i <= 520).length,
    )
  console.log('issues', v.bad.length, v.bad.slice(0, 4))
}
done(() => job(back))
