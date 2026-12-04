import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { chase } = await load('/src/pages/step3/chase.ts')
const { RAILS } = await load('/src/pages/step3/pace.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const gs = []
for (let f = 6532; f <= 6586; f++) { st.seek((f - 4758) / 60); const b = st.save().page.m.balls[0]; gs.push([b.rail, b.s]) }
const BACK = { behind: 2.8, up: 3.6, aim: 2.4, lift: -0.8 }
const row = () => { const e = gs.map(([r, s]) => chase(r, s, BACK, 0.4)[0]); const d = []; for (let i = 1; i < e.length; i++) d.push(96 * Math.hypot(e[i][0] - e[i-1][0], e[i][1] - e[i-1][1], e[i][2] - e[i-1][2])); return d }
const worst = (d) => { let w = 0, at = 0; for (let i = 1; i < d.length; i++) { const r = Math.max(d[i] / d[i-1], d[i-1] / d[i]); if (r > w) { w = r; at = 6533 + i } } return [w, at] }
const out = []
for (let from = 3; from <= 7.5; from += 0.5) for (let to = from + 3; to <= 12.5; to += 0.5) { RAILS.chase.from = from; RAILS.chase.to = to; const d = row(); const [w, at] = worst(d); out.push([w, at, from, to]) }
out.sort((a, b) => a[0] - b[0])
for (const o of out.slice(0, 12)) console.log(o[0].toFixed(3), 'at', o[1], 'from', o[2], 'to', o[3])
RAILS.chase.from = 6; RAILS.chase.to = 10.4; console.log(row().map((v) => Math.round(v)).join(' '))
await close()
