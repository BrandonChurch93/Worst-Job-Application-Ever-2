const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const F0 = +process.argv[3], F1 = +process.argv[4]
st.advance((F0 - 4758) * 4)
for (let f = F0; f <= F1; f++) {
  const fr = st.frameAt((f - 4758 + 0.0001) / 60)
  const tl = fr.list.filter((q) => q.part === 'table-lights' && q.v && !/^(lamp|whole)\./.test(q.id))
  console.log(f, tl.map((q) => q.id + ':' + q.v.slice(0, 4).map((x) => +x.toFixed(3)).join(',')).join(' | ').slice(0, 900))
  st.advance(4)
}
await close()
