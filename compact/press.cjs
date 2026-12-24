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

function printTrim() {
  const issues = []
  // Freeze line boundaries at whitespace. The two pieces still have selectable Unicode text.
  const qa = (p, s) => [...p.querySelectorAll(s)],
    elt = (r) => r.getBoundingClientRect()
  for (const p of qa(document, '[data-a][data-z]')) {
    const { unit, a, b, z, full, h } = p.dataset
    if (p.matches('.partial')) continue
    if (!p.matches('p')) {
      issues.push(['unexpected', unit])
      continue
    }
    const dz = Number(z),
      high = +full / 64,
      origin = elt(p).top,
      step = high / dz
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
    let table = [],
      nd,
      L = 0
    while ((nd = walker.nextNode())) {
      table.push({ nd, a: L, b: L + nd.length })
      L += nd.length
    }
    const r = document.createRange(),
      pos = (offset) => {
        let item = table.find((t) => offset >= t.a && offset < t.b) || table.at(-1)
        return [item.nd, offset - item.a]
      }
    const whole = p.textContent
    function atRow(i) {
      if (i === 0) return 0
      if (i === dz) return L
      const tar = origin + i * step,
        range = document.createRange()
      let l = 0,
        r = L
      while (l < r) {
        let j = (l + r) >> 1
        range.setStart(...pos(j))
        range.setEnd(...pos(j + 1))
        const c = range.getBoundingClientRect()
        if (c.top + c.height * 0.5 >= tar) r = j
        else l = j + 1
      }
      return l
    }
    const left = atRow(+a),
      right = atRow(+b)
    r.setStart(...pos(left))
    r.setEnd(...pos(right))
    const clone = r.cloneContents()
    if (a === '0') p.dataset.cutOffset = right
    else p.dataset.cutOffset = left
    p.dataset.left = left
    p.dataset.right = right
    p.dataset.nchar = L
    p.replaceChildren(clone)
    if (Math.abs(elt(p).height - Number(h) / 64) > 0.28 || left === right)
      issues.push([
        'trim',
        unit,
        a,
        b,
        dz,
        elt(p).height,
        Number(h) / 64,
        whole.slice(Math.max(0, right - 15), right + 15),
      ])
  }
  return issues
}
function collect(inp) {
  const issues = [],
    report = [],
    rs = (c) => c.getBoundingClientRect(),
    all = (p, s) => [...p.querySelectorAll(s)],
    one = (p, s) => p.querySelector(s)
  const text = (t) => t.innerText.replace(/\s+/g, ' ').trim()
  for (const s of all(document, 'article')) {
    const page = +s.dataset.page,
      r = rs(s),
      header = one(s, 'header'),
      footer = one(s, 'footer'),
      base = rs(header).bottom - r.top,
      limit = rs(footer).top - r.top
    const xy = (b) => [b.left - r.left, b.top - r.top, b.width, b.height].map((x) => +x.toFixed(4)),
      bad = (k, v) => issues.push([page, k, v])
    let last = base,
      blocks = [],
      memo = null
    for (const e of all(s, '[data-unit]')) {
      const u = e.dataset.unit,
        t = rs(e),
        [x, y, w, h] = xy(t)
      if (u !== 'intro') {
        if (Math.abs(y - base - e.dataset.y / 64) > 0.28) bad('start', [u, y, base + e.dataset.y / 64])
        if (Math.abs(h - e.dataset.h / 64) > 0.28) bad('height', [u, h, e.dataset.h / 64])
      }
      if (y < last - 0.25) bad('clash', [u, y, last])
      if (x < -0.3 || x + w > 808.3) bad('horizontal', [u, x, w])
      last = Math.max(y + h, last)
      const p = { u, pos: [x, y, w, h], n: +e.closest('.leaf').dataset.from || 5, t: text(e) }
      if (e.dataset.rows) p.tableRows = e.dataset.rows.split(',').map(Number)
      if (e.dataset.left) p.fragment = [+e.dataset.left, +e.dataset.right, +e.dataset.nchar]
      blocks.push(p)
    }
    const interior = one(s, 'main')
    if (s.classList.contains('tocs')) {
      last = rs(interior).bottom - r.top
      if (s.dataset.type === 'toc') {
        memo = {}
        for (const el of all(s, '.entrybox')) {
          const a = one(el, '.entry'),
            n = one(el, 'i'),
            v = one(el, 'b'),
            line = one(el, 'span')
          let range = document.createRange()
          range.selectNodeContents(a)
          const bx = range.getBoundingClientRect()
          if (
            Math.abs(rs(n).width - 60) > 0.1 ||
            Math.abs(rs(v).width - 42) > 0.1 ||
            bx.right > rs(v).left - 12 ||
            rs(v).right > r.right - 57.5 ||
            rs(line).width < 8 ||
            bx.height > rs(el).height + 0.3
          )
            bad('leader', [
              el.dataset.code,
              rs(line).width,
              bx.height,
              rs(el).height,
              rs(v).right - r.right,
            ])
          if (+v.textContent !== +a.dataset.abs) bad('index', el.dataset.code)
          memo[el.dataset.code] = {
            index: xy(rs(n)),
            pager: xy(rs(v)),
            row: xy(rs(el)),
            page: +a.dataset.abs,
            missing: false,
          }
        }
      }
    }
    const free = +(limit - last).toFixed(4)
    if (free < 13.96) bad('heightCap', [free, limit, last])
    for (const t of all(s, 'main *:not(svg *),.docset *,header>*,footer>*,footer .right *:not(svg *)')) {
      const b = rs(t)
      if (!b.width || !b.height) continue
      let id = t.closest('[data-unit]')?.dataset.unit || 'aux'
      if (
        b.left < r.left - 0.4 ||
        b.right > r.right + 0.5 ||
        b.top < r.top - 0.4 ||
        b.bottom > r.bottom + 0.35
      )
        bad('paper', [id, t.tagName, xy(b)])
      const style = getComputedStyle(t)
      if (
        t.clientWidth > 0 &&
        t.scrollWidth > t.clientWidth + 1 &&
        !t.closest('svg') &&
        !t.classList.contains('head') &&
        style.display !== 'inline'
      )
        bad('wide', [id, t.tagName, t.className, t.scrollWidth, t.clientWidth])
      if (t.closest('main,.docset') && b.bottom > rs(footer).top - 0.5)
        bad('footer', [id, t.tagName, xy(b)])
      if (t.matches('th,td')) {
        let q = new Range()
        q.selectNodeContents(t)
        const box = rs(q)
        if (box.width && (box.left < b.left - 0.95 || box.right > b.right + 0.95))
          bad('cell', [id, t.textContent.slice(0, 15), xy(b), xy(box)])
      }
    }
    const he = [...header.children]
    if (he.length > 1 && rs(he[0]).right > rs(he.at(-1)).left) bad('head', 'width')
    let fcols = [...footer.children]
    for (let j = 1; j < fcols.length; j++)
      if (rs(fcols[j]).left < rs(fcols[j - 1]).right - 1) bad('foot', fcols[j].className)
    if (footer.classList.contains('answersnav')) {
      const ctl = all(footer, 'a')
      if (
        ctl.length !== 3 ||
        ctl[0].className !== 'toquestions' ||
        ctl[1].className !== 'home' ||
        !['nextsolution', 'tosources'].includes(ctl[2].className)
      )
        bad(
          'actions',
          ctl.map((t) => t.className),
        )
      const rects = ctl.map((v) => xy(rs(v)))
      const ys = rects.map((t) => t[1] + t[3] / 2)
      if (
        Math.max(...ys) - Math.min(...ys) > 0.3 ||
        Math.abs(rects[1][0] + rects[1][2] / 2 - 404) > 0.3 ||
        Math.abs(rects[0][0] - 58) > 0.3
      )
        bad('footer-line', rects)
      if (one(s, 'main .jump')) bad('inline-nav', page)
    }
    const links = []
    for (const el of all(s, 'a')) {
      const to = el.dataset.go ? +el.dataset.go : el.getAttribute('href')
      if (!to) {
        if (!el.classList.contains('inert')) bad('dead', text(el))
        continue
      }
      if (to === page) bad('self', text(el))
      if (typeof to === 'number' && (to < 1 || to > inp.n)) bad('out', to)
      for (const z of el.getClientRects())
        if (z.width > 1)
          links.push({ rect: xy(z), to, kind: el.className, desc: el.dataset.tip || text(el) })
    }
    const fields = all(s, 'input').map((el) => ({
      rect: xy(rs(el)),
      name: el.name,
      answer: el.value,
      caption: text(el.parentNode),
      title: text(one(el.closest('fieldset'), 'legend')),
    }))
    for (const el of all(s, '.echo'))
      fields.push({
        rect: xy(rs(el)),
        name: el.dataset.name,
        answer: el.dataset.answer,
        title: el.dataset.title,
        caption: 'Ваш ответ · ' + text(el.parentNode),
        mirror: true,
      })
    const calculators = all(s, '.box[data-tool]').map((el) => ({ rect: xy(rs(el)), ...el.dataset }))
    const resets = all(s, 'b[data-reset]').map((el) => ({ rect: xy(rs(el)), ...el.dataset }))
    const geo = Object.fromEntries(
      ['footer b', 'a.home', 'header', 'footer', 'main'].map((k) => [
        k,
        all(s, k).map((t) => xy(rs(t))),
      ]),
    )
    const rec = {
      page,
      kind: s.dataset.type,
      topic: s.dataset.topic,
      blocks,
      links,
      fields,
      calculators,
      resets,
      gap: free,
      title: all(s, 'main h1').map(text).at(0) || 'Продолжение темы',
      body: text(s),
      geo,
      fig: all(s, 'main figure').length,
      tables: all(s, 'table').length,
      off: all(s, '.inert').map(text),
    }
    if (memo) rec.memo = memo
    report.push(rec)
  }
  return { issues, report }
}

