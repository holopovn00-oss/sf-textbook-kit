'use strict'
const { path, assert, fs, tokens, write, escaped, nb, arrow, css, logo, job } = require('./common.cjs')
const { plan } = require('./plan.cjs')
const { contents } = require('./contents.cjs')
const { widget } = require('./widget.cjs')
const measure = require('./measure.cjs')

const up =
  '<svg width="15" height="15" viewBox="0 0 20 20" stroke="currentColor" fill="none" stroke-linecap="round" stroke-width="1.65"><path d="M10 17V3M4 9L10 3 16 9"/></svg>'
function matrix(keyRows, which) {
  let rows = ''
  for (const no of which) {
    const [title, answer] = keyRows[no - 1],
      topic = escaped(title)
    const choices = [...'АБВГ']
      .map(
        (ch, i) =>
          '<span class="pick"><i class="echo" data-answer="' +
          'ABCD'[i] +
          '" data-name="q' +
          no +
          '" data-title="' +
          topic +
          '"></i>' +
          ch +
          '</span>',
      )
      .join('')
    rows +=
      '<tr><th><span class="qno">0' +
      no +
      '</span>' +
      nb(title) +
      '</th><td><div class="reviewMarks">' +
      choices +
      '</div></td><td class="correct">' +
      answer +
      '</td></tr>'
  }
  return (
    '<table class="keytable"><thead><tr><th>Вопрос</th><th>Ваш ответ</th><th>Верный ответ</th></tr></thead><tbody>' +
    rows +
    '</tbody></table>'
  )
}

function page(book, c, t, next) {
  const n = t.index,
    pg = c.start + n - 1,
    intro = c.id === 'preface'
  const link = (to, text, cls, tip) =>
    '<a class="' + cls + '" data-pg="' + to + '" data-tip="' + escaped(tip) + '">' + text + '</a>'
  const copy = t.copy
    .replace(/href="#p(\d+)"/g, (_, num) => {
      assert(+num > 0 && +num <= c.pages.length, 'Несуществующая страница в ' + t.file)
      return 'data-pg="' + (c.start + Number(num) - 1) + '"'
    })
    .replace(/href="#topic-(\d+\.\d+)-p(\d+)"/g, (_, key, num) => {
      const other = book.chapters.find((it) => it.id === key)
      assert(other && +num >= 1 && +num <= other.pages.length, 'Нет страницы ' + num + ' в теме ' + key)
      return 'data-pg="' + (book.starts[key] + Number(num) - 1) + '"'
    })
    .replace(/href="#topic-(\d+\.\d+)"/g, (_, key) => {
      assert(book.starts[key], 'Тема ещё не собрана ' + key)
      return 'data-pg="' + book.starts[key] + '"'
    })
    .replace(/@@(\w+)@@/g, (_, key) => {
      const ix = ['CHECKONE', 'CHECKTWO', 'CHECKLAST'].indexOf(key)
      if (ix !== -1) return matrix(c.answers, [ix + 1])
      if (Object.hasOwn(c.plans, key)) return widget(c.plans, key)
      if (Object.hasOwn(c.refs, key)) return escaped(c.refs[key])
      if (c.artwork && Object.hasOwn(c.artwork, key)) return c.artwork[key]
      throw new Error('Неизвестная вставка ' + key + ' в ' + t.file)
    })
  assert(!copy.includes('@@'), 'Проверьте вставки ' + t.file)
  const name = c.short || c.name
  const caption = n === 1 ? c.block : name
  const home =
    n > 1
      ? link(
          c.start,
          up + (intro ? 'К началу' : 'К началу темы'),
          'home',
          'К началу ' + c.id + '. ' + name,
        )
      : ''
  const test =
    !intro && n < c.quiz
      ? link(c.start + c.quiz - 1, 'К тесту' + arrow(), 'test', 'Проверить себя по теме ' + c.id)
      : n === c.pages.length && next
        ? link(
            next.start,
            'Тема ' + next.id + arrow(),
            'next test',
            'Тема ' + next.id + '. ' + next.name,
          )
        : ''
  const footer =
    '<footer>' +
    link(
      c.toc,
      arrow(false) + (c.toc === 1 ? 'Обложка' : 'Содержание'),
      'toc',
      c.toc === 1 ? 'Обложка' : 'Содержание',
    ) +
    home +
    '<div class="right">' +
    test +
    '<b>' +
    pg +
    '</b></div></footer>'
  const header =
    '<header>' +
    logo(book.config) +
    '<span>' +
    (n > 1 && !intro ? '<b>' + c.id + '</b> ' : '') +
    nb(caption) +
    '</span></header>'
  const head =
    '<div class="head"><div class="words"><div class="rubric">' +
    nb(t.rubric) +
    '</div><h1>' +
    nb(t.head) +
    '</h1></div></div>'
  return (
    '<article class="topic sf p' +
    t.slot +
    ' s' +
    n +
    '" data-slot="' +
    t.slot +
    '" data-page="' +
    pg +
    '" data-topic="' +
    c.id +
    '" data-local-id="' +
    t.file +
    '" data-n="' +
    n +
    '">' +
    header +
    '<main>' +
    head +
    copy +
    '</main>' +
    footer +
    '</article>'
  )
}

