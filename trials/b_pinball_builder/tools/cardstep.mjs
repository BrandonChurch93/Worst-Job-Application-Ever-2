const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const n0 = (a - 4758) * 4
st.advance(n0)
let first = -1
for (let n = n0; n <= (b - 4758) * 4; n++) {
  const fr = st.frameAt(n / 240)
  const has = fr.list.some((s) => String(s.id).startsWith('result-title'))
  if (has && first < 0) { first = n; console.log(JSON.stringify({ root, firstStep: n, frame: 4758 + n / 4 })) ; break }
  st.advance(1)
}
if (first < 0) console.log(JSON.stringify({ root, none: true, ids: st.frameAt((b - 4758) / 60).list.map((s) => s.id).filter((i) => /result|card/.test(String(i))).slice(0, 8) }))
await close()
