import fs from 'node:fs'
const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config } = await load('/src/config.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const fps = config.film.fps
const want = process.argv.slice(4).map(Number)
const rows = []
for (const R of want) for (let q = 0; q < 4; q++) {
  const fr = st.frameAt(R / fps + (q + 0.5) / 4 / fps)
  rows.push(JSON.stringify({ at: R + '.' + q, fr }))
}
fs.writeFileSync(process.argv[3], rows.join('\n'))
await close()
