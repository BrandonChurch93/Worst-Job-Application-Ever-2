import * as THREE from 'three'
import type { RealContext } from '../../../real/types'
import { studio } from '../../../post/studio'
import type { Shape } from '../../../stage/types'
import { zoneAt } from '../../draw'
import { BALL, MID, TIER_Y } from '../../layout'
import { BURST, LAMP, shardLife } from '../../burst'
import { SPARK } from '../../spark'
import { HEAT } from '../../show'
import { lit } from '../light'
import { local, localBalls, type Zone } from '../zone'
import { buildShow, poseShow, raised, SHOW, type Show } from './show'
import { fade, FILM_HALO, wear } from './band'
import { floorRing, SOFT, softened, youngest } from './soft'
import { posePinfx } from './pinfx'
import { buildShell, poseShell, type Shell } from './shell'
import { firstAt, onceAt, pxAt } from './once'
import { ONCE, THROW } from '../../once'
import { HANDED } from '../../handed'

// What a strike throws out, in balls and seconds. A strike is a shape `fx.<serial>` of this part whose `v` is its age, how hard it was (1 to 3), its loot (0 none, 1 coins, 2 paper), its serial and its heat (0 to 1, how many strikes fell just before it).
// The shape `fx.hero` is the ball with the arrow in it, at its middle, with the camera's eye as page x, page y and height in `v`: no spark and no flash is drawn over it. `berth` is how far from the ball's middle they stay as the camera sees it, and `berthFar` how much further off than the ball a thing may be and still be moved. A spark or a flash the camera sees nearer the ball's middle than the second number of `veil`, in balls, loses light, down to `veilLow` of it at the first number, so the arrow is seen through a burst. While the fourth number of its `v` is 1 the ball stands on a dark disc of radius `back` and darkness `backDark` and wears a thin band of light of radius `rim`, `rimBand` across, in a soft halo that is `haloLevel` of the band's light at the band's sides and falls to nothing at the two radii of `halo`, drawn in `haloSteps` steps each way, with `rimRound` sides. Band and halo stand upright at the ball's middle, facing the camera; a point of them that would lie lower than `SHOW.foot` balls over the ball's foot is moved toward the camera's eye until it lies that high (`raised`), so the floor under the ball does not cut them and a thing in front of the ball hides them; the middle `rimSharp` of the band's width tells the lens its distance, written after the band is drawn so it does not cut the band. The fifth number of the shape's `v` is the ball's speed in balls a second: the thin band loses its light evenly as the ball gains speed and is one with its halo from `rimFast` on, so a fast ball wears the halo alone and the thin line shows on a slow or a standing ball. A coin shrinks to nothing as its rim nears the ball's middle as the camera sees it, from whole at the second number of `coinOff`, in balls, to gone at the first; a coin behind that middle grows back, from gone at the first number of `coinBehind`, in balls, to whole at the second.
export const FX = {
  strikes: 14,
  sparks: [0, 8, 14, 22],
  sparkSeconds: 0.42,
  sparkSpeed: [5, 17],
  sparkRise: [2, 11],
  sparkFall: 34,
  sparkLong: 0.045,
  sparkWide: 0.05,
  ringSeconds: 0.3,
  ringTo: [0, 1.1, 1.6, 2.2],
  coreSeconds: 0.12,
  core: [0, 0.22, 0.32, 0.42],
  lightSeconds: 0.28,
  light: [0, 0.5, 0.9, 1.4],
  lightReach: 4.5,
  coins: [0, 4, 8, 6],
  coinR: 0.17,
  coinThick: 0.045,
  coinOut: [1.5, 6.5],
  coinUp: [7, 13],
  coinFall: 30,
  coinBounce: 0.38,
  coinSeconds: 1.25,
  coinFade: 0.25,
  coinSpin: 26,
  papers: [0, 3, 5, 7],
  paper: [0.52, 0.36],
  paperOut: [1, 4],
  paperUp: [5, 9],
  paperFall: 11,
  paperSeconds: 1.65,
  berth: 0.66,
  berthFar: 2.5,
  back: 0.6,
  backDark: 0.6,
  rim: 0.68,
  rimBand: 0.024,
  rimSharp: 0.5,
  rimRound: 64,
  rimFast: 20,
  halo: [0.5, 1],
  haloLevel: 0.3,
  haloSteps: 8,
  veil: [0.45, 0.8],
  veilLow: 0.08,
  coinOff: [0.6, 0.9],
  coinBehind: [0.5, 0.8]
}
const HOT: [number, number, number][] = [[3.2, 2.6, 1.6], [3.4, 1.9, 0.5], [3.6, 3.4, 2.8]]
const GLOW: [number, number, number] = [1, 0.72, 0.36]
const RIM: [number, number, number] = [0.3, 1.5, 2.4]
const HERO = 'fx.hero'
const FIERCE: [number, number, number] = [0.7, 1.5, 3.2]

