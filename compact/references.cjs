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

function strunit(p, body) {
  return (
    '<div class="leaf ' +
    p.cl +
    '" data-topic="' +
    p.k +
    '" style="' +
    p.st +
    ';position:relative"><main>' +
    body +
    '</main></div>'
  )
}
function getbook() {
  const data = json('catalog.json'),
    p = Object.values(data.pages)
  let text = [],
    str = [],
    blocks = [],
    ref = [],
    std = []
  for (const x of p) {
    for (const y of x.parts) {
      if (y.typ === 'p.') {
        text.push(y)
        str.push(strunit(x, y.body))
      } else {
        std.push(y)
        blocks.push(strunit(x, y.body))
      }
    }
    if (x.merged) ref.push('<div class="docset" style="width:692px">' + x.merged + '</div>')
  }
  return { text, str, blocks, ref, std }
}

function change() {
  const bad = [],
    r = (e) => e.getBoundingClientRect()
  const refs = {}
  for (const cl of ['normal']) {
    refs[cl] = {}
    const nodes = [...document.querySelectorAll('.docset')]
    for (const x of nodes) x.className = 'docset ' + cl
    for (const x of nodes) {
      const a = x.firstElementChild,
        h = Math.round(64 * r(a).height)
      if (a.clientWidth + 1 < a.scrollWidth) bad.push(['width', cl, a.dataset.k])
      refs[cl][a.dataset.k] = h
    }
  }
  return { refs, bad }
}
async function special(pr) {
  const { std, blocks, ref } = getbook(),
    ed = read(path.join(__dirname, 'ed.css'))
  await pr.set(read('paper.css') + ed, blocks.join('') + ref.join(''))
  await pr.p.evaluate(waitfonts)
  const T = await pr.p.evaluate(
    change,
    std.map(({ body, ...t }) => t),
  )
  out('special.json', T)
  assert.equal(T.bad.length, 0)
  console.log('Reference lists measured', Object.keys(T.refs.normal).length)
}
done(() => job(special))
