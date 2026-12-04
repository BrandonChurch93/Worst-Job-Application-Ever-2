import { BLOWS, type Blow } from '../../cursor/film/blows'
import { ARMOUR, EYE_FILM, bodySpikes } from '../look1/armour'
import { CANNON, FEET, HIPS, HULL, LEG } from '../look1/numbers'
import { K, legIk, spearEnd } from '../look1/pose'
import { ROAR, SHOWN, STAB, STATE, bossPlaceAt, legActAt, reelAt, roarAct, roarAt, stateAt } from './act'
import { answeredAt, lashOf, restOf } from './answers'
import { blowClock, blowFile, staggerAt } from './blows-answer'
import { CUE } from './cues'

export const BODY = {
  risen: 146,
  spread: 0.36,
  legs: 1.9,
  pitch: 0.13,
  hull: [-HULL.hx, HULL.hx, -HULL.hy, HULL.hy, HULL.belly, HULL.top],
  helm: [ARMOUR.helm.x - ARMOUR.helm.bevel, ARMOUR.helm.x + ARMOUR.helm.deep + ARMOUR.helm.bevel, -122, 122, 205, 472],
  crown: ARMOUR.helm.outline.slice(1, 5).reverse(),
  round: [[CANNON.pivotX + CANNON.breech[0], CANNON.pivotX + CANNON.breech[1], CANNON.r.breech], [CANNON.pivotX + CANNON.ribs[0], CANNON.pivotX + CANNON.ribs[1], CANNON.r.ribs]]
} as const

const STILL = { x: 0, y: 0, pitch: 0, roll: 0, helm: 0, dip: 0 } as const
export interface Lean { x: number; y: number; heading: number; pitch: number; roll: number; risen: number }
export function leanAt(frame: number): Lean {
  const an = frame > CUE.FALL ? null : answeredAt(frame), own = an && !an.free
  const at = bossPlaceAt(frame), st0 = own ? STILL : staggerAt(Math.floor(frame)), rl = reelAt(frame), st = { ...st0, x: st0.x + rl.x, y: st0.y + rl.y, pitch: st0.pitch + rl.pitch, dip: st0.dip + rl.dip }, act = own ? null : roarAct(frame), c = Math.cos(at.heading), s = Math.sin(at.heading)
  const away = (ROAR.back * (act?.gather ?? 0) - ROAR.fore * (act?.lift ?? 0)) * K
  const pitch = BODY.pitch + (an && own ? an.pitch : SHOWN.bow * roarAt(frame)) - st.pitch, roll = an ? an.roll : 0
  const risen = BODY.risen - ROAR.sink * (act?.gather ?? 0) + ROAR.rise * (act?.lift ?? 0) - (st.dip + stateAt(Math.floor(frame)).sag) / K
  return {
    x: at.x - c * away + st.x + (an ? an.x : 0), y: at.y - s * away + st.y + (an ? an.y : 0), heading: at.heading - (an ? an.yaw : 0),
    pitch, roll,
    risen: an ? risen + (restOf(roll, pitch) - risen) * an.lie + an.up / K : risen
  }
}
export function hullPointAt(frame: number, fwd: number, left: number, up: number): [number, number, number] {
  const L = leanAt(frame), c = Math.cos(L.heading), s = Math.sin(L.heading), cp = Math.cos(L.pitch), sp = Math.sin(L.pitch)
  const z0 = up - BODY.risen * K, cr = Math.cos(L.roll), sr = Math.sin(L.roll), side = left * cr - z0 * sr, z = z0 * cr + left * sr, ahead = fwd * cp + z * sp
  return [L.x + ahead * c + side * s, L.y + ahead * s - side * c, z * cp - fwd * sp + L.risen * K]
}

export const barrelDroopAt = (frame: number): number => (frame < CUE.DOWN ? (STATE.dead.droop * stateAt(Math.floor(frame)).sag) / STATE.dead.sag : 0)
export function barrelPointAt(frame: number, fwd: number, left: number, up: number): [number, number, number] {
  const d = barrelDroopAt(frame), px = CANNON.pivotX * K, pz = (CANNON.z + BODY.risen) * K, x = fwd - px, z = up - pz
  return hullPointAt(frame, px + x * Math.cos(d) + z * Math.sin(d), left, pz - x * Math.sin(d) + z * Math.cos(d))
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
  const at = bossPlaceAt(frame), c = Math.cos(at.heading), s = Math.sin(at.heading), an = frame > CUE.FALL ? null : answeredAt(frame)
  return FEET.map((f, i) => {
    const h = HIPS[i]!, fwd = (f[0] + (f[0] - h[0]) * BODY.spread) * K, left = (f[1] + (f[1] - h[1]) * BODY.spread) * K
    const limb = an ? an.feet[i]! : null, rl = reelAt(frame)
    return { x: at.x + fwd * c + left * s + (limb ? limb.x : 0) + rl.x, y: at.y + fwd * s - left * c + (limb ? limb.y : 0) + rl.y }
  })
}

