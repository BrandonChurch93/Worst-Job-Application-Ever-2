import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
for (let f = 6526; f <= 6590; f++) {
  st.seek((f - 4758) / 60)
  const p = st.save().page
  const b = p.m.balls[0]
  console.log(f, b.mode, b.rail, b.s?.toFixed(2), b.speed?.toFixed(1), 'arc', p.s.arc.toFixed(2))
}
await close()
