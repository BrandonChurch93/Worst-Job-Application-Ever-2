import { writeFileSync } from 'node:fs'
const root = '/home/user/workspace/wjae'
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const want = process.argv.slice(3).map(Number)
const out = {}
for (const f of want) { st.seek((f - 4758) / 60); const sv = st.save(); out[f] = { cursor: sv.cursor, was: sv.page.s.was, roll: sv.page.s.roll } }
writeFileSync(process.argv[2], JSON.stringify(out))
await close()
