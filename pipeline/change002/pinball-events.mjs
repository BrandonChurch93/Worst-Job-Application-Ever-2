// node pipeline/change002/pinball-events.mjs [--check]: replays the film's run of step 3 and writes the list of the scene's events, src/pages/step3/film-events.json, for the helpers that build on them. --check writes nothing and exits 1 when the file is not what the run gives.
import fs from 'node:fs'
import path from 'node:path'
import { args, config, root } from '../../tools/lib/paths.mjs'
import { logic } from '../../tools/lib/logic.mjs'
import { filmPlan } from '../../tools/lib/film-plan.mjs'

const a = args()
const c = config()
const hz = c.sim.stepHz
const fps = c.film.fps
const unit = filmPlan(c).units.find((u) => u.id === 'pinball')
const frames = unit.last - unit.first + 1
const file = path.join(root, 'src/pages/step3/film-events.json')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { tierAt, TIER_Y, APRON_Y, MID, TH } = await load('/src/table/layout.ts')
const { FINALE_EVENTS } = await load('/src/pages/step3/finale.ts')
const { HIT_EVENT } = await load('/src/pages/step3/pace.ts')
const { HEARD } = await load('/src/pages/step3/hits.ts')
const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const per = Math.round(hz / fps)
const round = (v) => Math.round(v * 100) / 100
const tierOf = (y) => tierAt(Math.max(TIER_Y[0], Math.min(APRON_Y - 0.01, y)))
const NAMES = { 'frenzy-on': 'frenzy-start', 'frenzy-hold': 'frenzy-held', 'frenzy-off': 'frenzy-end', 'scoop-kick': 'firehouse-kick', plunger: 'launch' }
const LEFT_OUT = ['loot', 'flasher', 'flipper', 'ball-drop', 'step', 'sling', 'bumper', 'drop-target', 'spinner']
const clear = []
const lives = []
const was = []
let n = 0
while (!stage.finished && n < frames) {
  stage.advance(per)
  if (stage.page.id === 'step3') {
    const balls = stage.page.save().m.balls
    const b = balls[0]
    clear[n] = b && b.mode !== 'none' ? { x: round(b.x), y: round(b.y), tier: b.tier } : null
    balls.forEach((k, i) => {
      if (i === 0) return
      const on = k.mode !== 'none'
      if (on && !was[i]) lives.push({ n, kind: 'ball-launch', ball: i, x: round(k.x), y: round(k.y), tier: k.tier })
      if (!on && was[i]) lives.push({ n, kind: 'ball-gone', ball: i, x: was[i].x, y: was[i].y, tier: was[i].tier })
      was[i] = on ? { x: round(k.x), y: round(k.y), tier: k.tier } : null
    })
  }
  n += 1
}
const rows = []
for (const e of stage.events) {
  if (e.page !== 'step3') continue
  const at = Math.floor(e.step / per)
  const parts = e.name.split(':')
  if (parts[0] === HIT_EVENT) rows.push({ n: at, step: e.step, kind: 'strike', id: parts[2], ball: Number(parts[1]), hard: Number(parts[3]), loot: Number(parts[4]), x: round(e.x), y: round(e.y), tier: tierOf(e.y) })
  else if (parts[0] === 'strike' || parts[0] === HEARD.word || LEFT_OUT.includes(e.name)) continue
  else rows.push({ n: at, step: e.step, kind: NAMES[e.name] ?? e.name, event: e.name, ball: 0, ...(e.name === FINALE_EVENTS.dark ? { x: round(MID), y: round(TIER_Y[2] + TH / 2), tier: 2 } : clear[at] ?? clear[at - 1] ?? {}) })
}
for (const l of lives) rows.push({ ...l, step: l.n * per })
rows.sort((p, q) => p.step - q.step)
const events = rows.map(({ n: at, step, ...rest }) => ({ frame: unit.first + at, second: Math.round((step / hz) * 1000) / 1000, ...rest }))
const about = [
  'The events of the pinball scene in the film, written by pipeline/change002/pinball-events.mjs from a run of the scene. Do not edit by hand: it is written again whenever a route or a time moves.',
  'frame: the film frame (the scene is frames ' + unit.first + ' to ' + (unit.first + frames - 1) + ', ' + fps + ' a second). second: seconds of the scene.',
  'kind: strike (a ball struck a thing: id is the thing in the layout, hard 1 soft, 2 hard, 3 in a frenzy, loot 0 none, 1 coins, 2 paper), frenzy-start, frenzy-held, frenzy-end, ball-launch and ball-gone (an extra ball, by its number), firehouse-take and firehouse-kick (under the sign), riot-blackout (the first dark frame of the riot\'s blackout, placed at the middle of the Street tier), flipper-save (the bat\'s save that ends the riot), last-shot (the ball leaves the top wall for the drain), launch, and the scene\'s other events under their own names. event: the name the scene itself gives the event, where it has one.',
  'ball: 0 is the clear ball with the arrow, 1 and up the steel balls. x, y: the place on the table in balls, as src/table/layout.ts gives every place (times BALL for page pixels); for a strike the place struck, for the others where the ball was. tier: 0 Corporate, 1 Office, 2 Street.'
]
const text = `{\n  "about": ${JSON.stringify(about)},\n  "first": ${unit.first},\n  "frames": ${frames},\n  "fps": ${fps},\n  "events": [\n${events.map((e) => '    ' + JSON.stringify(e)).join(',\n')}\n  ]\n}\n`
const kinds = {}
for (const e of events) kinds[e.kind] = (kinds[e.kind] ?? 0) + 1
if (a.check) {
  const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === text
  console.log(`film-events.json ${same ? 'is what the run gives' : 'is NOT what the run gives'}: ${events.length} events`)
  await close()
  process.exit(same ? 0 : 1)
}
fs.writeFileSync(file, text)
console.log(`wrote src/pages/step3/film-events.json: ${events.length} events; ${Object.entries(kinds).map(([k, v]) => `${k} ${v}`).join(', ')}`)
await close()