// One number from 0 to 1 for a strike's serial and a count: the same in every run.
export const chance = (serial: number, n: number): number => {
  const v = Math.sin(serial * 127.1 + n * 311.7) * 43758.5453123
  return v - Math.floor(v)
}
const span = (r: number[], u: number): number => r[0]! + (r[1]! - r[0]!) * u

export interface Fx { sparks: THREE.InstancedMesh; rings: THREE.InstancedMesh; cores: THREE.InstancedMesh; coins: THREE.InstancedMesh; papers: THREE.InstancedMesh; back: THREE.Mesh; rim: THREE.Mesh; rims: THREE.BufferGeometry[]; show: Show; shell: Shell }
const made = new WeakMap<THREE.Object3D, Fx>()

const glow = (): THREE.MeshBasicMaterial => new THREE.MeshBasicMaterial({ color: 0xffffff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })

// The band of light round the ball and its halo, as one flat ring whose light is in its corners' colours.
const shell = (halo: number[] = FX.halo, round: number = FX.rimRound, steps: number = FX.haloSteps): THREE.BufferGeometry => {
  const radii: number[] = []
  const levels: number[] = []
  for (let i = 0; i <= steps; i++) {
    const u = i / steps
    radii.push(halo[0]! + (FX.rim - FX.rimBand / 2 - halo[0]!) * u)
    levels.push(FX.haloLevel * u * u)
  }
  radii.push(FX.rim)
  levels.push(1)
  for (let i = steps; i >= 0; i--) {
    const u = i / steps
    radii.push(halo[1]! - (halo[1]! - FX.rim - FX.rimBand / 2) * u)
    levels.push(FX.haloLevel * u * u)
  }
  const g = new THREE.RingGeometry(1, 2, round, radii.length - 1)
  const p = g.getAttribute('position')
  const c = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getY(i))
    const n = Math.round((r - 1) * (radii.length - 1))
    p.setXYZ(i, (p.getX(i) / r) * radii[n]! * BALL, (p.getY(i) / r) * radii[n]! * BALL, 0)
    c.set([RIM[0] * levels[n]!, RIM[1] * levels[n]!, RIM[2] * levels[n]!], i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3))
  g.userData.band = [(steps + 1) * (round + 1), round + 1]
  g.userData.levels = levels
  return g
}

// How much of the thin band's own light a ball of this speed keeps, 0 to 1.
export const thinAt = (speed: number): number => Math.max(0, Math.min(1, 1 - speed / FX.rimFast))

// Moves the low points of a flat ring at the ball toward the camera's eye until they clear the floor. `upX` and `upY` are the way up as the ring sees it, `foot` the ball's middle over the height they may not go under, `tall` the eye's height over that height, `far` the eye's distance.
function lift(g: THREE.BufferGeometry, upX: number, upY: number, foot: number, tall: number, far: number): void {
  const p = g.getAttribute('position') as THREE.BufferAttribute
  const flat = (g.userData.flat ??= Float32Array.from(p.array)) as Float32Array
  for (let i = 0; i < p.count; i++) {
    const x = flat[i * 3]!
    const y = flat[i * 3 + 1]!
    const t = raised(upX * x + upY * y, foot, tall)
    p.setXYZ(i, x * (1 - t), y * (1 - t), far * t)
  }
  p.needsUpdate = true
}

