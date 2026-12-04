// SCRATCH: the take's pipe frames against the middle line of the drawn tube (src/table/real/frame/loader.ts: drainPoints and line(true), in balls).
import { readFileSync } from 'node:fs'
const csv = readFileSync(process.argv[2], 'utf8').trim().split('\n').slice(1).map((l) => l.split(','))
const P2 = [10, 51.9, 0.5], P3 = [293 / 96, 52.6, 0.5], P4 = [293 / 96, 55.375, 0.1]
const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, k) => a.map((v) => v * k), len = (a) => Math.hypot(...a)
const r = Math.min(1.1, len(sub(P2, P3)) * 0.45, len(sub(P4, P3)) * 0.45)
const p0 = add(P3, mul(sub(P2, P3), r / len(sub(P2, P3)))), p1 = add(P3, mul(sub(P4, P3), r / len(sub(P4, P3))))
const line = [P2]
for (let k = 0; k <= 8; k++) { const t = k / 8; line.push(add(add(mul(p0, (1 - t) * (1 - t)), mul(P3, 2 * t * (1 - t))), mul(p1, t * t))) }
line.push(P4)
const near = (p) => { let best = null; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i]; const d = [b[0] - a[0], b[1] - a[1]]; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]))); const q = add(a, mul(sub(b, a), t)); const off = Math.hypot(p[0] - q[0], p[1] - q[1]); if (!best || off < best.off) best = { off, z: q[2] } } return best }
const from = Number(process.argv[3]), to = Number(process.argv[4])
console.log('frame | his place | his middle | the tube\'s middle there | he is under it by | beside it in plan by | share of his glass under the white field (0.02 under the page)')
for (const c of csv) {
  const n = Number(c[0]); if (n < from || n > to) continue
  const p = [Number(c[3]), Number(c[4])], mid = Number(c[5]) + 0.5
  const q = near(p)
  const h = Math.max(-0.5, Math.min(0.5, -0.02 - mid))   // the field's height over his middle
  const under = 0.5 + h   // share of his height under the field
  console.log(n, p.map((v) => v.toFixed(3)).join(' '), mid.toFixed(3), q.z.toFixed(3), (q.z - mid).toFixed(3), q.off.toFixed(3), (under * 100).toFixed(0) + '%', c[7])
}
