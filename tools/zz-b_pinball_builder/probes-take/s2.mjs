import { createServer } from 'vite'
import path from 'node:path'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
const root = path.resolve('.')
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const g = 8, R = 0.5, fps = 60, deg = 180 / Math.PI
const S = makeSim(L, g, R, fps, () => 25)
const len = (a) => Math.hypot(a[0], a[1])
const f2 = (v) => Math.round(v * 100) / 100
const dirOf = (a) => [Math.cos(a / deg), Math.sin(a / deg)]
const ang = (v) => f2(Math.atan2(v[1], v[0]) * deg)
// forward: from p with direction angle a and speed, chain passive bounces, print until a kicker is hit
export const run = (p, a, speed, tier = 1, max = 6) => {
  let v = dirOf(a).map((x) => x * speed)
  let skip = null
  let T = 0
  const out = []
  for (let i = 0; i < max; i++) {
    const h = S.fly(p, v, tier, 0, 2, skip)
    if (!h) { out.push('nothing'); break }
    T += h.T
    const into = (h.v[0] * h.n[0] + h.v[1] * h.n[1])
    out.push(`${h.th.id}(${h.th.kind}) at ${h.p.map(f2)} +${f2(h.T * 60)}f n ${ang(h.n)} v ${ang(h.v)} into ${f2(-into / len(h.v))}`)
    if (h.th.kind === 'cup' || h.th.kind === 'sling') return { out, h, T }
    v = [h.v[0] - 2 * into * h.n[0], h.v[1] - 2 * into * h.n[1]]
    p = h.p
    skip = h.th
  }
  return { out, T }
}
const args = process.argv.slice(2).map(Number)
if (args.length >= 4) {
  const [x, y, a0, a1, speed = 32.4, step = 5] = args
  for (let a = a0; a <= a1; a += step) console.log(a, run([x, y], a, speed).out.join(' | '))
}
await server.close()
