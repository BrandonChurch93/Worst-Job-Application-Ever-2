import * as THREE from 'three'
import { HIPS, LEG } from '../../../boss/look1/numbers'
import { K, legIk } from '../../../boss/look1/pose'
import { GRID, at } from '../clock'

// FIGHT SCENE, THE KILL, bars 52 and 53 (the finish, s8): on each break one part of the machine tears off on the beat and flies clear across the lens,
// and sparks and smoke stand at the wound until the legs go on 53.3. The boss's cell calls tear(n, m, s) after its own pose. All PICKS.
export const TEARS = { on: true }

interface Holder { look: { object: THREE.Object3D }; group: THREE.Object3D }
// tall: the boss's cell hands this on the frames where the whole figure is drawn standing (the death's second trial): then the legs of STAND leave in place of those of BREAKS and the parts lie until 54.1.
// sag: how far the standing figure has dropped on this frame (pixels over the floor, as the cell gives it to the states): a torn leg is free of the body and does not fold under it.
// stoodAt: where the figure stood and how far it had dropped on any frame of the scene (a drop under 0 is a lift). When it is handed in, a torn leg of the standing figure reads nothing more of the frame's pose: it keeps one fold, is set where the body stood on the beat of its break at the height its hip hung at there, and falls from that.
interface Was { x: number; y: number; heading: number; sag: number }
interface Stood { x: number; y: number; heading: number; gone?: number; tall?: boolean; sag?: number; stoodAt?: (n: number) => Was }

// leg: which leg leaves whole (null: the seat round the cap, where a gun leaves). size: how large the break is against the last one. reach: how far out it goes, set to the eye on that break. turn: degrees its way is turned about the upright from straight out, under a quarter turn, so it stays in that eye and never goes across the cap. kick: its speed upward as it leaves. fall: how hard it is pulled down again, so it is back on the floor inside its eye. about: the line it turns about as it flies, set along that eye's sight so the leg keeps its bent shape to the eye (null: a line of its own).
// lay: a leg falls over flat, turned so many degrees by the time it lands about the line on the floor from its hip to its foot (its spin and `about` are then not used).
interface Break { on: string; leg: number | null; size: number; reach: number; turn: number; kick: number; fall: number; about: readonly [number, number, number] | null; lay?: number }
export const BREAKS = [
  { on: '52.1', leg: null, size: 0.55, reach: 340, turn: -25, kick: 420, fall: 2600, about: null },
  { on: '52.4', leg: 0, size: 0.8, reach: 110, turn: 45, kick: 300, fall: 4000, about: [0, 0, 1] },
  { on: '53.1', leg: 2, size: 1, reach: 200, turn: -85, kick: 1100, fall: 7000, about: [0.88, 0.38, -0.3] },
  { on: '53.2', leg: 3, size: 1.25, reach: 260, turn: 88, kick: 900, fall: 7000, about: [1, 1, 1] }
] as readonly Break[]
// The pair left standing is one corner and its opposite (legs 1 and 2); the last torn leg goes on the frame of the drop.
export const STAND = [
  BREAKS[0]!,
  { on: '52.4', leg: 0, size: 0.8, reach: 170, turn: 50, kick: 300, fall: 4000, about: null, lay: 90 },
  { on: '53.1', leg: 3, size: 1, reach: 260, turn: 88, kick: 500, fall: 7000, about: null, lay: 90 },
  { on: '53.3', leg: 2, size: 1.25, reach: 104, turn: 87, kick: 150, fall: 9000, about: null, lay: 90 }
] as readonly Break[]
const UNTIL = '53.3', STAND_UNTIL = '54.1'
// Each part flies straight out from the cap, on the floor's plane the line from the cap through its root: away from the cap, never across it. It leaves fast and is braked, so it comes to lie its break's `reach` away, free of the body, and stays in the picture.
// big: a torn leg is drawn this much larger than life in its flight only, life size as it leaves and where it comes to lie.
// floor: no point of a thrown part that is drawn goes under the floor; it is lifted to lie on it.
const THROW = { brake: 0.035, spin: 9, lie: 14, big: 1, swell: 0.03, shrink: 0.12, floor: 0 } as const
const SEAT = { far: 46, low: 8 } as const
const SPARK = { n: 16, speed: [420, 1500], life: [0.22, 0.5], fall: 1700, size: 24, again: 12, few: 5 } as const
const SMOKE = { n: 5, round: 34, rise: 150, drift: 60, size: [48, 174], k: 0.5 } as const
// The flash sits at the wound, a little out from the cap so the body does not hide it, small and torn, so the leg itself stays solid.
const FLASH = { full: 2, tail: 8, r: 120, after: 70, lift: 30, out: 0.3, spikes: 9 } as const
const EMBER = { frames: 30, size: 34, trail: 6, step: 1.5 } as const
const GUN = 'look1-gun'
const HOT = new THREE.Color(3, 1.5, 0.5)
const SOOT = new THREE.Color(0.05, 0.045, 0.04)
const WHITE = new THREE.Color(4, 2.6, 1.2)

