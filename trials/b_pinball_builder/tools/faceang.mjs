import { logic } from '/home/user/workspace/wjae/tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const [a, b] = process.argv.slice(2).map(Number)
for (let f = 4758; f <= b; f++) {
  const t = (f - 4758 + 0.25) / 60
  const fr = st.frameAt(t)
  if (f < a) continue
  const face = st.save().page.s.face
  const h = fr.list.find((x) => x.id === 'fx.hero'); const v = st.page.camera('film', t)
  if (!h) { console.log(f, 'no hero'); continue }
  const e = [h.v[0] - h.x, h.y - h.v[1], h.v[2] - h.z0]; const el = Math.hypot(...e); const fl = Math.hypot(face[0], face[1], face[2])
  const dot = (e[0] * face[0] + e[1] * face[1] + e[2] * face[2]) / el / fl
  console.log(f, 'face off the lens', (Math.acos(Math.max(-1, Math.min(1, dot))) * 180 / Math.PI).toFixed(1), 'deg; lens height share', (e[2] / el).toFixed(2), 'speed', h.v[4].toFixed(1), 'beam', h.v[5].toFixed(2), 'face[3]', face[3].toFixed(1))
}
await close()
