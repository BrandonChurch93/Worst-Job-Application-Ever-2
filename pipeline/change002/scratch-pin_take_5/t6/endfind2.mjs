const eye = [3.147, 58.572, 10.684], at = [3.147, 53.764, 0.089]
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0)
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l) }
const f = unit(sub(at, eye)); const r2 = unit(cross(f, [0, 0, 1])); const upv = cross(r2, f)
const k = 270 / Math.tan(10 * Math.PI / 180)
const proj = (p) => { const d = sub(p, eye); const z = dot(d, f); return [480 - (k * dot(d, r2)) / z, 270 - (k * dot(d, upv)) / z, z] }
const P3 = [3.0520833333333335, 52.6, -0.6], P4 = [3.0520833333333335, 55.375, -0.4]
const place = (before) => [P4[0], P4[1] - before, 0.5 + P4[2] - before * (P4[2] - P3[2]) / (P4[1] - P3[1])]
for (const bf of [0, 1.2, 1.3, 1.306, 1.517]) console.log(bf, place(bf).map((v) => v.toFixed(3)).join(','), proj(place(bf)).map((v) => v.toFixed(1)).join(','))
let lo = 0, hi = 2.7
for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (proj(place(m))[1] > 312) lo = m; else hi = m }
const p = place(lo), q = proj(p)
console.log('before', lo.toFixed(4), p.map((v) => v.toFixed(4)).join(','), q.map((v) => v.toFixed(2)).join(','), 'ball height share of 540:', (k * 1 / q[2] / 540).toFixed(4))
