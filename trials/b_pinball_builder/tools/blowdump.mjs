import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const [a, b] = process.argv.slice(2).map(Number)
let last = null
for (let f = 4758; f <= b; f++) {
  st.frameAt((f - 4758 + 0.25) / 60)
  if (f < a) continue
  const s = st.save().page.s
  const k = JSON.stringify(s.blow.map((x) => +x.toFixed(3)))
  if (k !== last) console.log(f, 'blow [strength, way, scene s]', k, 't', s.t.toFixed(3), 'saved', s.saved, 'still', JSON.stringify(s.still?.slice(0, 4).map((x) => +x.toFixed(3))), 'squash', s.was[2].toFixed(2))
  last = k
}
await close()
