'use strict'
const { assert, json, local, read } = require('./common.cjs')

function unique(list, name) {
  const seen = new Set()
  for (const id of list) {
    assert(!seen.has(id), 'Повтор ' + name + ': ' + id)
    seen.add(id)
  }
}
function page(dir, row, index, id) {
  const src = read(local(dir, row.file))
  assert(
    !/<(?:script|style|iframe|img|object|meta|link|form|embed|base)\b|\son[a-z]+\s*=|(?:javascript|file):/iu.test(
      src,
    ),
    'Небезопасная разметка ' + row.file,
  )
  const m = src.match(
    /^<article id="p(\d+)"[^>]*?data-title="([^"]+)">\s*<section>\s*<div class="rubric">([^<]+)<\/div>\s*<h1>([^<]+)<\/h1>([\s\S]+?)<\/section>\s*<\/article>$/u,
  )
  assert(m, 'Проверьте заголовок и структуру ' + row.file)
  assert.equal(+m[1], index + 1, 'Локальный номер страницы ' + row.file)
  assert(Number.isInteger(row.slot) && row.slot >= 1 && row.slot <= 11, 'Неверный slot ' + row.file)
  return {
    index: index + 1,
    topic: id,
    title: m[2],
    rubric: m[3],
    head: m[4],
    copy: m[5].trim(),
    slot: row.slot,
    file: row.file,
  }
}
function quiz(ch) {
  assert(ch.quiz > 1 && ch.pages.length > ch.quiz, 'Позиция теста ' + ch.id)
  assert.equal(ch.answers.length, 3, 'Нужно три ответа в теме ' + ch.id)
  const text = ch.pages.map((p) => p.copy).join('\n')
  const exam = ch.pages[ch.quiz - 1]
  assert.equal(exam.slot, 8, 'Для теста используется slot 8')
  assert.equal((text.match(/<input\b/g) || []).length, 12, 'Ожидаются три вопроса по четыре варианта')
  assert.equal((text.match(/<fieldset>/g) || []).length, 3)
  assert.equal((text.match(/class="errs"/g) || []).length, 9)
  ch.answers.forEach(([label, key], i) => {
    assert(label && /^[АБВГ]$/u.test(key), 'Ключ А, Б, В или Г ' + label)
    const name = 'q' + (i + 1)
    const opts = [
      ...exam.copy.matchAll(
        new RegExp('<input name="' + name + '" type="radio" value="([ABCD])">([АБВГ])', 'gu'),
      ),
    ]
    assert.equal(opts.map((a) => a[1]).join(''), 'ABCD', name + ' внутренние значения')
    assert.equal(opts.map((a) => a[2]).join(''), 'АБВГ', name + ' печатные варианты')
    const tag = '@@' + ['CHECKONE', 'CHECKTWO', 'CHECKLAST'][i] + '@@'
    assert.equal(text.split(tag).length, 2, 'Нужна одна строка результата ' + name)
    const ix = ch.pages.findIndex((p) => p.copy.includes(tag))
    assert(ix >= ch.quiz, 'Разбор должен быть после теста')
    const answer = text.split(tag)[1].split('<div class="back">')[0]
    const errors = [...answer.matchAll(/class="errs">\s*<b>([АБВГ])\.<\/b>/gu)].map((x) => x[1])
    assert.deepEqual(
      errors.sort(),
      [...'АБВГ'].filter((a) => a !== key),
      name + ' объясните каждый неверный вариант',
    )
    assert(answer.includes('<h2>') && answer.includes('<p>'), name + ' нужен ход решения')
    const back = text.split(tag)[1].match(/<div class="back"><a href="#p(\d+)">/)
    assert(back && +back[1] > 0 && +back[1] < ch.quiz, name + ' нужен возврат к объяснению')
  })
}

