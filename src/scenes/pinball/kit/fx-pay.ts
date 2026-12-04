// THE BREAKING AND THE PAY-OUT of the pinball scene (pin_fx_pay's file): glass that breaks, the flash of a blow, gold light flooding from a door, coins.
// The four names are taken from the effects kit (kit/fx.ts) with THE SAME NAMES AND THE SAME ARGUMENTS, so a sequence's cell changes one import line:
//   import * as pay from '../kit/fx-pay'
//   pay.shards(out, { id: 1, at, way, age: since(a.n, 'doorTorn') })
// Every effect is a plain function of what the caller gives it: a place, and frames counted from an event of the take. Nothing here keeps a thing from
// one frame to the next and no frame number is typed here: the caller asks the take by name (clock.ts: at, since, ramp), and the one call that reads
// the clock itself (jackpotCoins) reads it by name.
// Frames are scene frames (60 a second) and may lie between two frames. Places are in balls, as the layout and the path count them.
//
// REAL (made here by the kit's own part `pinball-pay`; nothing at rest changes, and with a call left out the thing is not there):
//   coins, jackpotCoins, goldFlood, flash, shards.
// THE COIN is the old table's own coin (src/table/real/lights/fx.ts): the same size, the same gold, a plain disc. It carries no word, no sign and no
// number, as the old table's coin carries none.
// HE IS NOT HIDDEN (ruling T28): give `ball`, his place on the frame, and no coin and no shard is drawn between the lens and his glass.
import * as THREE from 'three'
import { studio } from '../../../post/studio'
import type { PartMaker, RealContext } from '../../../real/types'
import type { DrawList, Shape } from '../../../stage/types'
import { DOORS } from '../../../table/draw'
import { APRON_Y, BALL, floorZ, table, tierAt, TIER_Y } from '../../../table/layout'
import { at as frameOf, has } from '../clock'
import { breakCoilLip, breakDoor, breakHqDoors } from '../switches'

/** A place in balls: x and y on the page, z the height (the effects kit's Place, the same shape). */
export interface Place { x: number; y: number; z: number }
/** A box of the page in balls (the effects kit's Box, the same shape): x, y its top left corner, z the height of its top face; `turn` in radians,
 *  clockwise as seen; `high`: how tall the thing stands, in balls. */
export interface Box { x: number; y: number; w: number; h: number; z: number; turn?: number; round?: number; high?: number }

const PART = 'pinball-pay'
const FPS = 60
const clampY = (y: number): number => Math.max(TIER_Y[0]!, Math.min(APRON_Y - 0.01, y))
/** The height of the board's floor under a place of the page, in balls. */
const floorAt = (y: number): number => floorZ(tierAt(clampY(y)))
const clamp01 = (u: number): number => Math.max(0, Math.min(1, u))
const mix = (a: number, b: number, u: number): number => a + (b - a) * u
// A number from 0 to 1 that hangs on a seed and a count alone: the same call draws the same picture, whatever was drawn before.
const rnd = (seed: number, i: number): number => {
  let h = Math.imul(Math.round(seed) | 0, 374761393) ^ Math.imul(i | 0, 668265263)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}
// A shape of this file: a point of the page with its numbers. The maker below builds it.
const mark = (id: string, at: Place, v: number[]): Shape => ({ id: `${PART}.${id}`, part: PART, kind: 'box', x: at.x * BALL, y: at.y * BALL, w: 0, h: 0, z0: at.z * BALL, z1: at.z * BALL, tone: 'light', v })
// His place as the maker wants it: against the shape's own place, in pixels, and whether it was given.
const heroOf = (at: Place, ball?: Place): number[] => (ball ? [(ball.x - at.x) * BALL, -(ball.y - at.y) * BALL, (ball.z + 0.5 - at.z) * BALL, 1] : [0, 0, 0, 0])

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// COINS

// The coin: the old table's (its radius and thickness in balls; how fast it is thrown out and up, in balls a second; how it falls, bounces and spins).
// `burst`: the frames over which a burst leaves; `life`: frames a coin is seen; `fade`: its last frames, shrinking; `lie`: frames it lies before it goes.
const COIN = { r: 0.17, thick: 0.045, out: [1.5, 6.5], up: [7, 13], fall: 30, bounce: 0.38, slide: 0.6, spin: 26, burst: 3, life: 84, fade: 10, lie: 14, most: 512 }
const capOf = (most: number): number => (most <= 24 ? 24 : most <= 64 ? 64 : most <= 160 ? 160 : COIN.most)

