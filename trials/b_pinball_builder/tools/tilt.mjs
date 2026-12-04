import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const from = +process.argv[2], to = +process.argv[3]
const out = []
for (let f = from - 20; f <= to; f++) {
  const t = (f - 4758 + 0.25) / 60
  st.frameAt(t)
  if (f < from) continue
  const v = st.page.camera('film', t)
  const d = [v.target[0] - v.eye[0], v.target[1] - v.eye[1], v.target[2] - v.eye[2]]
  out.push(f + ':' + (Math.acos(-d[2] / Math.hypot(...d)) * 180 / Math.PI).toFixed(1))
}
console.log('degrees off straight down:', out.join(' '))
await close()
