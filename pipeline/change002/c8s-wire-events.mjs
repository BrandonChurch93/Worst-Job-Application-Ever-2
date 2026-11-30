// The events of the boss scene as the real film has them, run in node: the film frame is named to the scene at every frame, as the film's render does, so that the directed path of the arrow is the one run.
//   node pipeline/change002/c8s-wire-events.mjs [--plain]   (--plain: the frame is not named, the path the page had before the film's direction)
import fs from 'node:fs'
import { logic } from '../../tools/lib/logic.mjs'
import { at } from '../../tools/lib/paths.mjs'
const plain = process.argv.includes('--plain')
const L = await logic()
try {
  const st = await L.load('/src/stage/stage.ts')
  const cfg = await L.load('/src/config.ts')
  const cues = await L.load('/src/boss/film/cues.ts')
  const pages = (await L.load('/src/pages/index.ts')).pages
  const unit = 'boss'
  const stage = new st.Stage({ mode: 'film', flow: st.filmFlow(unit), pages, driver: new st.ScriptDriver(), film: st.filmOptions(unit) })
  const seconds = cfg.config.film.units.find((u) => u.id === unit).seconds
  const fps = cfg.config.film.fps
  const first = Math.round(cfg.unitStart(unit) * fps)
  const per = cfg.stepHz / fps
  const gags = []
  for (let f = 0; f < Math.round(seconds * fps); f++) {
    if (!plain) cues.setFilmFrame(first + f)
    stage.advance(per)
    const g = stage.page.gag()
    if (!gags.length || gags[gags.length - 1][1] !== g) gags.push([first + f + 1, g])
  }
  cues.setFilmFrame(null)
  const rows = stage.events.map((e) => `${(first + (e.step / cfg.stepHz) * fps).toFixed(2)}\t${e.step}\t${e.name}\t${e.x.toFixed(0)},${e.y.toFixed(0)}${e.hitsCursor ? '\thits' : ''}`)
  fs.mkdirSync(at('out', 'work', 'c8s-wire'), { recursive: true })
  fs.writeFileSync(at('out', 'work', 'c8s-wire', plain ? 'events-plain.txt' : 'events.txt'), rows.join('\n') + '\n')
  const names = {}
  for (const e of stage.events) names[e.name] = (names[e.name] ?? 0) + 1
  console.log(`events: ${stage.events.length} in ${seconds} s from film frame ${first}; finished ${stage.finished}`)
  console.log(`gags: ${gags.map((g) => `${g[0]} ${g[1]}`).join(', ')}`)
  console.log(`names: ${Object.entries(names).map(([k, v]) => `${k} ${v}`).join(', ')}`)
  for (const n of ['checkbox', 'button-crack', 'unfold', 'boss-formed', 'boss-turn', 'boss-music', 'power-up', 'power-down', 'boss-gone', 'finish-walk', 'button-down', 'finish-kneel', 'finish-fist', 'finish-press', 'button-press', 'page-turn']) {
    const e = stage.events.find((x) => x.name === n)
    console.log(`  ${n}: ${e ? `film frame ${(first + (e.step / cfg.stepHz) * fps).toFixed(2)}, step ${e.step}` : 'not sent'}`)
  }
} finally { await L.close() }
