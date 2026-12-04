import { logic } from '../../tools/lib/logic.mjs'
const { load, close } = await logic()
const { Stage, liveFlow } = await load('/src/stage/stage.ts')
const { BotDriver } = await load('/src/stage/bots.ts')
const { pages } = await load('/src/pages/index.ts')
const { config, stepHz } = await load('/src/config.ts')
const PER = Math.round(stepHz / 60)
const s = new Stage({ mode: 'live', flow: liveFlow(), pages, driver: new BotDriver('keen', config.seed), seed: config.seed })
let n = 0, seam = -1, prev = ''
const out = []
while (n < 400 * stepHz) {
  n += PER
  const f = s.frameAt(n / stepHz)
  const b = s.cursor.pose()
  if (prev === 'step1' && s.page.unit !== 'step1' && seam < 0) seam = n
  prev = s.page.unit
  if (seam > 0 || (s.page.unit === 'step1' && s.turning)) out.push([n, s.page.unit, s.turning ? 'T' : '-', f.turn.toFixed(3), 'c', f.cursor.x.toFixed(1), f.cursor.y.toFixed(1), f.cursor.z.toFixed(2), f.cursor.rides === true ? 'r' : '.', 'b', b.x.toFixed(1), b.y.toFixed(1), b.z.toFixed(2), 'hand', s.cursor.hand, 'hold', s.brought?.hold].join(' '))
  if (seam > 0 && n > seam + 160) break
}
console.log('seam', seam)
const i = out.findIndex((l) => Number(l.split(' ')[0]) >= seam)
console.log(out.slice(Math.max(0, i - 6), i + 40).join('\n'))
await close(); process.exit(0)