const hash = (a: number, b: number, c: number): number => {
  let h = (Math.imul(a + 1, 374761393) ^ Math.imul(b + 1, 668265263) ^ Math.imul(c + 1, 2147483647)) >>> 0
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
const bump = (u: number): number => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u))

function soft(torn = 0): THREE.DataTexture {
  const w = torn ? 64 : 32, data = new Uint8Array(w * w * 4)
  for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
    const x = i + 0.5 - w / 2, y = j + 0.5 - w / 2, turn = (Math.atan2(y, x) / (2 * Math.PI) + 0.5) * torn, n = Math.floor(turn), ph = turn - n
    const edge = torn ? 0.22 + 0.78 * hash(n % torn, 7, 9) * Math.pow(1 - Math.abs(2 * ph - 1), 2.2) : 1
    const r = Math.hypot(x, y) / (w / 2) / edge, a = Math.max(0, 1 - r)
    data.set([255, 255, 255, Math.round(255 * a * a)], (j * w + i) * 4)
  }
  const t = new THREE.DataTexture(data, w, w)
  t.magFilter = THREE.LinearFilter
  t.minFilter = THREE.LinearFilter
  t.needsUpdate = true
  return t
}

interface Kit { root: THREE.Group; sparks: THREE.Sprite[][]; smoke: THREE.Sprite[][]; flash: THREE.Sprite[]; ember: THREE.Sprite[]; trail: THREE.Sprite[][] }
function kitOf(m: Holder): Kit {
  const had = m.group.userData.tears as Kit | undefined
  if (had) return had
  const map = soft(), root = new THREE.Group()
  const spark = new THREE.SpriteMaterial({ map, color: HOT, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, transparent: true })
  const one = (mat: THREE.SpriteMaterial): THREE.Sprite => { const s = new THREE.Sprite(mat); s.visible = false; root.add(s); return s }
  const dark = (): THREE.SpriteMaterial => new THREE.SpriteMaterial({ map, color: SOOT, depthWrite: false, toneMapped: false, transparent: true, opacity: 0 })
  const full = soft(FLASH.spikes)
  const streak = new THREE.SpriteMaterial({ map, color: HOT, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, transparent: true })
  const lit = (): THREE.SpriteMaterial => new THREE.SpriteMaterial({ map: full, color: WHITE, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, transparent: true, opacity: 0 })
  const kit: Kit = {
    root,
    sparks: BREAKS.map(() => Array.from({ length: SPARK.n + SPARK.few }, () => one(spark))),
    smoke: BREAKS.map(() => Array.from({ length: SMOKE.n }, () => one(dark()))),
    flash: BREAKS.map(() => one(lit())),
    ember: BREAKS.map(() => one(lit())),
    trail: BREAKS.map(() => Array.from({ length: EMBER.trail }, () => one(streak)))
  }
  root.name = 'fight-tears'
  ;(m.group.parent ?? m.group).add(root)
  m.group.userData.tears = kit
  return kit
}