/** COINS fly from a place (the whirling door, a struck cup, HQ's windows, the roof). `id`: any whole number, one for each burst on the list at once;
 *  `at`: where they leave; `age`: frames since they burst; `count`: how many leave in the burst (8); `up`: how hard they are thrown upward against the
 *  plain burst (1).
 *  More, all optional: `way`: where they are thrown, in balls a frame (without it they leave to every side); `wide`: how wide the mouth they leave by
 *  is along the page's x, in balls (a row of windows); `flow`: coins a frame that keep coming after the burst (a fountain); `stop`: the age at which
 *  the flow ends; `floor`: the height they fall to, in balls (default: the board's floor under them); `size`: against the old table's coin (1);
 *  `ball`: his place on the frame, so that none is drawn over him. */
export function coins(out: DrawList, a: { id: number; at: Place; age: number; count?: number; up?: number; way?: { x: number; y: number; z: number }; wide?: number; flow?: number; stop?: number; floor?: number; size?: number; ball?: Place }): void {
  const count = Math.max(0, Math.round(a.count ?? 8))
  const flow = Math.max(0, a.flow ?? 0)
  const stop = a.stop ?? Infinity
  const last = flow > 0 ? stop + COIN.life : COIN.burst + COIN.life
  if (a.age < 0 || a.age >= last || count + flow <= 0) return
  const drop = Math.min(0, (a.floor ?? floorAt(a.at.y)) - a.at.z)
  const cap = capOf(count + Math.ceil(flow * Math.min(COIN.life, Number.isFinite(stop) ? stop : COIN.life)) + 1)
  const way = a.way
  out.push(mark(`coins.${a.id}`, a.at, [a.age, a.id, count, a.up ?? 1, way ? 1 : 0, way?.x ?? 0, way?.y ?? 0, way?.z ?? 0, a.wide ?? 0, flow, Number.isFinite(stop) ? stop : -1, drop, a.size ?? 1, cap, ...heroOf(a.at, a.ball)]))
}

// THE JACKPOT (shot 5.5): the floors of HQ as the light kit counts them, the share of the front a floor's coins leave by, how many burst from a floor
// as it lights and how many a frame keep pouring from it, how they are thrown (balls a frame), and the roof's fountain.
const JACKPOT = { floors: 6, mouth: 0.84, burst: 16, flow: 0.6, way: { x: 0, y: 0.085, z: 0.03 }, up: 0.55, roof: { burst: 26, flow: 4.5, up: 2.1, wide: 1.2 } }
const HQ = table.models.find((m) => m.id === 'corporate.hq')
/** THE JACKPOT'S COINS (shot 5.5), one call: coins burst from HQ's windows floor by floor as each floor lights, from the street (`windowFirst`) to
 *  the roof (`windowsRoof`), keep pouring from every lit floor, and fountain from the roof from `windowsRoof` on, until the cut into the pipe
 *  (`shot5.6`). The floors are counted as the light kit counts them (six, lit evenly). No glass flies: the windows do not break.
 *  `n`: the scene's frame. `ball`: his place, if he is in the picture. */
