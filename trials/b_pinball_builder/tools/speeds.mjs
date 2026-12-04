import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const rows = []
while (!stage.finished && stage.time < 42) {
  stage.advance(1)
  const f = stage.snap()
  const list = f.shapes ?? f.page?.shapes ?? f.list ?? []; if (rows.length === 0 && stage.time > 20.5 && stage.time < 20.505) console.log(Object.keys(f), list.length); const h = list.find((s) => s.id === "fx.hero")
  if (h) rows.push([stage.time, h.v[3], h.v[4]])
}
const out = rows.filter((r) => r[1] === 0)
const inn = rows.filter((r) => r[1] === 1)
const q = (a, p) => { const s = a.map((r) => r[2]).sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) * p)].toFixed(1) : 'none' }
console.log('steps with hero', rows.length, 'outside frenzy', out.length, 'median', q(out, 0.5), 'p90', q(out, 0.9), 'p99', q(out, 0.99), 'most', q(out, 1))
for (const lim of [12, 16, 20, 22, 24, 30]) console.log('outside frenzy over', lim, ':', out.filter((r) => r[2] > lim).length, 'steps; spans', spans(out.filter((r) => r[2] > lim)))
console.log('in frenzy', inn.length, 'median', q(inn, 0.5), 'p10', q(inn, 0.1), 'least', q(inn, 0), 'most', q(inn, 1))
if (rows.length) for (const t of [20.9833, 21.0, 21.0167, 20.9]) { const r = rows.reduce((a, b) => Math.abs(b[0] - t) < Math.abs(a[0] - t) ? b : a); console.log('at', t, 'speed', r[2].toFixed(1), 'frenzy', r[1]) }
function spans(a) { const o = []; for (const r of a) { const l = o[o.length - 1]; if (l && r[0] - l[1] < 0.05) l[1] = r[0]; else o.push([r[0], r[0]]) } return o.map((s) => s[0].toFixed(2) + '-' + s[1].toFixed(2)).join(' ') }
await close()
