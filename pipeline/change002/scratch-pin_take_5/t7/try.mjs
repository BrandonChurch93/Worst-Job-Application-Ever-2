// SCRATCH: a take against the take as it stands (names, frames) and against the highway's drawn things between two names.
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { model, off } from './model.mjs'
const M = await model()
const base = JSON.parse(readFileSync('/home/user/workspace/film/out/t6/v8/take.json', 'utf8'))
const fr = (t) => Math.ceil(t * 60 - 1e-6)
const placeAt = (take, t) => {
  let leg = take.legs[0]
  for (const x of take.legs) if (x.t <= t + 1e-12) leg = x
  if (leg.k !== 'free') return null
  const u = t - leg.t
  const a = leg.acc ?? [0, 0]
  let z = leg.z
  if (leg.fall) z -= 0.5 * leg.fall * u * u
  return [leg.p[0] + leg.v[0] * u + 0.5 * a[0] * u * u, leg.p[1] + leg.v[1] * u + 0.5 * a[1] * u * u, z]
}
for (const file of process.argv.slice(2)) {
  const raw = readFileSync(file)
  const take = JSON.parse(raw)
  const when = (n) => take.names.find((x) => x.name === n).t
  const moved = take.names.filter((x) => { const b = base.names.find((y) => y.name === x.name); return !b || fr(b.t) !== fr(x.t) }).map((x) => x.name + ' ' + fr(x.t))
  const gone = base.names.filter((y) => !take.names.some((x) => x.name === y.name)).map((x) => x.name)
  console.log('==', file, 'length', take.length, 'sha256', createHash('sha256').update(raw).digest('hex').slice(0, 16), 'names off their frame:', moved.join(', ') || 'none', 'gone:', gone.join(', ') || 'none')
  console.log('   true frames: try2Pass', (when('try2Pass') * 60).toFixed(3), 'edge2', (when('edge2') * 60).toFixed(3), 'streetLand', (when('streetLand') * 60).toFixed(3), 'slingCrack', (when('slingCrack') * 60).toFixed(3), 'wireHop', (when('wireHop') * 60).toFixed(3), 'houseMouth', (when('houseMouth') * 60).toFixed(3), 'houseSlam', (when('houseSlam') * 60).toFixed(3))
  for (const [a, b] of [['edge2', 'slingCrack'], ['slingCrack', 'houseSlam']]) {
    const best = new Map()
    const [t0, t1] = [when(a), when(b)]
    for (let i = 0; i <= 2400; i++) {
      const t = t0 + ((t1 - t0) * i) / 2400
      const p = placeAt(take, t)
      if (!p) continue
      for (const r of M.rods) { const d = off([p[0], p[1], p[2] + 0.5], r) - r.r; if (d < 0.6 && (!best.has(r.name) || d < best.get(r.name).d)) best.set(r.name, { d, f: t * 60 }) }
    }
    console.log('   ' + a + ' to ' + b + ', his middle to the skin of what is nearer than 0.6:', [...best.entries()].sort((x, y) => x[1].d - y[1].d).map(([n, v]) => n + ' ' + v.d.toFixed(2) + ' (frame ' + v.f.toFixed(1) + ')').join('; ') || 'nothing')
  }
  // which frames' places move, and by how much
  let from = null, to = null, most = 0
  for (let n = 0; n <= Math.min(take.length, base.length); n++) {
    const p = placeAt(take, n / 60), q = placeAt(base, n / 60)
    if (!p || !q) continue
    const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
    if (d > 1e-4) { if (from === null) from = n; to = n; most = Math.max(most, d) }
  }
  console.log('   places moved on frames', from, 'to', to, 'by at most', most.toFixed(3), 'of a ball')
}
