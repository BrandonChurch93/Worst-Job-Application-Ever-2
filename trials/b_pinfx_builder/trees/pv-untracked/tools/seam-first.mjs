// Which of the two meshes of a zone would be made first in one run of the pinball unit: the ball fires' or the roofs'.
import { config } from './lib/paths.mjs'
import { logic } from './lib/logic.mjs'
import { stageOf } from './lib/film-simcache.mjs'
const cfg = config(); const site = await logic()
const S = await site.load('/src/stage/stage.ts'); const { pages } = await site.load('/src/pages/index.ts')
const { zoneAt } = await site.load('/src/table/draw.ts'); const { zones } = await site.load('/src/table/real/zone.ts')
const tiers = zones.filter((z) => z.tier >= 0)
const home = (y) => { const id = zoneAt(y); if (tiers.some((z) => z.id === id)) return id; return (y < tiers[0].top ? tiers[0] : tiers[tiers.length - 1]).id }
let first = 0, len = 0
for (const u of cfg.film.units) { if (u.id === 'pinball') { len = Math.round(u.seconds * cfg.film.fps); break } first += Math.round(u.seconds * cfg.film.fps) }
const st = stageOf(S, pages, 'pinball'); const fire = new Map(), roof = new Map(), both = new Map()
const from = Number(process.argv[2] ?? first)
for (let f = from; f < first + len; f++) { st.seek((f - first) / cfg.film.fps); const fr = st.frameAt((f - first) / cfg.film.fps)
  const here = new Map()
  for (const s of fr.list) {
    if (!s.v) continue
    if (s.id.startsWith('pinfx.fire.') && s.v.length >= 305 && (s.v[0] > 0 || s.v[4] > 0)) { const z = home(s.y); if (!fire.has(z)) fire.set(z, f); here.set(z, (here.get(z) || 0) | 1) }
    if (s.id.startsWith('pinfx.roof.') && s.v.length >= 9 && s.v[0] > 0) { const z = home(s.y); if (!roof.has(z)) roof.set(z, f); here.set(z, (here.get(z) || 0) | 2) }
  }
  for (const [z, m] of here) if (m === 3) { const b = both.get(z) || [f, f, 0]; b[1] = f; b[2]++; both.set(z, b) }
}
console.log('unit first', first, 'frames', len, 'run from', from)
for (const z of tiers) console.log(z.id, 'tier', z.tier, 'first ball fire', fire.get(z.id) ?? '-', 'first roof', roof.get(z.id) ?? '-', 'both on', JSON.stringify(both.get(z.id) ?? null))
await site.close()