export function jackpotCoins(out: DrawList, a: { n: number; ball?: Place }): void {
  if (!HQ || !has('windowFirst') || !has('windowsRoof')) return
  const first = frameOf('windowFirst')
  const roof = Math.max(first, frameOf('windowsRoof'))
  const end = has('shot5.6') ? frameOf('shot5.6') : Infinity
  if (a.n < first || a.n >= end) return
  const [x, y, w, h] = HQ.box
  const ground = floorZ(HQ.tier) + (HQ.base ?? 0)
  // The glass of the tower stands from the band over the doors to the roof; the lowest floor is the lobby, behind the doors.
  const glass0 = DOORS.plate + DOORS.plateH
  const front = y + h + 0.06
  for (let k = 0; k < JACKPOT.floors; k++) {
    const lit = first + ((roof - first) * k) / (JACKPOT.floors - 1)
    const z = k === 0 ? DOORS.h * 0.55 : glass0 + ((HQ.h - glass0) * (k - 0.5)) / (JACKPOT.floors - 1)
    coins(out, { id: 500 + k, at: { x: x + w / 2, y: front, z: ground + z }, age: a.n - lit, count: JACKPOT.burst, flow: JACKPOT.flow, stop: end - lit, up: JACKPOT.up, way: JACKPOT.way, wide: (k === 0 ? DOORS.w : w) * JACKPOT.mouth, floor: ground, ball: a.ball })
  }
  coins(out, { id: 500 + JACKPOT.floors, at: { x: x + w / 2, y: y + h * 0.6, z: ground + HQ.h }, age: a.n - roof, count: JACKPOT.roof.burst, flow: JACKPOT.roof.flow, stop: end - roof, up: JACKPOT.roof.up, wide: JACKPOT.roof.wide, floor: ground, ball: a.ball })
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// GOLD LIGHT

// The flood: how far the light runs out over the floor from the doorway, in balls, and how much wider than the doorway it ends; the halo round the
// doorway, in balls; the true light it throws (power, reach in balls, how far before the doorway and how high it stands).
const GOLD = { run: 5.2, spread: 2.4, halo: 3.4, power: 3.2, reach: 6, before: 0.9, lift: 0.9, colour: [1, 0.74, 0.3] as [number, number, number] }
/** GOLD LIGHT floods out of a door. `from`: the doorway's box (it floods to the side of greater y, down the table; `turn` turns it; `high`: how tall
 *  the doorway is, default HQ's doors); `k` 0 to 1. It lies on the board's floor under the doorway and stands in the doorway. */
export function goldFlood(out: DrawList, a: { from: Box; k: number }): void {
  const k = clamp01(a.k)
  if (k <= 0) return
  const b = a.from
  const floor = floorAt(b.y + b.h / 2)
  out.push({ id: `${PART}.gold.${Math.round(b.x * 10)}_${Math.round(b.y * 10)}`, part: PART, kind: 'box', x: b.x * BALL, y: b.y * BALL, w: b.w * BALL, h: b.h * BALL, z0: floor * BALL, z1: floor * BALL, rot: b.turn ?? 0, tone: 'light', v: [k, (b.high ?? DOORS.h) * BALL] })
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// THE FLASH OF A BLOW

// The flash: frames it lives, its size in balls, the true light it throws (power, reach in balls), and from which frame its middle is open, so that
// he is seen through it (ruling T28: at most 2 frames).
const FLASH = { life: 9, size: 3.2, power: 7, reach: 7, open: 2 }
/** THE FLASH of a blow. `at`: the place of the blow; `age`: frames since it (it lives 9); `gold`: the gold flash at HQ. Its middle is whole on the
 *  blow's own frame and the next, and open from then on. */
export function flash(out: DrawList, a: { at: Place; age: number; gold?: boolean }): void {
  if (a.age < 0 || a.age >= FLASH.life) return
  out.push(mark(`flash.${Math.round(a.at.x * 10)}_${Math.round(a.at.y * 10)}`, { x: a.at.x, y: a.at.y, z: a.at.z + 0.5 }, [a.age, a.gold ? 1 : 0]))
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// GLASS BREAKS

// THE THREE THINGS OF GLASS THAT BREAK, and no more: each is an event behind its own switch (../switches.ts). `id` names which:
// 0 the coil's glass lip (breakCoilLip), 1 the revolving door torn off (breakDoor), 2 HQ's doors blown in (breakHqDoors).
// HQ's windows do not break: no glass flies from a window. Any other id draws nothing.
// For each: how many shards, how large (balls, least and most), how wide and how high the glass stood (balls), how many frames they are seen, how
// much of his speed they take, and how far they scatter to the sides of his way (balls a frame).
const BREAKS = [
  { on: breakCoilLip, count: 30, size: [0.07, 0.2], wide: 0.7, high: 0.5, life: 30, take: 0.75, scatter: 0.09 },
  { on: breakDoor, count: 64, size: [0.1, 0.36], wide: 1.5, high: 1.3, life: 45, take: 0.6, scatter: 0.13 },
  { on: breakHqDoors, count: 54, size: [0.1, 0.4], wide: DOORS.w, high: DOORS.h, life: 40, take: 0.7, scatter: 0.1 }
] as const
const GLASS = { fall: 30, fade: 8, fast: 0.9 }
/** GLASS BREAKS at a place: shards flying on the way he went. `id`: which of the three breaks (0 the coil's lip, 1 the revolving door, 2 HQ's doors);
 *  `at`: the place of the blow (it stands still: his place on the event's own frame); `way`: where he went, in balls a frame; `age`: frames since
 *  the blow; `ball` (optional): his place on the frame, so that no shard is drawn over him. With the break's switch off it draws nothing. */
export function shards(out: DrawList, a: { id: number; at: Place; way: { x: number; y: number; z: number }; age: number; ball?: Place }): void {
  const b = BREAKS[a.id]
  if (!b || !b.on || a.age < 0 || a.age >= b.life) return
  // His way in balls a frame; a way that is no speed (longer than any ball goes) gives its heading alone.
  const len = Math.hypot(a.way.x, a.way.y, a.way.z) || 1
  const speed = Math.min(len, GLASS.fast)
  const drop = Math.min(0, floorAt(a.at.y) - a.at.z)
  out.push(mark(`shards.${a.id}`, { x: a.at.x, y: a.at.y, z: a.at.z + 0.5 }, [a.age, a.id, (a.way.x / len) * speed, (a.way.y / len) * speed, (a.way.z / len) * speed, drop - 0.5, ...heroOf({ x: a.at.x, y: a.at.y, z: a.at.z + 0.5 }, a.ball)]))
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------
// THE MAKER of the part `pinball-pay`. What changes from frame to frame comes in the shape's `v` and is set in `pose`; the maker reads no clock.
// Coins are small solid bodies of the old table's own gold; the light and the glass write no depth, so nothing of the table is cut by them.

const LIGHT = { transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, toneMapped: false } as const
const NOISE = /* glsl */ `
float hash1(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(hash1(i), hash1(i + vec2(1.0, 0.0)), u.x), mix(hash1(i + vec2(0.0, 1.0)), hash1(i + vec2(1.0, 1.0)), u.x), u.y); }
`
// HE IS NOT HIDDEN: a thing that lies between the lens and his glass is drawn smaller the nearer it comes to the line from the lens to him, and not
// at all on it. `payHero`: his middle against the object's own place and his radius (0: no hero given). Gives `payKeep`, 0 to 1.
const KEEP = /* glsl */ `
uniform vec4 payHero;
float payKeepAt(vec4 thing) {
  if (payHero.w <= 0.0) return 1.0;
  vec4 him = modelViewMatrix * vec4(payHero.xyz, 1.0);
  float nearer = smoothstep(-0.6 * payHero.w, 0.2 * payHero.w, thing.z - him.z);
  float off = length(thing.xy * (him.z / min(thing.z, -0.001)) - him.xy) / payHero.w;
  return 1.0 - nearer * (1.0 - smoothstep(1.25, 1.9, off));
}
`
const quiet = <T extends THREE.Mesh>(m: T, order?: number): T => {
  m.frustumCulled = false
  m.castShadow = false
  m.receiveShadow = false
  if (order !== undefined) {
    m.userData.order = order
    m.renderOrder = order
  }
  return m
}

// The coins: one body for every coin of a burst, the old table's gold.
function coinsObject(cap: number): THREE.Object3D {
  const hero = { value: new THREE.Vector4() }
  const gold = studio(new THREE.MeshStandardMaterial({ color: new THREE.Color(1, 0.76, 0.22), metalness: 1, roughness: 0.28, emissive: new THREE.Color(0.5, 0.3, 0.04), envMapIntensity: 1.2 }))
  const law = gold.onBeforeCompile
  gold.onBeforeCompile = (shader, renderer) => {
    law.call(gold, shader, renderer)
    shader.uniforms.payHero = hero
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${KEEP}`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\ntransformed *= payKeepAt(modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0));\n#endif')
  }
  gold.customProgramCacheKey = () => 'wja-studio-pinball-pay-coin'
  const mesh = quiet(new THREE.InstancedMesh(new THREE.CylinderGeometry(COIN.r * BALL, COIN.r * BALL, COIN.thick * BALL, 18).rotateX(Math.PI / 2), gold, cap))
  mesh.count = 0
  mesh.userData.hero = hero
  return mesh
}
// One coin's flight, `t` frames after it was thrown: how far it has run along its way and how high it stands over its start, in balls. It is thrown
// out at `out` and up at `up` balls a frame, falls to the floor `drop` balls under its start, bounces there and lies.
const flight = (out: number, up: number, drop: number, t: number): { run: number; z: number; rest: boolean } => {
  const g = COIN.fall / (FPS * FPS)
  let run = 0
  let z0 = 0
  let vz = up
  let vo = out
  let left = t
  for (let hop = 0; hop < 3; hop++) {
    const hit = Math.sqrt(Math.max(0, vz * vz + 2 * g * (z0 - drop)))
    const tf = (vz + hit) / g
    if (left <= tf) return { run: run + vo * left, z: z0 + vz * left - (g * left * left) / 2, rest: false }
    run += vo * tf
    left -= tf
    vz = COIN.bounce * hit
    vo *= COIN.slide
    z0 = drop
    if (vz < 0.02) break
  }
  return { run, z: drop, rest: true }
}
const M = new THREE.Matrix4()
const Q = new THREE.Quaternion()
const E = new THREE.Euler()
const P = new THREE.Vector3()
const S = new THREE.Vector3()
function poseCoins(o: THREE.Object3D, s: Shape): void {
  const mesh = o as THREE.InstancedMesh
  const v = s.v ?? []
  const age = v[0] ?? -1
  const seed = (v[1] ?? 0) * 7919 + 17
  const count = v[2] ?? 0
  const up = v[3] ?? 1
  const aimed = (v[4] ?? 0) > 0
  const wx = v[5] ?? 0, wy = v[6] ?? 0, wz = v[7] ?? 0
  const wide = v[8] ?? 0
  const flow = v[9] ?? 0
  const stop = (v[10] ?? -1) < 0 ? Infinity : v[10]!
  const drop = v[11] ?? 0
  const size = v[12] ?? 1
  ;(mesh.userData.hero as { value: THREE.Vector4 }).value.set(v[14] ?? 0, v[15] ?? 0, v[16] ?? 0, (v[17] ?? 0) > 0 ? BALL / 2 : 0)
  const cap = mesh.instanceMatrix.count
  let made = 0
  const one = (i: number, born: number): void => {
    const t = age - born
    if (t < 0 || t >= COIN.life || made >= cap) return
    const r = (k: number): number => rnd(seed + k * 101, i)
    // Where it leaves, and how it is thrown: balls a frame along the page's x and y, and up.
    const x0 = (r(1) - 0.5) * wide
    let vx: number, vy: number, vz: number
    if (aimed) {
      const hard = 0.55 + 0.9 * r(2)
      const side = (r(3) - 0.5) * 1.3 * Math.hypot(wx, wy)
      const len = Math.hypot(wx, wy) || 1
      vx = wx * hard + (-wy / len) * side
      vy = wy * hard + (wx / len) * side
      vz = wz * hard + (mix(COIN.up[0]!, COIN.up[1]!, r(4)) / FPS) * up * 0.5
    } else {
      const turn = r(2) * Math.PI * 2
      const outward = mix(COIN.out[0]!, COIN.out[1]!, r(3)) / FPS
      vx = Math.cos(turn) * outward
      vy = Math.sin(turn) * outward
      vz = (mix(COIN.up[0]!, COIN.up[1]!, r(4)) / FPS) * up
    }
    const speed = Math.hypot(vx, vy)
    const f = flight(speed, vz, drop, t)
    const along = speed > 0 ? f.run / speed : 0
    // It shrinks out over its last frames.
    const k = Math.min(1, (COIN.life - t) / COIN.fade) * size
    const spin = (COIN.spin / FPS) * t
    E.set(f.rest ? 0 : spin * (0.6 + r(5)), f.rest ? 0 : spin * 0.7 * r(6), r(7) * Math.PI * 2)
    P.set((x0 + vx * along) * BALL, -(vy * along) * BALL, (f.z + COIN.thick * 0.5 + (f.rest ? 0 : COIN.r * 0.6)) * BALL)
    mesh.setMatrixAt(made++, M.compose(P, Q.setFromEuler(E), S.set(k, k, k)))
  }
  for (let i = 0; i < count; i++) one(i, rnd(seed, i) * COIN.burst)
  if (flow > 0) {
    const from = Math.max(0, Math.ceil((age - COIN.life) * flow))
    const to = Math.floor(Math.min(age, stop) * flow)
    for (let j = from; j <= to; j++) one(1000 + j, COIN.burst + j / flow)
  }
  mesh.count = made
  mesh.instanceMatrix.needsUpdate = true
}

// The gold flood: the light on the floor running out from the doorway, the doorway itself standing full of light, and a halo with rays round it.
function goldObject(): THREE.Object3D {
  const group = new THREE.Group()
  const uniforms = { uK: { value: 0 }, uTime: { value: 0 }, uDoor: { value: new THREE.Vector2(BALL, BALL) } }
  // The floor: a sheet from the doorway (v = 0) out to the flood's end (v = 1), u from -1 to 1 across.
  const SEG = 14
  const at: number[] = []
  const idx: number[] = []
  for (let j = 0; j <= SEG; j++) for (let i = 0; i <= SEG; i++) at.push((i / SEG) * 2 - 1, j / SEG, 0)
  for (let j = 0; j < SEG; j++) for (let i = 0; i < SEG; i++) { const a = j * (SEG + 1) + i; idx.push(a, a + 1, a + SEG + 1, a + 1, a + SEG + 2, a + SEG + 1) }
  const sheet = new THREE.BufferGeometry()
  sheet.setAttribute('position', new THREE.BufferAttribute(new Float32Array(at), 3))
  sheet.setIndex(idx)
  const floor = quiet(new THREE.Mesh(sheet, new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
uniform vec2 uDoor;
varying vec2 vUv;
void main() {
  vUv = position.xy;
  float half = uDoor.x * 0.5 * (1.0 + ${GOLD.spread.toFixed(2)} * position.y);
  vec3 p = vec3(position.x * half, -position.y * ${(GOLD.run * BALL).toFixed(1)}, 1.5);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform float uK;
uniform float uTime;
varying vec2 vUv;
${NOISE}
void main() {
  float across = 1.0 - smoothstep(0.35, 1.0, abs(vUv.x));
  float along = pow(1.0 - vUv.y, 1.5) * smoothstep(0.0, 0.03, vUv.y);
  // The light pours: bands of it run out from the door, never the same on two frames.
  float pour = 0.55 + 0.45 * noise(vec2(vUv.x * 5.0, vUv.y * 4.0 - uTime * 9.0)) + 0.25 * noise(vec2(vUv.x * 13.0 + 3.0, vUv.y * 9.0 - uTime * 15.0));
  float l = across * along * pour * uK;
  gl_FragColor = vec4(vec3(1.5, 1.05, 0.42) * l, 0.0);
}`,
    ...LIGHT
  })), 7)
  group.add(floor)
  // The doorway: a sheet standing in it, full of light, soft at its edges.
  const door = quiet(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
uniform vec2 uDoor;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec3 p = vec3(position.x * uDoor.x * 1.06, -3.0, (position.y + 0.5) * uDoor.y * 1.04);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform float uK;
uniform float uTime;
varying vec2 vUv;
${NOISE}
void main() {
  float edge = smoothstep(0.0, 0.08, vUv.x) * smoothstep(0.0, 0.08, 1.0 - vUv.x) * smoothstep(0.0, 0.05, 1.0 - vUv.y);
  float l = edge * (0.82 + 0.18 * noise(vec2(vUv.x * 6.0, uTime * 22.0))) * uK;
  gl_FragColor = vec4(vec3(1.7, 1.38, 0.72) * l, 0.55 * l);
}`,
    ...LIGHT
  })), 8)
  group.add(door)
  // The halo: it faces the lens, stands at the doorway's middle, and its rays turn.
  const halo = quiet(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
uniform vec2 uDoor;
varying vec2 vUv;
void main() {
  vUv = position.xy;
  vec4 c = modelViewMatrix * vec4(0.0, -${(0.3 * BALL).toFixed(1)}, uDoor.y * 0.5, 1.0);
  gl_Position = projectionMatrix * vec4(c.xyz + vec3(position.xy * ${(GOLD.halo * BALL).toFixed(1)}, 0.0), 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform float uK;
uniform float uTime;
varying vec2 vUv;
${NOISE}
void main() {
  float d = length(vUv);
  float a = atan(vUv.y, vUv.x);
  float rays = noise(vec2(a * 5.0 + uTime * 1.7, 1.0 + uTime * 3.1)) * 0.6 + noise(vec2(a * 11.0 - uTime * 2.6, 7.0)) * 0.4;
  float core = exp(-d * d * 9.0);
  float beam = pow(max(0.0, 1.0 - d), 2.2) * smoothstep(0.42, 0.8, rays);
  float l = (core * 0.55 + beam * 0.5) * uK;
  gl_FragColor = vec4(vec3(1.5, 1.1, 0.5) * l, 0.0);
}`,
    ...LIGHT
  })), 9)
  group.add(halo)
  group.userData.uniforms = uniforms
  return group
}

