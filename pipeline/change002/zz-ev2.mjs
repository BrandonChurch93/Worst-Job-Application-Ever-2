import fs from 'node:fs'
import { args } from '../../tools/lib/paths.mjs'
import { logic } from '../../tools/lib/logic.mjs'
const a = args()
const { load, close } = await logic()
const { Stage, filmFlow, filmOptions, ScriptDriver } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const s = new Stage({ mode: 'film', flow: filmFlow('step2').map((f) => (f.closes !== undefined ? { ...f, closes: 24.9 } : f)), pages, driver: new ScriptDriver(), film: filmOptions('step2') })
s.advance((4758 - 3264) * 4)
await close()
fs.writeFileSync(String(a.out), JSON.stringify(s.events.map((e) => [e.name, e.step])))
