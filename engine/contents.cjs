'use strict'
const { assert, nb, arrow, css, tokens } = require('./common.cjs')

function fit(cfg) {
  const sheets = [...document.querySelectorAll('article')],
    box = (e) => e.getBoundingClientRect()
  const variable = (el, key, v) => el.style.setProperty('--' + key, v + 'px')
  const free = (el) =>
    +(box(el.querySelector('footer')).top - box(el.querySelector('main')).bottom).toFixed(2)
  function measure() {
    return [...document.querySelectorAll('.entry')]
      .map((e) => {
        const t = e.querySelector('i'),
          r = document.createRange()
        r.selectNodeContents(t)
        return {
          id: e.dataset.no,
          room: +(box(e.querySelector('span')).right - r.getBoundingClientRect().right).toFixed(2),
          lines: r.getClientRects().length,
        }
      })
      .sort((a, b) => a.room - b.room)
  }
  let winner
  for (let unit = Math.round(cfg.maxSize * 10); unit >= Math.round(cfg.minSize * 10); unit--) {
    const size = unit / 10
    const room = sheets.map((el) => {
      variable(el, 'size', size)
      return free(el)
    })
    const least = measure()[0]
    if (least.room >= cfg.minLeader && Math.min(...room) >= cfg.minGap) {
      winner = size
      break
    }
  }
  if (!winner)
    throw Error(
      'Оглавление не помещается. Измените группировку разделов или согласуйте короткое название. Строка ' +
        measure()[0].id,
    )
  const result = []
  for (const el of sheets) {
    const entries = [...el.querySelectorAll('.entry')]
    let step = 4
    for (let i = 0; i < 4; i++) {
      const delta = free(el) - 22
      step = Math.min(cfg.maxStep, Math.max(cfg.minStep, step + delta / Math.max(1, entries.length - 2)))
      variable(el, 'step', +step.toFixed(2))
    }
    const a = box(el),
      memo = {},
      links = []
    const xy = (t) => [t.left - a.x, t.top - a.top, t.width, t.height].map((x) => +x.toFixed(4))
    for (const row of entries) {
      const r = box(row.querySelector('span')),
        rl = box(row.querySelector('.no')),
        rr = box(row.querySelector('.page'))
      const range = document.createRange()
      range.selectNodeContents(row.querySelector('i'))
      const lines = [...range.getClientRects()],
        rect = xy(lines[0])
      if (
        lines.length !== 1 ||
        lines[0].right > r.right + 1 ||
        rr.right > a.right - cfg.margins + 1 ||
        rl.right > r.left - 2
      )
        throw Error('Колонки оглавления ' + row.dataset.no)
      const title = row.querySelector('span').innerText,
        num = row.dataset.no
      const page = Number(row.querySelector('.page').innerText) || null
      memo[num] = {
        title,
        rect,
        row: xy(box(row)),
        index: xy(rl),
        page,
        pager: xy(rr),
        missing: row.classList.contains('empty'),
      }
      if (page) links.push({ rect, to: page, desc: title, kind: 'entry', num })
    }
    for (const elink of el.querySelectorAll('a[data-to]')) {
      links.push({
        rect: xy(box(elink)),
        to: Number(elink.dataset.to),
        desc: elink.innerText.trim(),
        kind: 'footer',
      })
    }
    if (free(el) < cfg.minGap) throw Error('Содержание пересекает нижний колонтитул')
    result.push({ memo, links, page: result.length + 2, step: +step.toFixed(2), gap: free(el) })
  }
  return { sheets: result, size: winner, tight: measure().slice(0, 3) }
}
async function contents(book, printer, file) {
  const { config, blocks, starts, first } = book,
    groups = config.contents
  const code = (n) => String(n).padStart(2, '0')
  const act = (to, t) => '<a data-to="' + to + '">' + t + '</a>'
  const label = (i) =>
    groups[i].length === 1
      ? 'Раздел ' + code(groups[i][0])
      : 'Разделы ' + code(groups[i][0]) + '–' + code(groups[i].at(-1))
  const chapter = (no) => {
    const b = blocks.find((b) => b.id === no)
    return (
      '<section><h2><b>' +
      code(no) +
      '</b><span>' +
      nb(b.title) +
      '</span></h2>' +
      b.topics
        .map((t) => {
          const start = starts[t.id],
            state = start ? 'ready' : t.source === 'N' ? 'empty' : 'unwritten'
          return (
            '<div class="entry ' +
            state +
            '" data-no="' +
            t.id +
            '"><a class="no">' +
            t.id +
            '</a><span><i>' +
            nb(t.short || t.title) +
            '</i></span><a class="page">' +
            (start || '') +
            '</a></div>'
          )
        })
        .join('') +
      '</section>'
    )
  }
  const markup = groups
    .map(
      (group, i) =>
        '<article><header><strong>Содержание</strong><span>' +
        label(i) +
        '</span></header><main>' +
        group.map(chapter).join('') +
        '</main><footer>' +
        (i ? act(i + 1, arrow(false) + ' ' + label(i - 1)) : act(1, arrow(false) + ' Обложка')) +
        (i > 1
          ? act(2, 'К началу содержания')
          : i === 0 && book.intro.length
            ? act(first, 'Предисловие')
            : '') +
        (i === groups.length - 1
          ? act(first, 'Начать чтение ' + arrow())
          : act(i + 3, label(i + 1) + ' ' + arrow())) +
        '<b>' +
        (i + 2) +
        '</b></footer></article>',
    )
    .join('')
  await printer.set(css('contents'), markup)
  const report = await printer.p.evaluate(fit, tokens.toc)
  assert.equal(
    report.sheets.flatMap((s) => s.links.filter((i) => i.kind === 'entry')).length,
    book.chapters.length,
  )
  await printer.print(file)
  return report
}
module.exports = { contents }
