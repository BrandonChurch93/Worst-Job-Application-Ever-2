// scratch, never committed
import { logic } from './tools/lib/logic.mjs'
const { load, close } = await logic()
const { ScriptDriver, Stage, wholeFilmFlow } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config, stepHz } = await load('/src/config.ts')
const { careersOpening } = await load('/src/pages/marketing/index.ts')
const { careersLayout } = await load('/src/pages/marketing/layout.ts').catch(() => ({}))
const S = await load('/src/pages/marketing/script.ts')
const per = stepHz / config.film.fps
const { marks, plan } = careersOpening()
console.log('PRESS_AT', S.PRESS_AT, 'total', S.OPENING.total, 'press', JSON.stringify(marks.press), 'end', plan.end, 'draft', JSON.stringify(marks.draft))
console.log('legs', JSON.stringify(plan.legs.map((l) => [l.t0, l.t1])), 'holds', JSON.stringify(plan.holds.map((h) => [h.t0, h.t1])))
const stage = new Stage({ mode: 'film', flow: wholeFilmFlow(), pages, driver: new ScriptDriver(), film: { arrive: false, leave: false } })
const want = new Set(process.argv[2].split(',').map(Number))
const last = Math.max(...want)
for (let f = 0; f <= last; f++) {
  if (want.has(f)) {
    const c = stage.cursor.save()
    const pose = stage.cursor.pose ? stage.cursor.pose() : null; if (process.argv[3]) console.log(f, "spin", c.spin.toFixed(3), "lean", c.lean.toFixed(3), "v", Math.hypot(c.vx, c.vy).toFixed(0), "z", c.z.toFixed(1), "stride", c.stride.toFixed(2), "reaction", c.reaction)
    const sc = stage.page.scroll()
    console.log(f, (f / 60).toFixed(3), 'x', c.x.toFixed(1), 'y', (c.y - sc).toFixed(1), 'scroll', sc.toFixed(0), pose ? `angle ${(pose.angle ?? 0).toFixed(3)} lean ${(pose.lean ?? 0).toFixed(3)} squash ${(pose.squash ?? 0).toFixed(3)} act ${pose.act} react ${pose.reaction} look ${JSON.stringify(pose.look ?? null)}` : JSON.stringify(Object.keys(c)))
  }
  stage.advance(per)
}
console.log(JSON.stringify(stage.events.filter((e) => e.step <= (last + 1) * per).map((e) => [e.name, Math.floor(e.step / per), Math.round(e.x), Math.round(e.y)])))
await close(); process.exit(0)
