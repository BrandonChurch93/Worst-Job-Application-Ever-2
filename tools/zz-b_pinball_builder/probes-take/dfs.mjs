import { createServer } from 'vite'
import path from 'node:path'
import { readFileSync, writeFileSync } from 'node:fs'
import { makeSim } from '../../pipeline/change002/pinball-sim.mjs'
const root = path.resolve('.')
const server = await createServer({ root, configFile: root + '/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const L = await server.ssrLoadModule('/src/table/layout.ts')
const g = 8, R = 0.5, fps = 60, deg = 180 / Math.PI
const S = makeSim(L, g, R, fps, () => 25, 64)
const len = (a) => Math.hypot(a[0], a[1])
const f2 = (v) => Math.round(v * 100) / 100
const ang = (v) => Math.atan2(v[1], v[0]) * deg
const kicker = (th) => th.kind === 'cup' || th.kind === 'sling'
const spec = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const okVia = new Set(spec.via)
const trap = spec.trap
const leg = (p, a, speed, skip, maxRic) => {
  let v = [Math.cos(a / deg) * speed, Math.sin(a / deg) * speed]
  let T = 0
  const via = []
  for (let i = 0; i <= maxRic; i++) {
    const h = S.fly(p, v, 1, 0, 0.6, skip)
    if (!h) return null
    // the scoop's hole and the flippers' end
    for (let k = 0; k <= 8; k++) {
      const u = (h.T * k) / 8
      const q = [p[0] + v[0] * u, p[1] + v[1] * u + 0.5 * g * u * u]
      if (len([q[0] - trap[0], q[1] - trap[1]]) < trap[2] || q[1] > spec.low) return null
    }
    T += h.T
    if (kicker(h.th)) return { via, T, h }
    if (!okVia.has(h.th.id)) return null
    const into = h.v[0] * h.n[0] + h.v[1] * h.n[1]
    if (-into / len(h.v) < spec.graze) return null
    via.push([h.th.id, T])
    v = [h.v[0] - 2 * into * h.n[0], h.v[1] - 2 * into * h.n[1]]
    p = h.p
    skip = h.th
  }
  return null
}
const offs = []
for (let o = 0; o <= spec.cone; o += spec.step) { offs.push(o); if (o) offs.push(-o) }
let nodes = 0
const cap = spec.cap ?? 60000
const best = { depth: -1 }
const go = (st, depth, trail) => {
  if (depth === spec.levels.length) return trail
  if (nodes > cap) return null
  const lv = spec.levels[depth]
  const order = lv.pin ? lv.pin : offs
  const found = []
  for (const off of order) {
    const r = leg(st.p, ang(st.n) + off, lv.speed, st.th, lv.ric[1])
    nodes++
    if (!r) continue
    const fr = r.T * 60
    if (fr < lv.gap[0] || fr > lv.gap[1] || r.via.length < lv.ric[0]) continue
    if (lv.to && !lv.to.includes(r.h.th.id)) continue
    if (lv.not && lv.not.includes(r.h.th.id)) continue
    if (r.h.th === st.th && !lv.same) continue
    if (lv.ymin && r.h.p[1] < lv.ymin) continue
    if (lv.boxes && !lv.boxes.some((b) => r.h.p[0] >= b[0] && r.h.p[0] <= b[2] && r.h.p[1] >= b[1] && r.h.p[1] <= b[3])) continue
    const into = -(r.h.v[0] * r.h.n[0] + r.h.v[1] * r.h.n[1]) / len(r.h.v)
    if (into < spec.graze) continue
    found.push({ off, r, fr, score: Math.abs(fr - lv.want) })
  }
  found.sort((a, b) => a.score - b.score)
  if (depth > best.depth) { best.depth = depth; console.log('depth', depth, 'options', found.length, 'nodes', nodes, trail.map((x) => x.off + ':' + x.to + ':' + f2(x.fr)).join(' ')) }
  for (const f of found.slice(0, spec.width)) {
    const step = { off: f.off, speed: lv.speed, to: f.r.h.th.id.replace('office.', ''), at: f.r.h.p.map(f2), fr: f.fr, via: f.r.via.map((x) => x[0].replace('office.', '')) }
    const out = go({ p: f.r.h.p, n: f.r.h.n, th: f.r.h.th }, depth + 1, [...trail, step])
    if (out) return out
  }
  return null
}
const t0 = process.hrtime.bigint()
const res = go({ p: spec.p, n: spec.n, th: S.thing(1, spec.th) }, 0, [])
console.log('nodes', nodes, 'seconds', Number(process.hrtime.bigint() - t0) / 1e9)
if (res) { let T = 0; for (const s of res) { T += s.fr; console.log(String(s.off).padStart(4), s.speed, (s.via.join('+') || '-').padEnd(28), s.to.padEnd(12), s.at.join(','), f2(s.fr), 'total', f2(T)) } writeFileSync(process.argv[3] ?? 'out/ps/dfs-out.json', JSON.stringify(res.map((s) => [s.off, s.speed]))) } else console.log('NONE')
await server.close()
