import { createServer } from 'vite'
import path from 'node:path'
import { readFileSync } from 'node:fs'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
const root = path.resolve('.')
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const g = 8, R = 0.5, fps = 60, deg = 180 / Math.PI
const S = makeSim(L, g, R, fps, () => 25)
const len = (a) => Math.hypot(a[0], a[1])
const f2 = (v) => Math.round(v * 100) / 100
const ang = (v) => Math.atan2(v[1], v[0]) * deg
const kicker = (th) => th.kind === 'cup' || th.kind === 'sling'
// one kick: from p at angle a (absolute degrees) with speed; passive mirror bounces until a kicker
const leg = (p, a, speed, skip, tier = 1, max = 4) => {
  let v = [Math.cos(a / deg) * speed, Math.sin(a / deg) * speed]
  let T = 0
  const via = []
  for (let i = 0; i <= max; i++) {
    const h = S.fly(p, v, tier, 0, 1.5, skip)
    if (!h) return { via, T, lost: true }
    T += h.T
    if (kicker(h.th)) return { via, T, h }
    const into = h.v[0] * h.n[0] + h.v[1] * h.n[1]
    via.push(h.th.id.replace('office.', '') + '@' + f2(T * 60))
    v = [h.v[0] - 2 * into * h.n[0], h.v[1] - 2 * into * h.n[1]]
    p = h.p
    skip = h.th
  }
  return { via, T, lost: true }
}
const spec = JSON.parse(readFileSync(process.argv[2], 'utf8'))
let st = { p: spec.p, n: spec.n, th: S.thing(1, spec.th) }
let T = 0
for (const [off, speed] of spec.kicks) {
  const a = ang(st.n) + off
  const r = leg(st.p, a, speed, st.th)
  if (r.lost) { console.log('LOST at kick', off); break }
  T += r.T
  console.log(`kick ${off} -> ${r.via.join(' ')} ${r.h.th.id} at ${r.h.p.map(f2)} n ${f2(ang(r.h.n))} +${f2(r.T * 60)}f total ${f2(T * 60)} vin ${f2(len(r.h.v))}`)
  st = { p: r.h.p, n: r.h.n, th: r.h.th }
}
const cone = +(process.argv[3] ?? 80), step = +(process.argv[4] ?? 2), speed = +(process.argv[5] ?? 32.4)
console.log('STATE', st.th.id, st.p.map(f2), 'n', f2(ang(st.n)))
for (let off = -cone; off <= cone; off += step) {
  const r = leg(st.p, ang(st.n) + off, speed, st.th)
  console.log(String(off).padStart(4), r.lost ? 'lost ' + r.via.join(' ') : `${r.via.join(' ')} => ${r.h.th.id.replace('office.', '')} ${r.h.p.map(f2)} n ${f2(ang(r.h.n))} ${f2(r.T * 60)}f`)
}
await server.close()
