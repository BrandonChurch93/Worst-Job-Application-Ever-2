// Scratch probe (never pushed): the highway's foot against three roads: his on 380 to 386, the steel ball's out (494 to 500) and home (516 to 520).
// The highway is rebuilt here as ramps.ts builds it (frames, wires, leads, hoops, trestles), as rods; nothing is drawn.
import * as THREE from 'three'
import { BALL, railOf, table, floorZ } from '../../../table/layout'
import { localBalls, zone, type Zone } from '../../../table/real/zone'
import { TRACK, CLEARANCE, FLAP } from '../../../table/real/play/ramps'
import { ballAtTime, timeAt, take } from '../kit/path'
type V3 = [number, number, number]
interface Frame { at: V3; side: V3; up: V3; along: V3; s: number }
const v3 = (v: THREE.Vector3): V3 => [v.x, v.y, v.z]
const z: Zone = zone('street')
function framesOf(curve: THREE.Curve<THREE.Vector3>, step: number): Frame[] {
  const len = curve.getLength(); const n = Math.max(2, Math.round(len / step)); const out: Frame[] = []; const zUp = new THREE.Vector3(0, 0, 1)
  for (let i = 0; i <= n; i++) { const u = i / n; const at = curve.getPointAt(u); const along = curve.getTangentAt(u).normalize(); const side = new THREE.Vector3().crossVectors(along, zUp).normalize(); const up = new THREE.Vector3().crossVectors(side, along).normalize(); out.push({ at: v3(at), side: v3(side), up: v3(up), along: v3(along), s: u * len }) }
  return out
}
const put = (f: Frame, across: number, up: number, along = 0): V3 => [f.at[0] + f.side[0] * across + f.up[0] * up + f.along[0] * along, f.at[1] + f.side[1] * across + f.up[1] * up + f.along[1] * along, f.at[2] + f.side[2] * across + f.up[2] * up + f.along[2] * along]
const KEEP = ['street.police.foot', 'street.inlane.right', 'street.outlane.right']
function clearOf(x: number, y: number): number {
  let best = Infinity
  for (const o of table.openings.filter((q) => KEEP.includes(q.id))) { const a = localBalls(z, o.a[0], o.a[1]); const b = localBalls(z, o.b[0], o.b[1]); const dx = b[0] - a[0]; const dy = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); best = Math.min(best, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t)) }
  return best
}
interface Rod { name: string; pts: V3[]; r: number; s0?: number; s1?: number; ss?: number[] }
const rods: Rod[] = []
const pts = railOf('highway').points.map((p) => new THREE.Vector3(...localBalls(z, p[0], p[1], p[2])))
const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
const frames = framesOf(curve, 16)
const e = frames[frames.length - 1]!
const ns = (side: number): string => (side < 0 ? 'A' : 'B')
for (const side of [-1, 1]) {
  const fu = frames.slice(0, -Math.round(TRACK.stop / 16))
  rods.push({ name: `under wire ${ns(side)}`, pts: fu.map((f) => put(f, side * TRACK.under, TRACK.underUp)), r: TRACK.wire, ss: fu.map((f) => f.s) })
  const fs = frames.filter((f) => f.s >= 40)
  rods.push({ name: `side wire ${ns(side)}`, pts: fs.map((f) => put(f, side * TRACK.side, TRACK.sideUp)), r: TRACK.wire, ss: fs.map((f) => f.s) })
  const a = fs[0]!
  rods.push({ name: `lead ${ns(side)}`, pts: [put(a, side * TRACK.side, TRACK.sideUp), put(a, side * (TRACK.side + 3), TRACK.sideUp - 6, -14), put(a, side * (TRACK.side + 10), TRACK.sideUp - 18, -26)], r: TRACK.wire })
}
const total = e.s
const count = Math.floor((total - 90) / TRACK.every)
const first = 70 + (total - 90 - count * TRACK.every) / 2
let leg = 0
const notes: string[] = []
for (let k = 0; k <= count; k++) {
  const want = first + k * TRACK.every
  const f = frames.reduce((best, x) => (Math.abs(x.s - want) < Math.abs(best.s - want) ? x : best))
  const open = (104 * Math.PI) / 180
  const arc: V3[] = []
  for (let i = 0; i <= 14; i++) { const a = -open + (i / 14) * open * 2; arc.push(put(f, Math.sin(a) * TRACK.hoopR, TRACK.centre - Math.cos(a) * TRACK.hoopR)) }
  rods.push({ name: `hoop ${k}`, pts: arc, r: TRACK.hoop })
  const low = put(f, 0, TRACK.centre - TRACK.hoopR)
  const stand = [-1, 1].every((side) => { const p = put(f, side * (TRACK.under + 20), 0); return clearOf(p[0], p[1]) > CLEARANCE + 16 })
  let said = `hoop ${k} at s ${f.s.toFixed(0)} of ${total.toFixed(0)}, its lowest ${low[2].toFixed(0)} over the floor`
  if (low[2] > 16 && stand) {
    const tops = [-1, 1].map((side) => put(f, side * TRACK.under, TRACK.underUp - TRACK.wire * 0.6))
    const tall = Math.min(tops[0]![2], tops[1]![2])
    const spread = Math.min(20, tall * 0.1)
    const r = tall > 240 ? 4.8 : tall > 96 ? 4.5 : TRACK.wire + 0.3
    const feet = tops.map((p, i) => [p[0] + f.side[0] * (i * 2 - 1) * spread, p[1] + f.side[1] * (i * 2 - 1) * spread, 2.4] as V3)
    for (let i = 0; i < 2; i++) {
      rods.push({ name: `leg ${leg} post ${i === 0 ? 'A' : 'B'}`, pts: [feet[i]!, tops[i]!], r })
      rods.push({ name: `leg ${leg} plate ${i === 0 ? 'A' : 'B'}`, pts: [[feet[i]![0], feet[i]![1], 0], [feet[i]![0], feet[i]![1], 2.5]], r: 14 })
    }
    let rungs = 0
    for (let h = tall - 64; h > 44; h -= 2 * BALL) rungs++
    said += `; LEG ${leg} stands under it, ${tall.toFixed(0)} tall, posts' feet at page (${feet.map((p) => `${((p[0] + 960) / BALL).toFixed(2)}, ${((z.top + z.height / 2 - p[1]) / BALL).toFixed(2)}`).join(') and (')}) balls, rungs ${rungs}`
    leg++
  } else said += `; no leg (low ${low[2] > 16}, room ${stand})`
  notes.push(said)
}
// the flap at the foot, as its outline's four edges at its hinge's height (its lift left out)
const hinge = frames.find((f) => f.at[2] + TRACK.underUp >= FLAP.hinge) ?? frames[1]!
{
  const at = put(hinge, 0, 0)
  const ax = [-hinge.along[0], -hinge.along[1]]; const al = Math.hypot(ax[0]!, ax[1]!); const ux = [ax[0]! / al, ax[1]! / al]; const sx = [-ux[1]!, ux[0]!]
  const c = (l: number, w: number, h: number): V3 => [at[0] + ux[0]! * l + sx[0]! * w, at[1] + ux[1]! * l + sx[1]! * w, h]
  rods.push({ name: 'flap (hinge to tip, middle line)', pts: [c(0, 0, FLAP.hinge), c(FLAP.long, 0, 1)], r: FLAP.wide / 2 })
}
const dseg = (c: V3, a: V3, b: V3): number => { const v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; const t = Math.max(0, Math.min(1, (w[0]! * v[0]! + w[1]! * v[1]! + w[2]! * v[2]!) / (v[0]! * v[0]! + v[1]! * v[1]! + v[2]! * v[2]! || 1))); return Math.hypot(w[0]! - t * v[0]!, w[1]! - t * v[1]!, w[2]! - t * v[2]!) }
const toLocal = (x: number, y: number, zb: number): V3 => localBalls(z, x, y, zb)
const steel = (n: number): V3 | null => {
  const b = (take.steel ?? [])[0]; const t = timeAt(n)
  if (!b || t < b.t0 || t > b.t1) return null
  let l = b.legs[0]!; for (const x of b.legs) if (x.t <= t) l = x
  const u = t - l.t
  return toLocal(l.p[0] + l.v[0] * u + 0.5 * l.acc[0] * u * u, l.p[1] + l.v[1] * u + 0.5 * l.acc[1] * u * u, floorZ(2) + 0.5)
}
const his = (n: number): V3 => { const b = ballAtTime(timeAt(n)); return toLocal(b.x, b.y, b.z + 0.5) }
const roads: { name: string; from: number; to: number; at: (n: number) => V3 | null }[] = [
  { name: 'HIS 380 to 386', from: 380, to: 386, at: his },
  { name: 'STEEL OUT 490 to 501', from: 490.02, to: 501, at: steel },
  { name: 'STEEL HOME 515 to 521', from: 515, to: 521, at: steel }
]
const page = (p: V3): string => `(${((p[0] + 960) / BALL).toFixed(2)}, ${((z.top + z.height / 2 - p[1]) / BALL).toFixed(2)}, up ${(p[2] / BALL).toFixed(2)})`
console.log(`zone street: top ${z.top} height ${z.height} floor ${z.floor}; highway ${total.toFixed(0)} pixels long, ${frames.length} frames; first frame at ${page(frames[0]!.at)}, hinge at s ${hinge.s.toFixed(0)}`)
console.log(notes.join('\n'))
for (const r of rods) if (/lead|leg 0|hoop 0/.test(r.name)) console.log(r.name, r.pts.length <= 3 ? r.pts.map(page).join(' ') : `${page(r.pts[0]!)} .. ${page(r.pts[r.pts.length - 1]!)}`, 'r', r.r)
for (const road of roads) {
  console.log(`\n== ${road.name}`)
  const a0 = road.at(road.from + 0.001) ?? road.at(road.from + 1); const a1 = road.at(road.to - 0.001)
  if (a0 && a1) console.log(`from ${page(a0)} to ${page(a1)}`)
  for (const r of rods) {
    let best = Infinity; let when = 0; let where = 0; let inside: [number, number] | null = null; let sIn: [number, number] | null = null
    for (let n = road.from; n <= road.to; n += 0.02) {
      const c = road.at(n); if (!c) continue
      for (let i = 0; i + 1 < r.pts.length; i++) {
        const d = dseg(c, r.pts[i]!, r.pts[i + 1]!) - r.r
        if (d < best) { best = d; when = n; where = i }
        if (d < 0.6 * BALL - r.r * 0 && r.ss) { const s = r.ss[i]!; sIn = sIn ? [Math.min(sIn[0], s), Math.max(sIn[1], r.ss[i + 1]!)] : [s, r.ss[i + 1]!] }
        if (d < 0.5 * BALL) inside = inside ? [Math.min(inside[0], n), Math.max(inside[1], n)] : [n, n]
      }
    }
    if (best < 0.75 * BALL) console.log(`${r.name.padEnd(34)} least ${((best + r.r) / BALL).toFixed(2)} to its middle line, ${(best / BALL).toFixed(2)} to its skin, on ${when.toFixed(2)}${inside ? `; inside his rim ${inside[0].toFixed(2)} to ${inside[1].toFixed(2)}` : ''}${sIn ? `; its length within 0.60 (skin): s ${sIn[0].toFixed(0)} to ${sIn[1].toFixed(0)}` : ''}`)
  }
}
// the least cut: the wires taken away from the foot up to s = S, leg 0, hoop 0 and the leads gone: what is the least S that clears all three roads
roads[2]!.to = 525
for (const lim of [0.5, 0.6]) {
  for (let S = 0; S <= 400; S += 16) {
    let worst = Infinity; let who = ''
    for (const road of roads) for (let n = road.from; n <= road.to; n += 0.02) {
      const c = road.at(n); if (!c) continue
      for (const r of rods) {
        if (/lead|leg 0|hoop 0|flap/.test(r.name)) continue
        for (let i = 0; i + 1 < r.pts.length; i++) {
          if (r.ss && r.ss[i]! < S) continue
          const d = (dseg(c, r.pts[i]!, r.pts[i + 1]!) - r.r) / BALL
          if (d < worst) { worst = d; who = `${r.name} on ${road.name.split(' ').slice(0, 2).join(' ')} ${n.toFixed(2)}` }
        }
      }
    }
    if (worst >= lim) { const f = frames.find((x) => x.s >= S)!; console.log(`\nclear at ${lim}: wires gone up to s ${S} of ${total.toFixed(0)} (${(S / BALL).toFixed(2)} balls); the wires then begin at ${page(put(f, 0, TRACK.underUp))}; nearest left: ${who} at ${worst.toFixed(2)}`); break }
  }
}
for (const road of roads) { let t0 = Infinity; let who = ''; for (let n = road.from; n <= road.to; n += 0.01) { const c = road.at(n); if (!c) continue; for (const r of rods) { if (/flap|plate/.test(r.name)) continue; for (let i = 0; i + 1 < r.pts.length; i++) if (dseg(c, r.pts[i]!, r.pts[i + 1]!) - r.r < 0.5 * BALL && n < t0) { t0 = n; who = r.name } } } console.log(`${road.name}: first met ${who} on ${t0.toFixed(2)}`) }
console.log('wireHop', take.frames.wireHop, 'steel t0 t1 frames', (take.steel![0]!.t0 * 60).toFixed(1), (take.steel![0]!.t1 * 60).toFixed(1))
