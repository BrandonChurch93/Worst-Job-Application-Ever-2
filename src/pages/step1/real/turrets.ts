import * as THREE from 'three'
import { config } from '../../../config'
import { hash01, hashName } from '../../../core/random'
import type { PartMaker, RealContext } from '../../../real/types'
import { circle, merge } from '../../../shell/solids'
import type { Shape } from '../../../stage/types'
import { HEAVY, RECOIL, TURRET } from '../turrets'
import { BRUSH, kit, lit, turn } from './keyboard-kit'
import { EMIT, fx, GLOW, overlay } from './turret-fx'
import { addBurstWarm, addHeavyBolt, BODY, BURST, burstStep, capHeat, firePicture, type FireKind, addSolo, dropSolo, FIREBALL, poseBurstWarm, poseHeavyBolt, poseSolo, SHOT, shortOfNote, wordAway, type BurstWarm, type HeavyBolt, type SoloData } from './turret-solo'
import { SOLO } from '../solo'
import { legendKey, seats, SINK, TIP } from '../keyboard'
import { materials } from '../../../shell/materials'
import { BLAST, LETTERS, letterHalf } from '../turrets'

const heights = config.scale.heights

export const TURRET_LOOK = {
  collar: 46, head: 40, axis: -21, muzzle: 134, lift: 0.1, stowed: 80, dome: 10, crown: 2.4, tip: 32, lob: 26, lobShare: 0.085, clear: 0.72, sunk: 9, socket: 56, socketDepth: 20, bezel: 63.5, door: 58, doorDrop: 2.2, doorTone: 0.74,
  flashSeconds: 0.034, steam: 6, sparks: 8
}

// The barrel slides in a sleeve that stays in the dome: SLEEVE px of the barrel lie inside it at rest, so no gap opens when the barrel springs forward of rest, and behind them a blunt end as long as the rest of the sleeve's line, so the steel's grain lies on the barrel where it lay.
const SLEEVE = 8
const smooth = (t: number) => {
  const u = Math.min(1, Math.max(0, t))
  return u * u * (3 - 2 * u)
}
const m4 = new THREE.Matrix4()
const q4 = new THREE.Quaternion()
const e3 = new THREE.Euler()
const v3 = new THREE.Vector3()
const tipQ = new THREE.Quaternion()
const tipE = new THREE.Euler()
const w3 = new THREE.Vector3()
const mix = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]

interface Shared {
  collar: THREE.BufferGeometry
  head: THREE.BufferGeometry
  headDark: THREE.BufferGeometry
  barrel: THREE.BufferGeometry
  sleeve: THREE.BufferGeometry
  tip: THREE.BufferGeometry
  barrelDark: THREE.BufferGeometry
  bezel: THREE.BufferGeometry
  socket: THREE.BufferGeometry
  door: THREE.BufferGeometry
}

let shared: Shared | null = null

function along(g: THREE.BufferGeometry): THREE.BufferGeometry {
  return g.rotateY(Math.PI / 2)
}

function place(g: THREE.BufferGeometry, x: number, y: number, z: number, turnZ = 0): THREE.BufferGeometry {
  if (turnZ) g.rotateZ(turnZ)
  return g.translate(x, y, z)
}

function flat(points: [number, number][], z: number): THREE.BufferGeometry {
  const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
  const g = new THREE.ShapeGeometry(shape)
  g.translate(0, 0, z)
  return g
}

function slot(w: number, h: number): [number, number][] {
  const out: [number, number][] = []
  const r = h / 2
  for (let i = 0; i <= 6; i++) {
    const a = -Math.PI / 2 + (i / 6) * Math.PI
    out.push([w / 2 - r + Math.cos(a) * r, Math.sin(a) * r])
  }
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI / 2 + (i / 6) * Math.PI
    out.push([-w / 2 + r + Math.cos(a) * r, Math.sin(a) * r])
  }
  return out
}

// A turned part with one smooth face: the normals follow the profile, so a dome or a taper takes one unbroken highlight.
function smoothTurn(profile: [number, number][], segments: number): THREE.BufferGeometry {
  const pos: number[] = []
  const nor: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  const n = profile.length
  for (let k = 0; k < n; k++) {
    const [r, z] = profile[k]!
    const [ra, za] = profile[Math.max(0, k - 1)]!
    const [rb, zb] = profile[Math.min(n - 1, k + 1)]!
    const len = Math.hypot(rb - ra, zb - za) || 1
    const nr = (zb - za) / len
    const nz = -(rb - ra) / len
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2
      pos.push(r * Math.cos(a), r * Math.sin(a), z)
      nor.push(nr * Math.cos(a), nr * Math.sin(a), nz)
      uv.push(i / segments, k / n)
    }
  }
  for (let k = 0; k < n - 1; k++) for (let i = 0; i < segments; i++) {
    const a = k * (segments + 1) + i
    const b = a + segments + 1
    idx.push(a, a + 1, b, a + 1, b + 1, b)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  return g
}

function geometries(): Shared {
  if (shared) return shared
  const L = TURRET_LOOK
  const collar = turn([[L.collar, -112], [L.collar, -48], [L.collar - 2, -46], [L.head + 1.2, -46], [L.head + 1.2, -50]], 56, 4)
  const crown: [number, number][] = []
  for (let i = 1; i <= 8; i++) {
    const t = (i / 8) * (Math.PI / 2)
    crown.push([L.head - L.dome * (1 - Math.cos(t)), -L.dome - L.crown + L.dome * Math.sin(t)])
  }
  crown.push([(L.head - L.dome) / 2, -L.crown / 3], [0, 0])
  const headParts: THREE.BufferGeometry[] = [
    turn([[L.head, -56], [L.head, -34], [L.head - 0.9, -33.2], [L.head - 0.9, -31.8], [L.head, -31], [L.head, -L.dome - L.crown]], 56, 4),
    smoothTurn([[L.head, -L.dome - L.crown], ...crown], 56)
  ]
  const headDark: THREE.BufferGeometry[] = []
  const m = L.muzzle
  const sleeveLine: [number, number][] = [[19, 26], [19, 46], [18, 47.2], [15.6, 47.2]]
  const lead = sleeveLine.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - sleeveLine[i]![0], p[1] - sleeveLine[i]![1]), 0) - SLEEVE
  const sleeve = along(turn(sleeveLine, 32, 2))
  const barrel = merge([
    along(turn([[0, 47.2 - SLEEVE - Math.sqrt(lead * lead - 15.6 * 15.6)], [15.6, 47.2 - SLEEVE], [15.6, 47.2], [15.6, 52], [14.8, 52.6], [14.8, 54], [15.6, 54.6]], 32, 2)),
    along(smoothTurn([[15.6, 54.6], [11.4, m - 17]], 32)),
    along(turn([[11.4, m - 17], [13.8, m - 15.8], [13.8, m - 10]], 32, 2))
  ])
  const tip = along(turn([[13.8, m - 10], [13.8, m - 1], [12.6, m], [8, m]], 32, 1))
  const barrelDark = along(turn([[8, m], [8, m - 26], [0, m - 26]], 24, 1))
  const bezel = turn([[L.bezel, -0.2], [L.bezel - 1.1, 0.9], [L.socket + 1.6, 0.9], [L.socket, -0.6]], 64, 5)
  const socket = merge([turn([[L.socket, -0.6], [L.socket, -L.socketDepth], [0, -L.socketDepth]], 48, 1)])
  const half = circle(L.door, 64)
  const pts: [number, number][] = []
  for (let i = 0; i <= 32; i++) pts.push([half.x[i]!, Math.max(0.35, half.y[i]!)])
  const lid = flat(pts, 0)
  const lu = lid.getAttribute('uv')
  for (let i = 0; i < lu.count; i++) lu.setXY(i, lid.getAttribute('position').getX(i) / BRUSH.u, lid.getAttribute('position').getY(i) / BRUSH.v)
  lid.setAttribute('color', new THREE.BufferAttribute(new Float32Array(lu.count * 3).fill(L.doorTone), 3))
  shared = { collar, head: merge(headParts), headDark: merge(headDark), barrel, sleeve, tip, barrelDark, bezel, socket, door: lid }
  return shared
}

interface TurretData {
  rise: THREE.Group
  head: THREE.Group
  barrel: THREE.Group
  sleeve: THREE.Mesh
  metal: THREE.MeshPhysicalMaterial
  steel: THREE.MeshPhysicalMaterial
  cool: [THREE.Color, THREE.Color]
  charge: THREE.Mesh
  chargeMaterial: THREE.MeshBasicMaterial
  tipMaterial: THREE.MeshBasicMaterial
  halo: THREE.Mesh
  haloMaterial: THREE.MeshBasicMaterial
  sparks: THREE.InstancedMesh
  flash: THREE.Mesh
  flashMaterial: THREE.MeshBasicMaterial
  steam: THREE.Mesh[]
  steamMaterials: THREE.MeshBasicMaterial[]
  seed: number
  solo: SoloData
}

function makeTurret(s: Shape): THREE.Object3D {
  const k = kit()
  const f = fx()
  const g = geometries()
  const root = new THREE.Group()
  const rise = new THREE.Group()
  const head = new THREE.Group()
  const barrel = new THREE.Group()
  const own = (from: THREE.MeshPhysicalMaterial): THREE.MeshPhysicalMaterial => {
    const m = from.clone()
    m.onBeforeCompile = from.onBeforeCompile
    m.customProgramCacheKey = from.customProgramCacheKey
    m.emissive = new THREE.Color(0, 0, 0)
    return m
  }
  const metal = own(k.chrome)
  const steel = own(k.barrel)
  rise.add(new THREE.Mesh(g.collar, k.dark))
  const slots = new THREE.Mesh(g.headDark, k.dark)
  const bore = new THREE.Mesh(g.barrelDark, k.dark)
  head.add(new THREE.Mesh(g.head, metal), slots)
  const tipMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(...GLOW.tip), toneMapped: false })
  const hotTip = new THREE.Mesh(g.tip, tipMaterial)
  barrel.add(new THREE.Mesh(g.barrel, steel), bore, hotTip)
  barrel.position.z = TURRET_LOOK.axis
  const sleeve = new THREE.Mesh(g.sleeve, steel)
  sleeve.position.z = TURRET_LOOK.axis
  head.add(barrel, sleeve)
  rise.add(head)
  root.add(rise)
  lit(root)
  slots.castShadow = false
  bore.castShadow = false
  hotTip.castShadow = false
  hotTip.receiveShadow = false
  head.traverse((m) => { m.castShadow = false })
  const chargeMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(...GLOW.chargeLow), toneMapped: false })
  const charge = overlay(new THREE.Mesh(f.orb, chargeMaterial))
  charge.position.set(TURRET_LOOK.muzzle + 1, 0, 0)
  barrel.add(charge)
  const haloMaterial = f.haloMaterial.clone()
  const halo = overlay(new THREE.Mesh(f.quad, haloMaterial))
  halo.position.set(TURRET_LOOK.muzzle + 2, 0, 12)
  barrel.add(halo)
  const sparks = overlay(new THREE.InstancedMesh(f.orb, chargeMaterial, TURRET_LOOK.sparks), 1) as THREE.InstancedMesh
  sparks.frustumCulled = false
  sparks.userData.small = 'each'
  barrel.add(sparks)
  const flashMaterial = f.flashMaterial.clone()
  const flash = overlay(new THREE.Mesh(f.quad, flashMaterial), 2)
  flash.position.set(TURRET_LOOK.muzzle + 6, 0, 2)
  barrel.add(flash)
  const steam: THREE.Mesh[] = []
  const steamMaterials: THREE.MeshBasicMaterial[] = []
  for (let i = 0; i < TURRET_LOOK.steam; i++) {
    const m = f.puffMaterial.clone()
    m.color.setRGB(1, 1, 1)
    const puff = overlay(new THREE.Mesh(f.quad, m), 3 + i)
    steam.push(puff)
    steamMaterials.push(m)
    rise.add(puff)
  }
  const data: TurretData = { rise, head, barrel, sleeve, metal, steel, cool: [metal.color.clone(), steel.color.clone()], charge, chargeMaterial, tipMaterial, halo, haloMaterial, sparks, flash, flashMaterial, steam, steamMaterials, seed: hashName(s.id) & 0xffff, solo: addSolo(root, barrel, TURRET_LOOK.muzzle, head, TURRET_LOOK.bezel, TURRET_LOOK.socket, TURRET_LOOK.head) }
  root.userData.turret = data
  return root
}

// How dark the turret is while it lies in its socket, and the share of its climb at which it is in the page's light.
const DEEP = { dark: 0.4, clear: 0.3 }

