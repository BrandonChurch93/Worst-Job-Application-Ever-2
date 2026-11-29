// node pipeline/change002/step2-film-states.mjs --out /tmp/states.json [--against /tmp/other.json]
// The film of step 2 (24.9 s, film frames 3264 to 4757) stepped in Node, no browser: at every step of the stage a hash of the arrow's pose, of the page's draw list and of the events so far.
// With `--against` the film frames whose steps differ from another tree's file are told, as runs of frames. A frame's picture is drawn from the steps of its own sixtieth, so a frame with no step that differs is the same picture.
import crypto from 'node:crypto'
import fs from 'node:fs'
import { args } from '../../tools/lib/paths.mjs'
import { logic } from '../../tools/lib/logic.mjs'

const a = args()
const FIRST = 3264
const LAST = 4757
const LONG = 24.9
const { load, close } = await logic()
const { Stage, filmFlow, filmOptions, ScriptDriver } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { stepHz } = await load('/src/config.ts')
const s = new Stage({ mode: 'film', flow: filmFlow('step2').map((f) => (f.closes !== undefined ? { ...f, closes: LONG } : f)), pages, driver: new ScriptDriver(), film: filmOptions('step2') })
const steps = []
const poses = {}
const end = Math.round(((LAST + 1 - FIRST) / 60) * stepHz)
for (let i = 0; i < end; i++) {
  if (i > 0) s.advance(1)
  const list = []
  s.page.draw(list)
  const pose = s.cursor.pose()
  steps.push(crypto.createHash('sha1').update(JSON.stringify({ pose, list, events: s.events.length, last: s.events.at(-1) ?? null })).digest('hex').slice(0, 16))
  if ((i * 60) % stepHz === 0) poses[FIRST + (i * 60) / stepHz] = { x: pose.x, y: pose.y, z: pose.z, lean: pose.lean, spin: pose.spin, scale: pose.scale, squash: pose.squash, damage: pose.damage, taken: s.cursor.taken }
}
await close()
if (a.out) fs.writeFileSync(String(a.out), JSON.stringify({ stepHz, steps, poses }))
console.log(`steps ${steps.length} at ${stepHz} a second`)
if (a.against) {
  const other = JSON.parse(fs.readFileSync(String(a.against), 'utf8'))
  const per = stepHz / 60
  const changed = []
  for (let f = FIRST; f <= LAST; f++) {
    let same = true
    for (let j = 0; j < per; j++) if (steps[(f - FIRST) * per + j] !== other.steps[(f - FIRST) * per + j]) same = false
    if (!same) changed.push(f)
  }
  const runs = []
  for (const f of changed) {
    const r = runs.at(-1)
    if (r && r[1] === f - 1) r[1] = f
    else runs.push([f, f])
  }
  console.log(`frames that differ: ${changed.length} of ${LAST - FIRST + 1}; runs ${runs.map((r) => (r[0] === r[1] ? r[0] : `${r[0]} to ${r[1]}`)).join(', ') || 'none'}`)
}
process.exit(0)
