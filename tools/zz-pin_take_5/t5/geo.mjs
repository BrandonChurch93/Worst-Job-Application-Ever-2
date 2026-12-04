import { createServer } from 'vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const f = (v) => Math.round(v * 1000) / 1000
console.log('TIER_Y', L.TIER_Y.map(f), 'TH', L.TH, 'W', L.W, 'APRON_Y', f(L.APRON_Y), 'LAST_Y', f(L.LAST_Y), 'SCREEN', f(L.SCREEN), 'MARQUEE_H', L.MARQUEE_H)
console.log('floorZ', [0, 1, 2].map((k) => f(L.floorZ(k))))
console.log('FLIP', L.FLIP, 'REACH', f(L.FLIP_REACH), 'FLIP_END_V', f(L.FLIP_END_V))
console.log('SPIRAL', L.SPIRAL, 'TOP', f(L.SPIRAL_TOP), 'HIGHWAY_TOP', f(L.HIGHWAY_TOP))
for (const id of ['highway', 'spiral', 'drain', 'chute.corporate', 'chute.office', 'lift.street', 'lift.office']) { const r = L.railOf(id); console.log(id, 'len', f(L.railLength(r)), 'out', r.out, JSON.stringify(r.points.map((p) => p.map(f))).slice(0, 1500)) }
const t = L.table
console.log('hq', JSON.stringify(t.models.find((m) => m.id === 'corporate.hq')))
console.log('holds', JSON.stringify(t.holds.filter((h) => /corporate|outlet|street.gate/.test(h.id))))
console.log('flippers', JSON.stringify(t.flippers))
console.log('openings', JSON.stringify(t.openings.filter((o) => /lobby|flipper.gap|exit|chute/.test(o.id)).map((o) => [o.id, o.a.map(f), o.b.map(f)])))
console.log('corp segs', JSON.stringify(t.segs.filter((s) => s.tier === 0).map((s) => [s.id, s.a.map(f), s.b.map(f)])))
console.log('posts corp', JSON.stringify(t.posts.filter((s) => s.tier === 0).map((s) => [s.id, s.c.map(f), s.r])))
console.log('OUTLET', L.OUTLET, 'PORT', L.PORT)
await server.close()