function poseTurret(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
  const d = o.userData.turret as TurretData
  const v = s.v ?? [1, 0, 0, 1, 0, 0, 1, 0]
  const full = heights.turret - heights.keyboardDeck
  const up = Math.min(1, Math.max(0, (s.z1 - s.z0) / full))
  d.rise.position.z = s.z1 - s.z0 - TURRET_LOOK.sunk * (1 - smooth(up * 4))
  const a = Math.atan2(v[1]!, v[0]!)
  d.head.rotation.z = -a
  const charge = Math.min(1, Math.max(0, v[2]!))
  const since = v[3]!
  const heat = Math.min(1, Math.max(0, v[4]!))
  // The film's one-field step 1 says more of a turret: the seconds since it was blown up, the lamp of its hatch, and how far its barrel is run out.
  const solo = v.length > 10
  const dead = solo ? v[8]! : -1
  const out = solo ? Math.min(1, Math.max(0, v[10]!)) : smooth((up - TURRET_LOOK.clear) / (1 - TURRET_LOOK.clear))
  const lift = TURRET_LOOK.lift * out
  d.sleeve.position.x = -TURRET_LOOK.stowed * (1 - out)
  d.sleeve.rotation.y = -lift
  d.barrel.position.set(d.sleeve.position.x - v[5]! * Math.cos(lift), 0, TURRET_LOOK.axis - v[5]! * Math.sin(lift))
  d.head.position.set(-v[0]! * v[5]! * RECOIL.head, v[1]! * v[5]! * RECOIL.head, 0)
  d.barrel.rotation.y = -lift
  const cx = s.x + s.w / 2
  const cy = s.y + s.h / 2
  const tip = TURRET_LOOK.muzzle + 2 + d.barrel.position.x
  const flat = tip * Math.cos(lift)
  const mx = cx + Math.cos(a) * flat
  const my = cy + Math.sin(a) * flat
  const mz = s.z0 + d.rise.position.z + TURRET_LOOK.axis + tip * Math.sin(lift)

  const fired = since < 0.5 && up >= 1 ? Math.exp(-since / 0.16) : 0
  // One field: the barrel's end is dark steel and only glows dull while it is charged and just after the shot; the glow is in the bore, not a cap of colour on its end
  // (after the shot it is dark again within six frames: the turret's own heat does not paint its end)
  const tipHeat = dead >= 0 ? 0 : out * (solo ? Math.max(charge * charge, since < 0.5 && up >= 1 ? Math.exp(-since / 0.045) : 0) : Math.max(0.3 + 0.7 * charge * charge, fired, heat))
  d.tipMaterial.color.setRGB(...mix(solo ? SHOT.end : GLOW.tipCold, solo ? SHOT.tip : GLOW.tip, solo ? tipHeat * tipHeat : tipHeat)).multiplyScalar(solo ? DEEP.dark + (1 - DEEP.dark) * smooth(up / DEEP.clear) : 1)
  d.halo.visible = tipHeat > 0.05
  if (d.halo.visible) {
    const size = TURRET_LOOK.tip * (0.7 + 0.6 * tipHeat)
    d.halo.scale.set(size, size, 1)
    d.haloMaterial.color.setRGB(...mix([0, 0, 0], GLOW.boltTail, 0.5 * tipHeat))
    ctx.light({ x: mx, y: my, z: mz, colour: EMIT.tip.colour, power: EMIT.tip.power * tipHeat, reach: EMIT.tip.reach })
  }
  d.charge.visible = charge > 0.02
  d.sparks.visible = false
  if (d.charge.visible) {
    const flicker = 0.88 + 0.12 * Math.sin(ctx.time * 91 + d.seed)
    const r = (1.6 + 4.6 * charge * charge) * flicker
    d.charge.scale.set(r, r, r)
    d.chargeMaterial.color.setRGB(...mix(GLOW.chargeLow, GLOW.chargeHigh, charge))
    d.sparks.visible = charge < 0.96
    for (let i = 0; i < TURRET_LOOK.sparks; i++) {
      const life = (charge * 2.2 + hash01(i, 3, d.seed)) % 1
      const dir = hash01(i, 5, d.seed) * Math.PI * 2
      const tilt = (hash01(i, 7, d.seed) - 0.3) * 1.6
      const far = (1 - life) ** 1.6 * (16 + 14 * hash01(i, 9, d.seed))
      const size = 0.35 + 0.9 * life * charge
      d.sparks.setMatrixAt(i, m4.compose(v3.set(TURRET_LOOK.muzzle + 1 + Math.cos(tilt) * Math.abs(Math.cos(dir)) * far, Math.sin(dir) * far, Math.sin(tilt) * far * 0.6), q4.identity(), w3.set(size, size, size)))
    }
    d.sparks.instanceMatrix.needsUpdate = true
    ctx.light({ x: mx, y: my, z: mz, colour: EMIT.charge.colour, power: EMIT.charge.power * charge * charge * flicker, reach: EMIT.charge.reach })
  }

  const flashing = since < TURRET_LOOK.flashSeconds && up >= 1
  d.flash.visible = flashing
  if (flashing) {
    const t = since / TURRET_LOOK.flashSeconds
    const power = (1 - t) ** 1.5
    const size = 24 + 8 * t
    d.flash.scale.set(size, size, 1)
    d.flash.rotation.z = hash01(Math.round(v[7] ?? 0), 13, d.seed) * Math.PI * 2
    d.flashMaterial.color.setRGB(GLOW.flash[0] * power, GLOW.flash[1] * power, GLOW.flash[2] * power)
    ctx.light({ x: mx + Math.cos(a) * 8, y: my + Math.sin(a) * 8, z: mz + 4, colour: EMIT.flash.colour, power: EMIT.flash.power * power, reach: EMIT.flash.reach })
  }

  const glow = heat * (0.85 + 0.15 * Math.sin(ctx.time * 2.3 + d.seed))
  d.metal.emissive.setRGB(GLOW.hot[0] * glow, GLOW.hot[1] * glow, GLOW.hot[2] * glow)
  d.steel.emissive.setRGB(GLOW.hot[0] * glow * 2.2, GLOW.hot[1] * glow * 3.2, GLOW.hot[2] * glow * 2.2)
  // The film's one-field step 1: down in its socket the turret is in the dark; it is steel from the first frame of its climb
  const deep = solo ? DEEP.dark + (1 - DEEP.dark) * smooth(up / DEEP.clear) : 1
  d.metal.color.copy(d.cool[0]).multiplyScalar((1 - 0.94 * heat) * deep)
  d.steel.color.copy(d.cool[1]).multiplyScalar((1 - 0.94 * heat) * deep)
  if (heat > 0.02) ctx.light({ x: cx, y: cy, z: s.z1 + 6, colour: EMIT.hot.colour, power: EMIT.hot.power * glow, reach: EMIT.hot.reach })
  d.steam.forEach((puff, i) => {
    puff.visible = heat > 0.02
    if (!puff.visible) return
    const u = (ctx.time * 0.42 + i / TURRET_LOOK.steam + hash01(i, 17, d.seed)) % 1
    const sway = Math.sin(ctx.time * 1.7 + i * 2.1 + d.seed) * (6 + 14 * u)
    const from = hash01(i, 19, d.seed) * Math.PI * 2
    const size = 30 + 84 * u
    puff.position.set(Math.cos(from) * 18 + sway + (d.seed & 1 ? -1 : 1) * 30 * u, Math.sin(from) * 18 + 96 * u, 6 + 110 * u)
    puff.scale.set(size, size, 1)
    puff.rotation.z = from + u * 1.3
    d.steamMaterials[i]!.opacity = 0.62 * heat * smooth(u / 0.18) * (1 - u) ** 1.3
  })
  if (solo) {
    const cap = heights.keycap - heights.keyboardDeck
    poseSolo(d, d.solo, ctx, { x: cx, y: cy, z: s.z0 }, a, since, v[5]!, dead, up, d.rise.position.z, cap, { x: Math.cos(a) * flat, y: Math.sin(a) * flat, z: d.rise.position.z + TURRET_LOOK.axis + tip * Math.sin(lift) }, Math.round(v[7] ?? 0), HEAVY.kick, v[11] ?? 0, v[12] ?? 0, v[13] ?? 0, v[14] ?? 0, [v[15] ?? 0, v[16] ?? 0, v[17] ?? 0, v[18] ?? 0])
  }
}

interface HatchData { doors: THREE.InstancedMesh; lamp: THREE.Mesh; lampMaterial: THREE.MeshBasicMaterial; glow: THREE.Mesh; glowMaterial: THREE.MeshBasicMaterial }

// The lamp round a hatch, lit while the film's turret makes its entrance: a ring just outside the bezel and, outside the ring only, the glow it throws on the deck. Nothing is lit inside the ring: the hatch stays a dark hole until the turret stands in it.
const LAMP = { in: 2.5, out: 8.5, colour: [3.6, 0.5, 0.045] as [number, number, number], glow: 14, glowTone: [0.5, 0.075, 0.008] as [number, number, number], power: 0.09, reach: 80, high: 5 }

function makeHatch(): THREE.Object3D {
  const k = kit()
  const g = geometries()
  const root = new THREE.Group()
  root.add(new THREE.Mesh(g.bezel, k.turned), new THREE.Mesh(g.socket, k.dark))
  const doors = new THREE.InstancedMesh(g.door, k.well, 2)
  doors.frustumCulled = false
  root.add(doors)
  lit(root, false, true)
  const lampMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), toneMapped: false })
  const lamp = overlay(new THREE.Mesh(new THREE.RingGeometry(TURRET_LOOK.bezel + LAMP.in, TURRET_LOOK.bezel + LAMP.out, 72), lampMaterial), -4)
  lamp.position.z = 1.1
  lamp.visible = false
  // The glow: a band outside the ring that is brightest at the ring and nothing at its outer edge
  const band = new THREE.RingGeometry(TURRET_LOOK.bezel + LAMP.out, TURRET_LOOK.bezel + LAMP.out + LAMP.glow, 72, 4)
  const at = band.getAttribute('position')
  const tone = new Float32Array(at.count * 3)
  for (let i = 0; i < at.count; i++) tone.fill((1 - Math.min(1, Math.max(0, (Math.hypot(at.getX(i), at.getY(i)) - TURRET_LOOK.bezel - LAMP.out) / LAMP.glow))) ** 2, i * 3, i * 3 + 3)
  band.setAttribute('color', new THREE.BufferAttribute(tone, 3))
  const glowMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, fog: false })
  const glow = overlay(new THREE.Mesh(band, glowMaterial), -3)
  glow.position.z = 1.2
  glow.visible = false
  root.add(lamp, glow)
  const data: HatchData = { doors, lamp, lampMaterial, glow, glowMaterial }
  root.userData.hatch = data
  return root
}

function poseHatch(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
  const d = o.userData.hatch as HatchData
  const side = s.id.endsWith('1') ? 1 : 0
  const turret = ctx.byId.get(`turret-${side}`)
  const open = turret?.v ? smooth(turret.v[6] ?? 1) : turret ? 1 : 0
  const slide = open * (TURRET_LOOK.door + 3)
  d.doors.setMatrixAt(0, m4.compose(v3.set(0, slide, -TURRET_LOOK.doorDrop), q4.identity(), w3.set(1, 1, 1)))
  d.doors.setMatrixAt(1, m4.compose(v3.set(0, -slide, -TURRET_LOOK.doorDrop), q4.setFromEuler(e3.set(0, 0, Math.PI)), w3.set(1, 1, 1)))
  d.doors.instanceMatrix.needsUpdate = true
  const lit = turret?.v && turret.v.length > 10 ? Math.min(1, Math.max(0, turret.v[9]!)) : 0
  d.lamp.visible = lit > 0.01
  d.glow.visible = lit > 0.01
  if (lit > 0.01) {
    d.lampMaterial.color.setRGB(LAMP.colour[0] * lit, LAMP.colour[1] * lit, LAMP.colour[2] * lit)
    d.glowMaterial.color.setRGB(LAMP.glowTone[0] * lit, LAMP.glowTone[1] * lit, LAMP.glowTone[2] * lit)
    // Two small lamps low on the ring, up and down the page: they warm the deck beside the hatch and the rim of what rises through it, not its top
    for (const way of [-1, 1]) ctx.light({ x: s.x + s.w / 2, y: s.y + s.h / 2 + way * (TURRET_LOOK.bezel + LAMP.in), z: s.z1 + LAMP.high, colour: [1, 0.3, 0.06], power: LAMP.power * lit, reach: LAMP.reach })
  }
}

