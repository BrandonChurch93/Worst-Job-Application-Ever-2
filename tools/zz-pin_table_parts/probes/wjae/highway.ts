// Scratch probe (never wired): where the Street's highway stands as the table's model builds it: its frames along the rail, the hoops, the
// trestles' feet, tops and rungs, the two under wires' height over the floor, the flap and its hinge blocks. The reckoning is the model's own,
// written again here from src/table/real/play/ramps.ts (not imported: its functions are not exported), in the table's balls: x across the page,
// y down the Street from its top edge, z over the Street's floor.
import * as THREE from 'three'
import { BALL, railOf, table, TIER_Y } from '../../../table/layout'
import { localBalls, zone } from '../../../table/real/zone'
const TRACK = { wire: 4.3, under: 36, underUp: 10.06, side: 58.15, sideUp: 40, hoop: 3.7, hoopR: 60.4, centre: 48, every: 160, bead: 6, stop: 50 }
type V3 = [number, number, number]
const z = zone('street')
const k = z.tier
const pts = railOf('highway').points.map((p) => new THREE.Vector3(...localBalls(z, p[0], p[1], p[2])))
const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
const len = curve.getLength()
const count0 = Math.max(2, Math.round(len / 16))
const up0 = new THREE.Vector3(0, 0, 1)
const frames: { at: V3; side: V3; up: V3; along: V3; s: number }[] = []
for (let i = 0; i <= count0; i++) {
  const u = i / count0
  const at = curve.getPointAt(u)
  const along = curve.getTangentAt(u).normalize()
  const side = new THREE.Vector3().crossVectors(along, up0).normalize()
  const up = new THREE.Vector3().crossVectors(side, along).normalize()
  frames.push({ at: [at.x, at.y, at.z], side: [side.x, side.y, side.z], up: [up.x, up.y, up.z], along: [along.x, along.y, along.z], s: u * len })
}
const put = (f: (typeof frames)[number], across: number, up: number, along = 0): V3 => [0, 1, 2].map((i) => f.at[i]! + f.side[i]! * across + f.up[i]! * up + f.along[i]! * along) as V3
// Back to the table's balls: x across, y down the Street from its top edge, z over the Street's floor.
const page = (p: V3): string => `(${((p[0] + 960) / BALL).toFixed(2)}, ${((z.top + z.height / 2 - p[1]) / BALL - TIER_Y[k]!).toFixed(2)}, up ${(p[2] / BALL).toFixed(2)})`
const KEEP = ['street.police.foot', 'street.inlane.right', 'street.outlane.right']
const clearOf = (x: number, y: number): number => {
  let best = Infinity
  for (const o of table.openings.filter((q) => KEEP.includes(q.id))) {
    const a = localBalls(z, o.a[0], o.a[1]); const b = localBalls(z, o.b[0], o.b[1])
    const dx = b[0] - a[0]; const dy = b[1] - a[1]
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)))
    best = Math.min(best, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t))
  }
  return best
}
const turnOf = table.openings.find((o) => o.id === 'street.spiral.turn')!
const CLEARANCE = Math.hypot(turnOf.b[0] - turnOf.a[0], turnOf.b[1] - turnOf.a[1]) * BALL
console.log('BALL', BALL, 'rail length', len.toFixed(0), 'pixels; wires', TRACK.wire * 2, 'pixels thick; under wires', TRACK.under, 'each side of the middle, side wires', TRACK.side, 'each side,', TRACK.sideUp - TRACK.underUp, 'pixels higher')
const e = frames[frames.length - 1]!
const stopAt = frames[frames.length - 1 - Math.round(TRACK.stop / 16)]!
console.log('under wires run from', page(put(frames[0]!, 0, TRACK.underUp)), 'to', page(put(stopAt, 0, TRACK.underUp)), '; side wires from', page(put(frames.find((f) => f.s >= 40)!, 0, TRACK.sideUp)), 'to the end', page(put(e, 0, TRACK.sideUp)))
const total = e.s
const count = Math.floor((total - 90) / TRACK.every)
const first = 70 + (total - 90 - count * TRACK.every) / 2
let legs = 0
for (let i = 0; i <= count; i++) {
  const want = first + i * TRACK.every
  const f = frames.reduce((best, x) => (Math.abs(x.s - want) < Math.abs(best.s - want) ? x : best))
  const low = put(f, 0, TRACK.centre - TRACK.hoopR)
  const stand = [-1, 1].every((side) => { const p = put(f, side * (TRACK.under + 20), 0); return clearOf(p[0], p[1]) > CLEARANCE + 16 })
  const ends = [-1, 1].map((sd) => { const a = sd * 104 * Math.PI / 180; return put(f, Math.sin(a) * TRACK.hoopR, TRACK.centre - Math.cos(a) * TRACK.hoopR) })
  console.log(`hoop ${i + 1}: middle of the track ${page(put(f, 0, 0))}, its lowest point ${page(low)}, its two ends ${page(ends[0]!)} ${page(ends[1]!)}; under wires here ${page(put(f, -TRACK.under, TRACK.underUp))} ${page(put(f, TRACK.under, TRACK.underUp))}; trestle ${low[2] > 16 && stand ? 'YES' : 'no'}`)
  if (!(low[2] > 16 && stand)) continue
  legs++
  const tops = [-1, 1].map((side) => put(f, side * TRACK.under, TRACK.underUp - TRACK.wire * 0.6))
  const tall = Math.min(tops[0]![2], tops[1]![2])
  const spread = Math.min(20, tall * 0.1)
  const r = tall > 240 ? 4.8 : tall > 96 ? 4.5 : TRACK.wire + 0.3
  const feet = tops.map((p, j) => [p[0] + f.side[0] * (j * 2 - 1) * spread, p[1] + f.side[1] * (j * 2 - 1) * spread, 2.4] as V3)
  const rungs: string[] = []
  for (let h = tall - 64; h > 44; h -= 2 * BALL) rungs.push((h / BALL).toFixed(2))
  console.log(`  trestle ${legs}: feet ${page(feet[0]!)} ${page(feet[1]!)} (foot plates 28 pixels wide), tops ${page(tops[0]!)} ${page(tops[1]!)}, legs ${(2 * r).toFixed(1)} pixels thick, rungs at heights ${rungs.join(', ') || 'none'}`)
}
const hinge = frames.find((f) => f.at[2] + TRACK.underUp >= 13) ?? frames[1]!
console.log('flap hinge at', page(put(hinge, 0, 0)), 'hinge blocks at', page(put(hinge, -50, 0)), page(put(hinge, 50, 0)), 'flap 104 wide, 66 long, lying toward the foot')
for (const s of [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]) { const f = frames[Math.round(s * (frames.length - 1))]!; console.log('along', s.toFixed(1), 'track middle', page(put(f, 0, 0)), 'under wires\' underside over the floor', ((put(f, 0, TRACK.underUp)[2] - TRACK.wire) / BALL).toFixed(2), 'balls') }
