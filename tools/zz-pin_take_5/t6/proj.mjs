import { readFileSync } from 'node:fs'
const eye = [3.147, 58.572, 10.684], at = [3.147, 53.764, 0.089]
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0)
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l) }
const f = unit(sub(at, eye))
const proj = (p, fov, vert) => {
  // screen right = +x of the page; screen down: the component of +y... build basis
  const right = unit(cross(f, [0, 0, 1]))
  const upv = cross(right, f)
  const d = sub(p, eye)
  const z = dot(d, f), x = dot(d, right), y = dot(d, upv)
  const W = 960, Hh = 540
  const k = vert ? (Hh / 2) / Math.tan((fov / 2) * Math.PI / 180) : (W / 2) / Math.tan((fov / 2) * Math.PI / 180)
  return [W / 2 + (k * x) / z, Hh / 2 - (k * y) / z]
}
const rows = readFileSync(process.argv[2], 'utf8').trim().split('\n').slice(1).map((l) => l.split(',').map(Number))
for (const n of [986, 987, 988, 989, 990, 991, 992, 993]) { const r = rows[n]; if (!r) continue; console.log(n, r[3], r[4], r[5], 'vert', proj([r[3], r[4], r[5]], 20, true).map((v) => v.toFixed(1)).join(','), 'horiz', proj([r[3], r[4], r[5]], 20, false).map((v) => v.toFixed(1)).join(',')) }
export { proj }
