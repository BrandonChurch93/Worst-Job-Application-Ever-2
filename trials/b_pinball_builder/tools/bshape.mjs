const root = process.argv[2]; const a = Number(process.argv[3]), b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
for (let f = a; f <= b; f++) {
  const fr = st.frameAt((f - 4758 + 0.125) / 60)
  for (const s of fr.list) if (/^ball\.|^cursor|arrow|^loader\.(tube|light)|^rail|spiral/.test(s.id) && !/steel/.test(s.id)) console.log(f, s.id, s.part, s.kind, 'xyz', s.x.toFixed(0), s.y.toFixed(0), s.z0?.toFixed?.(0), 'v', JSON.stringify((s.v ?? []).map((n) => +n.toFixed(3))).slice(0, 200))
}
await close()
