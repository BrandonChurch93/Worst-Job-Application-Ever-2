const root = process.argv[2]
const from = +process.argv[3]
const to = +process.argv[4]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
for (let F = from; F <= to; F++) {
  const fr = st.frameAt(F / 60 - 79.3)
  console.log(F - 1578, JSON.stringify(fr.cursor))
}
await close()
