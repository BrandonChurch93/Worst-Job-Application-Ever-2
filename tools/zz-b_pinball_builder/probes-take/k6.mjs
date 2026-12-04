import { createServer } from 'vite'
import path from 'node:path'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
const root = path.resolve('.')
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const g = 8, R = 0.5, fps = 60, deg = 180 / Math.PI
const S = makeSim(L, g, R, fps, () => 25, 64)
const f2 = (v) => Math.round(v * 100) / 100
const P0 = [5.05, 42.05]
const [A0, A1, As, D0, D1, Ds] = process.argv.slice(2).map(Number)
const mir = (h) => { const k = 2 * (h.v[0] * h.n[0] + h.v[1] * h.n[1]); return [h.v[0] - k * h.n[0], h.v[1] - k * h.n[1]] }
const F = L.table.flippers.find((f) => f.id === 'street.flipper.right')
const d0 = [-Math.cos(25 / deg), Math.sin(25 / deg)]
const rows = []
for (let A = A0; A <= A1 + 1e-9; A += As) {
  let h = S.fly(P0, [Math.cos(A / deg) * 36, Math.sin(A / deg) * 36], 2, 0, 1, null)
  let T = 0
  let first = 'none'
  if (h && h.th.kind === 'target') { first = h.th.id; T += h.T; h = S.fly(h.p, mir(h), 2, 0, 1, h.th) }
  if (!h || h.th.id !== 'street.sling.right') continue
  T += h.T
  const n0 = Math.atan2(h.n[1], h.n[0]) * deg
  const into = Math.acos(-(h.v[0] * h.n[0] + h.v[1] * h.n[1]) / Math.hypot(...h.v)) * deg
  for (let d = D0; d <= D1 + 1e-9; d += Ds) {
    const b = (n0 + d) / deg
    const h2 = S.fly(h.p, [Math.cos(b) * 36, Math.sin(b) * 36], 2, 0, 1, h.th)
    if (!h2 || h2.th.id !== 'street.top') continue
    const h3 = S.fly(h2.p, mir(h2), 2, 0, 1, h2.th)
    if (!h3 || h3.th.id !== F.id) continue
    const s0 = (h3.p[0] - F.pivot[0]) * d0[0] + (h3.p[1] - F.pivot[1]) * d0[1]
    const va = h3.v[0] * d0[0] + h3.v[1] * d0[1]
    rows.push({ A: f2(A), first: first.replace('street.', ''), d: f2(d), slingT: f2(T * 60), into: f2(into), up: f2(n0 + d), topX: f2(h2.p[0]), topT: f2((T + h2.T) * 60), land: h3.p.map(f2).join(','), landT: f2((T + h2.T + h3.T) * 60), s0: f2(s0), va: f2(va), film: f2(((2.38 - s0) / va) * 600) })
  }
}
rows.sort((a, b) => b.film - a.film)
for (const r of rows.slice(0, Number(process.env.TOP ?? 25))) console.log(JSON.stringify(r))
console.log(rows.length)
await server.close()
