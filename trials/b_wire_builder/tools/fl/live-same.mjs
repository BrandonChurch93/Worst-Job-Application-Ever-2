// node pipeline/change002/pinball-live-same.mjs [--seconds S]: plays the live site's step 3 with each bot and prints, for each, one number made of every event and of what is drawn on every fourth step. Run in two trees: the same line from both means the live site's step 3 is the same in both.
import crypto from 'node:crypto'
import path from "node:path"
const root = process.cwd()
const { args, config } = await import(path.join(root, "tools/lib/paths.mjs"))
const { logic } = await import(path.join(root, "tools/lib/logic.mjs"))

const a = args()
const c = config()
const hz = c.sim.stepHz
const seconds = Number(a.seconds ?? 75)
const every = Math.round(hz / c.film.fps)
const { load, close } = await logic()
const { Stage } = await load('/src/stage/stage.ts')
const { BotDriver } = await load('/src/stage/bots.ts')
const { pages } = await load('/src/pages/index.ts')
const out = []
for (const bot of ['keen', 'clumsy', 'random', 'skipper']) {
  for (const seed of [c.seed, c.seed + 1]) {
    const stage = new Stage({ mode: 'live', flow: [{ page: 'step3' }, { page: 'step4' }], pages, driver: new BotDriver(bot, seed), seed })
    const h = crypto.createHash('sha256')
    let n = 0
    while (!stage.finished && stage.page.id === 'step3' && stage.time < seconds) {
      stage.advance(every)
      h.update(JSON.stringify(stage.frameAt(stage.time)))
      n += 1
    }
    h.update(JSON.stringify(stage.events))
    out.push(`${bot} ${seed}: ${n} frames, ${stage.events.length} events, ${h.digest('hex').slice(0, 16)}`)
  }
}
const all = crypto.createHash('sha256').update(out.join('\n')).digest('hex').slice(0, 16)
for (const l of out) console.log(l)
console.log(`the live site's step 3, ${out.length} visits: ${all}`)
await close()
process.exit(0)
