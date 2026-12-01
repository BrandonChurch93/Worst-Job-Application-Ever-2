import * as THREE from 'three'
import type { BossView } from '../view'
import type { Emitter } from '../../real/types'
import { buildModel, type Model } from './model'
import { CANNON, GUN, HATCH, SHIELD, WING, HULL } from './numbers'
import { BEAMLIT, LEGLIT, BENT, BREAKS, DEFAULTS, GONE, K, LEFT, PIECES, leftLie, leftPlates, lin, poseOf, STAYS_FILM, staysAt, smooth, thrown, type LookOptions, type Piece, type Pose, type Thrown } from './pose'
import { hash01 } from '../../core/random'
import { beamEdge, beamThrough, lookKit, setGlow, THROUGH } from './kit'
import { makeFx, type Fx } from './fx'
import { poseGun } from './gun'
import { makeShade } from './shade'
import { actView } from '../film/act'
import { filmFrameNow } from '../film/cues'
import { makeDread } from './dread'

export { poseOf, muzzleOf, bigMuzzleOf, weakOf, wordAt, buttonAt, SIZE, K, FALL, FORM, GONE, LEFT, PRESS, TURRET, TIMES, WORD, DEFAULTS } from './pose'
export type { LookOptions, Pose } from './pose'
export { EVENTS } from './events'
export { makeGun, poseGun } from './gun'
export type { Gun, GunState } from './gun'

export interface BossLookContext extends Partial<LookOptions> {
  // The live site's level, or null for a computed picture with everything on.
  level?: 'low' | 'medium' | 'high' | null
}

export interface BossLook {
  object: THREE.Object3D
  pose(view: BossView, dt: number, light?: (e: Emitter) => void): void
  setLevel(level: 'low' | 'medium' | 'high' | null): void
  dispose(): void
}

const char = (g: THREE.Object3D, on: boolean): void => g.traverse((o) => {
  const me = o as THREE.Mesh
  if (!me.isMesh || me.userData.twin) return
  me.userData.own ??= me.material
  me.material = on ? lookKit().scorched : me.userData.own
})

const tear = (g: THREE.Object3D, on: boolean): void => g.traverse((o) => {
  const me = o as THREE.Mesh
  if (!me.isMesh || me.userData.twin) return
  if (on) {
    me.userData.whole ??= me.material
    me.material = lookKit().torn
  } else if (me.userData.whole) me.material = me.userData.whole
})

const dress = (g: THREE.Object3D, as: THREE.Material): void => g.traverse((o) => {
  const me = o as THREE.Mesh
  if (!me.isMesh || me.userData.twin) return
  me.userData.whole ??= me.material
  me.material = as
})
// What stands in the light of the beam and has not gone yet: a dark shape with a thin edge of the beam's light on the side turned to the tube and no hot rim. Its lamps keep their own light.
const shade = (g: THREE.Object3D): void => g.traverse((o) => {
  const me = o as THREE.Mesh
  if (!me.isMesh || me.userData.twin) return
  const own = me.material as THREE.Material & { isMeshBasicMaterial?: boolean }
  if (own.isMeshBasicMaterial || own.transparent) return
  me.userData.whole ??= me.material
  me.material = lookKit().inBeam
})
const heatOf = (heat: number): THREE.Material => { const k = lookKit(); return heat <= 0.02 ? k.cold : k.heated[Math.min(k.heated.length - 1, Math.floor(heat * k.heated.length))]! }
const SPIN = new THREE.Vector3()
const TURN = new THREE.Quaternion()
const LIE = new THREE.Quaternion()
const TILT = new THREE.Euler()

