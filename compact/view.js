'use strict'
function BookView(book) {
  const P = book.pages,
    R = book.metrics.back,
    C = book.topics,
    kmap = Object.fromEntries(C.map((c) => [c.id, c])),
    S = book.sections
  const esc = (x) =>
    String(x)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
  const style = (s) => s.replace(/(&|")/g, (t) => (t === '&' ? '&amp;' : '&quot;'))
  const navArrow = (right = true) =>
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="' +
    (right ? 'M3 12H21M14 5L21 12L14 19' : 'M21 12H3M10 5L3 12L10 19') +
    '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path></svg>'
  const arrow = (txt, n, left = false) =>
    '<a class="footer" data-abs="' +
    n +
    '">' +
    (left ? navArrow(false) : '') +
    txt +
    (left ? '' : navArrow()) +
    '</a>'
  function sheetStart(page, extra, st, viewer, k = '') {
    return (
      '<article data-page="' +
      page.pg +
      '" data-type="' +
      page.kind +
      '" data-topic="' +
      esc(k) +
      '" class="sheet topic sf ' +
      extra +
      (viewer ? ' viewer' : '') +
      '" style="' +
      st +
      '">'
    )
  }
  function contents(plan, g, viewer) {
    const pg = g.pg,
      i = g.index,
      ids = book.tocGroups[i]
    const groups = ids.map((id) => S.find((s) => s.id === id)),
      k = groups[0].id,
      l = groups.at(-1).id
    const size = groups.length
    const name = (seq) =>
      seq.length === 1
        ? 'Раздел ' + String(seq[0]).padStart(2, '0')
        : 'Разделы ' + String(seq[0]).padStart(2, '0') + '–' + String(seq.at(-1)).padStart(2, '0')
    const row = (size === 3 ? 891 : 900) / groups.reduce((q, v) => q + v.topics.length, 0)
    const link1 = i === 0 ? arrow('Обложка', 1, true) : arrow(name(book.tocGroups[i - 1]), pg - 1, true)
    const link2 =
      i + 1 < book.tocGroups.length
        ? arrow(name(book.tocGroups[i + 1]), pg + 1)
        : arrow('Предисловие', pg + 1)
    let s = sheetStart(g, 'tocs ' + (size === 3 ? 'dense' : ''), '--rowh:' + row + 'px;', viewer)
    s += '<header><b>Содержание</b><span>' + name(ids) + '</span></header><main>'
    for (const h of groups) {
      s += '<section class="division"><h1><b>0' + h.id + '</b>' + esc(h.title) + '</h1>'
      for (const t of h.topics) {
        const to = plan.starts[t.id]
        s +=
          '<div class="entrybox" data-code="' +
          t.id +
          '"><i>' +
          t.id +
          '</i><a class="entry" data-abs="' +
          to +
          '">' +
          esc(t.title) +
          '</a><span></span><b>' +
          to +
          '</b></div>'
      }
      s += '</section>'
    }
    return (
      s +
      '</main><footer>' +
      link1 +
      '<div class="right">' +
      link2 +
      '<b>' +
      pg +
      '</b></div></footer></article>'
    )
  }
  function element(x, piece, m, viewer) {
    let body = x.body,
      cls = '',
      s = ''
    if (x.typ === 'p.') {
      const type = piece.extra || 'plain'
      if (x.soft && (type === 'soft' || type === 'mix'))
        body = '<p' + body.split('<p')[1].split('>')[0] + '>' + x.soft + '</p>'
      cls = 'pt ' + type + (x.intro ? ' opening' : '')
      s = '--bf:' + x.f + 'px;--bl:' + (x.lh / x.f).toFixed(5) + ';'
      if (m.cut) s += '--cut:' + (m.cut * 808 * 25.4) / (176 * 72) + 'px;'
      if (m.lead) s += '--adjlead:' + m.lead + ';'
    } else cls = piece.extra
    let ext = ' data-unit="' + piece.key + '" data-h="' + piece.h + '" data-y="' + piece.y + '"'
    if (piece.trn) {
      const rr = body.match(/<tr>[\s\S]*?<\/tr>/g)
      const take = rr.slice(piece.tr1 + 1, piece.tr2 + 1)
      body = body.replace(/<tbody>[\s\S]*?<\/tbody>/, () => '<tbody>' + take.join('') + '</tbody>')
      ext += ' data-rows="' + [piece.tr1, piece.tr2, piece.trn].join(',') + '"'
    }
    const fragment = piece.a || piece.b < piece.z
    if (fragment)
      ext +=
        ' data-a="' +
        piece.a +
        '" data-b="' +
        piece.b +
        '" data-z="' +
        piece.z +
        '" data-full="' +
        piece.full +
        '"'
    if (cls)
      body = body.replace(
        /^<([a-zA-Z0-9]+)\b([^>]*)>/,
        (_, tag, att) =>
          '<' +
          tag +
          (att.includes('class=')
            ? att.replace('class="', 'class="' + cls + ' ')
            : att + ' class="' + cls + '"') +
          '>',
      )
    if (fragment && viewer) {
      const top = Math.round((piece.full * piece.a) / piece.z) / 64
      return (
        '<div class="partial"' +
        ext +
        ' style="height:' +
        piece.h / 64 +
        'px">' +
        body.replace(/^<p\b/, '<p style="' + s + 'position:relative;top:-' + top + 'px"') +
        '</div>'
      )
    }
    return body.replace(
      /^<([a-zA-Z0-9]+)\b([^>]*)>/,
      (_, tag, attr) =>
        '<' +
        tag +
        attr.replace(/ style="([^"]*)"/, (_, kv) => {
          s += kv + ';'
          return ''
        }) +
        ext +
        ' style="' +
        s +
        'margin-top:0!important;margin-bottom:0!important">',
    )
  }
  function body(g, m, viewer) {
    const bar = m.rails ? 32 : 40
    if (g.kind === 'intro')
      return (
        '<div class="leaf ' +
        P[book.intro].cl +
        '" style="' +
        P[book.intro].st +
        'top:' +
        bar +
        'px" data-topic="preface" data-unit="intro">' +
        P[book.intro].body +
        '</div>'
      )
    let html = ''
    for (const e of g.a) {
      const p = P[e.n],
        u = p.k,
        top = bar + e.y / 64
      let str = '',
        cl = p.cl,
        st = p.st,
        attributes = ''
      if (e.typ === 'source') {
        cl = 'topic sf refleaf'
        str = '<div class="docset ' + (e.extra || 'normal') + '">' + p.merged + '</div>'
      } else if (e.typ === 'back') {
        const row = R[p.k][e.unit]
        cl = row.cl
        st = row.st
        str = row.html || p.body
        const moved = m.footnav && book.metrics.navfit.core[p.k]?.[e.unit]
        if (moved) str = str.replace(/<div class="jump">[\s\S]*?<\/div>/, '')
        const fit =
          m.room &&
          (moved ? book.metrics.navfit.room[p.k]?.[e.unit] : book.metrics.room?.[p.k]?.[e.unit])
        if (fit) {
          cl += ' room'
          st += ';--air:' + fit.space + 'px;'
        }
      } else {
        str = '<main>' + element(p.parts[e.i], e, m, viewer) + '</main>'
      }
      if (e.typ === 'back' || e.typ === 'source')
        attributes += ' data-unit="' + e.key + '" data-y="' + e.y + '" data-h="' + e.h + '"'
      html +=
        '<div class="leaf ' +
        cl +
        '" style="' +
        style(st) +
        ';top:' +
        top +
        'px" data-from="' +
        e.n +
        '" data-topic="' +
        u +
        '"' +
        attributes +
        '>' +
        str +
        '</div>'
    }
    return html
  }
  function sheet(plan, pg, viewer = false) {
    const g = plan.pages[pg - 1],
      m = plan.m
    if (!g) throw Error('Нет страницы ' + pg)
    if (g.kind === 'cover') throw Error('Титул переносится отдельно из базового PDF')
    if (g.kind === 'toc') return contents(plan, g, viewer)
    const k = g.k,
      c = kmap[k],
      first = plan.starts[k] === pg,
      bar = m.rails ? 32 : 40,
      p = P[g.n]
    let h = c ? P[first ? c.start : c.start + 1].head : p.head
    h = h.replace('{LOGO}', book.logo)
    let f = (c ? P[first ? c.start : g.kind === 'text' ? c.start + 1 : g.n].foot : p.foot).replace(
      /<b>\d+<\/b>/,
      '<b>' + g.pg + '</b>',
    )
    if (
      c &&
      g.kind !== 'text' &&
      g.kind !== 'intro' &&
      plan.spans[k].at(-1) === g.pg &&
      g.pg < plan.n &&
      !f.includes('next test')
    ) {
      const next = plan.pages[g.pg]
      if (next.k && next.k !== k && plan.starts[next.k] === g.pg + 1)
        f = f.replace('<div class="right">', '<div class="right">' + arrow('Тема ' + next.k, g.pg + 1))
    }
    if (c && m.footnav && book.metrics.navfit.core[k]?.[g.kind]) {
      const toTest =
        '<a class="toquestions" data-pg="' + c.test + '">' + navArrow(false) + 'К&nbsp;вопросам</a>'
      const target = g.kind === 'a12' ? c.test + 2 : c.end
      const forward = plan.map[target] > pg
      const endNav =
        g.kind === 'a12'
          ? '<a class="nextsolution" data-pg="' + target + '">Разбор вопроса 3' + navArrow() + '</a>'
          : !plan.map[target] || plan.map[target] === pg
            ? ''
            : '<a class="tosources" data-pg="' +
              target +
              '">Источники' +
              (forward ? navArrow() : '') +
              '</a>'
      const center = f.match(/<a class="home"[^>]*>[\s\S]*?<\/a>/)[0]
      const fallback = g.pg < plan.n ? arrow('Дальше', g.pg + 1) : arrow('На обложку', 1)
      f =
        '<footer class="answersnav">' +
        toTest +
        center +
        '<div class="right">' +
        (endNav || fallback) +
        '<b>' +
        g.pg +
        '</b></div></footer>'
    }
    let s = sheetStart(g, '', '--rail:' + bar + 'px', viewer, k)
    return s + h + body(g, m, viewer) + f + '</article>'
  }
  return { sheet, contents }
}
if (typeof module !== 'undefined') module.exports = BookView
