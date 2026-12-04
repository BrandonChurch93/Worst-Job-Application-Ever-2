const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
st.advance((6594 - 4758) * 4)
const out = []
for (let f = 6594; f <= 6640; f++) {
  const t = (f - 4758 + 0.0001) / 60
  const fr = st.frameAt(t)
  const h = fr.list.find((q) => q.id === 'fx.hero'), r = fr.list.find((q) => q.id === 'pinfx.ride')
  out.push([f, h?.v?.[4]?.toFixed(2), h?.v?.[5]?.toFixed(2), r?.v?.[2]?.toFixed(2)].join(' '))
  st.advance(4)
}
console.log(out.join('\n'))
await close()
