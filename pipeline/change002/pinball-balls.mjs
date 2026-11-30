// node pipeline/change002/pinball-balls.mjs [--from S] [--to S] [--out FILE]: every ball's place on every step of the film between two film seconds, with the strikes of each, as JSON for a plot of the paths.
import { writeFileSync } from 'node:fs'
import { args, config } from '../../tools/lib/paths.mjs'
import { logic } from '../../tools/lib/logic.mjs'

const a = args()
const hz = config().sim.stepHz
const from = Number(a.from ?? 24)
const to = Number(a.to ?? 32)
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { HIT_EVENT } = await load('/src/pages/step3/pace.ts')
const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const steps = []
while (!stage.finished && stage.time < to) {
  stage.advance(1)
  if (stage.page.id !== 'step3' || stage.time < from) continue
  const p = stage.page.save()
  steps.push({ t: stage.time, flip: p.m.flip, b: p.m.balls.map((b) => (b.mode === 'none' ? null : [Math.round(b.x * 1000) / 1000, Math.round(b.y * 1000) / 1000, b.mode, b.tier, Math.round(Math.hypot(b.vx, b.vy) * 10) / 10])) })
}
const hits = stage.events.filter((e) => e.name.startsWith(`${HIT_EVENT}:`) && e.step / hz >= from && e.step / hz < to).map((e) => ({ t: e.step / hz, ball: Number(e.name.split(':')[1]), id: e.name.split(':')[2], x: e.x, y: e.y }))
writeFileSync(String(a.out ?? '/tmp/balls.json'), JSON.stringify({ steps, hits }))
const per = {}
for (const h of hits) per[h.ball] = (per[h.ball] ?? 0) + 1
console.log(`steps ${steps.length}; strikes by ball: ${Object.entries(per).map(([k, v]) => `${k}:${v}`).join(' ')}; in all ${hits.length}`)
for (const h of hits) console.log(`${h.t.toFixed(3)} ball ${h.ball} ${h.id} at ${h.x.toFixed(2)} ${h.y.toFixed(2)}`)
await close()
