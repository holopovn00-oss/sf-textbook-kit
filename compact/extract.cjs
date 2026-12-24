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

const refStyle = `
.docset{width:590px;margin:0 auto;display:flow-root;background:white;color:#11213e;--acc:#0644b7}
.docset section{position:relative;font:410 15.5px/1.27 Golos,GolosFull;letter-spacing:-.009em;border-top:1.25px solid #acc2dd;padding:12px 0 14px}
.docset section h2 {color:#11213e;font:700 20px/1.09 Flex,Golos,GolosFull;letter-spacing:-.008em; font-variation-settings:'wdth' 84,'opsz' 22;margin:0}
.docset section h2 b{color:#0644b7;font-weight:680;margin-right:11px}
.docset section :is(p,div){margin-top:6px;text-wrap:pretty}
.docset section div strong{font-weight:650}
.docset section a{color:#0644b7;text-decoration:underline;text-decoration-thickness:.7px;text-underline-offset:1.75px;text-decoration-color:#acc2dd}
.docset section .sep{color:#486885}
.docset.single section div {display:inline}
.docset.single section .rel{display:block;margin:0}
.docset.single section .aftertitle{margin-bottom:5px}
.docset.single section p{margin-bottom:5px}
.docset :is(h2,p,div) {break-inside:avoid}
.docset.sml section{font-size:14.75px}
.docset .keys{margin:0 0 15px;font:485 16px/1.25 Golos}
.docset .keys .keyrow{display:grid;grid-template-columns:44px 1fr 33px 33px 33px;padding:3px 0;border-bottom:1px solid #acc2dd}
.docset .keys .keyrow .knum,.docset .keys .keyrow b{color:#0644b7}
.docset .keys .keyrow span{font-family:Flex,Golos;font-weight:590;font-stretch:85%;font-variation-settings:'wdth' 84,'opsz' 22;}
.docset .keys .keyrow b{text-align:center}
.docset .keys h2 {font-size:20px;font-family:Flex,Golos;color:#11213e;margin:2px 0 7px}
.docset .keys .colhead {font-weight:680;color:white;background:#12233d}
.docset .keys .colhead b{color:white}
`
const extra = `
.sf.rep .head .rubric{display:none!important}.sf.rep .head h1{margin-top:0!important}
.topic.sf.short .head h1{font-size:var(--newtitle)!important}
.topic.sf.tidy:not(.p7) .head{margin-top:16px!important;margin-bottom:10px!important}
.sf.tt .qtab.datax tr>*{padding-top:3.5px;padding-bottom:3.5px}
.sf.tt .qtab.datax{margin-top:8px;margin-bottom:8px}
.sf.cc .calcbox{padding:5px 0;margin:8px 0}
.sf.cc .calcbox .bar{padding-bottom:5px}
.sf.cc .calcbox .cells{row-gap:6px}
.sf.cc .calcbox .fslot{gap:2px}
.sf.eq .equation{padding-top:6px;padding-bottom:6px;margin-top:8px;margin-bottom:8px;line-height:1.32}
.sf.ii figure.ill svg{width:90%;margin:auto}
.sf.ls main>p:not(.note){letter-spacing:var(--spacing0)!important}
.sf.flex main>p:not(.note){font-family:QFRatio,FlexFull,GolosFull!important;font-variation-settings:'wdth' var(--wd0),'opsz' 15;font-weight:415;}
.sf.ord main>p:not(.note){font-size:var(--ordsize)!important}
`
const model = {
  title: 28,
  tidy: true,
  rep: 1,
  space: 9,
  lead: 1.3,
  pad: 58,
  tbl: true,
  calc: true,
  eq: true,
  cut: 1,
  w: 808,
  h: 1148,
}
const design = css('reader') + extra + refStyle
function setup() {
  const arts = [...document.querySelectorAll('article')]
  window.arts = arts.filter((e) => e.hasAttribute('data-rep') && e.dataset.rep !== '-1')
  for (const a of window.arts) {
    a.dataset.init = a.getAttribute('style')
    a.dataset.cl = a.className
    a.dataset.initgap = parseFloat(a.style.getPropertyValue('--g'))
    a.dataset.initf = parseFloat(a.style.getPropertyValue('--f'))
    a.dataset.initlead = parseFloat(a.style.getPropertyValue('--lead'))
  }
}
function tune(mdl) {
  const k = 420 / 680
  for (const a of window.arts) {
    const st = (n, v) => a.style.setProperty(n, v),
      original = +a.dataset.initf
    if (mdl.cut) st('--f', (original - mdl.cut / k).toFixed(4) + 'px')
    if (mdl.scaleOrd) {
      a.classList.add('ord')
      st('--ordsize', (original - (mdl.cut || 0) / k).toFixed(4) + 'px')
      st('--f', original + 'px')
    }
    if (mdl.regular) st('--f', Math.min(original, mdl.regular / k).toFixed(4) + 'px')
    if (mdl.pad) st('--pad', mdl.pad + 'px')
    if (mdl.lead) st('--lead', Math.min(+a.dataset.initlead, mdl.lead) + '')
    if (mdl.space) st('--g', Math.min(+a.dataset.initgap, mdl.space) + 'px')
    if (mdl.w) {
      a.style.width = mdl.w + 'px'
      a.style.height = mdl.h + 'px'
    }
    if (mdl.title && +a.dataset.n !== 1) {
      a.classList.add('short')
      st('--newtitle', mdl.title + 'px')
    }
    if (mdl.tidy && +a.dataset.n !== 1) a.classList.add('tidy')
    if ((mdl.rep === 2 && +a.dataset.n !== 1) || (mdl.rep === 1 && a.dataset.rep === '1'))
      a.classList.add('rep')
    if (mdl.ls) {
      a.classList.add('ls')
      st('--spacing0', mdl.ls + 'em')
    }
    if (mdl.ff) {
      a.classList.add('flex')
      st('--wd0', String(mdl.ff))
    }
    for (const [key, cls] of [
      ['tbl', 'tt'],
      ['eq', 'eq'],
      ['calc', 'cc'],
      ['svg', 'ii'],
    ])
      if (mdl[key]) a.classList.add(cls)
  }
}
const { page: maker } = require(root + '/engine/render.cjs'),
  { plan } = require(root + '/engine/plan.cjs'),
  liveMeasure = require(root + '/engine/measure.cjs')
