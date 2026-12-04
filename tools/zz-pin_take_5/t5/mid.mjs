// MEASURE: everything of the layout that lies near the midline x 10, by board.
import { createServer } from 'vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const f = (v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v)
const t = L.table
console.log(Object.keys(t))
const nearX = (x) => x > 7.5 && x < 12.5
for (const tier of [2, 1, 0]) {
  console.log('--- tier', tier)
  for (const s of t.segs) if (s.tier === tier && (nearX(s.a[0]) || nearX(s.b[0]) || (s.a[0] < 10 && s.b[0] > 10) || (s.b[0] < 10 && s.a[0] > 10))) console.log('seg', s.id, s.a.map(f), s.b.map(f))
  for (const o of t.openings) if ((o.tier === undefined || o.tier === tier) && L.tierAt((o.a[1] + o.b[1]) / 2) === tier) console.log('opening', o.id, o.a.map(f), o.b.map(f), JSON.stringify(o).slice(0, 200))
  for (const s of t.posts) if (s.tier === tier && nearX(s.c[0])) console.log('post', s.id, s.c.map(f), s.r)
  for (const m of t.models) if (m.tier === tier) console.log('model', m.id, 'solid', m.solid, JSON.stringify(m.box?.map(f)), 'h', m.h, m.solid ? JSON.stringify(L.solids(m).map((q) => q.map(f))) : '')
  for (const m of t.bumpers) if (m.tier === tier) console.log('cup', m.id, m.c.map(f), m.r)
  for (const m of t.targets) if (m.tier === tier) console.log('target', m.id, m.kind, m.box.map(f))
  for (const s of t.slings) if (s.tier === tier) console.log('sling', s.id, s.side, s.a.map(f), s.b.map(f), s.c.map(f))
  for (const h of t.holds) if (h.tier === tier) console.log('hold', h.id, h.kind, h.c.map(f), h.r, JSON.stringify(h).slice(0, 160))
  for (const fl of t.flippers) if (fl.tier === tier) console.log('flipper', fl.id, fl.index, fl.side, fl.pivot.map(f))
}
for (const r of t.rails) console.log('rail', r.id, 'len', f(L.railLength(r)), 'speed', r.speed, 'out', r.out, JSON.stringify(r.points.map((p) => p.map(f))).slice(0, 400))
console.log('FLIP', L.FLIP, f(L.FLIP_REACH))
await server.close()
