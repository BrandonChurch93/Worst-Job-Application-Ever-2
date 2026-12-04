import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
let run = null; const out = []
for (let f = 4758; f <= 7100; f++) {
  const fr = st.frameAt((f - 4758) / 60 + 0.0001)
  const h = fr.list.find((x) => x.id === 'fx.hero'); const b = fr.list.find((x) => x.id === 'ball.clear')
  const k = (b ? 'ball' : 'noball') + ' ' + (h ? 'hero beam ' + (h.v[5] > 0 ? (h.v[5] >= 1 ? '1' : 'part') : '0') : 'nohero')
  if (!run || run.k !== k) { run = { k, a: f, b: f }; out.push(run) } else run.b = f
}
for (const r of out) console.log(r.a, r.b, r.k)
await close()
