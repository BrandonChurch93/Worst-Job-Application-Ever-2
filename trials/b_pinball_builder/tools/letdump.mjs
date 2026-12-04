import fs from 'node:fs'
const root = process.argv[2]
const out = process.argv[3]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config } = await load('/src/config.ts')
let start = 0
for (const u of config.film.units) { if (u.id === 'pinball') break; start += u.seconds }
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const fps = config.film.fps
const res = {}
for (const F of [5490, 5600, 5700, 6000, 6100, 6300]) {
  const fr = st.frameAt(F / fps - start + 0.5 / 4 / fps)
  res[F] = fr.list
}
fs.writeFileSync(out, JSON.stringify(res))
await close()
