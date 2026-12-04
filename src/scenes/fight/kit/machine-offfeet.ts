import * as THREE from 'three'
import { FURNACE } from '../../../boss/look1/dread'
import { HIPS, HULL, LEG } from '../../../boss/look1/numbers'
import { K, legIk } from '../../../boss/look1/pose'
import type { Emitter } from '../../../real/types'
import type { Spot } from '../contract'
import { HULL as PLACE, act, bared, opened, pointOf, type Stance } from './machine-acts'
import type { Machine } from './machine-stand'

export const OFFFEET = {
  on: false as boolean,
  side: 1 as 1 | -1,
  lies: 0.96,
  turns: 0,
  yaw: 0,
  pitch: 0.4,
  pivot: (HULL.top + HULL.belly) / 2,
  low: { left: 410, right: 346 },
  high: 150,
  bounce: { frames: 8, high: 22, rock: 0.1 },
  hop: 40,
  reach: 0.95,
  air: { fore: 420, out: 520, down: 150, in: 0.25, out2: 0.25 },
  trail: { back: [480, 200], fore: 60, out: [340, 180], down: [320, 560] },
  down: { fore: [330, -310], belly: [330, 370], z: 100 },
  slack: { fore: [230, -200], belly: [600, 640], z: 100 },
  rise: { low: 0.6, high: 0.25 },
  fire: 0.2,
  bore: 14.8,
  floor: 0
} as const

export interface OffFeetClock { blow: number; lands: number; up: number; stands: number }
export interface OffFeetWay { from: { x: number; y: number }; to: { x: number; y: number }; heading: number; side?: 1 | -1; yaw?: number }
export interface OffFeetAt { side: 1 | -1; x: number; y: number; rest: number; lift: number; roll: number; yaw: number; pitch: number; off: number; air: number; down: number; rise: number }

const clamp = (u: number): number => Math.min(1, Math.max(0, u))
const ease = (u: number): number => { const k = clamp(u); return k * k * (3 - 2 * k) }

export function offFeetAt(n: number, c: OffFeetClock, w: OffFeetWay): OffFeetAt | null {
  if (!OFFFEET.on || n < c.blow || n >= c.stands) return null
  const O = OFFFEET, side = w.side ?? O.side, yaw = w.yaw ?? O.yaw, whole = side * O.lies + side * 2 * Math.PI * O.turns
  if (n < c.lands) {
    const u = (n - c.blow) / Math.max(1, c.lands - c.blow)
    return { side, x: w.from.x + (w.to.x - w.from.x) * u, y: w.from.y + (w.to.y - w.from.y) * u, rest: ease(u), lift: O.high * 4 * u * (1 - u), roll: whole * (1 - (1 - u) * (1 - u)), yaw: yaw * u, pitch: O.pitch * Math.sin(Math.PI * u), off: ease(u / O.air.in), air: ease(u / O.air.in) * (1 - ease((u - 1 + O.air.out2) / O.air.out2)), down: ease((u - 1 + O.air.out2) / O.air.out2), rise: 0 }
  }
  if (n < c.up) {
    const v = clamp((n - c.lands) / O.bounce.frames), spring = Math.sin(Math.PI * v) * (1 - v)
    return { side, x: w.to.x, y: w.to.y, rest: 1, lift: O.bounce.high * spring, roll: side * (O.lies - O.bounce.rock * spring), yaw, pitch: 0, off: 1, air: 0, down: 1, rise: 0 }
  }
  const r = (n - c.up) / Math.max(1, c.stands - c.up), e = ease(r)
  return { side, x: w.to.x, y: w.to.y, rest: 1 - e, lift: O.hop * Math.sin(Math.PI * r), roll: side * O.lies * (1 - e), yaw: yaw * (1 - e), pitch: 0, off: 1 - e, air: 0, down: 1, rise: r }
}