type P3 = [number, number, number]
const paged = (frame: number): ((p: readonly number[]) => P3) => (p) => hullPointAt(frame, p[0]! * K, p[1]! * K, (p[2]! + BODY.risen) * K)
export function legsAt(frame: number): { hip: P3; knee: P3; spike: P3; foot: P3; point: P3 | null }[] {
  const feet = feetAt(frame)
  return HIPS.map((h, i) => {
    const hip = hullPointAt(frame, h[0] * K, h[1] * K, (LEG.hipZ + BODY.risen) * K), foot: P3 = [feet[i]!.x, feet[i]!.y, 0]
    const an = frame > CUE.FALL ? null : answeredAt(frame), limb = an ? an.feet[i]! : null
    if (limb) foot[2] += limb.z
    const act = an && !an.free ? lashOf(an, i) : legActAt(Math.floor(frame), i)
    const reach = act ? (act.out * STAB.stake) / K : 0
    if (act) for (let n = 0; n < 3; n++) foot[n] = foot[n]! + (act.at[n]! - (n === 2 ? act.out * LEG.ankle * K : 0) - foot[n]!) * act.k
    if (limb && limb.pull !== 0) { foot[0] += (hip[0] - foot[0]) * limb.pull; foot[1] += (hip[1] - foot[1]) * limb.pull }
    if (limb && limb.ride) { const f = FEET[i]!, rest = hullPointAt(frame, (f[0] + (f[0] - h[0]) * BODY.spread) * K, (f[1] + (f[1] - h[1]) * BODY.spread) * K, 0); for (let n = 0; n < 3; n++) foot[n] = foot[n]! + (hip[n]! + (rest[n]! - hip[n]!) * (1 - (limb.curl ?? 0)) - foot[n]!) * limb.ride }
    const at: P3 = [foot[0] / K, -foot[1] / K, foot[2] / K]
    const knee = legIk([hip[0] / K, -hip[1] / K, hip[2] / K], at, (h[0] * h[1] > 0 ? 1 : -1) * LEG.lean + (act ? act.knee * act.k : 0), LEG.a * BODY.legs, LEG.b * BODY.legs + reach).knee
    const end = reach > 0 ? spearEnd(knee, at, LEG.b * BODY.legs, reach) : null
    const paged = (p: readonly number[]): P3 => [p[0]! * K, -p[1]! * K, p[2]! * K]
    return { hip, knee: paged(knee), spike: [knee[0] * K, -knee[1] * K, (knee[2] + ARMOUR.knee.long * ARMOUR.uneven[1]) * K], foot: end ? paged(end.foot) : foot, point: end ? paged(end.tip) : null }
  })
}

export function stakeAt(frame: number): { top: P3; tip: P3 } | null {
  const leg = legsAt(frame)[STAB.leg]!
  return leg.point ? { top: [leg.foot[0], leg.foot[1], leg.foot[2] + LEG.ankle * K], tip: leg.point } : null
}

export function bladesAt(frame: number): { root: P3; tip: P3 }[] {
  const to = paged(frame)
  return bodySpikes().map((b) => ({ root: to(b.at), tip: to([b.at[0]! + b.aim[0]! * b.tall, b.at[1]! + b.aim[1]! * b.tall, b.at[2]! + b.aim[2]! * b.tall]) }))
}

export function reachAt(frame: number): { feet: number; knees: number; kneeHigh: number; blades: number; bladeHigh: number } {
  const at = bossPlaceAt(frame), far = (p: P3): number => Math.hypot(p[0] - at.x, p[1] - at.y)
  const legs = legsAt(frame), blades = bladesAt(frame)
  return { feet: Math.max(...legs.map((l) => far(l.foot))), knees: Math.max(...legs.map((l) => far(l.knee))), kneeHigh: Math.max(...legs.map((l) => l.spike[2])), blades: Math.max(...blades.map((b) => far(b.tip))), bladeHigh: Math.max(...blades.map((b) => b.tip[2])) }
}

const onEye = (b: Blow): { y: number; z: number } | null => {
  const H = ARMOUR.helm
  if (b.kind === 'blast') return null
  const at = blowFile(b.frame), L = leanAt(at), c = Math.cos(L.heading), s = Math.sin(L.heading)
  if (b.from[0] * c + b.from[1] * s >= 0) return null
  const e = hullPointAt(at, (H.x + H.deep + H.bevel) * K, 0, (H.slit.z + BODY.risen) * K)
  return { y: ((b.x - e[0]) * s - (b.y - e[1]) * c) / K, z: H.slit.z + (b.z - e[2]) / Math.cos(L.pitch) / K }
}
export function eyeHotAt(frame: number): { y: number; z: number; heat: number; soft: number } {
  let best = { y: 0, z: ARMOUR.helm.slit.z as number, heat: 0, soft: 0 }
  let soft = 0
  const own = blowClock(frame)
  for (const b of BLOWS) {
    const age = own - b.frame
    if (age < 0 || age > EYE_FILM.seen) continue
    const at = onEye(b)
    if (!at) continue
    const heat = Math.exp(-age / EYE_FILM.cool)
    soft = Math.max(soft, 1 - age / EYE_FILM.seen)
    if (heat > best.heat) best = { ...at, heat, soft: 0 }
  }
  return { ...best, soft }
}
export function eyeStruckAt(b: Blow, frame: number): [number, number, number] | null {
  const H = ARMOUR.helm, at = onEye(b)
  if (!at) return null
  const side = at.y < 0 ? -1 : 1
  const y = side * Math.min(H.slit.y[1], Math.max(H.slit.y[0], Math.abs(at.y)))
  const z = Math.min(H.slit.z + H.slit.high / 2, Math.max(H.slit.z - H.slit.high / 2, at.z))
  return hullPointAt(frame, (H.x + H.deep + H.bevel) * K, y * K, (z + BODY.risen) * K)
}
