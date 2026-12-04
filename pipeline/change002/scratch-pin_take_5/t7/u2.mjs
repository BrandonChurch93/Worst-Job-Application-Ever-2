import { model, off } from './model.mjs'
const M = await model()
const g = 8, floor = -3, L = M.L
const sl = L.table.slings.find((x) => x.id === 'street.sling.right')
const fR = [sl.c[0] - sl.a[0], sl.c[1] - sl.a[1]]; const fl = Math.hypot(...fR); const fu = [fR[0] / fl, fR[1] / fl]
const nR = fu[1] > 0 ? [-fu[1], fu[0]] : [fu[1], -fu[0]]
const faceR = (u) => [sl.a[0] + fR[0] * u + nR[0] * 0.5, sl.a[1] + fR[1] * u + nR[1] * 0.5]
const rods = M.rods.filter((r) => Math.min(r.a[2], r.b[2]) < floor + 1.7)
const Ts = 19.37 / 60
let rolls = 0, best = null
const rows = []
for (let y = 40.05; y <= 41.551; y += 0.05) {
  let rb = null
  for (let u = 0; u <= 1.0001; u += 0.02) {
    const home = faceR(u); const p0 = [6.25, y]
    const v = [(home[0] - p0[0]) / Ts, (home[1] - p0[1]) / Ts - 0.5 * g * Ts]
    let worst = { d: Infinity }
    for (let i = 0; i <= 400; i++) { const t = (Ts * i) / 400; const p = [p0[0] + v[0] * t, p0[1] + v[1] * t + 0.5 * g * t * t]; for (const r of rods) { const d = off([p[0], p[1], floor + 0.5], r) - r.r; if (d < worst.d) worst = { d, name: r.name } } }
    rolls++
    if (!rb || worst.d > rb.d) rb = { y, u, ...worst }
  }
  rows.push(y.toFixed(2) + ': ' + rb.d.toFixed(2) + ' (face ' + rb.u.toFixed(2) + ', ' + rb.name + ')')
  if (!best || rb.d > best.d) best = rb
}
console.log('rolls', rolls, 'BEST from the sign at y', best.y.toFixed(2), 'to the face at', best.u.toFixed(2), ':', best.name, best.d.toFixed(3))
console.log(rows.join(' | '))
