import fs from 'node:fs'
const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config } = await load('/src/config.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const fps = config.film.fps
const rows = []
for (let R = Number(process.argv[4]); R <= Number(process.argv[5]); R++) {
  const fr = st.frameAt(R / fps + 0.5 / 4 / fps)
  const fire = fr.list.filter((s) => s.id.startsWith('pinfx.'))
  const h = fr.list.find((s) => s.id === 'fx.hero')
  rows.push(JSON.stringify({ at: R, hero: h ? [h.x, h.y, h.z0] : null, fire }))
}
fs.writeFileSync(process.argv[3], rows.join('\n'))
await close()