interface BoltData { head: THREE.Mesh; tails: THREE.InstancedMesh; sparks: THREE.InstancedMesh; skin: THREE.Mesh; skinMaterial: THREE.MeshBasicMaterial; heavy?: HeavyBolt }

const BLAST_LOOK = { sparks: 14, life: 0.34, drift: 70, spread: 26, rise: 30 }
// The blast of the film's one-field step 1 (change note 002 item 2, change note 012 item 6): the same teardrop with more power. Its head is `head` times as large, a white-hot core in a skin of deep orange `skin` times the head across; a tail of fire `tail` px long thins to nothing behind it; more sparks are thrown off round it and fall further behind; and it lights the deck and the keys it passes.
const HEAVY_LOOK = { head: 2, skin: 3.3, skinTone: [2.6, 0.62, 0.05] as [number, number, number], tail: [150, 84] as [number, number], sparks: 30, life: 0.42, drift: 130, spread: 46, rise: 44, size: 1.5, light: { colour: [1, 0.42, 0.1] as [number, number, number], power: 0.62, reach: 210 } }

function makeBolt(): THREE.Object3D {
  const f = fx()
  const root = new THREE.Group()
  const len = TURRET.bolt
  const head = overlay(new THREE.Mesh(f.head, f.headMaterial), 6)
  head.scale.set(8, 2.4, 2.4)
  head.position.set(len / 2 - 8, 0, 10)
  const tails = overlay(new THREE.InstancedMesh(f.tail, f.tailMaterial, 2), 4) as THREE.InstancedMesh
  tails.frustumCulled = false
  tails.setColorAt(0, new THREE.Color(1.1, 1.1, 1.1))
  tails.setColorAt(1, new THREE.Color(2.4, 5, 12))
  const sparks = overlay(new THREE.InstancedMesh(f.orb, f.sparkMaterial, Math.max(BLAST_LOOK.sparks, HEAVY_LOOK.sparks, FIREBALL.sparks + 3 * FIREBALL.shed.many[1])), 5) as THREE.InstancedMesh
  sparks.frustumCulled = false
  const skinMaterial = f.haloMaterial.clone()
  const skin = overlay(new THREE.Mesh(f.quad, skinMaterial), 3)
  skin.visible = false
  root.add(skin, tails, sparks, head)
  const data: BoltData = { head, tails, sparks, skin, skinMaterial }
  root.userData.bolt = data
  return root
}

// A blast is a teardrop, fat at the front and thin behind, and sheds sparks that fall back from it. It is lobbed: it leaves the muzzle on its line, rides a little above and beside it, and comes down on its mark.
function poseBolt(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
  const d = o.userData.bolt as BoltData
  const born = s.v ? Math.min(1, Math.max(0, s.v[1] ?? 1)) : 1
  const u = s.v ? Math.min(1, Math.max(0, s.v[0] ?? 0)) : 0
  const age = s.v?.[2] ?? 0
  const seed = s.v?.[3] ?? 0
  const k = s.v?.[4] ?? 1
  const fat = k > 1
  const heavy = fat && (s.v?.[5] ?? 0) > 0
  const a = s.rot ?? 0
  const side = Math.cos(a) >= 0 ? 1 : -1
  const from = ctx.byId.get(`turret-${side > 0 ? 0 : 1}`)
  const gone = from ? Math.hypot(s.x + s.w / 2 + Math.cos(a) * TURRET.bolt * 0.5 - from.x - from.w / 2, s.y + s.h / 2 + Math.sin(a) * TURRET.bolt * 0.5 - from.y - from.h / 2) - TURRET.barrel : 0
  // (the heavy blast is drawn its lead further along from its first frame: what it has flown is less that)
  const flown = Math.max(0, gone - (heavy ? HEAVY.lead : 0))
  const far = u > 0.02 && from ? flown / u : TURRET_LOOK.lob / TURRET_LOOK.lobShare
  // (the heavy blast leaves on the barrel's own line and only then rides off it)
  const lob = Math.min(TURRET_LOOK.lob, far * TURRET_LOOK.lobShare) * Math.sin(Math.PI * u) ** (heavy ? 1 : 0.4)
  const r = fat ? 7.5 * k * (0.7 + 0.3 * born) * (heavy ? HEAVY_LOOK.head : 1) : 2.4
  d.head.scale.set(fat ? r * (heavy ? 1.3 : 1.15) : 8, r, r)
  d.head.position.set(TURRET.bolt / 2 - 8, side * lob, 10 + lob * 0.5)
  v3.set(TURRET.bolt / 2 - (fat ? 8 : 12), side * lob, 10 + lob * 0.5)
  const long = heavy ? HEAVY_LOOK.tail : fat ? [92, 48] : [76, 40]
  const short = heavy ? [50, 30] : fat ? [30, 18] : [26, 14]
  d.tails.setMatrixAt(0, m4.compose(v3, q4.identity(), w3.set(short[0]! + (long[0]! - short[0]!) * born, fat ? r * 0.98 : 2, fat ? r * 0.98 : 2)))
  d.tails.setMatrixAt(1, m4.compose(v3, q4, w3.set(short[1]! + (long[1]! - short[1]!) * born, fat ? r * 0.55 : 1.1, fat ? r * 0.55 : 1.1)))
  d.tails.instanceMatrix.needsUpdate = true
  d.tails.visible = !heavy
  if (heavy && !d.heavy) d.heavy = addHeavyBolt(o, d.head)
  // The skin: a deep orange glow the white head sits in, longer behind than in front
  d.skin.visible = heavy
  if (heavy) {
    const flicker = 0.9 + 0.1 * Math.sin(age * 83 + seed)
    // (it is short as it leaves the muzzle and draws out behind the head as the head does: no fire lies back over the barrel)
    const drawn = 0.45 + 0.55 * smooth(age / FIREBALL.draw)
    d.skin.position.set(TURRET.bolt / 2 - 8 - r * 0.9 * (drawn * 2 - 1), side * lob, 9 + lob * 0.5)
    d.skin.scale.set(r * HEAVY_LOOK.skin * 1.7 * drawn, r * HEAVY_LOOK.skin, 1)
    d.skinMaterial.color.setRGB(FIREBALL.skinTone[0] * flicker * born, FIREBALL.skinTone[1] * flicker * born, FIREBALL.skinTone[2] * flicker * born)
    // (how far behind the head the cap of M, Enter or Backspace begins, along the blast's own line: 0 while the head is over it)
    const hx = s.x + s.w / 2 + Math.cos(a) * (TURRET.bolt / 2 - 9) + side * Math.sin(a) * lob, hy = s.y + s.h / 2 + Math.sin(a) * (TURRET.bolt / 2 - 9) - side * Math.cos(a) * lob
    // (the drop keeps off the word of M, Enter or Backspace as the muzzle's fire does: beside such a word it is `drop.thin` of its size and rides to the other side as far as leaves the word `drop.by` px clear, `drop.aside` px at most; Builder, December 2, 10:33 AM MT)
    const DW = SHOT.body.word.drop
    const [far, wx, wy] = wordAway(hx, hy)
    // (`reach`: the drop as it is seen, its glow with it, is that many times its head's half width; it is at its least beside the word and grows to its whole size over `grow` px of flight, three film frames, once it is past: the critic, December 2, 11:17 AM MT)
    const room = far - DW.by
    // (the two guns alike: every drop leaves its muzzle at `drop.thin` of its size and grows over `grow` px once it has flown `young` px, as the right gun's does beside the word Enter; the critic, December 2, 11:28 AM MT)
    const small = r * (DW.thin + (1 - DW.thin) * Math.min(smooth((room - r * DW.thin * DW.reach) / DW.grow), smooth((flown - DW.young) / DW.grow)))
    const need = Math.min(DW.aside, Math.max(0, small * DW.reach - room))
    // (which side of its own line the word lies on: the page's y runs down, the drop's own y up)
    const off = need * -Math.sign(wx * Math.sin(a) - wy * Math.cos(a))
    if (small < r) { d.skin.scale.multiplyScalar(small / r); d.skin.position.y += off; d.head.position.y += off }
    poseHeavyBolt(d.heavy!, d.head, d.sparks, TURRET.bolt / 2 - 8, side * lob + off, 10 + lob * 0.5, small, flown, born, age, seed, BLAST.boltSpeed, capBehind(hx, hy, a + Math.PI), (back, aside) => !onSpared(hx - Math.cos(a) * back - Math.sin(a) * aside, hy - Math.sin(a) * back + Math.cos(a) * aside, SPARED.short + FIREBALL.shed.size[1]) && !onSpared(hx - Math.cos(a) * back + Math.sin(a) * aside, hy - Math.sin(a) * back - Math.cos(a) * aside, SPARED.short + FIREBALL.shed.size[1]))
  }
  d.sparks.visible = fat
  const L = heavy ? HEAVY_LOOK : BLAST_LOOK
  if (!heavy) d.sparks.count = L.sparks
  for (let i = 0; fat && !heavy && i < L.sparks; i++) {
    const life = (age / L.life + hash01(i, seed, 41)) % 1
    const turn = hash01(i, seed + Math.floor(age / L.life + hash01(i, seed, 41)), 42) * Math.PI * 2
    const out = L.spread * life * (0.4 + 0.6 * hash01(i, seed, 43))
    const size = age < 0.02 ? 0 : (1.1 + 1.5 * hash01(i, seed, 44)) * (1 - life) ** 0.7 * (heavy ? HEAVY_LOOK.size : 1)
    d.sparks.setMatrixAt(i, m4.compose(v3.set(TURRET.bolt / 2 - 14 - L.drift * life, side * lob + Math.cos(turn) * out, 10 + lob * 0.5 + Math.sin(turn) * out + L.rise * life * (1 - life)), q4.identity(), w3.set(size * 2.2, size, size)))
  }
  if (fat) d.sparks.instanceMatrix.needsUpdate = true
  const half = TURRET.bolt / 2 - 9
  const lamp = heavy ? HEAVY_LOOK.light : fat ? EMIT.blast : EMIT.bolt
  const [lx, ly, lz] = [s.x + s.w / 2 + Math.cos(a) * half + side * Math.sin(a) * lob, s.y + s.h / 2 + Math.sin(a) * half - side * Math.cos(a) * lob, s.z0 + 8 + lob * 0.5 + (heavy ? 14 : 0)]
  ctx.light({ x: lx, y: ly, z: lz, colour: lamp.colour, power: lamp.power, reach: heavy ? shortOfNote(ctx, lx, ly, lz, lamp.reach) : lamp.reach, shadow: true })
}

interface ScorchData {
  warm?: BurstWarm
  heart?: { mesh: THREE.Mesh; material: THREE.MeshBasicMaterial }
  mark: THREE.Mesh
  geometry: THREE.BufferGeometry
  material: THREE.MeshBasicMaterial
  smoke: THREE.Mesh[]
  smokeMaterials: THREE.MeshBasicMaterial[]
  seed: number
  wide: number
  tall: number
  turn: number
  at: [number, number]
  sparks: THREE.InstancedMesh
  sparkMaterial: THREE.MeshBasicMaterial
  flare: THREE.Mesh
  flareMaterial: THREE.MeshBasicMaterial
  hot: THREE.Mesh
  hotMaterial: THREE.MeshBasicMaterial
  cap?: [number, number, number, number] | null
  // (the film's one-field step 1: the corner a second blast on the same key breaks off its cap; made when it is first wanted)
  chip?: THREE.Mesh
  // (the mark lies on the cap of a digit: its thin strokes need a lighter burn under them; the share of the burn that is drawn there, 0 on any other key)
  digit?: number
  splash?: { flames: THREE.Mesh[]; drops: THREE.Mesh[]; fire: THREE.MeshBasicMaterial; dropFire: THREE.MeshBasicMaterial; char: THREE.Mesh; charMaterial: THREE.MeshBasicMaterial; core: THREE.Mesh; coreMaterial: THREE.MeshBasicMaterial; glow: THREE.Mesh; glowMaterial: THREE.MeshBasicMaterial; bodies: THREE.Mesh[]; bodyFire: THREE.MeshBasicMaterial[]; side: THREE.Mesh; sideMaterial: THREE.MeshBasicMaterial }
}

