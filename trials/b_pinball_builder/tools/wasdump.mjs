import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const [a, b] = process.argv.slice(2).map(Number)
for (let f = 4758; f <= b; f++) {
  const fr = st.frameAt((f - 4758 + 0.25) / 60)
  if (f < a) continue
  const s = st.save().page.s
  const c = fr.list.find((x) => x.id === 'cursor' || x.part === 'cursor')
  console.log(f, 'was', s.was.map((x) => +x.toFixed(3)).join(' '), 'face', s.face.map((x) => +x.toFixed(2)).join(' '), 'lay', JSON.stringify(s.lay), c ? 'cursor v ' + JSON.stringify(c.v?.map((x) => +x.toFixed(2))) : '')
}
await close()
