import { createServer } from 'vite'
import path from 'node:path'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
const root = path.resolve('.')
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const g = 8, R = 0.5, fps = 60, deg = 180 / Math.PI
const S = makeSim(L, g, R, fps, () => 25, 32)
const f2 = (v) => Math.round(v * 100) / 100
const ang = (v) => f2(Math.atan2(v[1], v[0]) * deg)
const P0 = [5.05, 42.05]
const mode = process.argv[2]
if (mode === 'kick') {
  let last = ''
  for (let a = 0; a <= 180; a += 1) {
    const v = [Math.cos(a / deg) * 36, Math.sin(a / deg) * 36]
    const h = S.fly(P0, v, 2, 0, 1.2, null)
    const s = h ? h.th.id : 'none'
    if (s !== last) console.log(a, s, h ? [h.p.map(f2), 'frames', f2(h.T * 60), 'square', ang(h.n), 'into deg', f2(Math.acos(-(h.v[0] * h.n[0] + h.v[1] * h.n[1]) / Math.hypot(...h.v)) * deg)] : '')
    last = s
  }
}
if (mode === 'from') {
  const p = [+process.argv[3], +process.argv[4]]
  const a0 = +process.argv[5], a1 = +process.argv[6], sp = +(process.argv[7] ?? 36)
  const skip = process.argv[8] ? S.thing(2, process.argv[8]) : null
  let last = ''
  for (let a = a0; a <= a1; a += 1) {
    const v = [Math.cos(a / deg) * sp, Math.sin(a / deg) * sp]
    const h = S.fly(p, v, 2, 0, 1.2, skip)
    const s = h ? h.th.id : 'none'
    if (s !== last) console.log(a, s, h ? [h.p.map(f2), 'frames', f2(h.T * 60), 'square', ang(h.n), 'into deg', f2(Math.acos(-(h.v[0] * h.n[0] + h.v[1] * h.n[1]) / Math.hypot(...h.v)) * deg), 'mirror out', ang([h.v[0] - 2 * (h.v[0] * h.n[0] + h.v[1] * h.n[1]) * h.n[0], h.v[1] - 2 * (h.v[0] * h.n[0] + h.v[1] * h.n[1]) * h.n[1]])] : '')
    last = s
  }
}
await server.close()
