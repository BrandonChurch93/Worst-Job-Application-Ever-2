// MEASURE: along the wire (highway) and the coil (spiral): his heading against the bearing to HQ's door, and his climb angle.
import { createServer } from 'vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const deg = 180 / Math.PI
const door = L.holdOf('corporate.revolving').c
const lobby = [10, L.TIER_Y[0] + 4.85]
const f = (v) => Math.round(v * 100) / 100
for (const id of ['highway', 'spiral']) {
  const r = L.railOf(id)
  let s = 0
  let best = null
  for (let i = 1; i < r.points.length; i++) {
    const a = r.points[i - 1], b = r.points[i]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    const head = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    const to = [door[0] - a[0], door[1] - a[1]]
    const flat = Math.hypot(to[0], to[1])
    const off = Math.acos((head[0] * to[0] + head[1] * to[1]) / flat) * deg
    const elev = Math.atan2(b[2] - a[2], d) * deg
    const row = { id, i, s: f(s), at: a.map(f), offHQ: f(off), elev: f(elev), flat: f(flat) }
    if (id === 'highway' || off < 30) console.log(JSON.stringify(row))
    s += d
  }
}
// range of a thrown ball: speed v, pull G, landing dz higher than the start: the farthest flat reach
const reach = (v, G, dz) => { const q = v * v * v * v - G * (G * 0 + 2 * dz * v * v); return (v / G) * Math.sqrt(Math.max(0, v * v - 2 * G * dz)) }
for (const G of [363, 99, 69]) console.log('pull', G, 'at 36 balls a second the farthest reach on the level', f(reach(36, G, 0)), 'landing 1 higher', f(reach(36, G, 1)), 'speed needed for 14.65 flat and 1 up', f(Math.sqrt(G * (1 + Math.hypot(1, 14.65)))), 'for 19.7 flat and 2 up', f(Math.sqrt(G * (2 + Math.hypot(2, 19.7)))), 'highest straight-up climb at 36', f(36 * 36 / (2 * G)), 'speed straight up needed for 4 balls', f(Math.sqrt(2 * G * 4)))
await server.close()