// The caps no spark of a burst may land on or cross: M, Enter and Backspace, each grown by `SPARED.by` px (Builder, December 2, 6:53 AM MT). `sparedAt`: how far a spark thrown from a place of the page along `a` (radians, the page's y down) may fly before it meets one of them.
// (and the page's small line above the board, `note`, grown by `noteBy` px: nothing lies over that line; Builder, December 2, 8:00 AM MT)
// (`near`: the keys that touch one of the three; no spark lies on their caps either, the caps as they are, not grown; the critic, December 2, 9:16 AM MT)
export const SPARED = { keys: ['m', 'enter', 'backspace'], by: 8, short: 6, unlit: 6, well: '9', note: 'keyboard-note', noteBy: 12, near: ['0', 'i', 'o', 'p', 'j', 'k', 'l', 'n', 'shiftRight', 'space'] }
// Whether a place of the page lies on a key's letter or word (the box of `LETTERS`, grown by half a spark's length)
export const onLetter = (x: number, y: number): boolean => seats.some((k) => legendKey(k.name) !== null && Math.abs(x - k.cx) < letterHalf(k) + LETTERS.by + 5 && Math.abs(y - k.cy) < LETTERS.tall + LETTERS.by + 3)
// How far from a place of the page, along `a`, the cap of M, Enter or Backspace begins (0 on it; Infinity when the line misses all three)
export const capBehind = (x: number, y: number, a: number): number => {
  const ux = Math.cos(a), uy = Math.sin(a)
  let least = Infinity
  for (const k of seats) {
    if (!SPARED.keys.includes(k.name)) continue
    let t0 = 0, t1 = Infinity
    for (const [p, u, lo, hi] of [[x, ux, k.x, k.x + k.w], [y, uy, k.y, k.y + k.h]] as const) {
      if (Math.abs(u) < 1e-9) { if (p < lo || p > hi) { t0 = Infinity; break } continue }
      const a0 = (lo - p) / u, a1 = (hi - p) / u
      t0 = Math.max(t0, Math.min(a0, a1)); t1 = Math.min(t1, Math.max(a0, a1))
    }
    if (t0 <= t1) least = Math.min(least, t0)
  }
  return least
}
// Whether a place of the page lies on the cap of M, Enter or Backspace, each grown by `by` px (`SPARED.short`, and for a chip of a drop's tail its own half width more, so that its edge too stays off the cap): no spark shed by a drop's tail is drawn there
export const onSpared = (x: number, y: number, by = SPARED.short): boolean => seats.some((k) => SPARED.keys.includes(k.name) && x > k.x - by && x < k.x + k.w + by && y > k.y - by && y < k.y + k.h + by)
// How far the light of a burst may reach from a place of the page before it meets the cap of M, Enter or Backspace: the three are not lit by a burst (Builder, December 2, 11:18 AM MT)
export const shortOfSpared = (x: number, y: number, reach: number): number => {
  let least = reach
  for (const k of seats) if (SPARED.keys.includes(k.name)) least = Math.min(least, Math.hypot(Math.max(k.x - x, 0, x - (k.x + k.w)), Math.max(k.y - y, 0, y - (k.y + k.h))) - SPARED.unlit)
  return Math.max(0, least)
}
export const sparedAt = (x: number, y: number, a: number, note?: { x: number; y: number; w: number; h: number }): number => {
  const ux = Math.cos(a), uy = Math.sin(a)
  let least = Infinity
  const boxes = seats.filter((k) => SPARED.keys.includes(k.name)).map((k) => [k.x - SPARED.by, k.x + k.w + SPARED.by, k.y - SPARED.by, k.y + k.h + SPARED.by])
  for (const k of seats) if (SPARED.near.includes(k.name)) boxes.push([k.x, k.x + k.w, k.y, k.y + k.h])
  // (nor does a spark of another key's burst fly into the well of the 9: the cap's place as it is, for a spark that starts outside it; the critic, December 2, 11:18 AM MT)
  for (const k of seats) if (k.name === SPARED.well && (x < k.x || x > k.x + k.w || y < k.y || y > k.y + k.h)) boxes.push([k.x, k.x + k.w, k.y, k.y + k.h])
  if (note) boxes.push([note.x - SPARED.noteBy, note.x + note.w + SPARED.noteBy, note.y - SPARED.noteBy, note.y + note.h + SPARED.noteBy])
  for (const [x0, x1, y0, y1] of boxes as [number, number, number, number][]) {
    // (the ray against the box, by slabs)
    let t0 = 0, t1 = Infinity
    for (const [p, u, lo, hi] of [[x, ux, x0, x1], [y, uy, y0, y1]] as const) {
      if (Math.abs(u) < 1e-9) { if (p < lo || p > hi) { t0 = Infinity; break } continue }
      const ta = (lo - p) / u, tb = (hi - p) / u
      t0 = Math.max(t0, Math.min(ta, tb))
      t1 = Math.min(t1, Math.max(ta, tb))
    }
    if (t0 <= t1) least = Math.min(least, t0)
  }
  return least
}
export const SCORCH = { size: 54, smoke: 3, smokeSeconds: 1.5, hotSeconds: 0.4, hotSize: 46, emberSize: 15, shoulder: 9, core: 13, legend: 30, word: 52, bar: 400, wide: 112, sparks: 6, sparkSeconds: 0.24, fall: 900, ember: 0.35, snap: 36, flareSeconds: 0.1, ride: 16, strikeSeconds: 1.5, strikeMark: 0.72, quick: 0.04, thrownZ: 46,
  // The film's one-field step 1: a heavy blast's landing. Its mark is `heavyMark` times as wide, its burst `burst` px across growing by `burstGrow` over `burstSeconds`, with `heavySparks` sparks thrown `heavyOut` px a second and smoke for `heavySmoke` seconds
  heavyMark: 2.1, dropMark: 0.6, dropFire: 40, dropSparks: 3, dropSparkSeconds: 0.067, burst: 150, burstGrow: 40, burstSeconds: 0.067, heavySparks: 8, sparkFrom: [16, 26] as [number, number], sparkFan: 0.8, sparkSpread: [2.4, 3] as [number, number], sparkApart: 0.33, sparkOff: 0.35, sparkKinds: [3.5, 19, 8.5], sparkLean: 0.03, heartSize: [1.0, 1.345] as [number, number], heartFlat: 0.2, heartTurn: [[1058, 974, -1.05]] as [number, number, number][], sparkSlant: 0.45, heavyOut: [380, 900] as [number, number], heavySparkSeconds: 0.13, heavySmoke: 0.5, fire: 96, heart: [92, 84, 60] as [number, number, number], heartStrong: [1, 0.92, 0.62] as [number, number, number], heavyDark: 0.86, digitDark: 0.74, sevenDark: 0.6, heavyGlow: 0.2, white: [1.5, 1.4, 1.1] as [number, number, number], yellow: [2.6, 1.5, 0.45] as [number, number, number], orange: [2.6, 1.2, 0.3] as [number, number, number], red: [0.5, 0.06, 0] as [number, number, number] }

function makeScorch(s: Shape): THREE.Object3D {
  const f = fx()
  const root = new THREE.Group()
  const seed = hashName(s.id) & 0xffff
  const material = f.scorchMaterial.clone()
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3))
  geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(8), 2))
  geometry.setIndex([0, 1, 2, 0, 2, 3])
  const mark = overlay(new THREE.Mesh(geometry, material), -8)
  mark.frustumCulled = false
  mark.position.z = 1.25
  root.add(mark)
  const wide = SCORCH.size * (0.85 + 0.3 * hash01(seed, 1, 2)) * ((s.v?.[1] ?? 0) > 0 ? SCORCH.strikeMark : 1) * ((s.v?.[4] ?? 0) > 1.5 ? SCORCH.dropMark : (s.v?.[4] ?? 0) > 0 ? SCORCH.heavyMark : 1)
  const smoke: THREE.Mesh[] = []
  const smokeMaterials: THREE.MeshBasicMaterial[] = []
  for (let i = 0; i < SCORCH.smoke; i++) {
    const m = f.puffMaterial.clone()
    m.color.setRGB(0.38, 0.365, 0.35)
    const puff = overlay(new THREE.Mesh(f.quad, m), 10 + i)
    smoke.push(puff)
    smokeMaterials.push(m)
    root.add(puff)
  }
  const sparkMaterial = new THREE.MeshBasicMaterial({ color: new THREE.Color(...GLOW.chargeHigh), toneMapped: false })
  const sparks = overlay(new THREE.InstancedMesh(f.orb, sparkMaterial, Math.max(SCORCH.sparks, SCORCH.heavySparks, SOLO.hit.sparks)), 20) as THREE.InstancedMesh
  sparks.frustumCulled = false
  sparks.userData.small = 'each'
  root.add(sparks)
  const flareMaterial = f.flashMaterial.clone()
  const flare = overlay(new THREE.Mesh(f.quad, flareMaterial), 30)
  flare.rotation.z = hash01(seed, 7, 8) * Math.PI * 2
  root.add(flare)
  const hotMaterial = f.haloMaterial.clone()
  const hot = overlay(new THREE.Mesh(f.quad, hotMaterial), -6)
  hot.visible = false
  root.add(hot)
  const data: ScorchData = { mark, geometry, material, smoke, smokeMaterials, sparks, sparkMaterial, flare, flareMaterial, hot, hotMaterial, seed, wide, tall: wide * (0.85 + 0.25 * hash01(seed, 3, 4)), turn: 0, at: [0, 0] }
  root.userData.scorch = data
  return root
}

