'use strict'
// The unit of every vertical measurement is 1/64 of a Chromium CSS pixel.
// One complete logical sheet is 808 × 1148. The paper size is ISO B5 (176 × 250 mm).
function Mechanics(book) {
  const C = book.topics,
    P = book.pages,
    M = book.metrics || {},
    px = (v) => Math.round(v * 64),
    Key = (k) => String(k)
  const chapter = Object.fromEntries(C.map((t) => [t.id, t]))
  const cols = { cover: 1, toc: 1, intro: 1, text: 1, test: 1, a12: 1, a3: 1, ref: 1 }
  const isText = (x) => x.typ === 'p.',
    title = (x) => x && ['div.head', 'h2.', 'h2.lead', 'h3.'].includes(x.typ)
  const graph = (x) => x.typ === 'figure.ill' || x.typ === 'figure.'
  const aside = (x) => x.typ === 'div.aside'
  const fixed = (x) =>
    [
      'div.calcbox',
      'table.qtab',
      'table.rights',
      'div.gain',
      'div.events',
      'div.steps',
      'div.total',
      'div.ratio',
      'ol.order',
    ].includes(x.typ) ||
    graph(x) ||
    aside(x)
  const headHeight = (m) => (m.rails ? 32 : 40)
  const cap = (m) => px(1148 - 2 * headHeight(m) - 14)
  for (const p of Object.values(P))
    for (const x of p.parts) {
      x.key = x.n + '_' + x.i
      if (isText(x)) x.flow = x.lin >= 4 && Math.abs(x.h / 64 - x.lh * x.lin) <= 0.35
    }
  function parts(c) {
    const rows = []
    for (let n = c.start; n < c.test; n++)
      for (const x of P[n].parts) {
        rows.push({ x, h: x.h, g: x.g, z: x.flow ? x.lin : 1, extra: '' })
      }
    return rows
  }

  // A single text stream per topic. Keep reading order and at least two lines on each
  // side of a split. All dimensions (including the flexibility of gaps) are integers.
  function runIn(rows, m) {
    const units = [],
      limit = cap(m) - 8 // 1/8 CSS px for subpixel quantisation
    const flex = m.runin === 'flex' || m.runin === 'smooth',
      justify = m.runin === 'smooth' || m.runin === 'justify'
    const near = m.runin === 'near',
      tight = m.runin === 'soft'
    const introGap = px(m.heads ? 15 : m.gaps ? 19 : 23)
    const hold = (x) =>
      x &&
      [
        'figure.ill',
        'figure.',
        'div.calcbox',
        'table.qtab',
        'table.rights',
        'div.equation',
        'div.events',
        'ol.order',
        'div.gain',
        'div.ratio',
        'div.total',
        'div.steps',
      ].includes(x.typ)
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i],
        x = row.x,
        z = row.z || 1,
        n = rows[i + 1]?.x
      const band = m.bands && x.typ === 'table.qtab' ? M.bands?.[x.key]?.[row.extra || 'normal'] : null
      if (band && Math.abs(band.h - row.h) < 8) {
        const cuts = Object.keys(band.prefix)
          .map(Number)
          .filter((t) => band.suffix[t] && t >= 2 && band.n - t >= 2)
        if (cuts.length) {
          let lo = 0,
            prev = 0
          for (const hi of [...cuts, band.n]) {
            const end = hi === band.n,
              cf = end ? row.h : band.prefix[hi],
              gap = lo ? 0 : row.g
            const first = px(m.gaps ? 12 : 16) + (lo ? band.suffix[lo] + prev - row.h : 0)
            const shrink = flex ? Math.min(Math.round(gap * 0.3), Math.max(0, gap - px(6))) : 0
            const stretch = justify ? Math.min(px(6), Math.round(gap * 0.8)) : 0
            units.push({
              x,
              row,
              h: cf - prev,
              first,
              gap,
              shrink,
              stretch,
              band: true,
              z: band.n,
              r: lo,
              last: hi,
              ok: end ? !n || !['p.note', 'div.equation'].includes(n.typ) : true,
              damage: end ? 13 : m.bands === 1 ? 127 : 180,
            })
            lo = hi
            prev = cf
          }
          continue
        }
      }
      for (let r = 0; r < z; r++) {
        const h = Math.round((row.h * (r + 1)) / z) - Math.round((row.h * r) / z)
        let first = px(m.gaps ? 12 : 16),
          gap = r ? 0 : row.g
        if (!x.i) {
          first = row.g
          if (i) gap = Math.max(introGap, row.g)
        }
        // No headings without a body, orphan lines, or autonomous fragments of math.
        const inner = r < z - 1
        let ok = inner ? r >= 1 && r < z - 2 : !title(x)
        let damage = inner ? 27 : !n ? 0 : title(n) ? 0 : hold(n) ? 36 : 11
        if (!inner && n) {
          if (n.typ === 'p.note') ok = false
          if (n.typ === 'div.equation' && (isText(x) || x.typ === 'div.equation')) ok = false
          if (x.typ === 'div.equation' && isText(n) && n.l < 110) ok = false
          if (hold(n) && isText(x) && x.l < 125) ok = false
          if (hold(n) && x.typ === 'div.equation') ok = false
          if (n.typ === 'source') damage = 22
          if (m.flexBreaks && hold(n) && isText(x) && x.l >= 90 && n.typ !== 'div.equation') ok = true
          if (m.flexBreaks && x.typ === 'div.equation' && n.typ === 'div.calcbox') {
            ok = true
            damage = 26
          }
          if (hold(n) && x.n === n.n && isText(x)) damage += 11
          if (graph(n)) damage += 115
          if (n.typ === 'div.calcbox') damage += 40
          if (n.typ === 'table.qtab') damage += 10
        }
        const floor = px(
          x.i === 0
            ? 15
            : title(x)
              ? 8
              : hold(x)
                ? 6
                : x.typ === 'source'
                  ? 12
                  : x.typ === 'p.note'
                    ? 6
                    : 4.5,
        )
        const shrink = flex ? Math.min(Math.round(gap * 0.3), Math.max(0, gap - floor)) : 0
        const stretch = justify
          ? Math.min(px(x.i === 0 ? 13 : title(x) ? 8 : 6), Math.round(gap * 0.8))
          : 0
        units.push({ x, row, z, r, h, gap, first, ok, damage, shrink, stretch })
      }
    }
    const N = units.length,
      best = new Float64Array(N + 1),
      count = new Uint16Array(N + 1),
      jump = new Uint32Array(N + 1)
    count.fill(65535)
    count[N] = 0
    best.fill(Infinity)
    best[N] = 0
    const sq = (t) => t * t
    for (let i = N - 1; i >= 0; i--) {
      if (i && !units[i - 1].ok) continue
      let body = 0,
        down = 0,
        up = 0
      for (let j = i; j < N; j++) {
        const t = units[j]
        body += t.h + (i === j ? t.first : t.gap)
        if (i !== j) {
          down += t.shrink
          up += t.stretch
        }
        if (body - down > limit) break
        if (!t.ok || count[j + 1] + 1 > count[i] || count[j + 1] === 65535) continue
        if (t.band && t.row === units[i].row && t.last < t.z) continue
        if (!t.band && t.row === units[i].row && t.r < t.z - 1 && t.r - units[i].r < 1) continue
        // Prioritise a naturally full page, charging mild penalties for separating
        // data and illustration. Let the final page absorb some, not all, blank space.
        const rest = (limit - body) / 64,
          end = j === N - 1
        let space = Math.max(0, rest - (up / 64) * 0.75)
        const slack = end ? Math.max(0, space - 65) : space
        let cost =
          best[j + 1] +
          sq(slack) * (end ? 2 : 1) +
          sq(t.damage) +
          sq(Math.min(rest, 0)) * 2.05 +
          sq(Math.max(0, rest)) * 0.012
        if (end && rest > 380) cost += sq(rest - 380) * 7
        if (near)
          cost =
            best[j + 1] +
            (end ? sq(Math.max(0, rest - 362)) * 1.7 : sq(Math.max(0, rest))) +
            sq(t.damage) * 0.5
        if (tight) cost = best[j + 1] + sq(end ? rest * 0.87 : rest) + 2.1 * sq(t.damage)
        if (count[j + 1] + 1 < count[i] || cost < best[i]) {
          count[i] = count[j + 1] + 1
          best[i] = cost
          jump[i] = j + 1
        }
      }
    }
    if (count[0] === 65535) return pack(rows, { ...m, runin: 0, flexBreaks: true }, false)
    const result = []
    for (let i = 0; i < N; i = jump[i]) {
      let natural = 0,
        down = 0,
        up = 0
      const k = jump[i]
      for (let j = i; j < k; j++) {
        const t = units[j]
        natural += t.h + (i === j ? t.first : t.gap)
        if (i !== j) {
          down += t.shrink
          up += t.stretch
        }
      }
      let delta = Math.min(limit - natural, up)
      const a = [],
        capacity = delta < 0 ? down : up
      let h = 0,
        used = 0,
        previous = 0
      for (let j = i; j < k; j++) {
        const t = units[j],
          x = t.x,
          r = t.row
        if (i === j || units[j - 1].row !== r) {
          if (i !== j) used += delta < 0 ? t.shrink : t.stretch
          let offset = capacity ? Math.round((used * delta) / capacity) : 0
          const repeated = t.band && i === j && t.r ? t.first - px(m.gaps ? 12 : 16) : 0
          h += (i === j ? t.first : t.gap) + offset - previous
          previous = offset
          if (t.band) {
            a.push({
              n: x.n,
              i: x.i,
              typ: x.typ,
              key: x.key,
              a: 0,
              b: 1,
              z: 1,
              tr1: t.r,
              tr2: t.last,
              trn: t.z,
              full: r.h,
              y: h - repeated,
              h: t.h + repeated,
              extra: r.extra || '',
            })
            h += t.h
            continue
          }
          a.push({
            n: x.n,
            i: x.i,
            typ: x.typ,
            key: x.key,
            a: t.r,
            b: t.r + 1,
            z: t.z,
            full: r.h,
            y: h,
            h: t.h,
            extra: r.extra || '',
          })
        } else {
          const p = a.at(-1)
          if (t.band) p.tr2 = t.last
          else p.b = t.r + 1
          p.h += t.h
        }
        h += t.h
      }
      for (const e of a)
        if (e.trn && e.tr1 === 0 && e.tr2 === e.trn) {
          delete e.tr1
          delete e.tr2
          delete e.trn
        }
      result.push({ a, h, natural, delta })
    }
    return result
  }

  function pack(rows, m, allowLast = true) {
    if (m.runin || m.bands) return runIn(rows, m)
    const list = [],
      gap1 = px(m.gaps ? 12 : 16),
      gap2 = px(m.heads ? 15 : m.gaps ? 19 : 23),
      hmax = cap(m)
    for (let i = 0; i < rows.length; i++) {
      const item = rows[i],
        x = item.x,
        z = item.z || 1
      for (let t = 0; t < z; t++) {
        const ht = Math.round((item.h * (t + 1)) / z) - Math.round((item.h * t) / z)
        let allowed = true,
          penalty = 0
        let y = t + 1 < z ? x : rows[i + 1]?.x
        if (title(x)) allowed = false
        if (t < z - 1 && (t === 0 || t === z - 2)) allowed = false
        if (y) {
          if (y.typ === 'p.note' || y.typ === 'div.equation') allowed = false
          if (fixed(y) && (!m.flexBreaks || (isText(x) && x.l < 155) || x.typ === 'div.equation'))
            allowed = false
          if (x.typ === 'div.equation' && isText(y) && y.l <= 95) allowed = false
          penalty = title(y) ? 0 : isText(y) ? 32 : 62
          if (y.n === x.n && ['figure.ill', 'div.calcbox'].includes(y.typ)) penalty += 35
        }
        if (t < z - 1) penalty += 150
        if (!y) allowed = true
        const g = t ? 0 : item.g
        list.push({
          item,
          i,
          t,
          z,
          h: ht,
          g: x.i === 0 ? Math.max(gap2, g) : g,
          first: x.i === 0 ? g : gap1,
          allowed,
          penalty: penalty * penalty,
        })
      }
    }
    const N = list.length,
      min = new Uint16Array(N + 1),
      score = new Float64Array(N + 1),
      next = new Int32Array(N + 1)
    min.fill(65535)
    min[N] = 0
    for (let i = N - 1; i >= 0; i--) {
      if (i && !list[i - 1].allowed) continue
      let h = 0
      for (let j = i; j < N; j++) {
        const w = list[j]
        h += w.h + (j === i ? w.first : w.g)
        if (h > hmax) break
        if (!w.allowed || min[j + 1] === 65535 || min[j + 1] + 1 > min[i]) continue
        if (w.t < w.z - 1 && list[i].i === w.i && w.t - list[i].t < 1) continue
        let cost = score[j + 1] + ((hmax - h) / 64) ** 2 * (j + 1 < N ? 1 : 0.85) + w.penalty
        if (min[j + 1] + 1 < min[i] || cost < score[i]) {
          score[i] = cost
          min[i] = min[j + 1] + 1
          next[i] = j + 1
        }
      }
    }
    if (min[0] === 65535) {
      if (!m.flexBreaks && allowLast) return pack(rows, { ...m, flexBreaks: true }, false)
      throw Error('Не удалось разместить материал на странице ' + rows[0]?.x.n)
    }
    const plan = []
    for (let i = 0, j = 0; i < N; i = next[i]) {
      let a = [],
        h = 0
      for (j = i; j < next[i]; j++) {
        let e = list[j],
          b = e.item,
          x = b.x
        if (i === j || e.i !== list[j - 1].i) {
          h += i === j ? e.first : e.g
          a.push({
            n: x.n,
            i: x.i,
            typ: x.typ,
            key: x.key,
            a: e.t,
            b: e.t + 1,
            z: e.z,
            full: b.h,
            y: h,
            h: e.h,
            extra: b.extra || '',
          })
        } else {
          let last = a[a.length - 1]
          last.h += e.h
          last.b = e.t + 1
        }
        h += e.h
      }
      plan.push({ a, h })
    }
    return plan
  }
  function source(c, m) {
    const p = P[c.end],
      sz = m.srcStyle || 'normal'
    if (!p.merged) return null
    const h = M.refs?.[sz]?.[c.id] || p.refHeight
    return {
      x: { n: c.end, i: 1, key: c.end + '_r', typ: 'source', l: 300 },
      h,
      g: px(16),
      z: 1,
      extra: sz,
    }
  }
  function story(c, m) {
    let a = parts(c, m),
      basic = pack(a, m),
      s = source(c, m)
    if (s) {
      let g = pack([...a, s], m)
      if (g.length === basic.length) return { pages: g, merged: true }
    }
    return { pages: basic, merged: false }
  }
  function init(m = {}) {
    const res = {
      pages: [],
      map: {},
      items: {},
      stats: {},
      merged: [],
      text: 0,
      splits: 0,
      starts: {},
      m,
      ct: {},
      n: 0,
    }
    const add = (o) => {
      o.pg = res.pages.length + 1
      res.pages.push(o)
      res.stats[o.kind] = (res.stats[o.kind] || 0) + 1
      if (o.k && o.k !== 'preface') {
        if (!res.starts[o.k]) res.starts[o.k] = o.pg
        res.ct[o.k] = (res.ct[o.k] || 0) + 1
      }
      if (o.a)
        for (const it of o.a) {
          if (!res.items[it.key]) res.items[it.key] = o.pg
          if (!res.map[it.n]) res.map[it.n] = o.pg
          if (it.a) res.splits++
        }
      for (const n of o.origin || []) if (!res.map[n]) res.map[n] = o.pg
      return o
    }
    add({ kind: 'cover', origin: [1] })
    for (let i = 0; i < book.tocGroups.length; i++) add({ kind: 'toc', index: i, origin: [2 + i] })
    if (book.intro) add({ kind: 'intro', origin: [book.intro], n: book.intro, k: 'preface' })
    return { res, add }
  }
  function compile(options) {
    // The public profile keeps all content. Every question block and every solution starts on its own page.
    const m = { ...options, runin: 'smooth', bands: 1, flexBreaks: 1 }
    const { add, res } = init(m),
      limit = cap(m),
      R = M.back
    const cases = (o) => o.k || P[o.a[0].n].k
    function addPart(o) {
      let first = cases(o)
      o.k = first
      const p = add(o)
      p.ids = [
        ...new Set(
          (p.a || [])
            .map((e) => P[e.n].k)
            .concat(p.origin?.map((x) => P[x]?.k) || [])
            .filter(Boolean),
        ),
      ]
      for (const id of p.ids) {
        if (!res.starts[id]) res.starts[id] = p.pg
        if (id !== p.k) res.ct[id] = (res.ct[id] || 0) + 1
      }
      return p
    }
    function answerHeight(k, part) {
      if (m.footnav && M.navfit.core[k]?.[part])
        return (m.room && M.navfit.room[k]?.[part]?.h) || M.navfit.core[k][part]
      return (m.room && M.room?.[k]?.[part]?.h) || R[k][part].h
    }
    function extra(c, key) {
      const n = c.test + { test: 0, full: 1, a12: 1, a3: 2, ref: 3 }[key]
      const origin = key === 'full' ? [n, n + 1] : [n]
      return {
        n,
        key: 'e' + n + '_' + key,
        typ: 'back',
        unit: key,
        h: answerHeight(c.id, key),
        origin,
        y: 0,
      }
    }
    function addTheory(s) {
      let a = s.a
      const p = addPart({ ...s, n: a[0].n, kind: 'text' })
      for (const e of a) if (e.typ === 'source') res.merged.push(P[e.n].k)
      res.text++
      return p
    }
    function backPage(e) {
      return addPart({ kind: e.unit, n: e.n, a: [e], origin: e.origin, h: e.h })
    }
    for (const c of C) {
      if (c.end !== c.test + 3)
        throw Error('Проверьте порядок теста, разборов и источников в теме ' + c.id)
      const body = story(c, m)
      for (const s of body.pages) addTheory(s)
      backPage(extra(c, 'test'))
      const types = answerHeight(c.id, 'full') <= limit ? ['full'] : ['a12', 'a3']
      for (const key of types) backPage(extra(c, key))
      if (!body.merged) backPage(extra(c, 'ref'))
    }
    res.n = res.pages.length
    res.spans = {}
    for (const pg of res.pages) {
      if (pg.h && pg.h > limit) throw Error('Выход за полосу на странице ' + pg.pg)
      const ids = pg.ids || (pg.k ? [pg.k] : [])
      for (const k of ids) (res.spans[k] ??= []).push(pg.pg)
    }
    return res
  }
  return { cap, compile }
}
if (typeof module !== 'undefined') module.exports = Mechanics