const catalogRoot = fs.existsSync(path.join(built, 'layout.json')) ? built : tmp
const active = json(path.join(dir, 'project.json'))
const b = plan(dir, !active.sample),
  lay = json(path.join(catalogRoot, 'layout.json')),
  chapters = lay.chunks
    .filter((c) => c.id !== 'preface')
    .map((c) => ({ ...c, end: c.start + c.pages - 1, test: c.start + c.quiz - 1 })),
  targets = Object.fromEntries(lay.report.map((t) => [t.page, t]))
const srcs = b.intro.length
  ? [
      {
        id: 'preface',
        toc: 2,
        start: b.first,
        pages: b.intro,
        name: 'Предисловие',
        block: b.config.headerTitle || b.config.title,
        refs: {},
        plans: {},
      },
      ...b.chapters,
    ]
  : b.chapters
const repeats = {}
for (const c of chapters) {
  let previous = ''
  for (let pg = c.start; pg < c.test; pg++) {
    const r = targets[pg].rubric
    repeats[pg] = +(
      pg > c.start &&
      (r === previous ||
        r.toUpperCase() === c.name.toUpperCase() ||
        r.toUpperCase() === targets[pg].title.toUpperCase())
    )
    previous = r
  }
}
// Capture the exact book elements once, before any mechanical alternatives are measured.
function capture(books) {
  const O = {},
    bad = [],
    q = (n, s) => n.querySelector(s),
    all = (n, s) => [...n.querySelectorAll(s)],
    r = (n) => n.getBoundingClientRect()
  const by = Object.fromEntries(books.map((c) => [c.id, c]))
  const ps = all(document, 'article')
  for (const a of ps)
    if (+a.dataset.rep < 0) {
      a.style.width = '808px'
      a.style.height = '1148px'
      a.style.setProperty('--pad', '58px')
    }
  for (const a of ps) {
    const c = by[a.dataset.topic],
      n = +a.dataset.page,
      m = q(a, 'main'),
      t =
        +a.dataset.rep < 0
          ? c
            ? n === c.test
              ? 'test'
              : n === c.end
                ? 'ref'
                : n === c.test + 1
                  ? 'a12'
                  : 'a3'
            : 'intro'
          : 'text'
    const head = q(a, 'header'),
      foot = q(a, 'footer')
    const o = (O[n] = {
      n,
      k: a.dataset.topic,
      idx: +a.dataset.n,
      t,
      cl: a.className,
      st: a.getAttribute('style'),
      title: q(m, 'h1').textContent,
      head: head.outerHTML,
      foot: foot.outerHTML,
      parts: [],
      h: r(m).height,
    })
    if (t === 'text') {
      let end = r(m).top
      for (const [i, e] of [...m.children].entries()) {
        const b = r(e),
          info = getComputedStyle(e),
          typ = e.tagName.toLowerCase() + '.' + (e.classList[0] || '')
        const z = {
          n,
          i,
          typ,
          g: Math.round((b.top - end) * 64),
          h: Math.round(b.height * 64),
          l: e.textContent.trim().length,
          body: e.outerHTML,
          f: parseFloat(info.fontSize),
        }
        if (e.matches('p:not(.note)')) {
          z.lh = parseFloat(info.lineHeight)
          z.lin = Math.round(b.height / z.lh)
          // Candidate by length. compact.js additionally rejects mixed line heights before any split.
          z.flow = z.lin >= 4
          if (e.previousElementSibling?.matches('.head') && a.matches('.p1,.p7')) z.intro = true
        }
        end = b.bottom
        o.parts.push(z)
      }
    } else {
      o.body = m.outerHTML
      if (t === 'ref' && !m.querySelector('.refrows,.more')) {
        const section = document.createElement('section')
        section.dataset.k = c.id
        section.innerHTML = '<h2 class="aftertitle"><b>' + c.id + '</b>' + c.name + '</h2>'
        const origin = all(m, 'a').map((a) => [a.textContent, a.getAttribute('href') || a.dataset.pg])
        const old = [...m.children].slice(1)
        for (const [i, e] of old.entries()) {
          if (e.matches('p')) section.appendChild(e.cloneNode(true))
          if (!e.matches('h2')) continue
          const f = document.createElement('div'),
            arr = all(old[i + 1], 'p')
          f.innerHTML =
            '<strong>' +
            e.innerHTML +
            '.</strong> ' +
            arr.map((r) => r.innerHTML).join('<span class="sep"> · </span>') +
            ' '
          section.appendChild(f)
        }
        const updated = all(section, 'a').map((a) => [
          a.textContent,
          a.getAttribute('href') || a.dataset.pg,
        ])
        if (JSON.stringify(updated) !== JSON.stringify(origin)) bad.push(['source', c.id])
        const merged = document.createElement('div')
        merged.className = 'docset'
        merged.style.width = '692px'
        merged.appendChild(section)
        document.body.appendChild(merged)
        o.merged = section.outerHTML
        o.refHeight = Math.round(64 * r(section).height)
        if (section.scrollWidth > section.clientWidth + 1) bad.push(['sourcewidth', c.id])
      }
    }
  }
  return { O, bad }
}
async function extract(pr) {
  const docs = {},
    bad = []
  for (let j = 0; j < srcs.length; j += 4) {
    const cc = srcs.slice(j, j + 4)
    const html = cc.flatMap((c, t) => c.pages.map((t0) => maker(b, c, t0, srcs[j + t + 1]))).join('')
    await pr.set(design, html)
    await pr.p.evaluate(waitfonts)
    const actual = await pr.p.evaluate(liveMeasure, tokens)
    for (const row of actual) {
      const t = targets[row.page]
      if (Math.abs(row.gap - t.gap) > 0.01 || t.body !== row.body || row.errors.length)
        bad.push(['base', row.page, row.gap, t.gap])
    }
    await pr.p.evaluate((rs) => {
      for (const x of document.querySelectorAll('article')) x.dataset.rep = rs[x.dataset.page] ?? '-1'
    }, repeats)
    await pr.p.evaluate(setup)
    await pr.p.evaluate(tune, model)
    await pr.p.evaluate(waitfonts)
    const { O, bad: fail } = await pr.p.evaluate(capture, chapters)
    bad.push(...fail)
    Object.assign(docs, O)
    if (j % 20 === 0) console.log(j, 'sections', Object.keys(docs).length, 'pages', bad.length, 'issues')
  }
  const cat = {
    pages: docs,
    topics: chapters,
    sections: lay.blocks,
    model,
    version: pr.version,
    tocGroups: active.sample ? [] : active.contents,
    intro: b.intro.length ? b.first : null,
  }
  assert(
    b.intro.length === (active.sample ? 0 : 1),
    'Ожидается одна страница предисловия в основной версии',
  )
  const mixed = Object.values(docs).flatMap((p) =>
    p.parts.filter((z) => z.lin && Math.abs(z.h / 64 - z.lin * z.lh) > 0.35).map((z) => [z.n, z.i]),
  )
  out('mixed-lines.json', mixed)
  out('catalog.json', cat)
  out('capture-qa.json', bad)
  fs.writeFileSync('paper.css', design)
  console.log('saved', Object.keys(docs).length, bad.length, JSON.stringify(bad.slice(0, 4)))
  assert.equal(Object.keys(docs).length, lay.pages - b.first + 1)
  assert(!bad.length)
}
done(() => job(extract))
