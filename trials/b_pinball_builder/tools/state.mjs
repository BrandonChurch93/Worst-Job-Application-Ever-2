import { writeFileSync } from 'node:fs'
const root = process.argv[2]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const at = Number(process.argv[3])
while (!stage.finished && stage.time < at) stage.advance(1)
const p = stage.page.save()
writeFileSync(process.argv[4], JSON.stringify(p, null, 1))
console.log(stage.time, Object.keys(p).join(' '))
await close()
