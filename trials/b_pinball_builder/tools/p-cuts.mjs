import { logic } from '/tmp/wt-p/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let prev = null
const N = 24
for (let f = 4758; f <= 7100; f++) for (let k = 0; k < N; k++) {
  if (f === 6000 && k === 0) console.log('pageTime at', f, st.pageTimeAt((f - 4758) / 60), 'unit time', (f - 4758) / 60)
  const t = (f - 4758 + (k + 0.5) / N) / 60
  st.frameAt(t)
  const v = st.page.camera('film', st.pageTimeAt(t))
  if (!v) continue
  if (prev) {
    const d = Math.hypot(v.eye[0] - prev.eye[0], v.eye[1] - prev.eye[1], v.eye[2] - prev.eye[2])
    if (d > 150) console.log('cut in frame', f, 'at sample', k, 'of', N, 'open half is samples 0 to', N / 2 - 1, 'eye jump', d.toFixed(0))
  }
  prev = v
}
await close()