function plan(dir, release = false) {
  const config = json(local(dir, 'project.json'))
  const { slug, chapters, contents } = config
  assert.equal(config.format, 1)
  assert(/^[a-z][a-z0-9-]*$/.test(slug), 'slug')
  assert(['proof', 'release'].includes(config.edition), 'edition')
  assert(['sf', 'text'].includes(config.brand), 'brand')
  for (const key of ['title', 'subtitle', 'publisher']) assert(config[key]?.trim(), key)
  if (config.cover) local(dir, config.cover)
  const blocks = json(local(dir, config.program))
  assert.deepEqual(
    contents.flat(),
    blocks.map((b) => b.id),
    'Состав листов содержания',
  )
  assert(contents.length && contents.every((group) => group.length > 0), 'Пустое содержание')
  unique(
    blocks.map((b) => b.id),
    'раздела',
  )
  const topics = blocks.flatMap((b) => b.topics)
  assert(
    topics.length > 0 &&
      blocks.every((b) => b.title && Number.isInteger(b.id) && b.id > 0 && b.topics.length),
    'Пустой раздел',
  )
  unique(
    topics.map((t) => t.id),
    'темы',
  )
  unique(
    topics.flatMap((t) => t.subtopics.map((s) => s.id)),
    'подтемы',
  )
  for (const block of blocks) {
    for (const topic of block.topics) {
      assert(
        /^\d+\.\d+$/.test(topic.id) &&
          topic.id.startsWith(block.id + '.') &&
          topic.title &&
          topic.subtopics.length,
        'Тема ' + topic.id,
      )
      for (const s of topic.subtopics)
        assert(['B', 'P', 'N'].includes(s.source) && s.id && s.title, 'Строка ' + s.id)
      const overall = topic.subtopics.every((s) => s.source === 'B')
        ? 'B'
        : topic.subtopics.every((s) => s.source === 'N')
          ? 'N'
          : 'P'
      assert.equal(topic.source, overall, 'Исходное покрытие ' + topic.id)
    }
  }
  assert(chapters.length > 0, 'Для сборки нужна хотя бы одна готовая тема')
  unique(
    chapters.map((c) => c.id),
    'рукописи',
  )
  const ids = chapters.map((c) => c.id)
  assert.deepEqual(
    ids,
    topics.filter((t) => ids.includes(t.id)).map((t) => t.id),
    'Порядок тем не совпадает с программой',
  )
  if (config.sample) {
    assert.equal(chapters.length, 1)
    assert.equal(topics.length, 1)
    assert.equal(config.preface?.length || 0, 0)
    assert(!release && config.edition === 'proof')
  } else if (release || config.edition === 'release') {
    assert(!config.isTemplate, 'Замените данные учебного примера, затем снимите isTemplate')
    assert.equal(topics.length, chapters.length, 'В выпуске должны присутствовать все темы')
    assert(config.preface?.length, 'Для выпуска необходимо предисловие')
  }
  const intro = (config.preface || []).map((row, i) => page(dir, row, i, 'preface'))
  const front = config.sample ? 2 : contents.length + 2
  let at = front + intro.length
  const groups = []
  for (const ch of chapters) {
    const b = blocks.find((block) => block.topics.some((t) => t.id === ch.id))
    const t = b.topics.find((t) => t.id === ch.id)
    ch.pages = ch.pages.map((pg, i) => page(dir, pg, i, ch.id))
    assert.equal(ch.pages[0].slot, 1, 'Начало темы ' + ch.id)
    ch.name = t.title
    ch.block = b.title
    ch.start = at
    ch.toc = config.sample ? 1 : 2 + contents.findIndex((group) => group.includes(b.id))
    ch.artwork = ch.illustrations ? json(local(dir, ch.illustrations)) : {}
    for (const [id, body] of Object.entries(ch.artwork)) {
      assert(/^\w+$/.test(id) && typeof body === 'string', 'Некорректная вставка')
      assert(
        !/<(?:script|iframe|object|style|embed|img|foreignObject|use|meta|link)\b|\son\w+\s*=|(?:javascript|file):|\bhref\s*=|url\((?!#)/i.test(
          body,
        ),
        'Проверьте иллюстрацию ' + id,
      )
    }
    ch.refs = ch.references ? json(local(dir, ch.references)) : {}
    for (const [key, url] of Object.entries(ch.refs)) {
      assert(/^\w+$/.test(key) && /^https:\/\/[^"'<>\s]+$/u.test(url), 'Проверьте ссылку ' + key)
    }
    ch.plans = ch.tools ? json(local(dir, ch.tools)) : {}
    for (const [tag, tool] of Object.entries(ch.plans)) {
      assert(
        /^[a-z]+$/.test(tool.model || tool.k) &&
          /^[a-z]+$/.test(tool.k) &&
          /^\w+$/.test(tag) &&
          tool.inputs.length &&
          tool.outputs.length,
        'Описание калькулятора',
      )
      assert.equal(ch.pages.filter((p) => p.copy.includes('@@' + tag + '@@')).length, 1, tag)
      const fields = tool.inputs.concat(tool.outputs)
      unique(
        fields.map((f) => f[0]),
        'поля',
      )
      for (const [key, label, value] of fields) {
        assert(
          /^[a-z]+$/.test(key) &&
            label &&
            !/[<>"&]/.test(label + tool.title) &&
            /^[\d ,.-]+$/.test(value),
          'Поле ' + key,
        )
      }
      groups.push(tool.k)
    }
    assert(ch.pages.at(-1).slot === 11, 'Завершите тему источниками ' + ch.id)
    quiz(ch)
    at += ch.pages.length
  }
  unique(groups, 'идентификатора расчёта в книге')
  const starts = Object.fromEntries(chapters.map((c) => [c.id, c.start]))
  return { config, blocks, topics, chapters, starts, intro, total: at - 1, first: front }
}
module.exports = { plan }