export function buildFx(group: THREE.Object3D, z: Zone): void {
  if (z.tier < 0) return
  const n = FX.strikes
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, count: number, name: string): THREE.InstancedMesh => {
    const o = new THREE.InstancedMesh(g, m, count)
    o.name = name
    o.count = 0
    o.frustumCulled = false
    o.setColorAt(0, new THREE.Color(1, 1, 1))
    group.add(o)
    return o
  }
  const sparks = mesh(new THREE.OctahedronGeometry(1, 0).scale(1, 0.5, 0.5), glow(), n * FX.sparks[3]!, 'fx-sparks')
  const banded = glow()
  banded.vertexColors = true
  const rings = mesh(floorRing(), banded, n, 'fx-rings')
  const cores = mesh(new THREE.SphereGeometry(1, 16, 10), softened(glow()), n, 'fx-cores')
  const gold = lit(studio(new THREE.MeshStandardMaterial({ color: new THREE.Color(1, 0.76, 0.22), metalness: 1, roughness: 0.28, emissive: new THREE.Color(0.5, 0.3, 0.04), envMapIntensity: 1.2 })), z)
  const coins = mesh(new THREE.CylinderGeometry(FX.coinR * BALL, FX.coinR * BALL, FX.coinThick * BALL, 18).rotateX(Math.PI / 2), gold, n * Math.max(...FX.coins), 'fx-coins')
  const sheet = lit(studio(new THREE.MeshStandardMaterial({ color: new THREE.Color(0.93, 0.93, 0.9), metalness: 0, roughness: 0.8, emissive: new THREE.Color(0.22, 0.22, 0.21), side: THREE.DoubleSide })), z)
  const papers = mesh(new THREE.PlaneGeometry(FX.paper[0]! * BALL, FX.paper[1]! * BALL), sheet, n * FX.papers[3]!, 'fx-papers')
  for (const o of [sparks, rings, cores]) {
    o.renderOrder = 6
    o.userData.order = 6
  }
  const back = new THREE.Mesh(new THREE.CircleGeometry(FX.back * BALL, 40), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: FX.backDark, depthWrite: false, toneMapped: false }))
  const rim = new THREE.Mesh(shell(), glow())
  ;(rim.material as THREE.MeshBasicMaterial).vertexColors = true
  const near = new THREE.Mesh(new THREE.RingGeometry((FX.rim - (FX.rimBand * FX.rimSharp) / 2) * BALL, (FX.rim + (FX.rimBand * FX.rimSharp) / 2) * BALL, FX.rimRound), new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, side: THREE.DoubleSide }))
  near.name = 'fx-hero-near'
  near.frustumCulled = false
  near.renderOrder = 8
  near.userData.order = 8
  rim.add(near)
  back.name = 'fx-hero-back'
  rim.name = 'fx-hero-rim'
  for (const [o, order] of [[back, 5], [rim, 7]] as const) {
    o.visible = false
    o.frustumCulled = false
    o.renderOrder = order
    o.userData.order = order
    group.add(o)
  }
  made.set(group, { sparks, rings, cores, coins, papers, back, rim, rims: [rim.geometry], show: buildShow(group, z, glow), shell: buildShell(group, z, n, glow) })
}

const at = new THREE.Matrix4()
const once = new THREE.Matrix4()
const turn = new THREE.Quaternion()
const unturn = new THREE.Quaternion()
const size = new THREE.Vector3()
const place = new THREE.Vector3()
const axis = new THREE.Vector3()
const along = new THREE.Vector3(1, 0, 0)
const tint = new THREE.Color()
const spin = new THREE.Euler()
const eye = new THREE.Vector3()
const hero = new THREE.Vector3()
const eyeFirst = new THREE.Vector3()
const heroFirst = new THREE.Vector3()
const aim = new THREE.Vector3()
const berth = new THREE.Vector3()
const ray = new THREE.Vector3()
const off = new THREE.Vector3()
const UP = new THREE.Vector3(0, 0, 1)

