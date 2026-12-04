import { createServer } from 'vite'
import path from 'node:path'
import * as THREE from 'three'
const root = '/tmp/p1'
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const Z = await server.ssrLoadModule('/src/table/real/zone.ts')
const T = await server.ssrLoadModule('/src/scenes/pinball/kit/path.ts')
const BALL = L.BALL
const TRACK = { wire: 4.3, under: 36, underUp: 10.06, side: 58.15, sideUp: 40, hoop: 3.7, hoopR: 60.4, centre: 48, every: 160, bead: 6, stop: 50 }
const z = Z.zone('street')
const turnOf = L.table.openings.find((o) => o.id === 'street.spiral.turn')
const CLEARANCE = Math.hypot(turnOf.b[0] - turnOf.a[0], turnOf.b[1] - turnOf.a[1]) * BALL
const KEEP = ['street.police.foot', 'street.inlane.right', 'street.outlane.right']
const clearOf = (x, y) => { let best = Infinity; for (const o of L.table.openings.filter((q) => KEEP.includes(q.id))) { const a = Z.localBalls(z, o.a[0], o.a[1]); const b = Z.localBalls(z, o.b[0], o.b[1]); const dx = b[0] - a[0]; const dy = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); best = Math.min(best, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t)) } return best }
const pts = L.railOf('highway').points.map((p) => new THREE.Vector3(...Z.localBalls(z, p[0], p[1], p[2])))
const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
const len = curve.getLength(); const n = Math.max(2, Math.round(len / 16)); const frames = []
const zUp = new THREE.Vector3(0, 0, 1)
for (let i = 0; i <= n; i++) { const u = i / n; const at = curve.getPointAt(u); const along = curve.getTangentAt(u).normalize(); const side = new THREE.Vector3().crossVectors(along, zUp).normalize(); const up = new THREE.Vector3().crossVectors(side, along).normalize(); frames.push({ at: at.toArray(), side: side.toArray(), up: up.toArray(), along: along.toArray(), s: u * len }) }
const put = (f, across, up, along = 0) => [0, 1, 2].map((k) => f.at[k] + f.side[k] * across + f.up[k] * up + f.along[k] * along)
const e = frames[frames.length - 1]; const total = e.s; const count = Math.floor((total - 90) / TRACK.every); const first = 70 + (total - 90 - count * TRACK.every) / 2
const toBalls = (p) => [(p[0] + 960) / BALL, (z.top + z.height / 2 - p[1]) / BALL, p[2] / BALL]
const legs = []
for (let k = 0; k <= count; k++) {
  const want = first + k * TRACK.every
  const f = frames.reduce((best, x) => (Math.abs(x.s - want) < Math.abs(best.s - want) ? x : best))
  const low = put(f, 0, TRACK.centre - TRACK.hoopR)
  const stand = [-1, 1].every((side) => { const p = put(f, side * (TRACK.under + 20), 0); return clearOf(p[0], p[1]) > CLEARANCE + 16 })
  if (!(low[2] > 16 && stand)) { console.log('hoop', k, 'no trestle', 'low', low[2].toFixed(1), 'stand', stand); continue }
  const tops = [-1, 1].map((side) => put(f, side * TRACK.under, TRACK.underUp - TRACK.wire * 0.6))
  const tall = Math.min(tops[0][2], tops[1][2]); const spread = Math.min(20, tall * 0.1); const r = tall > 240 ? 4.8 : tall > 96 ? 4.5 : TRACK.wire + 0.3
  console.log('hoop', k, 'rail middle balls', toBalls(f.at).map((v) => v.toFixed(3)).join(','), 'under wires at height', ((tops[0][2] + TRACK.wire * 0.6) / BALL).toFixed(3), 'side wires at', (put(f, TRACK.side, TRACK.sideUp)[2] / BALL).toFixed(3), 'hoop top at', (put(f, 0, TRACK.centre + TRACK.hoopR)[2] / BALL).toFixed(3)); tops.forEach((p, i) => legs.push({ hoop: k, i, foot: [p[0] + f.side[0] * (i * 2 - 1) * spread, p[1] + f.side[1] * (i * 2 - 1) * spread, 2.4], top: p, r }))
}

console.log('BALL', BALL, 'legs', legs.length)
for (const g of legs) console.log('leg hoop', g.hoop, g.i, 'foot balls', toBalls(g.foot).map((v) => v.toFixed(3)).join(','), 'top balls', toBalls(g.top).map((v) => v.toFixed(3)).join(','), 'r balls', (g.r / BALL).toFixed(3))
const segD = (p, a, b) => { const d = [0, 1, 2].map((k) => b[k] - a[k]); const u = Math.max(0, Math.min(1, [0, 1, 2].reduce((s, k) => s + (p[k] - a[k]) * d[k], 0) / d.reduce((s, v) => s + v * v, 0))); return Math.hypot(...[0, 1, 2].map((k) => p[k] - a[k] - d[k] * u)) }
const fz = L.floorZ(2)
const N = T.takeLength
const worst = new Map()
for (let m = 0; m < N * 8; m++) {
  const nn = m / 8; const b = T.ballAt(nn)
  if (L.tierAt(b.y) !== 2) continue
  const c = [b.x, b.y, b.z - fz + 0.5]
  for (const g of legs) {
    const d = segD(c, toBalls(g.foot), toBalls(g.top)) - g.r / BALL - 0.5
    const key = g.hoop + '.' + g.i
    if (d < 0.25 && (!worst.has(key) || d < worst.get(key).d)) worst.set(key, { d, n: nn, st: b.st, c })
    const plate = Math.hypot(c[0] - toBalls(g.foot)[0], c[1] - toBalls(g.foot)[1])
    if (b.st === 'roll' && Math.abs(b.z - fz) < 0.2 && plate < 14 / BALL + 0.05) { const k2 = 'plate ' + key; if (!worst.has(k2) || plate < worst.get(k2).d) worst.set(k2, { d: plate, n: nn, st: b.st, c }) }
  }
}
for (const [k, v] of worst) console.log(k, 'gap balls', v.d.toFixed(3), 'at n', v.n, v.st, 'his middle', v.c.map((x) => x.toFixed(3)).join(','))
await server.close()
