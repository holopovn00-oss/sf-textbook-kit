module.exports = function measurePages({ type, spacing, paper }) {
  const list = [...document.querySelectorAll('article.topic')]
  const get = (el, x) => el.querySelector(x)
  const nodes = (el, x) => [...el.querySelectorAll(x)]
  let measure = (n) => n.getBoundingClientRect()
  const h = (n) => measure(n).height
  const clean = (s) =>
    s
      .replace(
        /(^|\s)([виккосауВИКСОУА]|из|во|или|по|от|на|На|За|До|Со|От|Во|об|без|до|при|под|его|за|не|над|со|для|как|их|но|То|При|Это|По|Из|См\.) /gu,
        '$1$2\u00a0',
      )
      .replace(/(?<=\p{L})-(?=\p{L})/gu, '‑')
      .replace(/([пст]\.) (\d)/gu, '$1\u00a0$2')
      .replace(/(\d) ?%/gu, '$1\u00a0%')
      .replace(/(\d) (×|−|=|\+|\/|≈) (?=\d)/gu, '$1\u00a0$2\u00a0')
      .replace(/(\d) (акци[яиюй]|акций|голосов|голоса|голос|директоров)(?=\s|[.,])/gu, '$1\u00a0$2')
  for (const a of list) {
    const m = get(a, 'main')
    const walk = document.createTreeWalker(m, NodeFilter.SHOW_TEXT)
    let nd
    while ((nd = walk.nextNode())) {
      if (nd.parentNode.closest('svg')) continue
      nd.data = clean(nd.data)
    }
    const units = document.createTreeWalker(m, NodeFilter.SHOW_TEXT)
    const lines = []
    while ((nd = units.nextNode()))
      if (!nd.parentNode.closest('svg') && /\d\s*[%₽]/u.test(nd.data)) lines.push(nd)
    for (const nd of lines) {
      if (
        !nd.parentElement.closest(
          '.gcomp strong,.gyield strong,.gyield span,.ratio>div>span,.steps>div>span,.income-tax td',
        )
      ) {
        nd.data = nd.data.replace(/(?<=\d|млн)[ \u00a0\u202f]*(?=[%₽])/gu, '\u202f')
        continue
      }
      const segments = nd.data.split(/[\s\u00a0]*([%₽])/u)
      const box = document.createDocumentFragment()
      segments.forEach((str, i) => {
        if (!str) return
        if (i % 2 === 0) {
          box.appendChild(document.createTextNode(str))
          return
        }
        let letter = document.createElement('abbr')
        letter.className = 'sign'
        letter.textContent = str
        box.appendChild(letter)
      })
      nd.replaceWith(box)
    }
    for (const txt of nodes(m, '.answer h2')) {
      const code = txt.querySelector('em'),
        title = document.createElement('span')
      title.className = 'answer-title'
      if (!code) continue
      title.textContent = txt.textContent.slice(code.textContent.length).trim()
      txt.replaceChildren(code, title)
    }
    for (const label of nodes(m, 'label')) {
      const input = label.querySelector('input'),
        tx = document.createElement('span')
      tx.textContent = label.textContent.replace(/\u00a0 +/g, '\u00a0')
      label.replaceChildren(input, tx)
    }
  }
  // Limit the extra font to U+0025 to keep kerning, weights and font identities for the numbers intact.
  for (const root of list) {
    const scan = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    const holders = new Set()
    let t
    while ((t = scan.nextNode())) if (t.data.includes('%')) holders.add(t.parentElement)
    for (const el of holders) {
      if (el.matches('.sign')) el.classList.add('pct')
      const fam = getComputedStyle(el).fontFamily
      if (!fam.includes('QFRatio')) el.style.fontFamily = 'QFRatio,' + fam
    }
  }
  const total = (el) => measure(get(el, 'footer')).top - measure(get(el, 'main')).bottom
  function dimensions(a, u) {
    let v = +a.dataset.v,
      n = +a.dataset.slot
    let tune = u < 0 ? u : Math.min(1.1, u * 0.53)
    const fresh = a.dataset.topic !== '1.1'
    let f = n === 9 || n === 10 ? type.compactSize : type.mainSize
    if (fresh)
      f += Math.min(0.44, Math.max(-0.7, u < -1.25 ? (u + 1.25) * 0.76 : u > 1.6 ? (u - 1.6) * 0.47 : 0))
    let space = spacing.baseline + u * 5.15
    let lead = type.mainLeading + Math.max(-0.047, Math.min(0.041, u * 0.031))
    if (n === 9) {
      space = 9.75 + u * 3.2
      lead = 1.3 + u * 0.03
    }
    if (n === 10) {
      space = 12 + u * 4.4
      lead = 1.315 + u * 0.03
    }
    if (n === 8) space = 12.4 + u * 4.3
    if (n === 6 || n === 3) space = 11.8 + u * 4.05
    const rules = {
      '--f': f.toFixed(3) + 'px',
      '--g': Math.max(spacing.minimum, space).toFixed(3) + 'px',
      '--lead': lead.toFixed(3),
      '--adjust': (u * (n === 9 ? 0.66 : 1)).toFixed(3),
    }
    for (let [k, x] of Object.entries(rules)) a.style.setProperty(k, x)
  }
  const trials = list.map((a) => ({ a, min: -2.15, max: 2.5, t: 0 }))
  for (let j = 0; j < 12; j++) {
    for (const pt of trials) {
      pt.t = (pt.min + pt.max) / 2
      dimensions(pt.a, pt.t)
    }
    for (const pt of trials) {
      if (total(pt.a) < paper.targetFooterGap) pt.max = pt.t
      else pt.min = pt.t
    }
  }
  for (const pt of trials) dimensions(pt.a, pt.min - 0.014)
  for (const pt of trials) if (total(pt.a) < 20) dimensions(pt.a, pt.min - 0.05)
  const report = [...document.querySelectorAll('article')].map((a) => {
    const page = measure(a),
      v = +a.dataset.v || 0,
      n = +a.dataset.n || 0,
      m = get(a, 'main')
    const xy = (r) => [r.x - page.x, r.y - page.y, r.width, r.height].map((z) => +z.toFixed(3))
    const text = (x) => x.innerText.replace(/\s+/g, ' ').trim()
    const links = nodes(a, 'a').flatMap((el) => {
      let to = el.dataset.pg ? +el.dataset.pg : el.getAttribute('href')
      if (!to) throw Error('missing target')
      return [...el.getClientRects()]
        .filter((x) => x.width > 1)
        .map((z) => ({ rect: xy(z), to, kind: el.className, desc: el.dataset.tip || text(el) }))
    })
    const fields = nodes(a, 'input').map((el) => ({
      rect: xy(measure(el)),
      name: el.name,
      answer: el.value,
      caption: text(el.parentNode),
      title: text(el.closest('fieldset').querySelector('legend')),
    }))
    for (const echo of nodes(a, '.echo'))
      fields.push({
        rect: xy(measure(echo)),
        name: echo.dataset.name,
        answer: echo.dataset.answer,
        title: echo.dataset.title,
        caption: 'Ваш ответ · ' + text(echo.parentNode),
        mirror: true,
      })
    const calculators = nodes(m, '.box[data-tool]').map((el) => ({
      rect: xy(measure(el)),
      ...el.dataset,
    }))
    const resets = nodes(m, 'b[data-reset]').map((el) => ({ rect: xy(measure(el)), ...el.dataset }))
    const errors = []
    for (const el of nodes(m, '.fslot>span,.bar span'))
      if (measure(el).height > 22) errors.push(['label', text(el), measure(el).height])
    for (const el of nodes(a, 'main *:not(svg *)')) {
      let rect = measure(el)
      if (
        rect.width &&
        rect.height &&
        (rect.x < page.x - 0.5 ||
          rect.right > page.right + 0.5 ||
          rect.bottom > measure(get(a, 'footer')).top - 1) &&
        !el.closest('.art')
      )
        errors.push(['off', el.tagName, el.className, xy(rect)])
      if (
        el.scrollWidth > el.clientWidth + 1 &&
        el.clientWidth > 0 &&
        !el.closest('.art,svg') &&
        !el.classList.contains('head') &&
        getComputedStyle(el).display !== 'inline'
      )
        errors.push(['wide', el.tagName, el.className, el.scrollWidth, el.clientWidth])
    }
    if (a.dataset.topic !== '1.1') {
      for (const el of nodes(m, '.ill svg text')) {
        const box = el.getBoundingClientRect(),
          frame = el.closest('svg').getBoundingClientRect()
        if (box.left < frame.left - 2 || box.right > frame.right + 2 || box.bottom > frame.bottom + 3)
          errors.push(['cut', el.textContent])
        for (const sib of [...el.closest('svg').querySelectorAll('text')]) {
          if (sib === el) break
          const ob = sib.getBoundingClientRect()
          if (
            Math.min(ob.bottom, box.bottom) - Math.max(ob.top, box.top) > 4 &&
            Math.min(ob.right, box.right) - Math.max(ob.left, box.left) > 1.9
          )
            errors.push(['labels', sib.textContent, el.textContent])
        }
      }
    }
    const body = text(m)
    const reading = {
      tables: nodes(m, 'table').length,
      figures: nodes(m, 'figure svg').length,
      subheads: nodes(m, 'h2').map(text),
      paragraphs: nodes(m, ':scope > p').map(text),
      terms: nodes(m, 'p b').map(text),
      rubric: text(get(m, '.rubric')),
      topic: a.dataset.topic,
      localId: a.dataset.localId,
    }
    if (measure(get(a, 'header span')).height > 26) errors.push(['header too long', a.dataset.topic])
    const styles = {}
    for (const selector of [
      'h1',
      'h2',
      'p',
      '.ratio span',
      '.total>b',
      '.steps>div>span',
      'table thead',
      'table thead th',
      '.income-tax td',
      '.income-tax tbody tr:last-child',
      '.head',
      '.head h1',
      '.gcomp strong',
      '.gyield span',
      '.ratio',
      '.pretest',
      'figure svg text',
      'figure svg text[font-family^=Plex]',
    ]) {
      const el = m.querySelector(selector)
      if (el) {
        const st = getComputedStyle(el)
        styles[selector] = {
          family: st.fontFamily,
          color: st.color,
          bg: st.backgroundColor,
          size: st.fontSize,
        }
      }
    }
    for (const row of nodes(m, 'table tr')) {
      const bounds = nodes(row, 'td,th').map((el) => {
        const range = document.createRange()
        range.selectNodeContents(el)
        return [el, range.getBoundingClientRect(), el.getBoundingClientRect()]
      })
      for (const [el, b, c] of bounds)
        if (b.left < c.left - 0.5 || b.right > c.right + 0.5)
          errors.push(['cell', text(el), b.width, c.width])
    }
    for (const fig of nodes(m, 'figure svg')) {
      const r = measure(fig)
      for (const el of nodes(fig, 'text')) {
        const b = measure(el)
        if (b.left < r.left - 1 || b.right > r.right + 1 || b.top < r.top - 2 || b.bottom > r.bottom + 2)
          errors.push(['figure', el.textContent, xy(b), xy(r)])
      }
    }
    const boxList = (sel) => nodes(a, sel).map((t) => xy(measure(t)))
    const geo = Object.fromEntries(
      [
        'header',
        'footer',
        '.head',
        '.head h1',
        '.events>div',
        '.events b',
        '.events span',
        '.keytable',
        '.reviewMarks',
        '.reviewMarks .echo',
        '.gcomp>div',
        '.gyield>*',
        '.gain strong',
        '.steps>div>span',
        '.ratio>div',
        'table tr',
        'table tr>td:last-child',
        'main',
        'main>p',
        '.answer',
        '.gain i',
        'h2',
        'h3',
        'figure',
        '.jump',
        'a.toc',
        'a.home',
        'footer b',
        '.rubric',
      ].map((s) => [s, boxList(s)]),
    )
    return {
      ...reading,
      n,
      v,
      tune: a.style.getPropertyValue('--adjust'),
      geo,
      styles,
      page: +a.dataset.page,
      title: text(get(a, 'h1')),
      body,
      links,
      fields,
      calculators,
      resets,
      gap: +total(a).toFixed(2),
      size: parseFloat(getComputedStyle(m).fontSize),
      h: xy(measure(get(m, 'h1'))),
      errors,
      fonts: getComputedStyle(m).fontFamily,
    }
  })
  return report
}
