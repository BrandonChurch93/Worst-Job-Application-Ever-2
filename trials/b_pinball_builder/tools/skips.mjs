import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let was = 0
const cuts = [5.3, 9.3, 11.55, 12.95, 13.265, 14.46, 16.55, 20.4, 20.9, 21.92, 22.5, 25.9, 27.4, 28.45, 29.095, 29.97, 31.8, 32.2, 33.2, 34.3, 35.23, 35.63, 36.55, 37.76]
const out = [], at = []
for (let f = 4758; f <= 7277; f++) {
  st.frameAt((f - 4758 + 0.25) / 60)
  const sv = st.save(); const t = sv.page.s.t
  if (t - was > 0.05 || t < was) out.push(`${f}: ${was.toFixed(3)} to ${t.toFixed(3)}`)
  for (const c of cuts) if (was < c && t >= c) at.push(`${c}@${f}`)
  if (f === 5292 || f === 5613 || f === 5707 || f === 5734 || f === 5859 || f === 6216 || f === 6900) { const v = st.page.camera('film', (f - 4758 + 0.25) / 60); console.log(f, 'eye', v.eye.map((x) => (x / 96).toFixed(2)).join(','), 'at', v.target.map((x) => (x / 96).toFixed(2)).join(','), 'fov', v.fov) }
  was = t
}
console.log('skips', out.join('; ')); console.log('cuts', at.join(' '))
await close()