// A scorch lies on the top of the cap it struck, or of the nearest cap when it struck a gap, and ends at that cap's shoulder.
function layScorch(d: ScorchData, s: Shape, ctx: RealContext, top: number): void {
  const cx = s.x + s.w / 2
  const cy = s.y + s.h / 2
  const reach = Math.max(d.wide, d.tall) / 2
  let ox = 0
  let oy = 0
  let x0 = -reach
  let x1 = reach
  let y0 = -reach
  let y1 = reach
  let cap: Shape | null = null
  let near = SCORCH.snap
  // (a written blast's burn, the film's one-field step 1: the cap it lies on is found with the deck's shake taken out, so a burn in the well of a blown cap does not leap to the cap below on the frames the deck is thrown a px toward it, and come back; the critic, December 2, 11:54 AM MT)
  const shake = (s.v?.[4] ?? 0) > 0 ? (ctx.list.find((c) => c.id === 'keyboard-deck')?.v?.[2] ?? 0) : 0
  // (and a written blast's burn that lies in a key's seat lies on that key's own cap or, when the cap is off its key, in its well: never on a neighbour's cap. The next row's cap is 36 px from a seat's middle, the very reach of the snap, and a cap that hops off its key would hand its burn to the key below)
  const own = (s.v?.[4] ?? 0) > 0 ? seats.find((k) => cx >= k.x && cx <= k.x + k.w && cy >= k.y && cy <= k.y + k.h) : undefined
  for (const c of ctx.list) {
    if (c.role !== 'keycap' || c.kind === 'text' || Math.abs(c.z1 - top) > SCORCH.ride) continue
    if (own && c.id !== `key-${own.name}`) continue
    const far = Math.hypot(Math.max(c.x - cx, 0, cx - c.x - c.w), Math.max(c.y - shake - cy, 0, cy - c.y + shake - c.h))
    if (far >= near) continue
    near = far
    cap = c
  }
  // (and a cap that hopped on its blast and came down twisted in its own seat carries its burn: it is the same cap, face up again, turned on its stem. Not while it is in the air, and not a cap thrown out onto the page: a burn does not fly)
  const hopped = own && !cap ? ctx.list.find((c) => c.id === `slab-bit-pop${seats.indexOf(own)}-0`) : undefined
  const twisted = own && hopped && hopped.v && hopped.v[0]! >= 2 * Math.PI - 1e-6 && Math.hypot(hopped.x + hopped.w / 2 - own.cx, hopped.y + hopped.h / 2 - own.cy) < 8 ? hopped : null
  // (the two caps a blast throws out leave wells that are unlike; the critic, December 2, 5:46 PM MT. The shallow well, `v[1]` on its shape, is left clean: its cap took the burn, which is not drawn while the cap is in the air and lies on its face where it comes to rest. The well torn open, the one with a flap, keeps its burn, cut off at the well's own edge, so that the torn metal round it is seen. A cap that only hops leaves its burn on the deck round its well while it is up)
  const well = own && hopped && !twisted ? ctx.list.find((c) => c.id === `slab-crack-pop${seats.indexOf(own)}-well`) : undefined
  const bare = !!well && !!well.v && well.v.length === 2
  const rides = bare && hopped && hopped.v && hopped.v[0]! >= 2 * Math.PI - 1e-6 ? hopped : null
  const flap = well && !bare ? ctx.list.find((c) => c.id === `slab-bit-pop${seats.indexOf(own!)}-lip`) : undefined
  if (twisted) cap = twisted
  else if (rides) cap = rides
  else if (well && flap) {
    // (and at the flap's foot: the flap stands over the burn, bare metal)
    x0 = Math.max(x0, well.x - cx)
    x1 = Math.min(x1, well.x + well.w - cx, flap.x - cx)
    y0 = Math.max(y0, -(well.y + well.h - cy))
    y1 = Math.min(y1, -(well.y - cy))
  }
  if (cap) {
    const e = SCORCH.shoulder
    const left = cap.x + e - cx
    const right = cap.x + cap.w - e - cx
    const low = -(cap.y + cap.h - e - cy)
    const high = -(cap.y + e - cy)
    const m = Math.min(SCORCH.core, (right - left) / 2, (high - low) / 2)
    ox = Math.min(right - m, Math.max(left + m, 0))
    const mid = (left + right) / 2
    // A heavy blast's mark is as wide as a cap and lies where it struck; the legend is drawn over it
    const keep = cap.w > SCORCH.bar || (s.v?.[4] ?? 0) > 0 ? 0 : Math.min(cap.w > SCORCH.wide ? SCORCH.word : SCORCH.legend, (right - left) / 2 - m)
    if (keep > 0 && Math.abs(ox - mid) < keep) ox = mid + (ox > mid || (ox === mid && (d.seed & 1) === 1) ? keep : -keep)
    oy = Math.min(high - m, Math.max(low + m, 0))
    // (on a thrown cap the burn lies at the cap's middle, where the blast struck it)
    if (rides) { ox = (left + right) / 2; oy = (low + high) / 2 }
    x0 = Math.max(ox - reach, left)
    x1 = Math.min(ox + reach, right)
    y0 = Math.max(oy - reach, low)
    y1 = Math.min(oy + reach, high)
  } else if (bare) x1 = x0
  d.at = [ox, oy]
  d.cap = cap ? [cap.x + cap.w / 2 - cx, -(cap.y + cap.h / 2 - cy), cap.w, cap.h] : null
  // (the 7 has the thinnest bar of them: its burn is lighter still; the critic, December 2, 9:45 AM MT)
  const capId = (twisted || rides) && own ? `key-${own.name}` : cap ? cap.id : ''
  d.digit = !/^key-\d$/.test(capId) ? 0 : capId === 'key-7' ? SCORCH.sevenDark : SCORCH.digitDark
  // The film's one-field step 1: a cap a blast left knocked askew in its seat (it carries an eighth number) keeps its burn in its own tipped top. The burn is turned and sunk as the cap is (the cap's own pose, real/keyboard.ts: about its middle, by v[4] and v[5], sunk by 11 px a radian), or the cap's raised side would cut it off along a straight line
  if (cap && cap.v && cap.v.length > 7) {
    const a = cap.v[4]!, b = cap.v[5]!, held = cap.v[6]!
    const px = cap.x + cap.w / 2 - cx + SINK.x * held - TIP.lever * b, py = -(cap.y + cap.h / 2 - cy) - SINK.y * held + TIP.lever * a
    tipQ.setFromEuler(tipE.set(a, b, 0))
    // (the cap's letter lies flat over its tipped top, and the burn lies over the letter as on every cap, which is what makes the letter read black on it: so the tipped burn is lifted by what its lean drops under the letter's box, 20 px to each side and 16 up and down, and is nowhere under the letter)
    v3.set(-px, -py, 0).applyQuaternion(tipQ)
    d.mark.quaternion.copy(tipQ)
    d.mark.position.set(px + v3.x, py + v3.y, 1.25 + cap.z1 - s.z0 + Math.abs(b) * 20 + Math.abs(a) * 16)
  } else if (cap && (twisted || rides)) {
    // (the twisted cap's burn is turned with it about the cap's middle, as its letter is)
    const px = cap.x + cap.w / 2 - cx, py = -(cap.y + cap.h / 2 - cy)
    tipQ.setFromEuler(tipE.set(0, 0, -cap.v![3]!))
    v3.set(-px, -py, 0).applyQuaternion(tipQ)
    d.mark.quaternion.copy(tipQ)
    d.mark.position.set(px + v3.x, py + v3.y, 1.25 + cap.z1 - s.z0)
  } else {
    d.mark.quaternion.identity()
    d.mark.position.set(0, 0, 1.25 + (cap ? cap.z1 : top) - s.z0)
  }
  d.mark.visible = x1 > x0 && y1 > y0
  if (!d.mark.visible) return
  const p = d.geometry.getAttribute('position') as THREE.BufferAttribute
  const uv = d.geometry.getAttribute('uv') as THREE.BufferAttribute
  const cos = Math.cos(d.turn)
  const sin = Math.sin(d.turn)
  const corners: [number, number][] = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
  corners.forEach(([x, y], i) => {
    p.setXYZ(i, x, y, 0)
    uv.setXY(i, 0.5 + ((x - ox) * cos + (y - oy) * sin) / d.wide, 0.5 + ((y - oy) * cos - (x - ox) * sin) / d.tall)
  })
  p.needsUpdate = true
  uv.needsUpdate = true
}

// The corner a second blast breaks off a cap (the film's one-field step 1; the critic, December 2, 11:54 AM MT: one thing new on the key, found at 960 wide, clear of the letter).
// A dark notch at the cap's upper right corner, the side the blast came from: `notch` is its ragged inner edge in px from the corner (leftward, downward), and along that edge a band `band` px wide: the broken face of the plastic, `pale` where it faces the light and in `shade` where it does not (the critic, December 2, 12:17 PM MT).
export const CHIP = { notch: [[25, -1], [21, 5], [15, 4], [11, 10], [6, 10], [4, 16], [-1, 19]] as [number, number][], band: 2, dark: [0.06, 0.058, 0.06] as [number, number, number], pale: [0.82, 0.76, 0.66] as [number, number, number], shade: [0.2, 0.175, 0.15] as [number, number, number], over: 0.3 }
function makeChip(): THREE.Mesh {
  const N = CHIP.notch
  const at: number[] = [1, 1, 0]
  const tint: number[] = [...CHIP.dark]
  const index: number[] = []
  // (the notch: a fan from the corner)
  for (const [x, y] of N) { at.push(-x, -y, 0); tint.push(...CHIP.dark) }
  for (let i = 0; i + 1 < N.length; i++) index.push(0, i + 1, i + 2)
  // (the broken face: a band on the cap's side of the ragged edge, piece by piece; a piece that faces up the page, toward the light, is pale, one that faces the gun is in shade)
  const inward = ([x, y]: [number, number]): [number, number] => { const far = Math.hypot(x + 1, y + 1) || 1; return [-x - ((x + 1) / far) * CHIP.band, -y - ((y + 1) / far) * CHIP.band] }
  for (let i = 0; i + 1 < N.length; i++) {
    const a = N[i]!, b = N[i + 1]!
    const lit = Math.abs(b[0] - a[0]) / (Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]) || 1)
    const colour = CHIP.shade.map((c, k) => c + (CHIP.pale[k]! - c) * lit)
    const base = at.length / 3
    at.push(-a[0], -a[1], 0.05, ...inward(a), 0.05, ...inward(b), 0.05, -b[0], -b[1], 0.05)
    for (let k = 0; k < 4; k++) tint.push(...colour)
    index.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(at), 3))
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(tint), 3))
  g.setIndex(index)
  const m = overlay(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })), -7)
  m.frustumCulled = false
  return m
}