export const offFeetBore = (n: number, c: OffFeetClock, w: OffFeetWay): Spot | null => {
  const a = offFeetAt(n, c, w)
  if (!a) return null
  const d = OFFFEET.bore, stood = PLACE.bores.z + d, pivot = stood + ((a.side < 0 ? OFFFEET.low.left : OFFFEET.low.right) * K - stood) * a.rest + a.lift
  const f = PLACE.bores.fore, q = Math.cos(a.pitch), k = Math.sin(a.pitch), drop = d * q - f * k
  return pointOf({ x: a.x, y: a.y, heading: w.heading - a.yaw }, f * q + d * k, drop * Math.sin(a.roll), pivot - drop * Math.cos(a.roll))
}

interface Parts { body: THREE.Object3D; figure: THREE.Object3D; legs: { upper: THREE.Object3D; lower: THREE.Object3D; foot: THREE.Object3D }[]; fire: THREE.Object3D | null; flats: THREE.Material[]; sparks: THREE.Material[] }
const found = new WeakMap<Machine, Parts>()
const partsOf = (m: Machine): Parts => {
  const had = found.get(m)
  if (had) return had
  const body = m.look.object.getObjectByName('boss-button')?.parent
  const figure = body?.parent
  if (!body || !figure) throw new Error('machine off its feet: no body in this object')
  const legs = [0, 1, 2, 3].map((i) => ({ upper: figure.getObjectByName(`thigh.${i}`), lower: figure.getObjectByName(`shin.${i}`), foot: figure.getObjectByName(`foot.${i}`) }))
  if (legs.some((l) => !l.upper || !l.lower || !l.foot)) throw new Error('machine off its feet: legs not found')
  const fire = body.children.find((c) => c.type === 'Group' && c.children.length > 0 && c.children.every((f) => f.type === 'Group' && Math.abs(f.position.z - (HULL.top + 2)) < 1e-6)) ?? null
  const dress = figure.children.find((c) => c !== body && c.type === 'Group' && c.children.some((s) => (s as THREE.Sprite).isSprite) && c.children.some((s) => (s as THREE.Mesh).isMesh))
  const flats = dress ? dress.children.filter((c) => (c as THREE.Mesh).isMesh).map((c) => (c as THREE.Mesh).material as THREE.Material) : []
  const sparks = dress ? dress.children.filter((c) => (c as THREE.Sprite).isSprite).map((c) => (c as THREE.Sprite).material as THREE.Material).slice(-FURNACE.embers) : []
  const p: Parts = { body, figure, legs: legs as Parts['legs'], fire, flats, sparks }
  found.set(m, p)
  return p
}

const Q = new THREE.Quaternion(), QI = new THREE.Quaternion(), QY = new THREE.Quaternion(), QP = new THREE.Quaternion(), QF = new THREE.Quaternion(), Q0 = new THREE.Quaternion()
const B0 = new THREE.Vector3(), P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), FORE = new THREE.Vector3(), DECK = new THREE.Vector3(), UP = new THREE.Vector3(0, 0, 1)
const A = new THREE.Vector3(), D = new THREE.Vector3(), S = new THREE.Vector3(), T = new THREE.Vector3(), H = new THREE.Vector3(), W = new THREE.Vector3()
const LEFT = new THREE.Vector3(), WAY = new THREE.Vector3(), SPARE = new THREE.Vector3(), ROOM = new THREE.Matrix4()

