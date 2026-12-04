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
const td = [-Math.cos(25 / deg), Math.sin(25 / deg)]
for (let A = A0; A <= A1 + 1e-9; A += As) {
  let h = S.fly(P0, [Math.cos(A / deg) * 36, Math.sin(A / deg) * 36], 2, 0, 1, null)
  let T = 0
  const row = [A]
  if (h && h.th.kind === 'target') { T += h.T; row.push(h.th.id.replace('street.', ''), f2(T * 60)); const v = mir(h); row.push('out', f2(Math.atan2(v[1], v[0]) * deg)); h = S.fly(h.p, v, 2, 0, 1, h.th) }
  if (!h || h.th.id !== 'street.sling.right') { console.log(row.join(' '), 'then', h ? h.th.id : 'none'); continue }
  T += h.T
  const yWire = 42.65 + 0.1 * ((0) / 7.55)
  row.push('sling at', h.p.map(f2).join(','), 'fr', f2(T * 60), 'into', f2(Math.acos(-(h.v[0] * h.n[0] + h.v[1] * h.n[1]) / Math.hypot(...h.v)) * deg))
  const n0 = Math.atan2(h.n[1], h.n[0]) * deg
  const outs = []
  for (let d = D0; d <= D1 + 1e-9; d += Ds) {
    const b = (n0 + d) / deg
    const h2 = S.fly(h.p, [Math.cos(b) * 36, Math.sin(b) * 36], 2, 0, 1, h.th)
    if (!h2 || h2.th.id !== 'street.top') { outs.push(d + ':' + (h2 ? h2.th.id.replace('street.', '') : 'none')); continue }
    const xSpin = h.p[0] + (Math.cos(b) * 36) * ((40.75 - h.p[1]) / (Math.sin(b) * 36))
    const h3 = S.fly(h2.p, mir(h2), 2, 0, 1, h2.th)
    if (!h3) { outs.push(d + ':top>none'); continue }
    const sp = Math.hypot(...h3.v)
    outs.push(d + ':top ' + f2(h2.p[0]) + ' +' + f2(h2.T * 60) + ' spinX ' + f2(xSpin) + ' > ' + h3.th.id.replace('street.', '') + ' ' + h3.p.map(f2).join(',') + ' +' + f2(h3.T * 60) + ' dir ' + f2(Math.atan2(h3.v[1], h3.v[0]) * deg) + ' toTip ' + f2((h3.v[0] * td[0] + h3.v[1] * td[1]) / sp) + ' sp ' + f2(sp) + ' total ' + f2((T + h2.T + h3.T) * 60))
  }
  console.log(row.join(' ') + '\n   ' + outs.join('\n   '))
}
await server.close()