const P = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3(), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), AXIS = new THREE.Vector3(), M = new THREE.Matrix4(), S = new THREE.Vector3()

const smooth = (u: number): number => { const c = Math.min(1, Math.max(0, u)); return c * c * (3 - 2 * c) }
const landed = (b: Break, z0: number): number => (b.kick + Math.sqrt(b.kick ** 2 + 2 * b.fall * Math.max(0, z0 - THROW.lie))) / b.fall
const arc = (t: number, b: Break, way: readonly number[], z0: number): THREE.Vector3 => {
  const size = b.size, out = b.reach * (0.85 + 0.15 * size) * (1 - Math.exp(-t / THROW.brake)), u = Math.min(t, landed(b, z0))
  return D.set(way[0]! * out, way[1]! * out, Math.max(Math.min(0, THROW.lie - z0), b.kick * u - 0.5 * b.fall * u * u))
}

// A part leaves whole: its pieces turn as one about the middle one and fly on one arc, then lie where they land; once the old body's own death takes the parts, it is not drawn.
function fly(leg: THREE.Object3D[], b: Break, k: number, t: number, size: number, late: boolean, way: readonly number[], laid: Laid[]): void {
  const knee = leg[leg.length >> 1]!
  knee.getWorldPosition(C)
  arc(t, b, way, C.z)
  const about = b.about, flat = b.lay !== undefined && leg.length === 3
  if (flat) AXIS.copy(leg[2]!.getWorldPosition(P)).sub(leg[0]!.getWorldPosition(P)).setZ(0).normalize()
  else if (about) AXIS.set(about[0], about[1], about[2]).normalize()
  else AXIS.set(hash(k, 1, 5) - 0.5, hash(k, 2, 5) - 0.5, 0.6 + hash(k, 3, 5)).normalize()
  R.setFromAxisAngle(AXIS, flat ? ((b.lay ?? 0) * Math.PI) / 180 * Math.min(1, t / landed(b, C.z)) : THROW.spin * size * Math.min(t, landed(b, C.z)))
  const big = leg.length > 1 ? 1 + (THROW.big - 1) * smooth(t / THROW.swell) * (1 - smooth((t - landed(b, C.z) + THROW.shrink) / THROW.shrink)) : 1
  for (const o of leg) {
    if (late || !o.parent) { o.visible = false; continue }
    o.getWorldPosition(P).sub(C).multiplyScalar(big).applyQuaternion(R).add(C).add(D)
    o.scale.multiplyScalar(big)
    o.parent.getWorldQuaternion(Q)
    o.quaternion.premultiply(Q).premultiply(R).premultiply(Q.invert())
    o.position.copy(o.parent.worldToLocal(P))
  }
  if (late) return
  let low = Infinity
  for (const o of leg) {
    o.updateWorldMatrix(false, true)
    o.traverseVisible((q) => {
      const g = (q as THREE.Mesh).geometry as THREE.BufferGeometry | undefined
      if (!g || laid.some((l) => l.o === q)) return
      const pts = g.getAttribute('position')
      for (let i = 0; pts && i < pts.count; i++) low = Math.min(low, P.fromBufferAttribute(pts, i).applyMatrix4(q.matrixWorld).z)
    })
  }
  const rest = smooth((t - landed(b, C.z) + THROW.shrink) / THROW.shrink)
  const up = (Math.max(0, THROW.floor - low) * (1 - rest) + (THROW.floor - low) * rest) * smooth(t / THROW.swell)
  if (Number.isFinite(up) && up !== 0) for (const o of leg) if (o.parent) { o.getWorldPosition(P).z += up; o.position.copy(o.parent.worldToLocal(P)) }
}

