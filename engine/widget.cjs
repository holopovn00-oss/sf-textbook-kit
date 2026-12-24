function widget(plans, key) {
  const spec = plans[key],
    k = spec.k
  const field = ([id, cap, val], out) =>
    '<div class="fslot ' +
    (out ? 'out' : 'in') +
    '"><span>' +
    cap +
    '</span><div class="pad"><i class="box" data-tool="' +
    k +
    '" data-model="' +
    (spec.model || k) +
    '" data-doc="' +
    spec.title +
    '" data-id="' +
    id +
    '" data-result="' +
    (out ? 1 : 0) +
    '" data-caption="' +
    cap +
    '" data-start="' +
    val +
    '"></i></div></div>'
  return (
    '<div class="calcbox ' +
    (k === 'ballot'
      ? 'ballot'
      : spec.inputs.length === 2
        ? 'compact'
        : k === 'net'
          ? 'major detail'
          : 'major') +
    '"><div class="bar"><h3>Калькулятор</h3><span>Измените число в поле и нажмите Enter</span><b data-reset="' +
    k +
    '">Сбросить</b></div><div class="cells">' +
    spec.inputs.map((col) => field(col, false)).join('') +
    spec.outputs.map((col) => field(col, true)).join('') +
    '</div></div>'
  )
}
module.exports = { widget }