function apply(m: Model, legsRoot: THREE.Group, p: Pose): void {
  const b = m.body
  if (b.userData.torn) {
    for (const o of [m.hull, m.bay, ...m.wings, ...m.guns.map((g) => g.root), ...m.legs.flatMap((l) => [l.upper, l.lower, l.foot]), ...m.plates.map((q) => q.g)]) tear(o, false)
    b.userData.torn = false
  }
  b.position.set(0, 0, 0)
  b.rotation.set(0, 0, p.body.yaw)
  b.rotation.order = 'ZYX'
  const cy = Math.cos(p.body.yaw)
  const sy = Math.sin(p.body.yaw)
  b.position.set(p.body.x * cy - p.body.y * sy, p.body.x * sy + p.body.y * cy, p.body.z)
  b.rotation.set(p.body.roll, p.body.pitch, p.body.yaw)

  for (const o of [m.hull, m.bay, m.shield, ...m.wings, ...m.guns.map((g) => g.root), ...m.legs.flatMap((l) => [l.upper, l.lower, l.foot])]) o.scale.set(1, 1, 1)
  m.shield.rotation.set(0, 0, 0)
  for (const w of m.wings) w.rotation.set(0, 0, 0)
  m.hull.visible = p.hull.show
  m.hull.position.set(p.hull.x, p.hull.y, p.hull.z)
  m.bay.visible = p.hull.show
  m.bay.position.copy(m.hull.position)
  m.bay.rotation.set(0, 0, 0)

  m.button.position.set(p.button.jx, p.button.jy, p.button.z)
  m.button.scale.set(p.button.sx, p.button.sy, 1)

  m.wings.forEach((w, i) => {
    const side = i === 0 ? 1 : -1
    const out = p.wings[i]!
    w.visible = p.hull.show && out > 0.001
    w.position.set(p.hull.x, p.hull.y - side * (1 - out) * (WING.reach + 6), p.hull.z - (1 - Math.min(1, out)) * 4)
    w.rotation.x = -side * 0.1 * p.sag
    w.position.z -= 10 * p.sag
  })

  m.hatch.visible = p.hull.show && p.hatch.gone < 1
  m.hatch.position.set(p.hatch.x + p.hull.x - 260 * p.hatch.gone, p.hull.y + 180 * p.hatch.gone, p.hatch.z + p.hull.z + 300 * Math.sin(Math.PI * p.hatch.gone))
  m.hatch.rotation.set(2 * p.hatch.gone, 3 * p.hatch.gone, 0)
  setGlow(m.seam, p.hatch.seam)

  m.shield.visible = p.shield.show
  m.shield.position.set(-(1 - p.shield.slide) * 110, 0, 0)
  m.shieldGlass.scale.set(1, 1, Math.max(0.02, p.shield.rise))
  m.shieldGlass.position.z = (1 - Math.max(0.02, p.shield.rise)) * (SHIELD.z0 + 18)
  m.shieldGlass.visible = p.shield.broken < 0.02
  m.shieldEdge.visible = m.shieldGlass.visible
  m.shieldEdge.position.z = -(1 - Math.max(0.02, p.shield.rise)) * (SHIELD.z1 - SHIELD.z0 - 18)
  const torn = p.damage >= 2
  m.shieldGlassB.scale.copy(m.shieldGlass.scale)
  m.shieldGlassB.position.z = m.shieldGlass.position.z
  m.shieldEdgeB.position.z = m.shieldEdge.position.z
  const whole = m.shieldGlass.visible
  m.shieldStub.visible = whole && torn && p.shield.rise >= 1
  m.shieldGlass.visible = whole && !m.shieldStub.visible
  m.shieldEdge.visible = m.shieldGlass.visible
  m.shieldGlassB.visible = m.shieldGlass.visible
  m.shieldEdgeB.visible = m.shieldGlass.visible

  m.guns.forEach((g, i) => {
    const q = p.guns[i]!
    const side = i === 0 ? 1 : -1
    const out = p.wings[i]!
    g.root.visible = p.hull.show && q.rise > 0.001
    g.root.position.set(GUN.x + p.hull.x, side * GUN.y + p.hull.y - side * (1 - out) * (WING.reach + 6), GUN.z - 3 + p.hull.z - (1 - q.rise) * 70)
    poseGun(g, q)
    const bent = p.damage >= (i === 0 ? 1 : 2) ? 1 : 0
    g.barrels.rotation.order = 'ZYX'
    g.barrels.rotation.z = bent * BENT.yaw * (i === 0 ? 1 : -1)
    g.barrels.rotation.y = bent * BENT.droop
    g.root.rotation.set(-side * 0.16 * p.sag, 0.2 * p.sag * side, 0)
    g.root.position.z -= 22 * p.sag
  })

  p.legs.forEach((l, i) => {
    const g = m.legs[i]!
    const on = l.show > 0
    g.upper.visible = on
    g.lower.visible = on
    g.foot.visible = on
    if (!on) return
    g.upper.position.set(...l.hip)
    g.upper.rotation.set(0, -l.up, l.yaw)
    g.lower.position.set(...l.knee)
    g.lower.rotation.set(0, -l.down, l.yaw2)
    g.foot.position.set(...l.foot)
    g.foot.rotation.set(0, 0, l.footYaw)
  })
  void legsRoot

  for (const q of m.plates) q.g.visible = false
  for (const g of m.left) g.visible = false
  m.rim.visible = false
  if (p.gone > 0) {
    const [wx, wy] = p.blow
    const cyaw = Math.cos(-p.body.yaw)
    const syaw = Math.sin(-p.body.yaw)
    const bx = wx * cyaw - wy * syaw
    const by = wx * syaw + wy * cyaw
    // A piece leaves down the beam on its own side of it, falls, lands, bounces and skids: nothing moves toward the arrow and nothing crosses the button that stays.
    const sideOf = (dx: number, dy: number, ox: number, oy: number, id: number): number => { const c = dx * oy - dy * ox; return Math.abs(c) > 1e-6 ? Math.sign(c) : hash01(id, 2, 77) < 0.5 ? -1 : 1 }
    const fling = (o: THREE.Object3D, th: Thrown, g0: number, kind: Piece['kind'], dx: number, dy: number, sgn: number, id: number, inBody: boolean, note: boolean, pivot?: readonly [number, number, number], roll?: readonly [number, number]): void => {
      const pz = inBody ? p.body.z : 0
      const z0 = pz + (pivot ? pivot[2] : o.position.z)
      const q = thrown(th, p.gone, p.after, g0, z0, 0.85 + 0.3 * hash01(id, 6, 77))
      const hot = kind === 'wing' || kind === 'plate'
      const cx = pivot ? pivot[0] : o.position.x
      const cy0 = pivot ? pivot[1] : o.position.y
      const place = (x: number, y: number, z: number): [number, number, number] => {
        if (!inBody) return [p.x + x * K, p.y + y * K, z * K]
        const X = x + p.body.x
        const Y = y + p.body.y
        return [p.x + (X * cy - Y * sy) * K, p.y + (X * sy + Y * cy) * K, z * K]
      }
      if (q.t <= 0) {
        if (kind !== 'shield' && !th.keep && !(hot && q.heat > 0)) { shade(o); b.userData.torn = true }
        if (!hot || q.heat <= 0) return
        if (!th.keep) { dress(o, heatOf(0.2 + 0.3 * q.heat)); b.userData.torn = true }
        if (note) { const [x, y, z] = place(cx, cy0, z0); p.pieces.push({ kind, x, y, z, t: q.t, heat: q.heat, rest: 0, out: th.out, tail: [] }) }
        return
      }
      if (q.off) { o.visible = false; return }
      const heat = q.heat * (hot ? 1 : 0.6)
      if (kind !== 'shield') { dress(o, th.keep ? lookKit().scorched : lookKit().cold); b.userData.torn = true }
      SPIN.set(th.spin[0] * sgn, th.spin[1], th.spin[2] * sgn)
      const w = SPIN.length()
      SPIN.divideScalar(w)
      TURN.setFromAxisAngle(SPIN, th.out ? w * q.t : Math.PI * 2 * Math.max(1, Math.round((w * q.end) / (Math.PI * 2))) * q.turn)
      if (!th.out) {
        const e = smooth(q.turn)
        if (roll) LIE.setFromAxisAngle(SPIN.set(roll[0], roll[1], 0).normalize(), sgn * (Math.PI / 2) * e)
        else LIE.setFromEuler(TILT.set((th.lie?.[0] ?? 0) * e, (th.lie?.[1] ?? 0) * e, 0))
        TURN.multiply(LIE)
      }
      if (pivot) o.position.sub(SPIN.set(pivot[0], pivot[1], pivot[2])).applyQuaternion(TURN).add(SPIN)
      o.quaternion.premultiply(TURN)
      const [tx, ty] = !th.to ? [0, 0] : inBody ? laid(th.to[0], -sgn * th.to[1]) : [(th.to[0] * wx - sgn * th.to[1] * wy) / K, (th.to[0] * wy + sgn * th.to[1] * wx) / K]
      const off = (run: number): [number, number] => (th.to ? [((tx - cx) * run) / q.end, ((ty - cy0) * run) / q.end] : [(dx * q.speed - dy * sgn * q.drift) * run, (dy * q.speed + dx * sgn * q.drift) * run])
      const [ax, ay] = off(q.run)
      o.position.x += ax
      o.position.y += ay
      o.position.z += q.z - z0
      if (note) {
        const [x, y, z] = place(cx + ax, cy0 + ay, q.z)
        const tail: number[] = []
        for (let n = 0; n < q.tail.length; n += 2) { const [ox, oy] = off(q.tail[n]!); tail.push(...place(cx + ox, cy0 + oy, q.tail[n + 1]!)) }
        p.pieces.push({ kind, x, y, z, t: q.t, heat, rest: q.rest, out: th.out, tail })
      }
    }
    const laid = (along: number, acr: number): [number, number] => {
      const X = along * wx + acr * wy
      const Y = along * wy - acr * wx
      return [(X * cyaw - Y * syaw) / K, (X * syaw + Y * cyaw) / K]
    }
    if (p.gone < BREAKS[1]) { shade(m.hull); b.userData.torn = true }
    fling(m.shield, PIECES.shield, GONE.shield[0], 'shield', bx, by, sideOf(bx, by, 1, 0, 0), 0, true, true)
    m.wings.forEach((w, i) => fling(w, filmFrameNow() !== null ? PIECES.wings[0]! : PIECES.wings[i]!, GONE.wings[i]![0], 'wing', bx, by, sideOf(bx, by, 0, i === 0 ? 1 : -1, 1 + i), 1 + i, true, true))
    m.guns.forEach((g, i) => fling(g.root, staysAt(PIECES.guns[i]!, filmFrameNow() !== null, STAYS_FILM.gun), GONE.guns[i]![0], 'gun', bx, by, sideOf(bx, by, 0, i === 0 ? 1 : -1, 3 + i), 3 + i, true, true))
    p.legs.forEach((l, i) => {
      const g = m.legs[i]!
      const th: Thrown = staysAt(PIECES.legs[i]!, filmFrameNow() !== null, STAYS_FILM.leg)
      const sgn = sideOf(wx, wy, l.foot[0] - l.hip[0], l.foot[1] - l.hip[1], 5 + i)
      const whole = !th.out
      ;[g.upper, g.lower, g.foot].forEach((o, n) => fling(o, th, GONE.legs[i]![0] + (whole ? 0 : 0.004 * n), 'leg', wx, wy, sgn, whole ? 5 + i * 3 : 5 + i * 3 + n, false, n === 1, whole ? l.knee : undefined, whole ? [l.foot[0] - l.hip[0], l.foot[1] - l.hip[1]] : undefined))
    })
    fling(m.bay, PIECES.bay, GONE.bay[0], 'bay', bx, by, sideOf(bx, by, -0.4, 0.3, 20), 20, true, true)
    if (p.gone >= BREAKS[1]) {
      m.hull.visible = false
      m.plates.forEach((q, i) => {
        q.g.visible = true
        q.g.position.set(q.at[0] + p.hull.x, q.at[1] + p.hull.y, q.at[2] + p.hull.z)
        q.g.rotation.set(0, 0, 0)
        q.g.scale.setScalar(1)
        q.g.children[1]!.visible = true
        const stay = leftPlates(filmFrameNow() !== null).findIndex((l) => l[0] === i)
        char(q.g, stay >= 0)
        if (stay >= 0) {
          const lie = leftPlates(filmFrameNow() !== null)[stay]!
          const u = p.landed[stay]!
          const e = 1 - (1 - u) * (1 - u)
          const [tx, ty] = laid(lie[1], lie[2])
          const h = (n: number): number => hash01(40 + i, n, 77) - 0.5
          const size = 1 - (1 - lie[4]) * Math.min(1, e * 2)
          q.g.children[1]!.visible = u <= 0
          q.g.position.x += (tx - q.at[0]) * e
          q.g.position.y += (ty - q.at[1]) * e
          q.g.position.z += ((HULL.tall / 2) * size * LEFT.sunk - p.body.z - q.g.position.z) * e + 260 * 4 * u * (1 - u) * (1 - u)
          q.g.rotation.set(lie[5] * e + h(3) * 9 * (1 - e), lie[6] * e + h(4) * 8 * (1 - e), (lie[3] + Math.atan2(wy, wx) - p.body.yaw) * e + h(5) * 5 * (1 - e) * e)
          q.g.scale.setScalar(size)
          return
        }
        const early = GONE.peel.find((e) => e[0] === i)
        fling(q.g, PIECES.plate, early ? early[1] : GONE.hull[0] + GONE.plate[0] * i, 'plate', bx, by, sideOf(bx, by, q.at[0], q.at[1], 30 + i), 30 + i, true, true)
      })
      m.rim.visible = true
    }
    if (p.left > 0) {
      const u = p.left
      m.left.forEach((g, i) => {
        const lie = leftLie(filmFrameNow() !== null)[i]!
        const e = 1 - (1 - u) * (1 - u)
        const hop = u < 1 ? 4 * u * (1 - u) : 0
        const tx = (lie[0] * wx + lie[1] * wy) / K
        const ty = (lie[0] * wy - lie[1] * wx) / K
        g.visible = true
        g.position.set(tx * e, ty * e, i === 0 ? -14 + 240 * hop : i === 1 ? -3 + 240 * hop : 2 + 240 * hop)
        g.scale.setScalar(i >= 2 ? 1.5 : i === 1 ? 1.25 : 1)
        g.rotation.set((1 - e) * (5 + i * 2) + (i === 1 ? 0.12 * e : 0), (1 - e) * (4 - i) + (i === 1 ? -0.16 * e : 0), lie[2] + Math.atan2(wy, wx) + (1 - e) * 3)
      })
    }
  }

  const c = m.cannon
  c.carriage.visible = p.cannon.show
  if (p.cannon.show) {
    const o = p.cannon.off
    c.carriage.position.set(p.cannon.x - 520 * o, 240 * o, p.cannon.z + 520 * Math.sin(Math.PI * Math.min(1, o * 1.1)) - 140 * o)
    c.root.rotation.set(5 * o, -p.cannon.elev + 2.2 * o, p.cannon.yaw + 1.4 * o)
    c.ribs.position.x = p.cannon.ribs
    c.sleeve.position.x = p.cannon.sleeve
    c.barrel.position.x = p.cannon.barrel
    setGlow(c.window, p.cannon.window)
    setGlow(c.bore, p.cannon.bore)
    setGlow(c.slits, p.cannon.slits)
    c.heat.opacity = p.cannon.heat * 0.85
    setGlow(c.heat, 1 + 3 * p.cannon.heat)
  }
  setGlow(m.weak, p.weak)
  m.lids.forEach((l, i) => { l.position.y = (i === 0 ? -1 : 1) * 17 * p.weakOpen })
  m.slab.visible = p.weakOpen > 0
  m.hatchSeam.visible = p.weakOpen < 0.5
  const burnt = p.gone > 0.08
  m.damage[0].visible = p.damage >= 1 && !burnt
  m.damage[1].visible = p.damage >= 2 && !burnt
  m.damage[2].visible = p.damage >= 3 && !burnt
  void CANNON
  void HATCH
  void HULL
}

