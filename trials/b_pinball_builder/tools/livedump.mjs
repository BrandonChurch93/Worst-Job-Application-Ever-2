import crypto from 'node:crypto'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
const lib = (p) => import(pathToFileURL(process.cwd() + '/tools/lib/' + p).href)
const { args, config } = await lib('paths.mjs')
const { logic } = await lib('logic.mjs')
const a = args()
const c = config()
const every = Math.round(c.sim.stepHz / c.film.fps)
const { load, close } = await logic()
const { Stage } = await load('/src/stage/stage.ts')
const { BotDriver } = await load('/src/stage/bots.ts')
const { pages } = await load('/src/pages/index.ts')
const stage = new Stage({ mode: 'live', flow: [{ page: 'step3' }, { page: 'step4' }], pages, driver: new BotDriver(a.bot ?? 'skipper', c.seed), seed: c.seed })
const h = (v) => crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 10)
const lines = []
let n = 0
const full = Number(a.full ?? -1)
while (!stage.finished && stage.page.id === 'step3' && stage.time < 75) {
  stage.advance(every)
  const f = stage.frameAt(stage.time)
  for (const k of Object.keys(f)) {
    const v = f[k]
    if (Array.isArray(v)) v.forEach((e, i) => lines.push(`${n} ${k}[${i}] ${e?.id ?? ''} ${e?.kind ?? ''} ${h(e)}`))
    else lines.push(`${n} ${k} ${h(v)}`)
  }
  if (n === full) fs.writeFileSync(a.out + '.frame.json', JSON.stringify(f, null, 1))
  n += 1
}
lines.push('events ' + h(stage.events))
fs.writeFileSync(a.out, lines.join('\n'))
fs.writeFileSync(a.out + '.events.json', JSON.stringify(stage.events, null, 1))
console.log(n, lines.length)
await close()
