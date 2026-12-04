// node pipeline/change002/pinball-state.mjs --from S --to S [--keys a,b]: replays the film's run of step 3 and prints, for every step between the two film seconds, the clear ball and the machine's own numbers, one line of JSON a step.
import { args, config } from '../../tools/lib/paths.mjs'
import { logic } from '../../tools/lib/logic.mjs'

const a = args()
const c = config()
const hz = c.sim.stepHz
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const from = Math.round(Number(a.from ?? 0) * hz)
const to = Math.round(Number(a.to ?? 1) * hz)
let n = 0
while (!stage.finished && n <= to) {
  stage.advance(1)
  n++
  if (stage.page.id !== 'step3' || n < from) continue
  const x = stage.page.save()
  const b = x.m.balls[0]
  console.log(JSON.stringify({ step: n, film: n / hz, t: x.s.t, ball: b, score: x.m.score, cool: x.m.cool, steps: x.m.steps, pageScore: [x.s.score, x.s.scoreAt, x.s.scoreWas], fx: (x.s.fx ?? []).slice(-7) }))
}
await close()
