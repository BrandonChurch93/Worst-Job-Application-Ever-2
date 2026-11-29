// node pipeline/change002/g13-film-scroll.mjs
// The scroll of the film's careers page, in page px, at the first frame of each caption phrase said over it (the kept list's frames).
import { at, config, readJson } from '../../tools/lib/paths.mjs'
import { logic } from '../../tools/lib/logic.mjs'
const c = config()
const { load, close } = await logic()
const { Stage, ScriptDriver, wholeFilmFlow } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const kept = readJson(at('pipeline', 'change002', 'shell-film-captions.json'))
const stage = new Stage({ mode: 'film', flow: wholeFilmFlow(), pages, driver: new ScriptDriver(), film: { arrive: false, leave: false } })
const careers = kept.captions.filter((x) => x.page === 'marketing')
stage.advance(Math.round((Math.max(...careers.map((x) => x.last)) / kept.fps + 1) * c.sim.stepHz))
for (const x of careers) {
  const f = stage.frameAt(x.first / kept.fps)
  const g = stage.frameAt(x.last / kept.fps)
  console.log(x.key, x.phrase, JSON.stringify(x.words), 'frames', x.first, x.last, 'scroll at first', f.scroll, 'at last', g.scroll, 'turn', JSON.stringify(f.turn ?? null).slice(0, 80), 'lowerEdgeY', x.lowerEdgeY)
}
await close()
