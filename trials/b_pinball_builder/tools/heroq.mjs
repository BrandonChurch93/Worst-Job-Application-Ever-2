const root = process.argv[2]; const a = Number(process.argv[3]); const b = Number(process.argv[4]); const step = Number(process.argv[5] ?? 4)
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((a - 1 - 4758) * 4)
for (let f = a; f <= b; f++) {
  const fr = st.frameAt((f - 4758) / 60)
  const list = fr.list ?? fr.shapes ?? []
  const h = list.find((s) => s.id === 'fx.hero'); const w = list.find((s) => s.id === 'pinfx.warm')
  if ((f - a) % step === 0) console.log(f, 'hero v', h?.v ? h.v.map((x) => +x.toFixed(2)).join(' ') : 'none', '| warm', w?.v ? w.v.map((x) => +x.toFixed(2)).join(' ') : 'none')
  st.advance(4)
}
await close()