export function offFeet(n: number, m: Machine, s: Stance, c: OffFeetClock, w: OffFeetWay, light?: (e: Emitter) => void): boolean {
  const at = offFeetAt(n, c, w)
  if (!at) return false
  const O = OFFFEET
  act(n, m, { ...s, x: at.x, y: at.y, heading: w.heading, walked: 0, vx: 0, vy: 0 }, light)
  const p = partsOf(m)
  if (!p.figure.visible) return true
  B0.copy(p.body.position)
  Q0.copy(p.body.quaternion)
  P0.set(0, 0, O.pivot).applyQuaternion(Q0).add(B0)
  FORE.set(1, 0, 0).applyQuaternion(Q0).setZ(0).normalize()
  LEFT.set(-FORE.y, FORE.x, 0)
  Q.setFromAxisAngle(LEFT, -at.pitch).premultiply(QP.setFromAxisAngle(FORE, at.roll)).premultiply(QY.setFromAxisAngle(UP, at.yaw))
  QI.copy(Q).invert()
  P1.copy(P0).setZ(P0.z + ((at.side < 0 ? O.low.left : O.low.right) - P0.z) * at.rest + at.lift / K)
  DECK.set(0, 0, 1).applyQuaternion(Q).setZ(0)
  if (DECK.lengthSq() < 1e-6) DECK.set(-FORE.y, FORE.x, 0).multiplyScalar(-at.side)
  DECK.normalize()
  FORE.applyQuaternion(QY)
  WAY.set(w.to.x - w.from.x, w.from.y - w.to.y, 0)
  const flown = WAY.lengthSq() > 1e-6
  if (flown) {
    p.figure.updateWorldMatrix(true, false)
    const room = m.group.parent
    ROOM.copy(p.figure.matrixWorld)
    if (room) { room.updateWorldMatrix(true, false); ROOM.premultiply(new THREE.Matrix4().copy(room.matrixWorld).invert()) }
    ROOM.decompose(SPARE, QF, SPARE)
    WAY.normalize().applyQuaternion(QF.invert()).applyQuaternion(QI)
  }
  p.body.quaternion.copy(Q0).premultiply(Q)
  p.body.position.copy(B0).sub(P0).applyQuaternion(Q).add(P1)
  p.legs.forEach((l, i) => {
    if (!l.upper.visible) return
    const h = HIPS[i]!, fore = h[0] > 0 ? 1 : -1, out = h[1] > 0 ? 1 : -1, under = out === -at.side
    const long = l.lower.scale.x, reach = (LEG.a + LEG.b) * long * (1 - (1 - O.reach) * at.off)
    H.copy(l.upper.position).sub(P0)
    S.copy(l.foot.position).sub(P1).applyQuaternion(QI)
    const ahead = flown && H.x * WAY.x + H.y * WAY.y > 0 ? 1 : 0
    if (flown) A.set(H.x + fore * O.trail.fore, H.y + out * O.trail.out[ahead], H.z - O.trail.down[ahead]).addScaledVector(WAY, -O.trail.back[ahead])
    else A.set(H.x + fore * O.air.fore, H.y + out * O.air.out, H.z - O.air.down)
    const lie = under ? O.down : O.slack
    D.copy(FORE).multiplyScalar(lie.fore[fore > 0 ? 0 : 1]).addScaledVector(DECK, -lie.belly[fore > 0 ? 0 : 1]).setZ(lie.z - P1.z).applyQuaternion(QI)
    const back = at.rise > 0 ? ease(under ? at.rise / O.rise.low : (at.rise - O.rise.high) / (1 - O.rise.high)) : 0
    const down = at.down * (1 - back), stood = 1 - at.air - down
    T.set(0, 0, 0).addScaledVector(S, stood).addScaledVector(A, at.air).addScaledVector(D, down)
    const sunk = W.copy(T).applyQuaternion(Q).z + P1.z
    if (sunk < 0) T.addScaledVector(W.copy(UP).applyQuaternion(QI), -sunk)
    T.z += LEG.ankle
    T.sub(H)
    if (T.length() > reach) T.setLength(reach)
    T.add(H)
    T.z -= LEG.ankle
    const ik = legIk([H.x, H.y, H.z], [T.x, T.y, T.z], (h[0] * h[1] > 0 ? 1 : -1) * LEG.lean, LEG.a * long, LEG.b * long)
    l.upper.position.copy(H).applyQuaternion(Q).add(P1)
    l.upper.rotation.set(0, -ik.up, ik.yaw)
    l.upper.quaternion.premultiply(Q)
    l.lower.position.set(...ik.knee).applyQuaternion(Q).add(P1)
    l.lower.rotation.set(0, -ik.down, ik.yaw2)
    l.lower.quaternion.premultiply(Q)
    l.foot.position.copy(T).applyQuaternion(Q).add(P1)
    l.foot.quaternion.premultiply(Q)
  })
  if (s.shed === undefined) bared(opened(n), m)
  const lit = 1 - at.off
  if (p.fire) p.fire.scale.z *= O.fire + (1 - O.fire) * lit
  for (const f of p.flats) f.opacity *= O.floor + (1 - O.floor) * lit
  for (const f of p.sparks) f.opacity *= lit
  return true
}
