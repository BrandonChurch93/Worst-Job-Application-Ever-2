import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const want = process.argv.slice(2).map(Number)
for (let f = 4758; f <= Math.max(...want); f++) {
  st.frameAt((f - 4758 + 0.25) / 60)
  if (want.includes(f)) { const sv = st.save(); console.log(f, 'scene', sv.page.s.t.toFixed(3), 'time', (sv.page.s.time ?? 0).toFixed(3)) }
}
await close()
