// SCRATCH: the highway's wires, hoops and trestle legs as rods in balls (lens coordinates), reckoned as src/table/real/play/ramps.ts builds them
import * as THREE from 'three'
import { BALL, railOf, table, floorZ } from '/home/user/workspace/wjae/src/table/layout'
export type V3 = [number, number, number]
const TRACK = { wire: 4.3, under: 36, underUp: 10.06, side: 58.15, sideUp: 40, hoop: 3.7, hoopR: 60.4, centre: 48, every: 160, bead: 6, stop: 50 }
const G = floorZ(2)
const turnOf = table.openings.find((o) => o.id === 'street.spiral.turn')!
const CLEARANCE = Math.hypot(turnOf.b[0] - turnOf.a[0], turnOf.b[1] - turnOf.a[1]) * BALL
const toPx = (p: number[]): THREE.Vector3 => new THREE.Vector3(p[0]! * BALL, p[1]! * BALL, (p[2]! - G) * BALL)
const toBalls = (p: V3): V3 => [p[0] / BALL, p[1] / BALL, p[2] / BALL + G]
interface Frame { at: V3; side: V3; up: V3; along: V3; s: number }
const v3 = (v: THREE.Vector3): V3 => [v.x, v.y, v.z]
function framesOf(curve: THREE.Curve<THREE.Vector3>, step: number): Frame[] {
  const len = curve.getLength(); const n = Math.max(2, Math.round(len / step)); const out: Frame[] = []; const zUp = new THREE.Vector3(0, 0, 1)
  for (let i = 0; i <= n; i++) {
    const u = i / n; const at = curve.getPointAt(u); const along = curve.getTangentAt(u).normalize()
    const side = new THREE.Vector3().crossVectors(along, zUp).normalize(); const up = new THREE.Vector3().crossVectors(side, along).normalize()
    out.push({ at: v3(at), side: v3(side), up: v3(up), along: v3(along), s: u * len })
  }
  return out
}
const put = (f: Frame, across: number, up: number, along = 0): V3 => [f.at[0] + f.side[0] * across + f.up[0] * up + f.along[0] * along, f.at[1] + f.side[1] * across + f.up[1] * up + f.along[1] * along, f.at[2] + f.side[2] * across + f.up[2] * up + f.along[2] * along]
const KEEP = ['street.police.foot', 'street.inlane.right', 'street.outlane.right']
function clearOf(x: number, y: number): number {
  let best = Infinity
  for (const o of table.openings.filter((q) => KEEP.includes(q.id))) {
    const a = [o.a[0] * BALL, o.a[1] * BALL], b = [o.b[0] * BALL, o.b[1] * BALL]
    const dx = b[0]! - a[0]!, dy = b[1]! - a[1]!
    const t = Math.max(0, Math.min(1, ((x - a[0]!) * dx + (y - a[1]!) * dy) / (dx * dx + dy * dy)))
    best = Math.min(best, Math.hypot(x - a[0]! - dx * t, y - a[1]! - dy * t))
  }
  return best
}
export interface Rod { id: string; pts: V3[]; r: number }
export const rods: Rod[] = []
const add = (id: string, pts: V3[], r: number): void => { rods.push({ id, pts: pts.map(toBalls), r: r / BALL }) }
{
  const pts = railOf('highway').points.map((p) => toPx(p as number[]))
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
  const frames = framesOf(curve, 16)
  const line = (across: number, up: number, from = 0): V3[] => frames.filter((f) => f.s >= from).map((f) => put(f, across, up))
  const e = frames[frames.length - 1]!
  for (const side of [-1, 1]) {
    add('under' + side, line(side * TRACK.under, TRACK.underUp).slice(0, -Math.round(TRACK.stop / 16)), TRACK.wire)
    add('side' + side, line(side * TRACK.side, TRACK.sideUp, 40), TRACK.wire)
  }
  const loop = (r: number, up: number, from: number, to: number): V3[] => { const o: V3[] = []; for (let i = 0; i <= 12; i++) { const a = from + ((to - from) * i) / 12; o.push(put(e, -Math.cos(a) * r, up, Math.sin(a) * r)) } return o }
  add('loopTop', loop(TRACK.side, TRACK.sideUp, 0, Math.PI), TRACK.wire)
  add('loopLow', loop(TRACK.side, 4, -0.5, Math.PI + 0.5), TRACK.wire + 1.6)
  for (let i = 0; i <= 4; i++) { const a = (Math.PI * i) / 4; add('cage' + i, [put(e, -Math.cos(a) * TRACK.side, 4, Math.sin(a) * TRACK.side), put(e, -Math.cos(a) * TRACK.side, TRACK.sideUp, Math.sin(a) * TRACK.side)], TRACK.wire - 0.6) }
  const total = e.s; const count = Math.floor((total - 90) / TRACK.every); const first = 70 + (total - 90 - count * TRACK.every) / 2
  for (let k = 0; k <= count; k++) {
    const want = first + k * TRACK.every
    const f = frames.reduce((best, x) => (Math.abs(x.s - want) < Math.abs(best.s - want) ? x : best))
    const open = (104 * Math.PI) / 180; const arc: V3[] = []
    for (let i = 0; i <= 14; i++) { const a = -open + (i / 14) * open * 2; arc.push(put(f, Math.sin(a) * TRACK.hoopR, TRACK.centre - Math.cos(a) * TRACK.hoopR)) }
    add('hoop' + k, arc, TRACK.hoop)
    const low = put(f, 0, TRACK.centre - TRACK.hoopR)
    const stand = [-1, 1].every((side) => { const p = put(f, side * (TRACK.under + 20), 0); return clearOf(p[0], p[1]) > CLEARANCE + 16 })
    if (low[2] > 16 && stand) {
      const tops = [-1, 1].map((side) => put(f, side * TRACK.under, TRACK.underUp - TRACK.wire * 0.6))
      const tall = Math.min(tops[0]![2], tops[1]![2]); const spread = Math.min(20, tall * 0.1)
      const r = tall > 240 ? 4.8 : tall > 96 ? 4.5 : TRACK.wire + 0.3
      const feet = tops.map((p, i) => [p[0] + f.side[0] * (i * 2 - 1) * spread, p[1] + f.side[1] * (i * 2 - 1) * spread, 2.4] as V3)
      const at = (i: number, h: number): V3 => { const q = (h - feet[i]![2]) / (tops[i]![2] - feet[i]![2]); return [feet[i]![0] + (tops[i]![0] - feet[i]![0]) * q, feet[i]![1] + (tops[i]![1] - feet[i]![1]) * q, h] }
      for (let i = 0; i < 2; i++) add(`leg${k}.${i}`, [feet[i]!, tops[i]!], r)
      for (let h = tall - 64; h > 44; h -= 2 * BALL) add(`rung${k}`, [at(0, h), at(1, h)], 3.1)
    }
  }
}
// what lies over his glass from a lens: every rod that passes, nearer than his far side, within his round as the lens sees it. `clear` is how far
// (in balls, from his middle, as seen) the nearest rod's edge passes: 0.5 and over is clear of his glass.
export function across(eye: V3, b: V3): { by: string[]; clear: number } {
  const d: V3 = [b[0] - eye[0], b[1] - eye[1], b[2] - eye[2]]; const L = Math.hypot(...d); const u: V3 = [d[0] / L, d[1] / L, d[2] / L]
  const by = new Set<string>(); let clear = Infinity
  for (const rod of rods) for (let i = 1; i < rod.pts.length; i++) {
    const a = rod.pts[i - 1]!, c = rod.pts[i]!; const sl = Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]); const steps = Math.max(1, Math.ceil(sl / 0.04))
    for (let j = 0; j <= steps; j++) {
      const t = j / steps; const q: V3 = [a[0] + (c[0] - a[0]) * t - eye[0], a[1] + (c[1] - a[1]) * t - eye[1], a[2] + (c[2] - a[2]) * t - eye[2]]
      const s = q[0] * u[0] + q[1] * u[1] + q[2] * u[2]
      if (s <= 0.05 || s > L + 0.5) continue
      const off = Math.hypot(q[0] - u[0] * s, q[1] - u[1] * s, q[2] - u[2] * s) * (L / s) - rod.r
      if (off < clear) clear = off
      if (off < 0.5) by.add(rod.id)
    }
  }
  return { by: [...by], clear }
}
