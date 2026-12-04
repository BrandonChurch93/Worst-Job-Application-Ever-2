import crypto from 'node:crypto'
import fs from 'node:fs'
const root = process.argv[2]
const from = +process.argv[3]
const to = +process.argv[4]
const out = process.argv[5]
const { logic } = await import(root + '/tools/lib/logic.mjs')
const { load, close } = await logic()
const { Stage, ScriptDriver, filmFlow, filmOptions } = await load('/src/stage/stage.ts')
const { pages } = await load('/src/pages/index.ts')
const { config, sourceFrame } = await load('/src/config.ts')
const { setFilmFrame } = await load('/src/boss/film/cues.ts')
let start = 0
for (const u of config.film.units) { if (u.id === 'pinball') break; start += u.seconds }
const st = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
const h = (v) => crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0, 8)
const rows = []
setFilmFrame(sourceFrame(from, true))
for (let p = from; p <= to; p++) {
  setFilmFrame(sourceFrame(p, true))
  let fr
  try { fr = st.frameAt(p / 60 - start) } catch (e) { rows.push(JSON.stringify({ p, error: String(e).slice(0, 80) })); break }
  const ids = {}
  let fire = 0, bursts = 0, hero = null, first = 0, strikes = 0
  for (const s of fr.list) {
    ids[s.id] = h(s)
    if (s.id === 'pinfx.fire.0') fire = s.v?.[0] ?? 0
    if (s.id === 'fx.hero') hero = s.v
    if (s.id.startsWith('fx.') && s.id !== 'fx.hero' && s.v && s.v.length >= 4) { strikes++; if (Math.round(s.v[2]) === 3) bursts++ }
  }
  rows.push(JSON.stringify({ p, src: sourceFrame(p, true), fire, bursts, strikes, hero3: hero ? hero[3] : null, n: fr.list.length, rest: h([fr.camera, fr.cursor]), ids }))
}
fs.writeFileSync(out, rows.join('\n'))
console.log('start', start, 'rows', rows.length)
await close()