const m = json('bookdata.json'),
  f = require(path.join(__dirname, 'compact.js'))(m),
  view = require(path.join(__dirname, 'view.js'))(m)
const spec = json(path.join(__dirname, 'recommended.json')),
  run = f.compile(spec)
const dest = path.join(tmp, 'b5')
fs.mkdirSync(dest, { recursive: true })
const ctx =
  read('paper.css').replaceAll('.sf:not(.p1)', '.sf.leaf:not(.p1)') +
  '\n' +
  read(path.join(__dirname, 'ed.css'))
const cfg = {
  n: run.n,
  starts: run.starts,
  map: run.map,
  items: run.items,
  splits: run.splits,
  merged: run.merged,
  stats: run.stats,
}
const linkPlan = { map: run.map }
const select = Array.from({ length: run.n - 1 }, (_, i) => i + 2)
const batches = [],
  errs = [],
  meta = []
const batchsize = 42
async function build(pr) {
  await pr.p.setViewportSize({ width: 808, height: 1148 })
  for (let i = 0; i < select.length; i += batchsize) {
    const nums = select.slice(i, i + batchsize)
    const s = nums.map((n) => view.sheet(run, n)).join('')
    await pr.set(ctx, s)
    await pr.p.evaluate(waitfonts)
    await pr.p.evaluate(({ map }) => {
      for (const r of document.querySelectorAll('article')) {
        const pg = +r.dataset.page
        for (const a of r.querySelectorAll('[data-pg],[data-abs]')) {
          let tgt = Number(a.dataset.abs || map[a.dataset.pg])
          if (!tgt || tgt === pg) {
            a.classList.add('inert')
            a.removeAttribute('data-pg')
            a.removeAttribute('data-abs')
          } else a.dataset.go = tgt
        }
      }
    }, linkPlan)
    const problems = await pr.p.evaluate(printTrim)
    const a = await pr.p.evaluate(collect, { n: run.n })
    errs.push(...problems, ...a.issues)
    meta.push(...a.report)
    const file = 'body-' + String(nums[0]).padStart(4, '0') + '.pdf'
    batches.push({ file, nums })
    await pr.print(path.join(dest, file))
    if (i === 0 || i + batchsize >= select.length || i % (batchsize * 4) === 0)
      console.log('pp', nums[0], nums.at(-1), 'issues', errs.length)
  }
  out(path.join(dest, 'report.json'), {
    ...cfg,
    version: pr.version,
    spec,
    batches,
    report: meta,
    issues: errs,
  })
  out(path.join(dest, 'errors.json'), errs)
  console.log(
    'done',
    meta.length,
    run.n,
    'issues',
    errs.length,
    'min clearance',
    Math.min(...meta.map((p) => p.gap)),
  )
  if (errs.length) {
    console.log(JSON.stringify(errs.slice(0, 6)))
    process.exitCode = 1
  }
}
done(() => job(build))