// A torn leg of the standing figure is folded as it stood before the drop: the hip back up by the drop, the same fold the states give a standing leg.
function unsag(leg: THREE.Object3D[], i: number, sag: number): void {
  const up = leg[0]!, low = leg[1]!, foot = leg[2]!, h = HIPS[i]!, long = low.scale.x
  up.position.z += sag / K
  const ik = legIk([up.position.x, up.position.y, up.position.z], [foot.position.x, foot.position.y, foot.position.z], (h[0] * h[1] > 0 ? 1 : -1) * LEG.lean, LEG.a * long, LEG.b * long)
  up.rotation.set(0, -ik.up, ik.yaw)
  low.position.set(...ik.knee)
  low.rotation.set(0, -ik.down, ik.yaw2)
}
// The one fold a torn leg of the standing figure keeps. hipZ: how high each hip stands in the fight, in the look's own units, MEASURED standing in bars 52 and 53. foot: where each foot stood on its break, in the look's plane as HIPS, MEASURED on the breaks of STAND (leg 1 is never torn). reach: a foot hangs under a lifted hip once the leg passes this share of its length, as the states pose a lifted leg.
export const LAIN = { hipZ: [255, 255, 307, 307], foot: [[415, 448], [522, -356], [-456, 536], [-563, -536]], reach: 0.8 } as const
export const stoodLeg = (i: number, long: number, rise: number, heading: number): { hip: [number, number, number]; knee: [number, number, number]; foot: [number, number, number]; up: [number, number, number]; low: [number, number, number]; turn: number } => {
  const h = HIPS[i]!, f = LAIN.foot[i]!, c = Math.cos(heading), sn = Math.sin(heading)
  const hip: [number, number, number] = [h[0] * c - h[1] * sn, h[0] * sn + h[1] * c, LAIN.hipZ[i]! + rise / K]
  const fx = f[0] * c - f[1] * sn, fy = f[0] * sn + f[1] * c, wide = Math.hypot(fx - hip[0], fy - hip[1]), reach = (LEG.a + LEG.b) * long * LAIN.reach
  const foot: [number, number, number] = [fx, fy, Math.max(0, hip[2] - Math.sqrt(Math.max(0, reach * reach - wide * wide)))]
  const ik = legIk(hip, foot, (h[0] * h[1] > 0 ? 1 : -1) * LEG.lean, LEG.a * long, LEG.b * long)
  return { hip, knee: ik.knee, foot, up: [0, -ik.up, ik.yaw], low: [0, -ik.down, ik.yaw2], turn: Math.atan2(foot[1] - hip[1], foot[0] - hip[0]) }
}
const W = new THREE.Matrix4(), L = new THREE.Matrix4(), E = new THREE.Euler()
function stand(leg: THREE.Object3D[], i: number, was: Was): void {
  const p = stoodLeg(i, leg[1]!.scale.x, Math.max(0, -was.sag), was.heading)
  W.makeScale(K, K, K).setPosition(was.x - 960, 540 - was.y, 0)
  const set = (o: THREE.Object3D, to: readonly number[], r: readonly number[]): void => {
    if (!o.parent) return
    L.compose(P.set(to[0]!, to[1]!, to[2]!), Q.setFromEuler(E.set(r[0]!, r[1]!, r[2]!)), o.scale)
    o.parent.updateWorldMatrix(true, false)
    M.copy(o.parent.matrixWorld).invert().multiply(W).multiply(L).decompose(o.position, o.quaternion, S)
  }
  set(leg[0]!, p.hip, p.up)
  set(leg[1]!, p.knee, p.low)
  set(leg[2]!, p.foot, [0, 0, p.turn])
}
// A piece the boss's kit has already shed from a leg and laid in the room (it is still the leg's child, but lies more than `far` from it) stays where the kit laid it when the leg is torn.
const HELD = { far: 200 } as const
interface Laid { o: THREE.Object3D; at: THREE.Matrix4 }
const laidOn = (leg: THREE.Object3D[]): Laid[] => leg.flatMap((p) => {
  p.getWorldPosition(P)
  return p.children.filter((o) => o.getWorldPosition(C).distanceTo(P) > HELD.far).map((o) => ({ o, at: o.matrixWorld.clone() }))
})
const relay = (laid: Laid[]): void => { for (const l of laid) if (l.o.parent) { l.o.parent.updateWorldMatrix(true, false); M.copy(l.o.parent.matrixWorld).invert().multiply(l.at).decompose(l.o.position, l.o.quaternion, S) } }

