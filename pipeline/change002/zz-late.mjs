import fs from 'node:fs'
import { args } from '../../tools/lib/paths.mjs'
import { logic } from '../../tools/lib/logic.mjs'
const a = args()
const { load, close } = await logic()
const { Stage, filmFlow, filmOptions, ScriptDriver } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const s = new Stage({ mode: 'film', flow: filmFlow('step2').map((f) => (f.closes !== undefined ? { ...f, closes: 24.9 } : f)), pages, driver: new ScriptDriver(), film: filmOptions('step2') })
const out = {}
for (const f of [4300, 4500, 4757]) {
  s.advance((f - 3264) * 4 - s.step)
  const list = []
  s.page.draw(list)
  out[f] = { pose: s.cursor.pose(), list, events: s.events.length, last: s.events.at(-1) ?? null }
}
await close()
fs.writeFileSync(String(a.out), JSON.stringify(out))
