'use strict'
const fs = require('fs'),
  vm = require('vm'),
  assert = require('assert/strict')
const doc = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
const fields = doc.fields
const profiles = Object.create(null)
for (const [name, f] of Object.entries(fields)) {
  const [, group, key] = name.split('_')
  assert.equal(name, 'calc_' + group + '_' + key)
  let entry = profiles[group] || (profiles[group] = { base: {}, handlers: {}, outputs: [] })
  entry.base[key] = f.v
  if (f.kind === 'input') entry.handlers[key] = new vm.Script(f.code, { filename: name })
  else {
    assert.equal(f.kind, 'output')
    assert(!f.code)
    entry.outputs.push(key)
  }
}
let count = 0,
  checks = 0
const ctx = vm.createContext({})
function run(group, edited, inputs, onlyValue = false) {
  const prefix = 'calc_' + group + '_',
    entry = profiles[group]
  const val = { ...entry.base, ...inputs }
  const got = Object.create(null)
  ctx.event = { value: String(val[edited]), rc: true }
  ctx.getField = (name) => {
    assert(name.startsWith(prefix), 'Другой расчёт ' + name)
    const key = name.slice(prefix.length)
    if (!Object.hasOwn(entry.base, key)) throw Error('Нет поля ' + name)
    if (entry.outputs.includes(key))
      return {
        set value(v) {
          assert(!Object.hasOwn(got, key), 'Повторная запись ' + name)
          got[key] = String(v)
        },
      }
    assert.notEqual(key, edited, 'До окончания ввода старое значение ещё хранится в форме')
    const s = String(val[key])
    return Object.freeze(onlyValue ? { value: s } : { valueAsString: s, value: 'неверный формат' })
  }
  entry.handlers[edited].runInContext(ctx)
  assert(
    ctx.event.rc && ctx.event.value === String(val[edited]),
    'Введённое значение изменено ' + prefix + edited,
  )
  assert.deepEqual(Object.keys(got).sort(), [...entry.outputs].sort())
  checks++
  return got
}
function expect(group, inputs, outputs) {
  const entry = profiles[group]
  assert(entry && Object.keys(entry.handlers).length && entry.outputs.length, group)
  for (const key of Object.keys(inputs)) assert(Object.hasOwn(entry.handlers, key))
  for (const id of Object.keys(entry.handlers)) {
    const got = run(group, id, inputs)
    for (let [key, v] of Object.entries(outputs)) {
      assert.equal(
        got[key],
        String(v),
        group +
          '.' +
          id +
          ' → ' +
          key +
          ' ' +
          JSON.stringify(inputs) +
          ' got ' +
          got[key] +
          ' expected ' +
          v,
      )
      count++
    }
  }
}
for (const [key, group] of Object.entries(profiles)) {
  const original = Object.fromEntries(group.outputs.map((x) => [x, group.base[x]]))
  expect(key, {}, original)
  for (const id of Object.keys(group.handlers)) {
    const got = run(key, id, {}, true)
    for (const out of group.outputs) {
      assert.equal(got[out], original[out])
      count++
    }
  }
}
const dash = '—'
const scenariosAt = process.argv.indexOf('--cases')
if (scenariosAt >= 0) {
  const scenarios = JSON.parse(fs.readFileSync(process.argv[scenariosAt + 1], 'utf8'))
  assert(Array.isArray(scenarios) && scenarios.length, 'Добавьте хотя бы один сценарий в cases.json')
  for (const { group, inputs, outputs } of scenarios) {
    assert(
      /^[a-z]+$/.test(group) && inputs && outputs && Object.keys(outputs).length,
      'Неверное описание сценария',
    )
    for (const [key, val] of Object.entries(inputs)) {
      const name = 'calc_' + group + '_' + key
      assert(
        Object.hasOwn(fields, name) && fields[name].kind === 'input' && typeof val === 'string',
        'Укажите вход и его текстовое значение: ' + name,
      )
    }
    for (const [key, val] of Object.entries(outputs)) {
      const name = 'calc_' + group + '_' + key
      assert(
        fields[name]?.kind === 'output' && typeof val === 'string',
        'Укажите выход и ожидаемое отображение: ' + name,
      )
    }
    expect(group, inputs, outputs)
  }
}
console.log(
  checks,
  'local edits.',
  count,
  'checks of scripts actually extracted from the PDF. All passed.',
)
