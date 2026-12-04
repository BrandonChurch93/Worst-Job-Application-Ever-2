const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4])
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
for (let f = a; f <= b; f++) {
  const fr = st.frameAt((f - 4758 + 0.0001) / 60)
  const h = fr.list.find((s) => s.id === 'fx.hero')
  console.log(f, 'hero', h ? [h.x, h.y, h.z0 ?? h.z].map((n) => n?.toFixed?.(0)).join(' ') : null, 'v', h?.v?.map((n) => +n.toFixed(1)).join(' '), 'view', JSON.stringify(fr.view).slice(0, 300))
  st.advance(4)
}
await close()
