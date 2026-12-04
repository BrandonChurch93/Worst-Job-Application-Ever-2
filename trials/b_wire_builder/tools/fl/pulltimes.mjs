// scratch, never committed
import path from 'node:path'
const root = process.cwd()
const { args, config } = await import(path.join(root, 'tools/lib/paths.mjs'))
const { logic } = await import(path.join(root, 'tools/lib/logic.mjs'))
const a = args()
const c = config()
const hz = c.sim.stepHz
const every = Math.round(hz / c.film.fps)
const { load, close } = await logic()
const { Stage } = await load('/src/stage/stage.ts')
const { BotDriver } = await load('/src/stage/bots.ts')
const { pages } = await load('/src/pages/index.ts')
const bot = String(a.bot ?? 'keen')
const seed = Number(a.seed ?? c.seed)
const stage = new Stage({ mode: 'live', flow: [{ page: 'step3' }, { page: 'step4' }], pages, driver: new BotDriver(bot, seed), seed })
let last = ''
console.log('bot', bot, 'seed', seed, 'hz', hz, 'every', every)
while (!stage.finished && stage.page.id === 'step3' && stage.time < Number(a.seconds ?? 30)) {
  stage.advance(every)
  const f = stage.frameAt(stage.time)
  const d = f.list.find((x) => x.id === 'loader.draw')
  const v = d ? d.v.map((n) => Number(n.toFixed(3))) : null
  const key = v ? `${v.length}:${v[0] > 0 ? 1 : 0}:${v.length > 1 && v[1] > 0 ? Math.floor(v[1] * 20) : 0}` : 'none'
  if (key !== last) { console.log(stage.time.toFixed(3), JSON.stringify(v)); last = key }
}
await close()
process.exit(0)
