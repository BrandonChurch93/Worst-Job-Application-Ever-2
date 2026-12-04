import fs from 'node:fs'
import crypto from 'node:crypto'
const root = process.argv[2]; const out = process.argv[3]; const A = Number(process.argv[4] ?? 4758); const B = Number(process.argv[5] ?? 7277)
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const lines = []
let shapes = 0
for (let f = A; f <= B; f++) {
  const t = (f - 4758) / 60
  const fr = st.frameAt(t)
  const cam = st.page.camera('film', st.pageTimeAt(t))
  shapes += fr.list.length
  lines.push(f + ' ' + crypto.createHash('sha1').update(JSON.stringify(fr)).digest('hex') + ' ' + crypto.createHash('sha1').update(JSON.stringify(cam)).digest('hex') + ' ' + fr.list.length)
}
lines.push('events ' + crypto.createHash('sha1').update(JSON.stringify(st.events)).digest('hex') + ' ' + st.events.length)
fs.writeFileSync(out, lines.join('\n') + '\n')
console.log('frames', A, B, 'shapes', shapes, 'events', st.events.length, 'steps', st.step)
await close()
