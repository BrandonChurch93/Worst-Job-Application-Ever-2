import fs from 'node:fs'
const root = process.argv[2]
const out = process.argv[3]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const s = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const rows = []
let frames = 0
while (frames < 4000 && !s.finished) {
  s.advance(4)
  frames++
  const saved = s.save()
  rows.push(JSON.stringify(saved.page.s.pfx ?? null))
}
fs.writeFileSync(out, rows.join('\n'))
console.log('frames', frames)
await close()
