import { createServer } from 'vite'
import path from 'node:path'
import { writeFileSync } from 'node:fs'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
const root = path.resolve('.')
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const g = 8, R = 0.5, fps = 60, deg = 180 / Math.PI
const S = makeSim(L, g, R, fps, () => 25, 16)
const f2 = (v) => Math.round(v * 100) / 100
const P0 = [5.05, 42.05]
const maxBlows = +process.argv[2]
const coneK = +process.argv[3], stepK = +process.argv[4]
const tipDir = { 'street.flipper.right': [-Math.cos(25 / deg), Math.sin(25 / deg)], 'street.flipper.left': [Math.cos(25 / deg), Math.sin(25 / deg)] }
const found = []
let flies = 0
const go = (p, v, skip, chain, T) => {
  flies++
  const h = S.fly(p, v, 2, 0, 0.8, skip)
  if (!h) return
  const sp = Math.hypot(...h.v)
  const into = -(h.v[0] * h.n[0] + h.v[1] * h.n[1]) / sp
  const here = [...chain, [h.th.id, h.p.map(f2), f2((T + h.T) * 60), f2(Math.atan2(h.v[1], h.v[0]) * deg), f2(Math.acos(Math.min(1, into)) * deg)]]
  if (h.th.kind === 'flipper') {
    const d = tipDir[h.th.id]
    found.push({ on: h.th.id, toTip: f2((h.v[0] * d[0] + h.v[1] * d[1]) / sp), chain: here })
    return
  }
  if (chain.length >= maxBlows) return
  if (h.p[1] > 47.6) return
  if (h.th.kind === 'sling') {
    const n0 = Math.atan2(h.n[1], h.n[0]) * deg
    for (let a = -coneK; a <= coneK; a += stepK) {
      const b = (n0 + a) / deg
      go(h.p, [Math.cos(b) * 36, Math.sin(b) * 36], h.th, [...here.slice(0, -1), [...here[here.length - 1], 'kick off square ' + a]], T + h.T)
    }
    return
  }
  const k = 2 * (h.v[0] * h.n[0] + h.v[1] * h.n[1])
  go(h.p, [h.v[0] - k * h.n[0], h.v[1] - k * h.n[1]], h.th, here, T + h.T)
}
for (let a = 10; a <= 170; a += 1) go(P0, [Math.cos(a / deg) * 36, Math.sin(a / deg) * 36], null, [['kick deg', a]], 0)
writeFileSync('out/ps/k4-out.json', JSON.stringify(found))
console.log('flies', flies, 'landings on a flipper', found.length)
const R_ = found.filter((f) => f.on === 'street.flipper.right')
console.log('on the right flipper', R_.length, 'toward its tip at 0.8 or more', R_.filter((f) => f.toTip >= 0.8).length, 'at 0.5 or more', R_.filter((f) => f.toTip >= 0.5).length, 'best', Math.max(...R_.map((f) => f.toTip)))
const best = R_.sort((a, b) => b.toTip - a.toTip).slice(0, 6)
for (const b of best) console.log(JSON.stringify(b))
const ids = (f) => f.chain.slice(1, -1).map((c) => c[0].replace('street.', '')).join(' > ')
const kinds = {}
for (const f of R_) { const k = ids(f); kinds[k] = kinds[k] ?? { n: 0, best: -9 }; kinds[k].n++; kinds[k].best = Math.max(kinds[k].best, f.toTip) }
console.log(Object.entries(kinds).sort((a, b) => b[1].best - a[1].best).slice(0, 40).map(([k, v]) => v.n + ' x ' + v.best + '  ' + k).join('\n'))
await server.close()
