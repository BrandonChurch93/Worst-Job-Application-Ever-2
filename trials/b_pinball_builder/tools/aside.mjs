import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const A = +process.argv[2], B = +process.argv[3]
for (let f = 4758; f <= B; f++) for (const sub of [0, 0.25, 0.5, 0.75]) {
  const t = (f - 4758 + sub) / 60
  const fr = st.frameAt(t)
  if (f < A) continue
  const v = st.page.camera('film', t)
  const s = fr.list.find((x) => x.id === 'ball.clear')
  const c = [s.x + s.w / 2, s.y + s.h / 2, s.z0 + s.w / 2]
  const a = [(v.target[0] - (c[0] - 960)) / s.w, (540 - v.target[1] - c[1]) / s.w, (v.target[2] - c[2]) / s.w]
  console.log(f, sub, 'ball', c.map((n) => +n.toFixed(1)).join(','), 'w', s.w, 'target', v.target.map((n) => +n.toFixed(1)).join(','), 'eye', v.eye.map((n) => +n.toFixed(1)).join(','), 'aside', a.map((n) => +n.toFixed(3)).join(','))
}
await close()