// Moves a glowing thing of radius `r` sideways, as the camera sees it, until it stands clear of the ball with the arrow.
function clear(p: THREE.Vector3, r: number, on: boolean, eye: THREE.Vector3, hero: THREE.Vector3): void {
  if (!on) return
  ray.copy(p).sub(eye)
  const far = ray.length()
  if (far < 1e-6) return
  ray.multiplyScalar(1 / far)
  const along = off.copy(hero).sub(eye).dot(ray)
  if (along <= 0 || far > along * FX.berthFar) return
  off.copy(eye).addScaledVector(ray, along).sub(hero)
  const gap = off.length()
  const need = FX.berth * BALL + r
  if (gap >= need) return
  if (gap < 1e-3) off.crossVectors(ray, UP)
  off.normalize()
  p.addScaledVector(off, ((need - gap) * far) / along)
}

// How much of its light a glowing thing of the reach `r` keeps where the camera sees it over the ball with the arrow, `veilLow` to 1.
export function veilAt(p: THREE.Vector3, r: number, from: THREE.Vector3, ball: THREE.Vector3): number {
  ray.copy(p).sub(from)
  const far = ray.length()
  if (far < 1e-6) return 1
  ray.multiplyScalar(1 / far)
  const along = off.copy(ball).sub(from).dot(ray)
  if (along <= 0) return 1
  const gap = (off.copy(from).addScaledVector(ray, along).sub(ball).length() - (r * along) / far) / BALL
  const u = Math.max(0, Math.min(1, (gap - FX.veil[0]!) / (FX.veil[1]! - FX.veil[0]!)))
  return FX.veilLow + (1 - FX.veilLow) * u * u * (3 - 2 * u)
}

// How much of a thing of the radius `r` is drawn beside the ball with the arrow, 0 to 1: nothing in front of it or inside it within the first number of `coinOff` balls of its middle as the camera sees it, all of it from the second number on or far enough behind; without `deep` a thing behind it is not drawn either, so none is seen through its glass.
export function overBall(p: THREE.Vector3, r: number, from: THREE.Vector3, ball: THREE.Vector3, deep = true): number {
  ray.copy(p).sub(from)
  const far = ray.length()
  if (far < 1e-6) return 0
  ray.multiplyScalar(1 / far)
  const along = off.copy(ball).sub(from).dot(ray)
  if (along <= 0) return 1
  const gap = (off.copy(from).addScaledVector(ray, along).sub(ball).length() - (r * along) / far) / BALL
  const side = Math.max(0, Math.min(1, (gap - FX.coinOff[0]!) / (FX.coinOff[1]! - FX.coinOff[0]!)))
  const behind = Math.max(0, Math.min(1, ((far - along) / BALL - FX.coinBehind[0]!) / (FX.coinBehind[1]! - FX.coinBehind[0]!)))
  return deep ? Math.max(side, behind) : side
}

// Where a thrown thing is after `t` seconds: out along the floor, up, and down again with one bounce, in balls. The last number is 1 once it lies still.
export function thrown(out: number, up: number, fall: number, bounce: number, start: number, t: number): [number, number, number] {
  const land = (up + Math.sqrt(up * up + 2 * fall * start)) / fall
  if (t <= land) return [out * t, Math.max(0, start + up * t - 0.5 * fall * t * t), 0]
  const again = bounce * (fall * land - up)
  const more = (2 * again) / fall
  const u = t - land
  if (u <= more) return [out * land + out * 0.5 * u, Math.max(0, again * u - 0.5 * fall * u * u), 0]
  return [out * land + out * 0.5 * more, 0, 1]
}

export const strikesIn = (ctx: RealContext, z: Zone): Shape[] => ctx.list.filter((s) => s.part === 'table-lights' && s.id.startsWith('fx.') && s.id !== HERO && s.v !== undefined && s.v.length >= 4 && zoneAt(s.y) === z.id).slice(-FX.strikes)

