const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const want = process.argv.slice(3).map(Number)
for (let f = 4758; f <= Math.max(...want); f++) {
  const fr = st.frameAt((f - 4758 + 0.25) / 60)
  if (want.includes(f)) console.log(f, JSON.stringify(fr.list.find((x) => x.id === 'pinfx.warm')?.v?.map((x) => +x.toFixed(3))))
}
await close()