// The flash: one sheet that faces the lens. A core on the blow's own frame, a ring that runs out, rays; open in its middle from the third frame.
function flashObject(): THREE.Object3D {
  return quiet(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { uAge: { value: 0 }, uGold: { value: 0 } },
    vertexShader: /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = position.xy;
  vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  gl_Position = projectionMatrix * vec4(c.xyz + vec3(position.xy * ${(FLASH.size * BALL).toFixed(1)}, 0.0), 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform float uAge;
uniform float uGold;
varying vec2 vUv;
${NOISE}
void main() {
  float d = length(vUv);
  float a = atan(vUv.y, vUv.x);
  float u = uAge / ${FLASH.life.toFixed(1)};
  float die = (1.0 - u) * (1.0 - u);
  // The core: whole on the blow's frame and the next, then open, so that what stands in its middle is seen.
  float open = smoothstep(${FLASH.open.toFixed(1)} - 1.0, ${FLASH.open.toFixed(1)}, uAge);
  float hole = mix(1.0, smoothstep(0.34, 0.6, d), open);
  float core = exp(-d * d * mix(22.0, 7.0, u)) * die * 1.8;
  float ringAt = 0.16 + 0.84 * (1.0 - (1.0 - u) * (1.0 - u));
  float ring = exp(-pow((d - ringAt) * 16.0, 2.0)) * die * (1.0 - u);
  float rays = smoothstep(0.5, 0.85, noise(vec2(a * 7.0, 3.0 + floor(uAge) * 1.7))) * pow(max(0.0, 1.0 - d), 1.5) * die;
  float l = (core + rays * 0.9) * hole + ring * 0.8;
  vec3 hue = mix(vec3(1.5, 1.45, 1.32), vec3(1.7, 1.22, 0.5), uGold);
  gl_FragColor = vec4(hue * l, 0.0);
}`,
    ...LIGHT
  })), 9)
}

// The glass: one body for every shard of a break. A shard is a thin three-cornered piece, bright along its edges, flashing as it turns to the lens.
function shardsObject(count: number): THREE.Object3D {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, -0.35, 0, 0.55, -0.2, 0, -0.05, 0.6, 0]), 3))
  geo.setAttribute('aCorner', new THREE.BufferAttribute(new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]), 3))
  const mat = new THREE.ShaderMaterial({
    uniforms: { payHero: { value: new THREE.Vector4() } },
    vertexShader: /* glsl */ `
attribute vec3 aCorner;
varying vec3 vCorner;
varying float vFace;
${KEEP}
void main() {
  vCorner = aCorner;
  vec4 middle = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
  vec4 c = modelViewMatrix * instanceMatrix * vec4(position * payKeepAt(middle), 1.0);
  vec3 nrm = normalize((modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz);
  vFace = abs(dot(nrm, normalize(-c.xyz)));
  gl_Position = projectionMatrix * c;
}`,
    fragmentShader: /* glsl */ `
varying vec3 vCorner;
varying float vFace;
void main() {
  float edge = 1.0 - smoothstep(0.0, 0.1, min(vCorner.x, min(vCorner.y, vCorner.z)));
  float glint = pow(vFace, 7.0);
  float l = 0.16 + 0.5 * edge + 2.4 * glint;
  gl_FragColor = vec4(vec3(0.82, 1.0, 1.06) * l, 0.2 + 0.25 * edge);
}`,
    ...LIGHT
  })
  const mesh = quiet(new THREE.InstancedMesh(geo, mat, count), 8)
  mesh.count = 0
  return mesh
}
function poseShards(o: THREE.Object3D, s: Shape): void {
  const mesh = o as THREE.InstancedMesh
  const v = s.v ?? []
  const age = v[0] ?? -1
  const b = BREAKS[v[1] ?? -1]
  if (!b) { mesh.count = 0; return }
  const wx = v[2] ?? 0, wy = v[3] ?? 0, wz = v[4] ?? 0
  const drop = v[5] ?? -1
  ;((mesh.material as THREE.ShaderMaterial).uniforms.payHero!.value as THREE.Vector4).set(v[6] ?? 0, v[7] ?? 0, v[8] ?? 0, (v[9] ?? 0) > 0 ? BALL / 2 : 0)
  const seed = (v[1] ?? 0) * 3571 + 29
  const g = GLASS.fall / (FPS * FPS)
  const flat = Math.hypot(wx, wy)
  // Across his way on the page: the glass stood across it.
  const ax = flat > 0.001 ? -wy / flat : 1
  const ay = flat > 0.001 ? wx / flat : 0
  let made = 0
  for (let i = 0; i < b.count; i++) {
    const r = (k: number): number => rnd(seed + k * 131, i)
    // Where the piece stood in the glass, and how it is thrown: on his way, a share of his speed, scattered to the sides and up; the middle pieces fastest.
    const u = r(1) * 2 - 1
    const h = r(2)
    const hard = b.take * (0.25 + 0.95 * r(3)) * (1 - 0.35 * Math.abs(u))
    const side = (u * 0.7 + (r(4) - 0.5) * 0.9) * b.scatter
    const vx = wx * hard + ax * side
    const vy = wy * hard + ay * side
    const vz = wz * hard + (r(5) - 0.25) * b.scatter * 1.4
    const z0 = (h - 0.5) * b.high
    // It flies until it meets the floor; there it is gone.
    const hit = Math.sqrt(Math.max(0, vz * vz + 2 * g * (z0 - drop)))
    const land = (vz + hit) / g
    const t = Math.min(age, land)
    const k = Math.min(1, (b.life - age) / GLASS.fade, age > land ? 1 - (age - land) / 4 : 1)
    if (k <= 0) continue
    const size = mix(b.size[0], b.size[1], r(6) * r(6)) * BALL * k
    P.set((ax * u * b.wide * 0.5 + vx * t) * BALL, -(ay * u * b.wide * 0.5 + vy * t) * BALL, (z0 + vz * t - (g * t * t) / 2) * BALL)
    E.set(r(7) * 6.3 + t * (0.25 + 0.5 * r(8)), r(9) * 6.3 + t * (0.2 + 0.45 * r(10)), r(11) * 6.3)
    mesh.setMatrixAt(made++, M.compose(P, Q.setFromEuler(E), S.set(size, size * (0.5 + 0.9 * r(12)), size)))
  }
  mesh.count = made
  mesh.instanceMatrix.needsUpdate = true
}

const kindOf = (s: Shape): string => s.id.split('.')[1] ?? ''
const maker: PartMaker = {
  key(s: Shape): string | null {
    const kind = kindOf(s)
    if (kind === 'coins') return `coins:${s.v?.[13] ?? COIN.most}`
    if (kind === 'shards') return `shards:${BREAKS[s.v?.[1] ?? -1]?.count ?? 0}`
    if (kind === 'gold' || kind === 'flash') return kind
    return null
  },
  make(s: Shape): THREE.Object3D {
    const kind = kindOf(s)
    return kind === 'coins' ? coinsObject(s.v?.[13] ?? COIN.most) : kind === 'shards' ? shardsObject(BREAKS[s.v?.[1] ?? -1]?.count ?? 1) : kind === 'gold' ? goldObject() : flashObject()
  },
  pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
    const v = s.v ?? []
    const kind = kindOf(s)
    if (kind === 'coins') poseCoins(o, s)
    else if (kind === 'shards') poseShards(o, s)
    else if (kind === 'gold') {
      const k = v[0] ?? 0
      const u = o.userData.uniforms as { uK: THREE.IUniform; uTime: THREE.IUniform; uDoor: THREE.IUniform }
      u.uK.value = k
      u.uTime.value = ctx.time
      ;(u.uDoor.value as THREE.Vector2).set(s.w, v[1] ?? BALL)
      // The true light of the flood: it stands before the doorway and lights what is near, breathing a little so that no two frames are lit alike.
      const turn = s.rot ?? 0
      const breath = 0.86 + 0.14 * Math.sin(ctx.time * 37)
      ctx.light({ x: s.x + s.w / 2 - Math.sin(turn) * GOLD.before * BALL, y: s.y + s.h / 2 + Math.cos(turn) * GOLD.before * BALL, z: s.z0 + GOLD.lift * BALL, colour: GOLD.colour, power: GOLD.power * k * breath, reach: GOLD.reach * BALL })
    } else if (kind === 'flash') {
      const u = ((o as THREE.Mesh).material as THREE.ShaderMaterial).uniforms
      const age = v[0] ?? 0
      u.uAge!.value = age
      u.uGold!.value = v[1] ?? 0
      const die = Math.max(0, 1 - age / FLASH.life)
      ctx.light({ x: s.x, y: s.y, z: s.z0, colour: (v[1] ?? 0) > 0 ? GOLD.colour : [1, 0.95, 0.85], power: FLASH.power * die * die, reach: FLASH.reach * BALL })
    }
  },
  drop(o: THREE.Object3D): void {
    o.traverse((c) => {
      const m = c as THREE.Mesh
      if (!m.isMesh) return
      m.geometry.dispose()
      ;(m.material as THREE.Material).dispose()
    })
  }
}
/** The scene's own real part: every shape this file pushes with the part `pinball-pay` is made here. */
export const parts: Record<string, PartMaker> = { [PART]: maker }
