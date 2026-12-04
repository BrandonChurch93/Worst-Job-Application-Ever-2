const root = process.argv[2]; const from = Number(process.argv[3]); const to = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { hid } = await load('/src/table/real/lights/globe.ts')
const { zones } = await load('/src/table/real/zone.ts')
const z = zones.find((x) => x.id === 'street')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((from - 1 - 4758) * 4)
let run = []
for (let f = from; f <= to; f++) {
  const fr = st.frameAt((f - 4758 + 0.0001) / 60)
  const byId = new Map(fr.list.map((s) => [s.id, s]))
  const k = hid({ byId, list: fr.list }, z)
  const h = byId.get("fx.hero"); const a = h && h.v ? Math.asin(48 / Math.hypot(h.x - h.v[0], h.y - h.v[1], (h.z0 ?? 0) - h.v[2])) * 57.3 : 0
  run.push(`${f}:${k.toFixed(2)}:${a.toFixed(1)}`)
  st.advance(4)
}
console.log(run.join(' '))
await close()