// The gun that the old death throws clear (the second of the look); the first lies on the floor for the walk and is never touched.
function tornGun(look: THREE.Object3D): THREE.Object3D[] {
  const guns: THREE.Object3D[] = []
  look.traverse((o) => { if (o.name === GUN) guns.push(o) })
  const gun = guns[1]
  return gun && gun.visible ? [gun] : []
}
const outFrom = (cap: THREE.Vector3, root: THREE.Vector3, turn: number): readonly number[] => {
  const dx = root.x - cap.x, dy = root.y - cap.y, d = Math.hypot(dx, dy) || 1, a = (turn * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a)
  return [(dx * c - dy * sn) / d, (dx * sn + dy * c) / d]
}

export const tear = (n: number, m: Holder, s: Stood): void => {
  const kit = m.group.userData.tears as Kit | undefined
  if (kit) for (const o of kit.root.children) o.visible = false
  const breaks = s.tall === true ? STAND : BREAKS
  if (!TEARS.on || n < at(breaks[0]!.on)) return
  const look = m.look.object
  look.updateWorldMatrix(true, true)
  const fx = kitOf(m), late = n >= at(s.tall === true ? STAND_UNTIL : UNTIL), fps = GRID.fps
  const wounds: (THREE.Vector3 | null)[] = breaks.map((b) => {
    if (n < at(b.on) || late) return null
    if (b.leg === null) {
      const cap = look.getObjectByName('boss-button')
      if (!cap) return null
      const w = cap.getWorldPosition(new THREE.Vector3())
      return w.set(w.x - Math.cos(s.heading) * SEAT.far, w.y + SEAT.far, w.z - SEAT.low)
    }
    const hip = look.getObjectByName(`thigh.${b.leg}`)
    return hip && hip.visible ? hip.getWorldPosition(new THREE.Vector3()) : null
  })
  const ends: (THREE.Object3D | null)[] = breaks.map(() => null)
  const cap = look.getObjectByName('boss-button')?.getWorldPosition(new THREE.Vector3()) ?? new THREE.Vector3(s.x, s.y, 0)
  const ways: (readonly number[])[] = breaks.map((b, k) => outFrom(cap, wounds[k] ?? cap, b.turn))
  breaks.forEach((b, k) => {
    if (n < at(b.on)) return
    const leg = b.leg === null ? tornGun(look) : ['thigh', 'shin', 'foot'].map((p) => look.getObjectByName(`${p}.${b.leg}`)).filter((o): o is THREE.Object3D => o !== undefined)
    if (leg.length !== (b.leg === null ? 1 : 3)) return
    if (b.leg === null && wounds[k]) leg[0]!.getWorldPosition(wounds[k]!)
    const laid = s.tall === true ? laidOn(leg) : []
    const was = s.tall === true && b.leg !== null && s.stoodAt ? s.stoodAt(at(b.on)) : null
    if (was) stand(leg, b.leg!, was)
    else if (s.tall === true && b.leg !== null && (s.sag ?? 0) > 0) unsag(leg, b.leg, s.sag!)
    ways[k] = outFrom(was ? C.set(was.x - 960, 540 - was.y, 0) : cap, leg[0]!.getWorldPosition(P), b.turn)
    fly(leg, b, k, (n - at(b.on)) / fps, b.size, late, ways[k]!, laid)
    relay(laid)
    if (leg[0]!.visible) ends[k] = leg[0]!
  })
  fx.root.updateWorldMatrix(true, false)
  const put = (o: THREE.Sprite, x: number, y: number, z: number, size: number): void => {
    o.position.copy(fx.root.worldToLocal(P.set(x, y, z)))
    o.scale.setScalar(size)
    o.visible = size > 0.5
  }
  breaks.forEach((b, k) => {
    const w = wounds[k]
    if (!w) return
    const f = n - at(b.on), t = f / fps
    fx.sparks[k]!.forEach((o, j) => {
      const first = j < SPARK.n
      const round = first ? 0 : Math.floor(f / SPARK.again)
      if (!first && round < 1) return
      const age = first ? t : (f - round * SPARK.again) / fps
      const life = SPARK.life[0] + (SPARK.life[1] - SPARK.life[0]) * hash(k, j, round)
      if (age >= life) return
      const a = 2 * Math.PI * hash(k, j, round + 101), up = 0.2 + 0.8 * hash(k, j, round + 202)
      const v = (SPARK.speed[0] + (SPARK.speed[1] - SPARK.speed[0]) * hash(k, j, round + 303)) * (first ? b.size : 0.5)
      const flat = Math.sqrt(1 - up * up * 0.6)
      put(o, w.x + Math.cos(a) * flat * v * age + ways[k]![0]! * v * age * 0.6, w.y + Math.sin(a) * flat * v * age + ways[k]![1]! * v * age * 0.6, Math.max(0, w.z + up * v * 0.7 * age - 0.5 * SPARK.fall * age * age), SPARK.size * b.size * (1 - age / life) + 1)
    })
    fx.smoke[k]!.forEach((o, j) => {
      const u = f / SMOKE.round - j / SMOKE.n
      if (u < 0) return
      const turn = Math.floor(u), ph = u - turn, age = (ph * SMOKE.round) / fps
      const side = (hash(k, j, turn + 404) - 0.5) * SMOKE.drift
      ;(o.material as THREE.SpriteMaterial).opacity = SMOKE.k * bump(ph)
      put(o, w.x + side * ph, w.y + side * 0.5 * ph, w.z + SMOKE.rise * age, (SMOKE.size[0] + (SMOKE.size[1] - SMOKE.size[0]) * ph) * b.size)
    })
    if (f < FLASH.full + FLASH.tail) {
      const o = fx.flash[k]!, hot = f < FLASH.full, r = (hot ? FLASH.r : FLASH.after) * b.size
      const dx = w.x - cap.x, dy = w.y - cap.y, d = Math.hypot(dx, dy) || 1
      ;(o.material as THREE.SpriteMaterial).opacity = hot ? 1 : 0.6 * (1 - (f - FLASH.full) / FLASH.tail)
      put(o, w.x + (dx / d) * FLASH.out * r, w.y + (dy / d) * FLASH.out * r, w.z + FLASH.lift * b.size, r)
    }
    const end = ends[k]
    if (end && f < EMBER.frames) {
      const o = fx.ember[k]!
      end.getWorldPosition(C)
      ;(o.material as THREE.SpriteMaterial).opacity = 1 - f / EMBER.frames
      put(o, C.x, C.y, C.z, EMBER.size * b.size)
      fx.trail[k]!.forEach((q, j) => {
        const back = t - ((j + 1) * EMBER.step) / fps
        if (back <= 0) return
        arc(back, b, ways[k]!, w.z)
        put(q, w.x + D.x, w.y + D.y, Math.max(0, w.z + D.z), EMBER.size * b.size * (1 - (j + 1) / (EMBER.trail + 1)) * (1 - f / EMBER.frames) + 1)
      })
    }
  })
}
