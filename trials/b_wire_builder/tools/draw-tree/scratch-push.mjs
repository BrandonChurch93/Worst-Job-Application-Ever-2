// scratch, never committed
import { logic } from './tools/lib/logic.mjs'
const { load, close } = await logic()
const { ScriptDriver, Stage, wholeFilmFlow } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config, stepHz, filmStart, filmSeconds, VACUUM_CUT, sourceFrame } = await load('/src/config.ts')
const { setFilmFrame } = await load('/src/boss/film/cues.ts')
const fps = config.film.fps
const per = stepHz / fps
const start = Math.round(filmStart('pinball') * fps)
console.log('film frames', Math.round(filmSeconds() * fps), 'pinball starts at played frame', start, 'vacuumCut', JSON.stringify(VACUUM_CUT))
const stage = new Stage({ mode: 'film', flow: wholeFilmFlow(), pages, driver: new ScriptDriver(), film: { arrive: false, leave: false } })
setFilmFrame(sourceFrame(start, true))
stage.advance(start * per - stage.step)
let port = null
const rows = []
for (let f = start; f < start + 217; f++) {
  setFilmFrame(sourceFrame(f + 1, true))
  const before = stage.events.length
  stage.advance(per)
  const ev = stage.events.slice(before)
  for (const e of ev) if (e.name === 'vacuum-on') port = { x: e.x, y: e.y }
  const c = stage.cursor.save()
  rows.push({ f: f + 1, page: stage.page.id, x: c.x, y: c.y, ev: ev.map((e) => e.name).join(',') })
}
console.log('port', JSON.stringify(port))
for (const r of rows) console.log(r.f, r.page, r.x.toFixed(1), r.y.toFixed(1), port ? Math.hypot(r.x - port.x, r.y - port.y).toFixed(1) : '-', r.ev)
await close(); process.exit(0)