function poseScorch(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
  const d = o.userData.scorch as ScorchData
  const left = s.v ? s.v[0]! : 1
  const age = (1 - left) * TURRET.scorchSeconds
  const strike = (s.v?.[1] ?? 0) > 0
  const drop = strike ? (s.v?.[2] ?? 0) : 0
  layScorch(d, s, ctx, s.z0 - drop)
  if (strike) d.at = [0, 0]
  // (a second blast on the same key: the cap's upper right corner is off, from the frame of the burst on)
  const again = !strike && (s.v?.[3] ?? 0) > 0 && d.cap != null
  if (again && !d.chip) { d.chip = makeChip(); o.add(d.chip) }
  if (d.chip) {
    d.chip.visible = again
    if (again) d.chip.position.set(d.cap![0] + d.cap![2] / 2, d.cap![1] + d.cap![3] / 2, d.mark.position.z + CHIP.over)
  }
  d.material.opacity = smooth((strike ? SCORCH.strikeSeconds - age : left * TURRET.scorchSeconds) / TURRET.scorchFade) * ((s.v?.length ?? 0) > 8 ? SOLO.hit.char.mark : (s.v?.[4] ?? 0) > 0 ? SCORCH.heavyDark * (d.digit || 1) : 1)
  const quick = strike && (s.v?.[3] ?? 0) > 0
  const ember = Math.exp(-age / (quick ? SCORCH.quick : SCORCH.ember))
  const heavy = (s.v?.[4] ?? 0) > 0
  // The burn the blast that struck the arrow leaves (v has the contact, px from the mark's middle, and the blast's way, both in the page's sense): its burst is at the contact, under him, a splash thrown on past him along the blast's line
  const hit = heavy && s.v !== undefined && s.v.length > 8
  const by: [number, number] = hit ? [s.v![5]!, -s.v![6]!] : [0, 0]
  // (a written blast's burn carries the blast's way as well, two numbers after its kind: its sparks are thrown on, away from the gun)
  const way: [number, number] = hit ? [s.v![7]!, -s.v![8]!] : s.v !== undefined && s.v.length === 7 ? [s.v[5]!, -s.v[6]!] : [1, 0]
  const thrown = !hit && s.v !== undefined && s.v.length === 7
  // The mark where he himself was struck (the site's own) has no burst, glow or flash of its own in the one-field step 1: they are the burn's
  const bare = strike && heavy
  // A drop of the hit's splash: a small burn with a small glow that cools as a heavy burn's does, a few sparks, no burst, no smoke
  const small = (s.v?.[4] ?? 0) > 1.5
  // A landing in the dash: no curl of smoke over it
  const dry = heavy && !small && (s.v?.[4] ?? 0) > 1.1
  const spent = age / (hit ? SOLO.hit.seconds : small ? SCORCH.dropSparkSeconds : heavy ? SCORCH.heavySparkSeconds : SCORCH.sparkSeconds)
  const struck = age / (hit ? SOLO.hit.flash : heavy ? SCORCH.burstSeconds : SCORCH.flareSeconds)
  // (a heavy blast has no flare: its burst is a heart of fire with sparks, no star)
  d.flare.visible = !bare && !small && !heavy && struck < 1 && left * TURRET.scorchSeconds > TURRET.scorchFade
  if (hit) {
    // The splash of the hit, drawn under him (it is tested against what stands over the keys): fire of one stuff with the blast, soft and torn, with no drawn line: a splash against him (see SOLO.hit.flames and SOLO.hit.life).
    // Over him there is only a small light on his struck side.
    const H = SOLO.hit
    if (!d.splash) {
      const f = fx()
      // (paint, tested against what stands over the keys: he is in front of it)
      const paint = (kind: FireKind): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ map: firePicture(kind), transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false, side: THREE.DoubleSide })
      const fire = paint('flame')
      const dropFire = paint('ember')
      const piece = (m: THREE.MeshBasicMaterial, n: number): THREE.Mesh => {
        const mesh = overlay(new THREE.Mesh(f.quad, m), n)
        o.add(mesh)
        return mesh
      }
      const under = (m: THREE.MeshBasicMaterial, n: number): THREE.Mesh => {
        m.depthTest = true
        const mesh = overlay(new THREE.Mesh(f.quad, m), n)
        o.add(mesh)
        return mesh
      }
      const bodyFire = (['body0', 'body1', 'body2'] as FireKind[]).map((k) => paint(k))
      const coreMaterial = f.haloMaterial.clone()
      const sideMaterial = f.haloMaterial.clone()
      const glowMaterial = f.haloMaterial.clone()
      const charMaterial = f.puffMaterial.clone()
      charMaterial.color.setRGB(0.03, 0.022, 0.016)
      d.splash = {
        flames: H.flames.map((_, i) => piece(fire, 22 + (i % 5))),
        drops: H.flames.map(() => piece(dropFire, 28)),
        fire, dropFire, char: under(charMaterial, -7), charMaterial, core: under(coreMaterial, 30), coreMaterial, glow: under(glowMaterial, 20), glowMaterial, bodies: bodyFire.map((m) => piece(m, 24)), bodyFire, side: overlay(new THREE.Mesh(f.quad, sideMaterial), 40), sideMaterial
      }
      o.add(d.splash.side)
    }
    // (counted in whole film frames: the frame of the hit shows it on half its samples)
    const frame = Math.floor(age * 60 + 0.5)
    const live = frame < H.life.length && left * TURRET.scorchSeconds > TURRET.scorchFade
    const cx = d.at[0] + by[0]
    const cy = d.at[1] + by[1]
    // What it is on this frame: how far its flames reach, how strong it is, and its colour (it reddens as it goes)
    const along = Math.atan2(way[1], way[0])
    const L = H.life[Math.min(frame, H.life.length - 1)]!
    d.splash.fire.opacity = L.strong
    d.splash.dropFire.opacity = L.strong
    d.splash.fire.color.setRGB(L.tone[0], L.tone[1], L.tone[2])
    d.splash.dropFire.color.copy(d.splash.fire.color)
    // A piece lies from its root `long` px along `a`, `half` px to a side at its widest, flat on the keys
    const lay = (m: THREE.Mesh, x: number, y: number, a: number, long: number, half: number, flip: boolean): void => {
      m.visible = live && long > 0 && half > 0
      if (!m.visible) return
      m.position.set(x + (Math.cos(a) * long) / 2, y + (Math.sin(a) * long) / 2, H.over)
      m.rotation.z = a
      m.scale.set(long, half * 2 * (flip ? -1 : 1), 1)
    }
    // On the frame of the hit it is rooted at the contact; from the next on the struck key, where he was (it is not carried after him)
    const rx = frame < 1 || !d.cap ? cx : d.cap[0]
    const ry = frame < 1 || !d.cap ? cy : d.cap[1]
    const S = d.splash
    H.flames.forEach((q, i) => {
      const a = along + q.a + (hash01(i, d.seed, 41) - 0.5) * 0.16
      // (from the second frame the fire is one body on the struck key, see below: the single flames are the splash of the frame of the hit only)
      const shown = frame < 1 && i < H.wings
      const long = shown ? q.px * L.reach * (0.9 + 0.2 * hash01(i, d.seed + frame, 42)) : 0
      // (from the second frame each flame has its own root on the cap)
      const fx0 = rx + (frame >= 1 ? (hash01(i, d.seed, 53) - 0.5) * H.roots[0] : 0)
      const fy0 = ry + (frame >= 1 ? (hash01(i, d.seed, 54) - 0.5) * H.roots[1] : 0)
      lay(S.flames[i]!, fx0, fy0, a, long, long * H.girth * (0.85 + 0.3 * hash01(i, d.seed, 43)), hash01(i, d.seed, 50) < 0.5)
      // Its ember: a hot point with a short tail back toward the root, flying on a little further each frame; on every other flame only
      const far = q.px * Math.max(L.reach, 0.5) + 6 + 20 * hash01(i, d.seed, 44) + L.drift * (0.6 + 0.8 * hash01(i, d.seed, 52))
      const size = (4 + 4 * hash01(i, d.seed, 45)) * L.ember
      lay(S.drops[i]!, fx0 + Math.cos(a + 0.05) * far, fy0 + Math.sin(a + 0.05) * far, a + 0.05, i % 2 === 0 && frame >= 1 ? size * 2.4 : 0, size, false)
    })
    // After the body: a few single flames on the cap, of unlike length and slant, none along the row
    const licks = frame > H.body.frames ? H.licks[frame - 1 - H.body.frames] : undefined
    licks?.forEach((q, i) => lay(S.flames[i]!, rx + H.body.at[0] + q.at[0], ry + H.body.at[1] + q.at[1], along + q.a, q.px, q.px * H.girth, i % 2 === 0))
    // From the second frame: one body of fire on the struck key, its root on the cap, its tongues blown on along the blast's way (away from the gun), a new shape each frame
    S.bodies.forEach((m, i) => {
      const B = H.body
      m.visible = live && frame >= 1 && frame <= B.frames && L.reach > 0 && i === frame % S.bodies.length
      if (!m.visible) return
      const long = B.px * (B.least + (1 - B.least) * L.reach)
      const wide = B.px * (B.thick + (1 - B.thick) * L.reach)
      const a = along + B.lean[frame % B.lean.length]!
      // (the picture is `span` lengths square, its root `root` of the way along it)
      const side = BODY.span
      const off = (0.5 - BODY.root) * side * long
      m.position.set(rx + B.at[0] + Math.cos(a) * off, ry + B.at[1] + Math.sin(a) * off, H.over)
      m.rotation.z = a
      m.scale.set(side * long, side * wide * (frame % 2 === 0 ? -1 : 1), 1)
      S.bodyFire[i]!.opacity = L.strong
      S.bodyFire[i]!.color.setRGB(L.tone[0], L.tone[1], L.tone[2])
    })
    // The soft light the flames stand in: with the fire, at its root, a little down the blast's way on the frame of the hit only
    d.splash.glow.visible = live && L.glow > 0
    if (d.splash.glow.visible) {
      d.splash.glow.position.set(rx, ry, 3.2)
      d.splash.glow.scale.set(L.glow * 0.86, L.glow, 1)
      d.splash.glow.rotation.z = along
      d.splash.glowMaterial.color.setRGB(H.glow[0] * L.strong * L.tone[0], H.glow[1] * L.strong * L.tone[1], H.glow[2] * L.strong * L.tone[2])
    }
    d.splash.core.visible = live && L.core > 0
    d.splash.side.visible = live && L.core > 0
    // The bed of the struck key is charred round the cap, from the frame of the hit on
    d.splash.char.visible = d.cap != null && left * TURRET.scorchSeconds > TURRET.scorchFade
    if (d.splash.char.visible && d.cap) {
      d.splash.char.position.set(d.cap[0], d.cap[1], -H.char.under)
      d.splash.char.scale.set(d.cap[2] + H.char.wide, d.cap[3] + H.char.wide, 1)
      d.splash.char.rotation.z = hash01(3, d.seed, 49) * 6
      d.splash.charMaterial.opacity = H.char.dark
    }
    if (live) {
      d.splash.core.position.set(cx, cy, 3.6)
      d.splash.core.scale.set(H.core * L.core, H.core * L.core, 1)
      d.splash.coreMaterial.color.setRGB(frame < 1 ? 2.6 : 1.2, frame < 1 ? 1.9 : 0.5, frame < 1 ? 0.9 : 0.08)
      d.splash.side.position.set(cx - way[0] * 4, cy - way[1] * 4, 60)
      d.splash.side.scale.set(H.side * 0.6, H.side, 1)
      d.splash.side.rotation.z = Math.atan2(way[1], way[0])
      d.splash.sideMaterial.color.setRGB(frame < 1 ? 1.2 : 0.5, frame < 1 ? 1 : 0.4, frame < 1 ? 0.7 : 0.25)
    }
  }
  if (d.flare.visible) {
    const size = heavy ? SCORCH.burst + SCORCH.burstGrow * struck : (strike ? 70 : 40) + (strike ? 60 : 34) * struck
    {
      d.flare.position.set(d.at[0], d.at[1], 3)
      d.flare.scale.set(size, size, 1)
    }
    d.flareMaterial.color.setRGB(...mix(GLOW.chargeHigh, [0, 0, 0], struck ** 0.7))
  }
  d.sparkMaterial.color.setRGB(...mix(GLOW.chargeHigh, GLOW.boltTail, Math.min(1, spent)))
  d.sparks.visible = !bare && spent < 1 && left * TURRET.scorchSeconds > TURRET.scorchFade
  // (no two heavy bursts are twins: each throws five to eight sparks, in a fan that is narrow on one and wide on the next; the critic, December 2, 8:47 AM MT)
  const many = hit ? SOLO.hit.sparks : small ? SCORCH.dropSparks : heavy ? SCORCH.heavySparks - Math.floor(hash01(1, d.seed, 43) * 4) : SCORCH.sparks
  const fan = SCORCH.sparkFan * (0.5 + 0.6 * hash01(2, d.seed, 43))
  d.sparks.count = many
  for (let i = 0; d.sparks.visible && i < many; i++) {
    const span = hit ? SOLO.hit.out : SCORCH.heavyOut
    const out = small ? 120 + 200 * hash01(i, d.seed, 31) : heavy ? span[0] + (span[1] - span[0]) * hash01(i, d.seed, 31) : 40 + 90 * hash01(i, d.seed, 31)
    const up = 150 + 170 * hash01(i, d.seed, 32)
    // (a heavy burst's sparks are already out of its heart on the frame of the burst)
    const t = (age + (heavy && !small && !hit ? 0.014 : 0)) * (0.8 + 0.4 * hash01(i, d.seed, 33))
    if (hit) {
      // The hit's sparks: born at the contact on the frame of the hit or the next, each alive a few film frames, unequal in length, most of them thrown on away from the gun; low over the keys, so that he is in front of them; none lies on a key
      const K = SOLO.hit.spark
      const born = hash01(i, d.seed, 35) < 0.6 ? 0 : 1
      const life = K.life[0] + Math.floor(hash01(i, d.seed, 36) * (K.life[1] - K.life[0] + 1))
      // (counted in whole film frames, so that the samples of one frame draw each spark once and not as a pair)
      const whole = Math.floor(age * 60 + 0.5)
      const u = (whole + 0.5 - born) / (life + 0.5)
      const fly = Math.max(0, (whole + 0.5 - born) / 60)
      // (those thrown on along the blast's way start beyond him; the rest leave to the sides and back, off his body)
      const on = hash01(i, d.seed, 37) < K.near
      const turn = hash01(i, d.seed, 34) - 0.5
      // (those thrown on leave a gap of `clear` radians to each side of the blast's own line: none flies over the letter of the next key)
      const a = Math.atan2(way[1], way[0]) + SOLO.hit.up * 0.5 + (on ? Math.sign(turn || 1) * (K.clear + Math.abs(turn) * 2 * K.tight) : Math.sign(turn || 1) * (K.aside + (K.wide - K.aside) * Math.abs(turn) * 2))
      const start = on ? K.past : K.from
      const half = u < 0 || u >= 1 ? 0 : ((K.long[0] + (K.long[1] - K.long[0]) * hash01(i, d.seed, 38) ** 2.2) / 2) * (1 - 0.45 * u)
      // (none lands on or crosses the cap of M, Enter or Backspace: a spark that would is out before it gets there)
      const gone = start + out * fly
      const shut = gone + 16 > sparedAt(s.x + s.w / 2 + d.at[0] + by[0], s.y + s.h / 2 - d.at[1] - by[1], -a, ctx.byId.get(SPARED.note)) - SPARED.short
      // (nor does one lie on a key's letter: on a frame on which its middle would, it is not drawn; the critic, December 2, 9:16 AM MT)
      const h2 = shut || onLetter(s.x + s.w / 2 + d.at[0] + by[0] + Math.cos(a) * gone, s.y + s.h / 2 - d.at[1] - by[1] - Math.sin(a) * gone) ? 0 : half
      q4.setFromEuler(e3.set(0, 0, a, 'ZYX'))
      d.sparks.setMatrixAt(i, m4.compose(v3.set(d.at[0] + by[0] + Math.cos(a) * gone, d.at[1] + by[1] + Math.sin(a) * gone, 2.5), q4, w3.set(h2, h2 > 0 ? 1.3 + 0.9 * hash01(i, d.seed, 39) : 0, h2 > 0 ? 1 : 0)))
      continue
    }
    const z = 2 + up * t - (SCORCH.fall / 2) * t * t
    // (a heavy burst's sparks leave its heart's rim, each in its own share of the round and off the middle of it, so that they never cross in the heart: no cross and no star)
    // (nor are they spokes: they are thrown in an uneven fan, more to one side than the other, from unlike distances, and each lies aslant its way)
    const own = heavy && !small
    // (not all round and no star: a written burst's sparks are thrown on along the blast's way, away from the gun. The critic, December 2, 11:18 and 11:28 AM MT)
    // (a fan and no comb: the sparks of a written burst stand in even steps over `sparkSpread` radians of the round (120 degrees at the least), each off its step by less than leaves `sparkApart` between two of them, the fan's middle off the blast's line to one side; the critic, December 2, 11:54 AM MT)
    const step = (SCORCH.sparkSpread[0] + (SCORCH.sparkSpread[1] - SCORCH.sparkSpread[0]) * hash01(2, d.seed, 43)) / (many - 1)
    const a = own && thrown ? Math.atan2(way[1], way[0]) + (hash01(2, d.seed, 47) - 0.5) * 2 * SCORCH.sparkOff + (i - (many - 1) / 2) * step + (hash01(i, d.seed, 34) - 0.5) * Math.max(0, step - SCORCH.sparkApart)
      : own ? (hash01(0, d.seed, 40) + fan * (((i + 0.15 + 0.7 * hash01(i, d.seed, 34)) / many) ** 1.6 - 0.35)) * Math.PI * 2 : hash01(i, d.seed, 34) * Math.PI * 2
    const from = own ? SCORCH.sparkFrom[0] + SCORCH.sparkFrom[1] * hash01(i, d.seed, 41) : 0
    const slant = own ? (hash01(i, d.seed, 42) - 0.5) * 2 * (thrown ? SCORCH.sparkLean : SCORCH.sparkSlant) : 0
    // (none lands on or crosses the cap of M, Enter or Backspace: a spark that would is thrown the other way; if that way is shut too it stops short)
    let turned = a
    let stop = Infinity
    if (own) {
      const far = from + out * (SCORCH.heavySparkSeconds + 0.014) * 1.2 + 16
      const px = s.x + s.w / 2 + d.at[0], py = s.y + s.h / 2 - d.at[1]
      const note = ctx.byId.get(SPARED.note)
      const ahead = sparedAt(px, py, -a, note), behind = sparedAt(px, py, -(a + Math.PI), note)
      // (a spark of a written burst's fan is not thrown the other way, where it would lie beside another: it stops short)
      if (ahead < far) { if (behind > ahead && !thrown) turned = a + Math.PI; stop = Math.max(0, (thrown ? ahead : Math.max(ahead, behind)) - 16 - SPARED.short) }
    }
    // (a heavy burst's sparks are of unlike length: most short, one or two long; in a written burst's fan a short, a long and a middling one follow each other, so that no two side by side are of like length; `sparkKinds` is half their lengths in px, smaller as the burst's heart is smaller, and the longest is under two thirds of the heart's width; the critic, December 2, 12:17 PM MT)
    const long = z > 0 ? (heavy && !small ? (thrown ? SCORCH.sparkKinds[(i + (d.seed % 3)) % 3]! * (0.85 + 0.3 * hash01(i, d.seed, 38)) * (0.85 + 0.3 * hash01(d.seed, 5, 56)) : 3 + 13 * hash01(i, d.seed, 38) ** 2) * (1 - 0.5 * spent) : heavy ? 2.2 + 4.4 * (1 - spent) : 1 + 2.4 * (1 - spent)) : 0
    const thick = long > 0 ? (heavy ? (small ? 1.1 : 1.5) : 0.6) : 0
    q4.setFromEuler(e3.set(0, -Math.atan2(up - SCORCH.fall * t, out), turned + slant, 'ZYX'))
    const gone = Math.min(from + out * t, stop)
    // (no spark of a burst lies on a key's letter: on a frame on which its middle would, it is not drawn; the critic, December 2, 7:59 and 8:47 AM MT. The hit's own sparks have the same rule above)
    const lettered = own && !hit && onLetter(s.x + s.w / 2 + d.at[0] + by[0] + Math.cos(turned) * gone, s.y + s.h / 2 - d.at[1] - by[1] - Math.sin(turned) * gone)
    d.sparks.setMatrixAt(i, m4.compose(v3.set(d.at[0] + by[0] + Math.cos(turned) * gone, d.at[1] + by[1] + Math.sin(turned) * gone, Math.max(0, z)), q4, w3.set(from + out * t > stop || lettered ? 0 : long, thick, thick)))
  }
  if (d.sparks.visible) d.sparks.instanceMatrix.needsUpdate = true
  d.material.color.setRGB(1 + 0.9 * (heavy ? 0 : ember), 1 + 0.25 * (heavy ? 0 : ember), 1)
  const alive = left * TURRET.scorchSeconds > TURRET.scorchFade
  const warm = quick ? ember : strike ? Math.exp(-age / SCORCH.hotSeconds) : ember
  // A heavy burn's glow: white hot on the frame of the burst, orange for four frames, a dull dark red by the eighth, dead by the twelfth. It falls off from its middle: no cap is one flat colour.
  const glow = heavy ? Math.max(0, 1 - age / SCORCH.heavyGlow) : 0
  d.hot.visible = alive && !bare && (heavy ? glow > 0 : warm > 0.04)
  if (d.hot.visible) {
    const size = (small ? SCORCH.dropFire : heavy ? SCORCH.fire : strike ? SCORCH.hotSize : SCORCH.emberSize) * (0.8 + 0.2 * warm)
    d.hot.position.set(strike ? 0 : d.at[0], strike ? 0 : d.at[1], 1.5 - drop)
    d.hot.scale.set(size, size, 1)
    // The key that was struck under him glows in its own shape: the whole cap, palest in its middle, and nothing outside its edge
    if (hit && d.cap) {
      if (d.hotMaterial.map !== capHeat()) d.hotMaterial.map = capHeat()
      // (it lies on the cap where the cap is, driven down, and inside its edge: the cap has one edge)
      d.hot.position.set(d.cap[0], d.cap[1], d.mark.position.z + 0.25)
      d.hot.scale.set(d.cap[2] - SOLO.hit.char.inside, d.cap[3] - SOLO.hit.char.inside, 1)
    }
    if (heavy) {
      const f = age * 60
      // (under the arrow the struck key is yellow hot, not white: he is white, and is found first)
      const tone = f < 1 ? mix(SCORCH.yellow, SCORCH.orange, f) : mix(SCORCH.orange, SCORCH.red, Math.min(1, (f - 1) / 7))
      // (the struck key cools fast: by the fifth frame after the hit its char and its letter show dark through the glow)
      // (a burst is no flat white patch: for its three frames the cap under its heart only warms; from the fourth the scorch is seen with its embers glowing in it)
      const cooled = hit ? (f < 2 ? 0.8 : f < 5 ? Math.max(0.2, 0.32 + 0.38 * 0.45 ** (f - 2)) : Math.max(0.06, 0.2 * 0.6 ** (f - 4))) : f < 3 ? 0.22 : 0.5
      d.hotMaterial.color.setRGB(...mix([0, 0, 0], tone, smooth(glow / 0.34) * cooled))
    } else d.hotMaterial.color.setRGB(...mix([0, 0, 0], GLOW.boltTail, (strike ? 0.5 : 0.16) * warm))
  }
  // One field: the burst of a heavy blast lights the keys round it for a few frames (light that is added; nothing is darkened)
  if (heavy && !bare && !small && !d.warm) d.warm = addBurstWarm(o)
  if (d.warm) poseBurstWarm(d.warm, strike ? 0 : d.at[0] + by[0], strike ? 0 : d.at[1] + by[1], BURST.over - drop, heavy ? age : 9, alive, hit ? BURST.hit : 1, 2 * shortOfSpared(s.x + s.w / 2 + d.at[0] + by[0], s.y + s.h / 2 - d.at[1] - by[1], BURST.wide / 2))
  // Its heart: a body of fire no wider than a key for three frames, white and yellow with orange at its edge, under the arrow. The hit's is at the contact, on the frame of the hit.
  // (a written burst's heart is one of three broken masses, by its seed: no round ball, and two bursts on one frame are not one shape)
  if (heavy && !bare && !small && !d.heart) {
    const material = new THREE.MeshBasicMaterial({ map: firePicture(thrown ? (['burst0', 'burst1', 'burst2'] as FireKind[])[d.seed % 3]! : 'heart'), transparent: true, depthWrite: false, depthTest: true, toneMapped: false, fog: false })
    const mesh = overlay(new THREE.Mesh(fx().quad, material), 26)
    mesh.rotation.z = hash01(d.seed, 5, 6) * Math.PI * 2
    // (a written burst beside his way is turned so that none of its lumps lies toward him: `heartTurn` names the place of such a burst on the page and the radians its heart is turned on by; the critic, December 2, 1:00 PM MT)
    const turned = thrown ? SCORCH.heartTurn.find(([x, y]) => Math.hypot(s.x + s.w / 2 - x, s.y + s.h / 2 - y) < 40) : undefined
    if (turned) mesh.rotation.z += turned[2]
    o.add(mesh)
    d.heart = { mesh, material }
  }
  if (d.heart) {
    const n = Math.floor(Math.max(0, age) * 60 + 0.5)
    const wide = hit ? (n < 1 ? SOLO.hit.heart : 0) : (SCORCH.heart[n] ?? 0)
    d.heart.mesh.visible = alive && heavy && wide > 0
    if (d.heart.mesh.visible) {
      d.heart.mesh.position.set(d.at[0] + by[0], d.at[1] + by[1], hit ? 3.4 : 3)
      // (no two written bursts are twins in their heart: each is a broken mass of its own size round what the ball was, 0.85 to 1.15 of it, and `heartFlat` out of round, by its own seed; none is weaker on the whole than the ball was, and the hit's stays the largest of all. `heartSize` is that range times 1.105, for a broken mass fills less of its picture than the ball did, and 1.06 more since the large lump's outer rim on one side is dark: the fire is no smaller for that edge. The critic, December 2, 12:46 PM and 1:00 PM MT)
      const less = thrown ? SCORCH.heartSize[0] + (SCORCH.heartSize[1] - SCORCH.heartSize[0]) * hash01(d.seed, 5, 56) : 1
      const flat = thrown ? SCORCH.heartFlat * hash01(d.seed, 5, 53) : 0
      d.heart.mesh.scale.set(wide * less, wide * less * (1 - flat), 1)
      d.heart.material.opacity = hit ? 1 : (SCORCH.heartStrong[n] ?? 0)
    }
  }
  // The real light of the burst, for the flanks the caps round it turn toward it
  const lit = heavy && !bare && !small ? burstStep(age) * (hit ? BURST.hit : 1) : 0
  if (alive && lit > 0) ctx.light({ x: s.x + s.w / 2 + d.at[0] + by[0], y: s.y + s.h / 2 - d.at[1] - by[1], z: s.z0 - drop + BURST.lamp.z, colour: BURST.lamp.colour, power: BURST.lamp.power * lit, reach: shortOfSpared(s.x + s.w / 2 + d.at[0] + by[0], s.y + s.h / 2 - d.at[1] - by[1], shortOfNote(ctx, s.x + s.w / 2 + d.at[0] + by[0], s.y + s.h / 2 - d.at[1] - by[1], s.z0 - drop + BURST.lamp.z, BURST.lamp.reach)) })
  const lamp = quick ? EMIT.thrown : strike ? EMIT.struck : EMIT.ember
  if (alive && warm > 0.06) ctx.light({ x: s.x + s.w / 2 + d.at[0], y: s.y + s.h / 2 - d.at[1], z: s.z0 - drop + (quick ? SCORCH.thrownZ : 22), colour: lamp.colour, power: lamp.power * warm, reach: heavy ? shortOfSpared(s.x + s.w / 2 + d.at[0], s.y + s.h / 2 - d.at[1], shortOfNote(ctx, s.x + s.w / 2 + d.at[0], s.y + s.h / 2 - d.at[1], s.z0 - drop + (quick ? SCORCH.thrownZ : 22), lamp.reach)) : lamp.reach })
  d.smoke.forEach((puff, i) => {
    // (the struck key smokes only when he lies, clear of it; its strand rises from the key's far side and drifts away from him)
    const u = (age - (hit ? SOLO.hit.smoke.after : 0)) / (heavy ? SCORCH.heavySmoke : SCORCH.smokeSeconds) - i * 0.13
    puff.visible = u > 0 && u < 1 && alive && !bare && !small && !dry
    if (!puff.visible) return
    if (heavy) {
      // One thin strand that curls and drifts off to one side as it climbs, gone in half a second: never an upright bar
      const side = hit ? (way[0] > 0 ? -1 : 1) : hash01(7, d.seed, 22) < 0.5 ? -1 : 1
      const ox = hit && d.cap ? d.cap[0] - way[0] * SOLO.hit.smoke.off : d.at[0]
      const oy = hit && d.cap ? d.cap[1] - way[1] * SOLO.hit.smoke.off - 8 : d.at[1]
      const curl = Math.sin(u * 8 + i * 2.1 + d.seed) * (4 + 16 * u)
      const size = 9 + 15 * u
      puff.position.set(ox + curl + side * 34 * u * u, oy + 8 + 64 * u ** 0.7, 4 + 60 * u)
      puff.scale.set(size * 1.25, size, 1)
      puff.rotation.z = hash01(i, d.seed, 21) * 3 + u * 2.4 * side
      d.smokeMaterials[i]!.opacity = 0.5 * smooth(u / 0.1) * (1 - u) ** 1.3
      return
    }
    const sway = Math.sin(u * 6 + i * 1.9 + d.seed) * 9 * u
    const size = 15 + 24 * u
    puff.position.set(d.at[0] + sway - 8 * u, d.at[1] + 6 + 80 * u ** 0.6, 4 + 70 * u)
    puff.scale.set(size, size * 2.1, 1)
    puff.rotation.z = (hash01(i, d.seed, 21) - 0.5) * 0.7 + sway * 0.02
    d.smokeMaterials[i]!.opacity = 0.8 * smooth(u / 0.08) * (1 - u) ** 1.4
  })
}

