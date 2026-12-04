// SCRATCH: the leg signHit to kickBack (and on to steelHit, and the steel ball's road) against the highway's drawn things; then every roll from the sign to the right slingshot's face.
import { readFileSync } from 'node:fs'
import { model, off } from './model.mjs'
const M = await model()
const take = JSON.parse(readFileSync(process.argv[2] ?? '/home/user/workspace/film/out/t6/v8/take.json', 'utf8'))
const g = 8, floor = -3
const when = (n) => take.names.find((x) => x.name === n).t
const legAt = (t) => { let leg = take.legs[0]; for (const x of take.legs) if (x.t <= t + 1e-12) leg = x; return leg }
const place = (leg, t) => { const u = t - leg.t; const a = leg.acc ?? [0, 0]; return [leg.p[0] + leg.v[0] * u + 0.5 * a[0] * u * u, leg.p[1] + leg.v[1] * u + 0.5 * a[1] * u * u] }
const near = (pts) => { const best = new Map(); for (const { p, f } of pts) for (const r of M.rods) { const d = off([p[0], p[1], floor + 0.5], r) - r.r; if (d < 0.6 && (!best.has(r.name) || d < best.get(r.name).d)) best.set(r.name, { d, f }) } return [...best.entries()].sort((x, y) => x[1].d - y[1].d).map(([n, v]) => n + ' ' + v.d.toFixed(2) + ' (frame ' + v.f.toFixed(1) + ')').join('; ') || 'nothing' }
const span = (a, b, fn) => { const pts = []; for (let i = 0; i <= 1600; i++) { const t = a + ((b - a) * i) / 1600; pts.push({ p: fn(t), f: t * 60 }) } return pts }
const tS = when('signHit'), tK = when('kickBack'), tH = when('steelHit')
console.log('true frames: signHit', (tS * 60).toFixed(3), 'steelOut', (when('steelOut') * 60).toFixed(3), 'kickBack', (tK * 60).toFixed(3), 'steelHit', (tH * 60).toFixed(3))
console.log('HE, signHit to kickBack, nearer than 0.6:', near(span(tS, tK - 1e-9, (t) => place(legAt(t), t))))
console.log('HE, kickBack to steelHit:', near(span(tK, tH - 1e-9, (t) => place(legAt(t), t))))
const st = take.steel[0]
const sAt = (t) => { let leg = st.legs[0]; for (const x of st.legs) if (x.t <= t + 1e-12) leg = x; return place(leg, t) }
console.log('THE STEEL BALL, out to the blow:', near(span(st.t0, tH - 1e-9, sAt)))
console.log('THE STEEL BALL, the blow to home:', near(span(tH, st.t1, sAt)))
for (let f = 492; f <= 500; f++) { const p = place(legAt(f / 60), f / 60); const b = []; for (const r of M.rods) { const d = off([p[0], p[1], floor + 0.5], r) - r.r; if (d < 0.7) b.push([r.name, d]) } const m = new Map(); for (const [n, d] of b) if (!m.has(n) || d < m.get(n)) m.set(n, d); console.log(' on', f, 'at', p.map((x) => x.toFixed(2)).join(', '), [...m.entries()].map(([n, d]) => n + ' ' + d.toFixed(2)).join('; ')) }
// the posts' feet
const feet = M.rods.filter((r) => /post$/.test(r.name)).map((r) => r.name + ' foot ' + r.a.map((x) => x.toFixed(2)).join(',') + ' top ' + r.b.map((x) => x.toFixed(2)).join(','))
console.log(feet.join('\n'))
// every roll from the sign to the face
const leg = legAt((tS + tK) / 2)
const L = M.L
const sl = L.table.slings.find((x) => x.id === 'street.sling.right')
const fR = [sl.c[0] - sl.a[0], sl.c[1] - sl.a[1]]; const fl = Math.hypot(...fR); const fu = [fR[0] / fl, fR[1] / fl]
const nR = fu[1] > 0 ? [-fu[1], fu[0]] : [fu[1], -fu[0]]
const faceR = (u) => [sl.a[0] + fR[0] * u + nR[0] * 0.5, sl.a[1] + fR[1] * u + nR[1] * 0.5]
console.log('the leg now ends at', place(leg, tK).map((x) => x.toFixed(3)), 'face 0.5 is', faceR(0.5).map((x) => x.toFixed(3)), 'normal', nR.map((x) => x.toFixed(3)))
let rolls = 0
for (const T of [(tK - tS) * 60, 16, 22]) {
  let best = null
  const rows = []
  for (let u = 0; u <= 1.0001; u += 0.01) {
    const home = faceR(u); const Ts = T / 60
    const v = [(home[0] - leg.p[0]) / Ts, (home[1] - leg.p[1]) / Ts - 0.5 * g * Ts]
    let worst = { d: Infinity }
    for (let i = 0; i <= 800; i++) { const t = (Ts * i) / 800; const p = [leg.p[0] + v[0] * t, leg.p[1] + v[1] * t + 0.5 * g * t * t]; for (const r of M.rods) { const d = off([p[0], p[1], floor + 0.5], r) - r.r; if (d < worst.d) worst = { d, name: r.name, f: (tS + t) * 60 } } }
    rolls++
    rows.push(u.toFixed(2) + ': ' + worst.d.toFixed(2) + ' ' + worst.name)
    if (!best || worst.d > best.d) best = { u, ...worst }
  }
  console.log('frames home', T.toFixed(2), 'BEST part of the face', best.u.toFixed(2), 'nearest', best.name, best.d.toFixed(3), 'frame', best.f.toFixed(1))
  if (T !== 16 && T !== 22) console.log(rows.filter((_, i) => i % 5 === 0).join(' | '))
}
console.log('rolls', rolls)
