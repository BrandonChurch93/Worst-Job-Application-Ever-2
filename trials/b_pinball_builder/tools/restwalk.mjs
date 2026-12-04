import fs from 'node:fs'
const root = process.argv[2], from = +process.argv[3], to = +process.argv[4], out = process.argv[5]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config, sourceFrame } = await load('/src/config.ts')
const { setFilmFrame } = await load('/src/boss/film/cues.ts')
let start = 0
for (const u of config.film.units) { if (u.id === 'pinball') break; start += u.seconds }
const unit = config.film.units.find((u) => u.id === 'pinball')
console.log('pinball starts played', Math.round(start * 60), 'seconds', unit.seconds, 'ends played', Math.round((start + unit.seconds) * 60))
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const rows = []
let shown = false
for (let p = from; p <= to; p++) {
  const w = p + 199
  setFilmFrame(sourceFrame(w, true))
  let fr
  try { fr = st.frameAt(w / 60 - start) } catch (e) { rows.push(JSON.stringify({ p, error: String(e).slice(0, 120) })); break }
  const c = fr.cursor
  if (!shown && c) { console.log('cursor keys', Object.keys(c), JSON.stringify(c).slice(0, 700)); shown = true }
  const ball = fr.list.find((s) => s.id === 'ball.clear')
  rows.push(JSON.stringify({ p, src: sourceFrame(w, true), spent: c?.spent ?? null, trudge: c?.trudge ?? null, x: c?.x, y: c?.y, pose: c?.pose ?? c?.state ?? null, ball: ball ? [ball.x, ball.y, ball.v] : null, card: fr.list.filter((s) => /result|card|continue/i.test(s.id)).map((s) => s.id).slice(0, 6) }))
}
fs.writeFileSync(out, rows.join('\n'))
await close()