export function makeBoss(ctx: BossLookContext = {}): BossLook {
  const o: LookOptions = { seed: ctx.seed ?? DEFAULTS.seed, socket: ctx.socket ?? DEFAULTS.socket, home: ctx.home ?? DEFAULTS.home, ground: ctx.ground ?? DEFAULTS.ground, pit: ctx.pit ?? DEFAULTS.pit }
  const object = new THREE.Group()
  object.name = 'boss-look1'
  const figure = new THREE.Group()
  figure.scale.setScalar(K)
  const model = buildModel()
  figure.add(model.body)
  for (const l of model.legs) figure.add(l.upper, l.lower, l.foot)
  for (const g of model.left) figure.add(g)
  const shade = makeShade()
  figure.add(shade.object)
  for (const g of [model.hull, model.bay, model.hatch, model.shield, ...model.wings, model.cannon.barrel, ...model.legs.flatMap((l) => [l.upper, l.lower, l.foot])]) g.traverse((c) => { c.castShadow = false })
  model.button.traverse((c) => { c.castShadow = true })
  object.add(figure)
  const kit = lookKit()
  const twins: THREE.Mesh[] = []
  const keeps: THREE.Mesh[] = []
  const twinned = new Set<THREE.Mesh>()
  for (const g of [model.body, ...model.legs.flatMap((l) => [l.upper, l.lower, l.foot])]) {
    const solid: THREE.Mesh[] = []
    g.traverse((c) => {
      const me = c as THREE.Mesh
      const own = me.material as THREE.Material & { isMeshBasicMaterial?: boolean }
      if (me.isMesh && !twinned.has(me) && !own.isMeshBasicMaterial && !own.transparent) { twinned.add(me); solid.push(me) }
    })
    for (const me of solid) {
      const keep = me.material === kit.button
      let rim = false
      for (let q: THREE.Object3D | null = me; q && !rim; q = q.parent) rim = q === model.rim
      const twin = new THREE.Mesh(me.geometry, keep ? kit.kept : rim ? kit.throughRim : kit.through)
      twin.userData.twin = true
      twin.renderOrder = keep ? THROUGH.kept.order : THROUGH.order
      twin.userData.order = twin.renderOrder
      twin.visible = false
      me.add(twin)
      ;(keep ? keeps : twins).push(twin)
    }
  }
  let through = false
  let keeping = false
  const lit = [kit.hull, kit.wing, kit.hatch, kit.bezel, kit.steel, kit.gunBody, kit.gunBase, kit.plateLight, kit.limb, kit.under]
  const floor = new Map<THREE.Material, number>([[kit.plateLight, LEGLIT], [kit.limb, LEGLIT]])
  const fx: Fx = makeFx(o, ctx.level ?? null)
  object.add(fx.object)
  const dread = makeDread(model, figure, object)
  const pose = (seen: BossView, _dt: number, light?: (e: Emitter) => void): void => {
    const view = actView(seen)
    const p = poseOf(view, o)
    figure.visible = p.shown
    figure.position.set(p.x, p.y, 0)
    if (p.shown) { apply(model, figure, p); shade.pose(p) }
    dread.pose(view, p)
    for (const mat of lit) mat.emissive.copy(mat.color).multiplyScalar(p.shown ? (floor.get(mat) ?? 0) + BEAMLIT * p.lit : 0)
    const fin = view.finish ?? view.scorch
    beamEdge(p.shown ? p.lit : 0, p.blow, fin ? [fin.x0 - 960, 540 - fin.y0] : undefined)
    const inside = p.shown && p.gone > 0 ? p.lit : 0
    const kept = filmFrameNow() !== null || !p.shown || p.gone <= 0 ? 0 : p.gone < 1 ? smooth(lin(p.gone, 0, 0.06)) : 1 - smooth(lin(p.after, THROUGH.kept.off[0], THROUGH.kept.off[1]))
    beamThrough(inside, kept, filmFrameNow() !== null ? THROUGH.kept.over : 1)
    if (inside > 0 !== through) { through = inside > 0; for (const t of twins) t.visible = through }
    if (kept > 0 !== keeping) { keeping = kept > 0; for (const t of keeps) t.visible = keeping }
    fx.pose(view, p, light)
  }
  const dispose = (): void => {
    fx.dispose()
    shade.dispose()
    for (const mat of model.own) mat.dispose()
    for (const g of model.guns) g.dispose()
  }
  return { object, pose, setLevel: (l) => fx.setLevel(l), dispose }
}
