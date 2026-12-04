import fs from 'node:fs'
const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const L = await logic()
const st = await L.load('/src/stage/stage.ts')
const pages = (await L.load('/src/pages/index.ts')).pages
const stage = new st.Stage({ mode: 'film', flow: st.filmFlow('pinball'), pages, driver: new st.ScriptDriver(), film: st.filmOptions('pinball') })
const out = {}
for (const f of process.argv.slice(4).map(Number)) {
  stage.advance((f - 4758) * 4 - stage.step)
  out[f] = { page: JSON.parse(JSON.stringify(stage.page.save())), cursor: JSON.parse(JSON.stringify(stage.cursor.save())) }
}
fs.writeFileSync(process.argv[3], JSON.stringify(out))
await L.close()