async function build(dir, out, release = false) {
  const book = plan(dir, release)
  fs.mkdirSync(out, { recursive: true })
  const dest = (file) => path.join(out, file)
  const chapters = book.chapters.slice()
  if (book.intro.length)
    chapters.unshift({
      id: 'preface',
      toc: 2,
      start: book.first,
      pages: book.intro,
      name: 'Предисловие',
      block: book.config.headerTitle || book.config.title,
      refs: {},
      plans: {},
    })
  const all = [],
    chunks = []
  await job(async (printer) => {
    let coverType = null
    if (!book.config.cover) {
      const c = book.config
      const cover =
        '<article class="cover"><header>' +
        logo(c) +
        '</header><main><h1>' +
        nb(c.title) +
        '</h1><p>' +
        nb(c.subtitle) +
        '</p></main></article>'
      await printer.set(css('cover'), cover)
      coverType = await printer.p.evaluate((settings) => {
        const pick = (selector) => document.querySelector(selector)
        const headline = pick('h1'),
          subhead = pick('p'),
          header = pick('header')
        const heightLimit = pick('article').clientHeight - settings.bottomGap
        const fits = (e) => e.scrollWidth <= e.clientWidth + 1
        if (!fits(header) || header.scrollHeight > header.clientHeight + 1) return null
        for (let type = settings.subtitleSize; type >= settings.subtitleMinimum; type--) {
          subhead.style.fontSize = type + 'px'
          if (!fits(subhead)) continue
          for (let size = settings.titleSize; size >= settings.titleMinimum; size--) {
            headline.style.fontSize = size + 'px'
            if (
              fits(headline) &&
              fits(pick('main')) &&
              subhead.getBoundingClientRect().bottom <= heightLimit
            )
              return { titleSize: size, subtitleSize: type }
          }
        }
        return null
      }, tokens.cover)
      assert(
        coverType,
        'Текст обложки не помещается даже при минимальном кегле. Проверьте переносы или используйте подготовленный титул PNG.',
      )
      await printer.print(dest('cover.pdf'))
    }
    const toc = book.config.sample
      ? { sheets: [], size: 0 }
      : await contents(book, printer, dest('contents.pdf'))
    write(dest('contents.json'), toc)
    const styles = css('reader')
    for (const [i, ch] of chapters.entries()) {
      const markup = ch.pages.map((t) => page(book, ch, t, chapters[i + 1])).join('')
      await printer.set(styles, markup)
      await printer.p.evaluate(async () => {
        await Promise.all([400, 500, 700].map((w) => document.fonts.load(w + ' 16px QFRatio', '%')))
        await document.fonts.ready
      })
      const report = await printer.p.evaluate(measure, tokens)
      const file = 'body-' + ch.id + '.pdf'
      const issues = report.filter((p) => p.errors.length || p.gap < tokens.paper.minFooterGap)
      if (issues.length) {
        write(dest('layout-errors.json'), issues)
        throw Error(
          'Проверьте ' +
            issues
              .map((p) => p.localId + ' gap=' + p.gap + ' ' + JSON.stringify(p.errors.slice(0, 3)))
              .join('\n'),
        )
      }
      assert.equal(report.length, ch.pages.length)
      for (const row of report) {
        for (const a of row.links) {
          if (typeof a.to === 'number')
            assert(a.to >= 1 && a.to <= book.total && a.to !== row.page, 'Цель ссылки ' + a.desc)
          else
            assert(
              /^https:\/\/[^\s]+$/.test(a.to),
              'Допустимы только https-ссылки и адреса внутри учебника',
            )
        }
      }
      await printer.print(dest(file))
      chunks.push({
        id: ch.id,
        name: ch.name,
        start: ch.start,
        pages: ch.pages.length,
        file,
        quiz: ch.quiz,
        toc: ch.toc,
        answers: ch.answers,
      })
      all.push(...report)
    }
    const metadata = {
      format: 1,
      version: printer.version,
      coverType,
      slug: book.config.slug,
      title: book.config.title,
      subtitle: book.config.subtitle,
      publisher: book.config.publisher,
      first: book.first,
      pages: book.total,
      blocks: book.blocks,
      starts: book.starts,
      chunks,
      report: all,
    }
    write(dest('layout.json'), metadata)
    console.log(
      book.config.slug,
      book.total,
      'pages;',
      all.length,
      'body pages; TOC',
      toc.size,
      'px; Chromium',
      printer.version,
    )
  })
}

if (require.main === module) {
  const [dir, out, ...args] = process.argv.slice(2)
  build(path.resolve(dir), path.resolve(out), args.includes('--release')).catch((e) => {
    console.error(e.message)
    process.exitCode = 1
  })
}
module.exports = { build, page }
