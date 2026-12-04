import { config } from './lib/paths.mjs'
import { logic } from './lib/logic.mjs'
import { stageOf } from './lib/film-simcache.mjs'
const cfg = config(); const site = await logic()
const S = await site.load('/src/stage/stage.ts'); const { pages } = await site.load('/src/pages/index.ts')
let first = 0
for (const u of cfg.film.units) { if (u.id === 'pinball') break; first += Math.round(u.seconds * cfg.film.fps) }
const st = stageOf(S, pages, 'pinball'); const seen = new Map(); const fireSeen = new Map()
for (let f = 6500; f <= 7020; f++) { st.seek((f - first) / cfg.film.fps); const fr = st.frameAt((f - first) / cfg.film.fps)
  for (const s of fr.list) { if ((s.id.startsWith('pinfx.roof.') || s.id.startsWith('pinfx.works.')) && s.v && !seen.has(s.id)) seen.set(s.id, f); if (s.id.startsWith('pinfx.fire.') && s.v && s.v[0] > 0 && !fireSeen.has(s.id)) fireSeen.set(s.id, f) } }
console.log('roofs', JSON.stringify([...seen])); console.log('fires', JSON.stringify([...fireSeen]))
await site.close()
