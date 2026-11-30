import { ARMOUR } from '../look1/armour'
import { CANNON, FEET, HIPS, HULL, LEG } from '../look1/numbers'
import { K, legIk } from '../look1/pose'
import { ROAR, SHOWN, bossPlaceAt, roarAct, roarAt } from './act'
import { staggerAt } from './blows-answer'

export const BODY = {
  risen: 146,
  spread: 0.36,
  pitch: 0.13,
  hull: [-HULL.hx, HULL.hx, -HULL.hy, HULL.hy, HULL.belly, HULL.top],
  helm: [ARMOUR.helm.x - ARMOUR.helm.bevel, ARMOUR.helm.x + ARMOUR.helm.deep + ARMOUR.helm.bevel, -122, 122, 205, 472],
  crown: ARMOUR.helm.outline.slice(1, 5).reverse(),
  round: [[CANNON.pivotX + CANNON.breech[0], CANNON.pivotX + CANNON.breech[1], CANNON.r.breech], [CANNON.pivotX + CANNON.ribs[0], CANNON.pivotX + CANNON.ribs[1], CANNON.r.ribs]]
} as const

export interface Lean { x: number; y: number; heading: number; pitch: number; risen: number }
export function leanAt(frame: number): Lean {
  const at = bossPlaceAt(frame), st = staggerAt(Math.floor(frame)), act = roarAct(frame), c = Math.cos(at.heading), s = Math.sin(at.heading)
  const away = (ROAR.back * (act?.gather ?? 0) - ROAR.fore * (act?.lift ?? 0)) * K
  return {
    x: at.x - c * away + st.x, y: at.y - s * away + st.y, heading: at.heading,
    pitch: BODY.pitch + SHOWN.bow * roarAt(frame) - st.pitch,
    risen: BODY.risen - ROAR.sink * (act?.gather ?? 0) + ROAR.rise * (act?.lift ?? 0) - st.dip / K
  }
}
export function hullPointAt(frame: number, fwd: number, left: number, up: number): [number, number, number] {
  const L = leanAt(frame), c = Math.cos(L.heading), s = Math.sin(L.heading), cp = Math.cos(L.pitch), sp = Math.sin(L.pitch)
  const z = up - BODY.risen * K, ahead = fwd * cp + z * sp
  return [L.x + ahead * c + left * s, L.y + ahead * s - left * c, z * cp - fwd * sp + L.risen * K]
}

export function hullTopAt(frame: number, x: number, y: number): number | null {
  const L = leanAt(frame), c = Math.cos(L.heading), s = Math.sin(L.heading), cp = Math.cos(L.pitch), sp = Math.sin(L.pitch), B = BODY
  const dx = (x - L.x) / K, dy = (y - L.y) / K, ahead = dx * c + dy * s, left = dx * s - dy * c
  const top = (z: number, from: number, to: number): number | null => { const fwd = (ahead - z * sp) / cp; return fwd >= from && fwd <= to ? (z * cp - fwd * sp + L.risen) * K : null }
  const wide = Math.abs(left)
  for (let i = 1; i < B.crown.length; i++) {
    const p = B.crown[i - 1]!, q = B.crown[i]!
    if (wide < p[0] || wide > q[0]) continue
    const h = top(p[1] + ((q[1] - p[1]) * (wide - p[0])) / (q[0] - p[0]), B.helm[0], B.helm[1])
    if (h !== null) return h
  }
  for (const [from, to, r] of B.round) if (Math.abs(left) < r) { const h = top(CANNON.z + Math.sqrt(r * r - left * left), from, to); if (h !== null) return h }
  if (Math.abs(left) <= B.hull[3]) return top(B.hull[5], B.hull[0], B.hull[1])
  return null
}

export function feetAt(frame: number): { x: number; y: number }[] {
  const at = bossPlaceAt(frame), c = Math.cos(at.heading), s = Math.sin(at.heading)
  return FEET.map((f, i) => {
    const h = HIPS[i]!, fwd = (f[0] + (f[0] - h[0]) * BODY.spread) * K, left = (f[1] + (f[1] - h[1]) * BODY.spread) * K
    return { x: at.x + fwd * c + left * s, y: at.y + fwd * s - left * c }
  })
}

type P3 = [number, number, number]
const paged = (frame: number): ((p: readonly number[]) => P3) => (p) => hullPointAt(frame, p[0]! * K, p[1]! * K, (p[2]! + BODY.risen) * K)
const tipOf = (b: { at: readonly number[]; aim: readonly number[]; long: number }): P3 => [b.at[0]! + b.aim[0]! * b.long, b.at[1]! + b.aim[1]! * b.long, b.at[2]! + b.aim[2]! * b.long]

export function legsAt(frame: number): { hip: P3; knee: P3; spike: P3; foot: P3 }[] {
  const feet = feetAt(frame)
  return HIPS.map((h, i) => {
    const hip = hullPointAt(frame, h[0] * K, h[1] * K, (LEG.hipZ + BODY.risen) * K), foot: P3 = [feet[i]!.x, feet[i]!.y, 0]
    const knee = legIk([hip[0] / K, -hip[1] / K, hip[2] / K], [foot[0] / K, -foot[1] / K, 0], (h[0] * h[1] > 0 ? 1 : -1) * LEG.lean).knee
    return { hip, knee: [knee[0] * K, -knee[1] * K, knee[2] * K], spike: [knee[0] * K, -knee[1] * K, (knee[2] + ARMOUR.knee.long) * K], foot }
  })
}

export function bladesAt(frame: number): { root: P3; tip: P3 }[] {
  const to = paged(frame), H = ARMOUR.helm
  const both = (b: { at: readonly number[]; aim: readonly number[]; long: number }): { at: number[]; aim: number[]; long: number }[] => [1, -1].map((side) => ({ at: [b.at[0]!, side * b.at[1]!, b.at[2]!], aim: [b.aim[0]!, side * b.aim[1]!, b.aim[2]!], long: b.long }))
  return [...ARMOUR.limbs, ...H.crown.flatMap(both)].map((b) => ({ root: to(b.at), tip: to(tipOf(b)) }))
}

export function reachAt(frame: number): { feet: number; knees: number; kneeHigh: number; blades: number; bladeHigh: number } {
  const at = bossPlaceAt(frame), far = (p: P3): number => Math.hypot(p[0] - at.x, p[1] - at.y)
  const legs = legsAt(frame), blades = bladesAt(frame)
  return { feet: Math.max(...legs.map((l) => far(l.foot))), knees: Math.max(...legs.map((l) => far(l.knee))), kneeHigh: Math.max(...legs.map((l) => l.spike[2])), blades: Math.max(...blades.map((b) => far(b.tip))), bladeHigh: Math.max(...blades.map((b) => b.tip[2])) }
}