// A puff of dust on the page: the shape gives its place and size, and v its strength, its turn and how dark it is.
interface DustData { puff: THREE.Mesh; material: THREE.MeshBasicMaterial }

function makeDust(): THREE.Object3D {
  const root = new THREE.Group()
  const material = fx().puffMaterial.clone()
  const puff = overlay(new THREE.Mesh(fx().quad, material), -2)
  root.add(puff)
  const data: DustData = { puff, material }
  root.userData.dust = data
  return root
}

function poseDust(o: THREE.Object3D, s: Shape): void {
  const d = o.userData.dust as DustData
  const v = s.v ?? [0, 0, 0.6]
  d.puff.scale.set(s.w, s.h, 1)
  d.puff.rotation.z = v[1] ?? 0
  d.puff.position.z = 1
  const tone = v[2] ?? 0.6
  d.material.color.setRGB(tone, tone * 0.975, tone * 0.94)
  d.material.opacity = Math.min(1, Math.max(0, v[0] ?? 0))
}

// A leaf of the page over the keyboard's well: a plate of the page's own ceramic with a metal lip along the edge that leads as it draws back under the page.
// The shape gives its place and size; v is the side its lip is on (-1 the lower edge on the page, 1 the upper) and the lip's width.
interface LeafData { plate: THREE.Mesh; lip: THREE.Mesh }

