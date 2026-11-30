// node pipeline/change002/pinball-path.mjs [--from S] [--to S] [--out FILE]: the clear ball's place on every step of the film between two film seconds, with the strikes, as JSON for a plot of its path.
import { writeFileSync } from 'node:fs'
import { args, config } from '../../tools/lib/paths.mjs'
import { logic } from '../../tools/lib/logic.mjs'

const a = args()
const hz = config().sim.stepHz
const from = Number(a.from ?? 20.19)
const to = Number(a.to ?? 22.56)
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const steps = []
while (!stage.finished && stage.time < to) {
  stage.advance(1)
  if (stage.page.id !== 'step3' || stage.time < from) continue
  const p = stage.page.save()
  const b = p.m.balls[0]
  steps.push({ t: stage.time, x: b.x, y: b.y, vx: b.vx, vy: b.vy, mode: b.mode, home: p.s.join ? p.s.join.home : -1, score: p.s.score, down: p.m.down.filter(Boolean).length })
}
const events = stage.events.map((e) => ({ t: e.step / hz, name: e.name })).filter((e) => e.t >= from && e.t < to && e.name.startsWith('strike:'))
writeFileSync(String(a.out ?? '/tmp/path.json'), JSON.stringify({ steps, events }))
let jump = 0
for (let i = 1; i < steps.length; i++) jump = Math.max(jump, Math.hypot(steps[i].x - steps[i - 1].x, steps[i].y - steps[i - 1].y))
const names = {}
for (const e of events) names[e.name] = (names[e.name] ?? 0) + 1
console.log(`steps ${steps.length}; farthest the ball moved in one step: ${jump.toFixed(3)} balls; score at the end ${steps[steps.length - 1].score}; last leg kind (1 from a strike, 2 turned in flight): ${Math.max(...steps.map((s) => s.home))}`)
console.log(Object.entries(names).map(([k, v]) => `${k.slice(7)} x${v}`).join(', '))
await close()