export function poseFx(group: THREE.Object3D, z: Zone, ctx: RealContext): number {
  posePinfx(group, z, ctx)
  const f = made.get(group)
  if (!f) return 0
  let given = 0
  let sparks = 0
  let rings = 0
  let cores = 0
  let coins = 0
  let papers = 0
  const bursts: number[][] = []
  const h = ctx.byId.get(HERO)
  const guarded = h !== undefined && h.v !== undefined && h.v.length >= 3
  if (guarded) {
    const c = local(z, h.x, h.y, h.z0)
    const e = local(z, h.v![0]!, h.v![1]!, h.v![2]!)
    hero.set(c[0], c[1], c[2])
    eye.set(e[0], e[1], e[2])
    const lamp = h.v![5] ?? 0
    const far = Math.hypot(h.v![0]! - h.x, h.v![1]! - h.y, h.v![2]! - h.z0)
    if (lamp > 0 && far > 0) {
      given++
      ctx.light({ x: h.x + ((h.v![0]! - h.x) / far) * LAMP.off * BALL, y: h.y + ((h.v![1]! - h.y) / far) * LAMP.off * BALL, z: h.z0 + ((h.v![2]! - h.z0) / far) * LAMP.off * BALL, colour: LAMP.colour as [number, number, number], power: LAMP.power * lamp, reach: LAMP.reach * BALL })
    }
  }
  poseShow(f.show, z, ctx, guarded ? eye : null, veilAt)
  const lag = onceAt(ctx, z, once)
  const had = lag !== null && guarded && firstAt(ctx, z, eyeFirst, heroFirst)
  const seen = had ? eyeFirst : eye
  const stands = had ? heroFirst : hero
  const worn = guarded && h.v![3] === 1 && zoneAt(h.y) === z.id
  // Film only: while the ball burns its fire is its rim, and the band of light is not drawn (the shape `pinfx.fire.0` is on no draw list of the live site).
  f.rim.visible = worn && !((ctx.byId.get('pinfx.fire.0')?.v?.[0] ?? 0) > 0)
  f.back.visible = f.rim.visible
  if (worn) {
    const far = off.copy(eye).sub(hero).length()
    turn.setFromUnitVectors(UP, off.normalize())
    f.back.position.copy(hero)
    f.back.quaternion.copy(turn)
    f.rim.position.copy(hero)
    f.rim.quaternion.copy(turn)
    const thin = thinAt(h.v![4] ?? 0)
    const film = h.v![6] === 1
    f.rim.geometry = film ? (f.rims[1] ??= shell(FILM_HALO.halo, FILM_HALO.round, FILM_HALO.steps)) : f.rims[0]!
    wear(f.rim.geometry, f.rim.geometry.userData.band as number[], FX.rim * BALL, FX.rimBand * BALL, RIM, FX.haloLevel, thin, ctx.time)
    if (film) fade(f.rim.geometry, f.rim.geometry.userData.band as number[], f.rim.geometry.userData.levels as number[], RIM, FX.haloLevel, thin, ctx.time)
    f.rim.children[0]!.visible = thin > 0
    ray.copy(UP).applyQuaternion(unturn.copy(turn).invert())
    const foot = BALL / 2 - SHOW.foot * BALL
    for (const o of [f.rim, f.rim.children[0] as THREE.Mesh]) lift(o.geometry, ray.x, ray.y, foot, eye.z - hero.z + foot, far)
  }
  const struck = strikesIn(ctx, z)
  const alive = struck.filter((s) => s.v![0]! < FX.ringSeconds)
  const ringed = youngest(alive.map((s) => s.v![0]!), alive.map((s) => s.v![3]!))
  const thinned = lag !== null && struck.every((s) => Math.round(s.v![2]!) !== BURST.loot || Math.max(0, s.v![0]! - lag) > THROW.ray[2]!)
  for (const s of struck) {
    const age = s.v![0]!
    const old = lag === null ? age : Math.max(0, age - lag)
    const loot = Math.round(s.v![2]!)
    const burst = loot === BURST.loot
    const hard = Math.max(burst ? 0 : 1, Math.min(3, Math.round(s.v![1]!)))
    const dim = burst ? BURST.dim : 1
    const serial = s.v![3]!
    const p = local(z, s.x, s.y, s.z0)
    const heat = Math.max(0, Math.min(1, s.v![4] ?? 0))
    const warm = HOT[serial % HOT.length]!
    const hot = warm.map((c, i) => c + (FIERCE[i]! - c) * HEAT.tint * heat)
    const own = s.v![HANDED.at] !== 1
    if (own && age < FX.lightSeconds) {
      const k = 1 - age / FX.lightSeconds
      given++
      ctx.light({ x: s.x, y: s.y, z: s.z0 + BALL * 0.7, colour: GLOW, power: FX.light[hard]! * k * k * (burst ? BURST.light : s.v![5] === 1 ? SPARK.glow : 1), reach: FX.lightReach * BALL })
    }
    const film = s.v![5] === 1
    const thrownOut = film ? Math.ceil(FX.sparks[hard]! * SPARK.share) : FX.sparks[hard]!
    const life = burst ? BURST.flash : film ? SPARK.seconds : FX.sparkSeconds
    if (own && old < life) {
      const k = 1 - old / life
      for (let i = 0; i < thrownOut; i++) {
        const way = 6.283185307179586 * chance(serial, i)
        const speed = span(FX.sparkSpeed, chance(serial, i + 40)) * (0.7 + 0.15 * hard)
        const rise = span(FX.sparkRise, chance(serial, i + 80))
        const vz = rise - FX.sparkFall * old
        const zz = Math.max(0.05, 0.5 + rise * old - 0.5 * FX.sparkFall * old * old)
        place.set(p[0] + Math.cos(way) * speed * old * BALL, p[1] + Math.sin(way) * speed * old * BALL, p[2] + zz * BALL)
        clear(place, 0, guarded, seen, stands)
        axis.set(Math.cos(way) * speed, Math.sin(way) * speed, vz).normalize()
        turn.setFromUnitVectors(along, axis)
        const long = Math.hypot(speed, vz) * FX.sparkLong * BALL * (0.4 + 0.6 * k) * (1 + (HEAT.sparks - 1) * heat) * (film ? SPARK.long : 1)
        const wide = FX.sparkWide * BALL * (0.5 + hard * 0.25) * (film ? k : 1)
        size.set(long, wide, wide)
        f.sparks.setMatrixAt(sparks, lag === null ? at.compose(place, turn, size) : at.compose(place, turn, size).premultiply(once))
        const lit = k * dim * (guarded ? veilAt(place, long, seen, stands) : 1)
        f.sparks.setColorAt(sparks++, tint.setRGB(hot[0]! * lit, hot[1]! * lit, hot[2]! * lit))
      }
    }
    if (own && film && !burst && old < SPARK.ember) {
      const fade = Math.min(1, (SPARK.ember - old) / SPARK.fade)
      const u = old / SPARK.ember
      for (let i = 0; i < Math.ceil(thrownOut * SPARK.hot) && sparks < f.sparks.instanceMatrix.count; i++) {
        const way = 6.283185307179586 * chance(serial, i)
        const out = span(FX.sparkSpeed, chance(serial, i + 40)) * (0.7 + 0.15 * hard) * SPARK.out
        const up = span(FX.sparkRise, chance(serial, i + 80))
        const keep = chance(serial, i + 680) < SPARK.bounces ? SPARK.bounce : 0
        const q = thrown(out, up, SPARK.fall, keep, SPARK.from, old)
        const next = thrown(out, up, SPARK.fall, keep, SPARK.from, old + SPARK.tick)
        place.set(p[0] + Math.cos(way) * q[0] * BALL, p[1] + Math.sin(way) * q[0] * BALL, p[2] + (q[1] + SPARK.size[1]!) * BALL)
        clear(place, 0, guarded, seen, stands)
        axis.set(Math.cos(way) * (next[0] - q[0]), Math.sin(way) * (next[0] - q[0]), next[1] - q[1])
        if (axis.lengthSq() > 0) turn.setFromUnitVectors(along, axis.normalize())
        const long = SPARK.size[0]! * (SPARK.mix[0]! + (SPARK.mix[1]! - SPARK.mix[0]!) * chance(serial, i + 720)) * BALL
        size.set(long, SPARK.size[1]! * BALL, SPARK.size[1]! * BALL)
        f.sparks.setMatrixAt(sparks, lag === null ? at.compose(place, turn, size) : at.compose(place, turn, size).premultiply(once))
        const lit = fade * (guarded ? veilAt(place, long, seen, stands) : 1)
        f.sparks.setColorAt(sparks++, tint.setRGB((SPARK.warm[0]! + (SPARK.cold[0]! - SPARK.warm[0]!) * u) * lit, (SPARK.warm[1]! + (SPARK.cold[1]! - SPARK.warm[1]!) * u) * lit, (SPARK.warm[2]! + (SPARK.cold[2]! - SPARK.warm[2]!) * u) * lit))
      }
    }
    if (own && age < FX.ringSeconds && ringed.has(serial) && hard > 0 && !burst) {
      const u = age / FX.ringSeconds
      const r = (0.4 + (FX.ringTo[hard]! * (1 + (HEAT.ring - 1) * heat) - 0.4) * (1 - (1 - u) * (1 - u))) * BALL
      turn.setFromAxisAngle(UP, serial * SOFT.turn)
      f.rings.setMatrixAt(rings, at.compose(place.set(p[0], p[1], p[2] + 3), turn, size.set(r, r, 1)))
      f.rings.setColorAt(rings++, tint.setRGB(hot[0]! * (1 - u) * 0.3 * SOFT.level, hot[1]! * (1 - u) * 0.3 * SOFT.level, hot[2]! * (1 - u) * 0.3 * SOFT.level))
    }
    const flash = burst ? BURST.flash : film ? SPARK.seconds : FX.coreSeconds
    if (own && age < flash && hard > 0) {
      const u = age / flash
      const r = (burst ? BURST.cores[hard]! : FX.core[hard]! * (1 + (HEAT.core - 1) * heat) * (film ? SPARK.core : 1)) * (0.5 + 0.5 * u) * BALL
      turn.identity()
      place.set(p[0], p[1], p[2] + BALL * 0.5)
      clear(place, r, guarded, eye, hero)
      f.cores.setMatrixAt(cores, at.compose(place, turn, size.set(r, r, r)))
      const lit = (1 - u) * 0.3 * dim * (guarded ? veilAt(place, r, eye, hero) : 1)
      const white = burst ? BURST.white : hot
      f.cores.setColorAt(cores++, tint.setRGB(white[0]! * lit, white[1]! * lit, white[2]! * lit))
    }
    if (loot === 1 && age < FX.coinSeconds) {
      const fade = Math.min(1, (FX.coinSeconds - age) / FX.coinFade)
      for (let i = 0; i < FX.coins[hard]!; i++) {
        const way = 6.283185307179586 * chance(serial, i + 120)
        const q = thrown(span(FX.coinOut, chance(serial, i + 160)), span(FX.coinUp, chance(serial, i + 200)), FX.coinFall, FX.coinBounce, 0.6, age)
        const rest = q[2] === 1
        spin.set(rest ? 0 : FX.coinSpin * age * (0.6 + chance(serial, i + 240)), rest ? 0 : FX.coinSpin * 0.7 * age * chance(serial, i + 280), way)
        turn.setFromEuler(spin)
        place.set(p[0] + Math.cos(way) * q[0] * BALL, p[1] + Math.sin(way) * q[0] * BALL, p[2] + (q[1] + FX.coinThick * 0.5 + (rest ? 0 : FX.coinR * 0.6)) * BALL)
        const k = guarded ? fade * overBall(place, FX.coinR * BALL * fade, eye, hero) : fade
        if (k <= 0 || coins >= f.coins.instanceMatrix.count) continue
        f.coins.setMatrixAt(coins++, at.compose(place, turn, size.set(k, k, k)))
      }
    }
    if (burst && old < (lag === null ? BURST.seconds : THROW.life[1]!)) {
      bursts.push([age, serial, p[0], p[1], p[2], old, own ? 1 : 0])
      for (let i = 0; own && i < (thinned ? THROW.ray[1]! : BURST.shards) && sparks < f.sparks.instanceMatrix.count; i++) {
        const life = shardLife(chance(serial, i + 680))
        if (old >= life) continue
        const fade = Math.min(1, (life - old) / BURST.fade) * BURST.dim
        const u = old / life
        const way = 6.283185307179586 * chance(serial, i + 520)
        const out = span(BURST.out, chance(serial, i + 560))
        const up = span(BURST.up, chance(serial, i + 600))
        const q = thrown(out, up, BURST.fall, BURST.bounce, BURST.from, old)
        const next = thrown(out, up, BURST.fall, BURST.bounce, BURST.from, old + BURST.tick)
        place.set(p[0] + Math.cos(way) * q[0] * BALL, p[1] + Math.sin(way) * q[0] * BALL, p[2] + (q[1] + BURST.wide) * BALL)
        axis.set(Math.cos(way) * (next[0] - q[0]), Math.sin(way) * (next[0] - q[0]), next[1] - q[1])
        if (axis.lengthSq() > 0) turn.setFromUnitVectors(along, axis.normalize())
        const long = BURST.long * BALL * (BURST.short + (1 - BURST.short) * chance(serial, i + 640))
        const most = thinned ? THROW.ray[0]! / 2 / Math.max(pxAt(ctx, z, place), 1e-6) : long
        size.set(Math.min(long, most), BURST.wide * BALL, BURST.wide * BALL)
        f.sparks.setMatrixAt(sparks, lag === null ? at.compose(place, turn, size) : at.compose(place, turn, size).premultiply(once))
        f.sparks.setColorAt(sparks++, tint.setRGB((BURST.hot[0]! + (BURST.cold[0]! - BURST.hot[0]!) * u) * fade, (BURST.hot[1]! + (BURST.cold[1]! - BURST.hot[1]!) * u) * fade, (BURST.hot[2]! + (BURST.cold[2]! - BURST.hot[2]!) * u) * fade))
      }
    }
    if (loot === 2 && age < FX.paperSeconds) {
      const fade = Math.min(1, (FX.paperSeconds - age) / FX.coinFade)
      for (let i = 0; i < FX.papers[hard]!; i++) {
        const way = 6.283185307179586 * chance(serial, i + 320)
        const q = thrown(span(FX.paperOut, chance(serial, i + 360)), span(FX.paperUp, chance(serial, i + 400)), FX.paperFall, 0, 0.7, age)
        const rest = q[2] === 1
        const sway = rest ? 0 : Math.sin(age * 9 + 6.283185307179586 * chance(serial, i + 440))
        spin.set(rest ? 0 : 0.9 * sway + age * 3 * (chance(serial, i + 480) - 0.5), rest ? 0 : 0.7 * Math.cos(age * 7 + i), way)
        turn.setFromEuler(spin)
        place.set(p[0] + Math.cos(way) * q[0] * BALL + sway * 6, p[1] + Math.sin(way) * q[0] * BALL, p[2] + (q[1] + 0.02 + i * 0.004) * BALL)
        f.papers.setMatrixAt(papers++, at.compose(place, turn, size.set(fade, fade, fade)))
      }
    }
  }
  const set = (o: THREE.InstancedMesh, count: number, coloured: boolean): void => {
    o.count = count
    o.visible = count > 0
    if (count === 0) return
    o.instanceMatrix.needsUpdate = true
    o.computeBoundingSphere()
    if (coloured && o.instanceColor) o.instanceColor.needsUpdate = true
  }
  set(f.sparks, sparks, true)
  set(f.rings, rings, true)
  set(f.cores, cores, true)
  set(f.coins, coins, false)
  set(f.papers, papers, false)
  poseShell(f.shell, bursts, { chance, thrown, keep: (q, r) => (guarded ? overBall(q, r, eye, hero) : 1) }, lag === null ? null : { back: once, keep: (q, r) => (guarded ? overBall(q, r, seen, stands, !THROW.clear) : 1), px: (q) => pxAt(ctx, z, q), glow: ONCE.glow, long: ONCE.long, aim: aim.set(...localBalls(z, MID + THROW.aim[0]!, TIER_Y[2]! + THROW.aim[1]!)), berth: berth.set(...localBalls(z, MID + THROW.berth[0]!, TIER_Y[2]! + THROW.berth[1]!)) })
  return given
}