function makeLeaf(): THREE.Object3D {
  const root = new THREE.Group()
  const m = materials()
  const box = new THREE.BoxGeometry(1, 1, 1)
  const plate = new THREE.Mesh(box, m.ceramic)
  const lip = new THREE.Mesh(box, m.aluminiumEdge)
  for (const mesh of [plate, lip]) {
    mesh.castShadow = true
    mesh.receiveShadow = true
  }
  root.add(plate, lip)
  const data: LeafData = { plate, lip }
  root.userData.leaf = data
  return root
}

function poseLeaf(o: THREE.Object3D, s: Shape): void {
  const d = o.userData.leaf as LeafData
  const thick = s.z1 - s.z0
  const side = s.v?.[0] ?? 1
  const lip = s.v?.[1] ?? 4
  d.plate.scale.set(s.w, s.h - lip, thick)
  d.plate.position.set(0, (-side * lip) / 2, thick / 2)
  d.lip.scale.set(s.w, lip, thick + 0.8)
  d.lip.position.set(0, (side * (s.h - lip)) / 2, thick / 2)
}

// A broken bit thrown from under the rim of the deck: a small chip with three or five corners, or a sliver, and on the page under it its shadow of the same outline, which stands off it by its height.
// The shape gives its place, its size and its height over the page; v is how much of it is left, its turn, which of the six outlines it has and its grey in linear light.
interface GritData { chip: THREE.Mesh; shadow: THREE.Mesh; stone: THREE.MeshBasicMaterial; shade: THREE.MeshBasicMaterial }

// Six outlines in a square of one px, none of them square: two of three corners, two of five, two slivers.
const GRIT_OUTLINES: [number, number][][] = [
  [[-0.5, -0.38], [0.5, -0.2], [-0.12, 0.5]],
  [[-0.42, 0.44], [0.08, -0.5], [0.5, 0.3]],
  [[-0.5, -0.1], [-0.16, -0.5], [0.42, -0.34], [0.5, 0.22], [-0.2, 0.5]],
  [[-0.36, -0.44], [0.3, -0.5], [0.5, 0.04], [0.06, 0.5], [-0.5, 0.2]],
  [[-0.5, -0.1], [0.5, -0.17], [0.44, 0.06], [-0.4, 0.15]],
  [[-0.5, 0.05], [0.1, -0.2], [0.5, -0.02], [-0.1, 0.16]]
]
let gritCache: { chips: THREE.BufferGeometry[]; flats: THREE.BufferGeometry[] } | null = null
const gritShapes = (): { chips: THREE.BufferGeometry[]; flats: THREE.BufferGeometry[] } => {
  if (gritCache) return gritCache
  const outline = (pts: [number, number][]): THREE.Shape => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))
  gritCache = {
    chips: GRIT_OUTLINES.map((pts) => new THREE.ExtrudeGeometry(outline(pts), { depth: 1, bevelEnabled: false })),
    flats: GRIT_OUTLINES.map((pts) => new THREE.ShapeGeometry(outline(pts)))
  }
  return gritCache
}

function makeGrit(): THREE.Object3D {
  const root = new THREE.Group()
  const stone = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.28, 0.25), transparent: true })
  const shade = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.02, 0.018, 0.016), transparent: true, depthWrite: false })
  const g = gritShapes()
  const chip = new THREE.Mesh(g.chips[0], stone)
  const shadow = new THREE.Mesh(g.flats[0], shade)
  root.add(shadow, chip)
  const data: GritData = { chip, shadow, stone, shade }
  root.userData.grit = data
  return root
}

function poseGrit(o: THREE.Object3D, s: Shape): void {
  const d = o.userData.grit as GritData
  const left = Math.min(1, Math.max(0, s.v?.[0] ?? 1))
  const thick = s.z1 - s.z0
  const g = gritShapes()
  const which = Math.min(GRIT_OUTLINES.length - 1, Math.max(0, Math.floor(s.v?.[2] ?? 0)))
  const grey = s.v?.[3] ?? 0.3
  // A sliver is drawn half as long again as a chip of its size
  const long = which >= 4 ? 1.5 : 1
  d.chip.geometry = g.chips[which]!
  d.shadow.geometry = g.flats[which]!
  d.chip.scale.set(s.w * long, s.h * long, thick)
  d.chip.position.set(0, 0, 0)
  d.chip.rotation.z = s.v?.[1] ?? 0
  d.stone.color.setRGB(grey, grey * 0.94, grey * 0.86)
  d.stone.opacity = left
  // The light stands up the page and to the left: the shadow lies down the page and to the right of the chip, by its height
  d.shadow.scale.set(s.w * long * 1.25, s.h * long * 1.25, 1)
  d.shadow.rotation.z = s.v?.[1] ?? 0
  // v[4] is the height of what it lies on (the page, or the caps of the deck): its shadow lies there
  const up = s.z0 - (s.v?.[4] ?? 0)
  d.shadow.position.set(1 + up * 0.45, -1 - up * 0.6, 0.3 - up)
  d.shade.opacity = 0.3 * left
}

// The lining of the well: a dull grey plate, so that the work light does not burn it white. Each plate has its own tone (v), so that the end wall the page's light falls on and the one it does not stand alike.
const lining = (): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color: new THREE.Color(0.2, 0.205, 0.21), roughness: 0.74, metalness: 0.12 })

// A guide rail of the well, or a plate of its lining: a bar of the shape's size.
function makeRail(plate: boolean): THREE.Object3D {
  const root = new THREE.Group()
  const own = plate ? lining() : null
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), own ?? materials().aluminiumEdge)
  bar.position.z = 0.5
  bar.receiveShadow = true
  const hold = new THREE.Group()
  hold.add(bar)
  if (own) hold.userData.own = own
  root.add(hold)
  root.userData.rail = hold
  return root
}

const kind = (s: Shape): 'hatch' | 'turret' | 'bolt' | 'scorch' | 'dust' | 'grit' | 'rail' | 'leaf' | 'lamp' | 'part' | null => {
  if (/^dust-\d+$/.test(s.id) || /^grit(-slab)?-(puff|flash)-\d+$/.test(s.id)) return 'dust'
  if (/^grit(-slab)?-\d+$/.test(s.id)) return 'grit'
  if (/^rail-[el]?\d+$/.test(s.id)) return 'rail'
  if (s.id === 'well-lamp') return 'lamp'
  if (/^leaf-\d$/.test(s.id)) return 'leaf'
  if (s.role === 'hatch') return 'hatch'
  if (/^turret-\d+$/.test(s.id)) return 'turret'
  if (/^bolt-\d+$/.test(s.id)) return 'bolt'
  if (/^scorch-\d+$/.test(s.id)) return 'scorch'
  if (/^(turret|bolt)-\d+-/.test(s.id)) return 'part'
  return null
}

// The hatches, the turrets, their bolts and what the bolts leave behind.
export const turrets: PartMaker = {
  key(s) {
    if (s.kind === 'text' || s.kind === 'well') return null
    const k = kind(s)
    return k === 'part' ? '' : k === 'rail' && s.id.startsWith('rail-l') ? 'rail-lining' : k
  },
  make(s) {
    const k = kind(s)
    if (k === 'hatch') return makeHatch()
    if (k === 'turret') return makeTurret(s)
    if (k === 'bolt') return makeBolt()
    if (k === 'dust') return makeDust()
    if (k === 'leaf') return makeLeaf()
    if (k === 'grit') return makeGrit()
    if (k === 'rail') return makeRail(s.id.startsWith('rail-l'))
    if (k === 'lamp') return Object.assign(new THREE.Group(), { userData: { lamp: true } })
    return makeScorch(s)
  },
  pose(o, s, ctx) {
    if (o.userData.turret) poseTurret(o, s, ctx)
    else if (o.userData.hatch) poseHatch(o, s, ctx)
    else if (o.userData.bolt) poseBolt(o, s, ctx)
    else if (o.userData.scorch) poseScorch(o, s, ctx)
    else if (o.userData.dust) poseDust(o, s)
    else if (o.userData.leaf) poseLeaf(o, s)
    else if (o.userData.grit) poseGrit(o, s)
    else if (o.userData.rail) {
      const hold = o.userData.rail as THREE.Group
      hold.scale.set(s.w, s.h, s.z1 - s.z0)
      const own = hold.userData.own as THREE.MeshStandardMaterial | undefined
      if (own) own.color.setRGB(s.v?.[0] ?? 0.2, (s.v?.[0] ?? 0.2) * 1.025, (s.v?.[0] ?? 0.2) * 1.05)
    }
    else if (o.userData.lamp) {
      // The work light of the keyboard's well: three warm lamps along the middle of the deck. v is their power and their reach.
      ;[0.18, 0.5, 0.82].forEach((along, i) => ctx.light({ x: s.x + s.w * along, y: s.y + s.h / 2, z: s.z0, colour: [1, 0.93, 0.82], power: (s.v?.[0] ?? 0) * (s.v?.[2 + i] ?? 1), reach: s.v?.[1] ?? 900 }))
      // A small lamp at the left end wall, which the page's own light does not reach
      if ((s.v?.[5] ?? 0) > 0) ctx.light({ x: s.x + 70, y: s.y + s.h / 2, z: s.z0, colour: [1, 0.93, 0.82], power: (s.v?.[0] ?? 0) * s.v![5]!, reach: 520 })
    }
  },
  drop(o) {
    const t = o.userData.turret as TurretData | undefined
    if (t) {
      t.metal.dispose()
      t.steel.dispose()
      t.chargeMaterial.dispose()
      t.tipMaterial.dispose()
      t.haloMaterial.dispose()
      t.flashMaterial.dispose()
      for (const m of t.steamMaterials) m.dispose()
      dropSolo(t.solo)
    }
    const u = o.userData.dust as DustData | undefined
    if (u) u.material.dispose()
    const bolt = o.userData.bolt as BoltData | undefined
    if (bolt) bolt.skinMaterial.dispose()
    const g = o.userData.grit as GritData | undefined
    if (g) {
      g.stone.dispose()
      g.shade.dispose()
    }
    const r = o.userData.rail as THREE.Group | undefined
    if (r?.userData.own) (r.userData.own as THREE.Material).dispose()
    const l = o.userData.leaf as LeafData | undefined
    if (l) l.plate.geometry.dispose()
    const c = o.userData.scorch as ScorchData | undefined
    if (c) {
      c.material.dispose()
      c.sparkMaterial.dispose()
      c.flareMaterial.dispose()
      c.geometry.dispose()
      for (const m of c.smokeMaterials) m.dispose()
      c.hotMaterial.dispose()
      if (c.chip) { c.chip.geometry.dispose(); (c.chip.material as THREE.Material).dispose() }
      c.warm?.material.dispose()
      if (c.splash) for (const m of [c.splash.fire, c.splash.dropFire, c.splash.charMaterial, c.splash.coreMaterial, c.splash.sideMaterial]) m.dispose()
    }
  }
}
