import { logic } from '/tmp/wt-p/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
for (let f = 4758; f <= 6586; f++) {
  const fine = f === 6181 || f === 6586
  const N = fine ? 48 : 4
  let row = []
  for (let k = 0; k < N; k++) {
    const t = (f - 4758 + (fine ? (k + 0.5) / 48 * 0.5 : k / 4)) / 60
    if (fine && k >= 24) break
    st.frameAt(t)
    const v = st.page.camera('film', st.pageTimeAt(t))
    if (fine) row.push(v.eye[0].toFixed(0))
  }
  if (fine) console.log(f, 'eye x at the 24 samples of the final setting:', row.join(' '))
}
await close()
