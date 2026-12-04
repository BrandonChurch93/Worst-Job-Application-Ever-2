import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const path = []
const from = 6117, to = 6186
let worst = 0, short = []
for (let q = (6080 - 4758) * 4; q <= (to - 4758) * 4; q++) {
  const t = q / 240 + 1e-4
  const fr = st.frameAt(t)
  const b = fr.list.find((s) => s.id === 'ball.clear' || s.id === 'ball.0' || s.id === 'ball')
  const tr = fr.list.find((s) => s.id === 'show.trail')
  const h = fr.list.find((s) => s.id === 'fx.hero')
  if (h) path.push([h.x / 96, h.y / 96])
  if (!h) continue
  const f = (4758 + q / 4).toFixed(2)
  if (f < from) continue
  if (!tr) { console.log(f, 'NO TRAIL'); continue }
  const p = []
  for (let i = 0; i < tr.v.length; i += 3) p.push([tr.v[i] / 96, tr.v[i + 1] / 96])
  let long = 0, off = 0
  for (let i = 1; i < p.length; i++) {
    long += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])
    for (let k = 1; k <= 8; k++) {
      const x = p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / 8, y = p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / 8
      let m = 9
      for (const w of path.slice(-140)) m = Math.min(m, Math.hypot(w[0] - x, w[1] - y))
      off = Math.max(off, m)
    }
  }
  worst = Math.max(worst, off)
  if (long < 2) short.push(f + ':' + long.toFixed(2))
  console.log(f, 'points', p.length, 'long', long.toFixed(2), 'off', off.toFixed(2))
}
console.log('WORST off', worst.toFixed(2), 'SHORT under 2 balls', short.join(' '))
await close()
