import fs from 'node:fs'
const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config } = await load('/src/config.ts')
let start = 0
for (const u of config.film.units) { if (u.id === 'pinball') break; start += u.seconds }
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const fps = config.film.fps
const rows = []
for (let R = Number(process.argv[4]); R <= Number(process.argv[5]); R++) {
  for (let q = 0; q < 4; q++) {
    const t = R / fps + (q + 0.5) / 4 / fps
    const fr = st.frameAt(t)
    const o = { at: R + '.' + q }
    for (const k of Object.keys(fr)) if (k !== 'list') o[k] = fr[k]
    o.card = fr.list.filter((x) => /^(result|go)/.test(x.id))
    o.n = fr.list.length
    rows.push(JSON.stringify(o))
  }
}
fs.writeFileSync(process.argv[3], rows.join('\n'))
console.log('rows', rows.length, 'finished', st.finished)
await close()
