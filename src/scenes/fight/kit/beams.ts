import * as THREE from 'three'
import { LAND, makeTube, TONGUE, TUBE, type Tube } from '../../../boss/finish/tube'
import type { PartMaker, RealContext } from '../../../real/types'
import type { Shape } from '../../../stage/types'

// THE FIGHT SCENE, the kit of the beams layer (the finish helper's file). FIRST PASS, BLOCKING: every new thing stands as the nearest thing that exists.
//   his beam            the old finishing beam's tube (src/boss/finish/tube.ts), called and not changed
//   the machine's beam  a second tube of the same kind, from the bores to the ball: one tube for its three beams, no braid (STAND-IN)
//   the ball            a hot white core with a falling glow, a soft round that faces the lens (STAND-IN)
//   the dome            a plain pale ball that grows and thins (STAND-IN)
//   the white           a soft round of white that grows from the core (STAND-IN)
//   the light between his hands   a small soft round in his beam's blue-white (STAND-IN). The old orb of his hands (src/cursor/stand/orb.ts) is the
//                                 nearer thing, but the old test of the legs rule (tests/b-finish.test.ts) lets no file outside the finish take that
//                                 folder in, and the lead keeps that test as it is (2:20 AM MT, December 4).
// THE GLOW (STAND-IN, the director's orders of 2:23 and 2:37 AM MT, December 4, line L): the ball, the white and the hand light are each a soft round
// of light that faces the lens, a hot core with a falling glow and no hard edge; there is no flat disc among them.
// THE SMOKE (STAND-IN, the director's order of 2:35): when his beam has gone out, wisps rise from his two hands as in the old film (the same course
// and sizes as src/boss/finish/fx.ts gives them), drawn as soft grey rounds. What lights the floor, him and the machine's
// front are the layer's lamps: true lights of the page's own pool (src/post/emitters.ts), the ball's and the white's throwing shadows.
// A cell gives the whole state of a frame as plain numbers (BeamsState); the maker keeps no memory from frame to frame: it sets every value on every pose.
// Places are page px on the 1920 by 1080 page (x right, y down) and px over the floor, as the contract's Spot.

// A beam from x, y, z to toX, toY, toZ. `toZ` left out: it ends at the height it starts at and lies flat over the floor.
export interface Ray { x: number; y: number; z: number; toX: number; toY: number; toZ?: number; power: number; open: number }
export interface Ball { x: number; y: number; z: number; r: number; alpha: number }
export interface Spark { x: number; y: number; z: number; r: number; k: number }
// The smoke of his hands after the beam: where his palms are, the seconds since the beam went out, and how thick it is, 0 to 1.
export interface Smoke { x: number; y: number; z: number; age: number; k: number }
export interface BeamsState {
  // His beam, from his palms to the place it ends on; null: no beam.
  his: Ray | null
  // The machine's beam, from its bores to the place it ends on.
  its: Ray | null
  ball: Ball | null
  dome: Ball | null
  white: Ball | null
  // The light between his hands before he fires.
  spark: Spark | null
  // The smoke that rises from his palms when the beam has gone out. Left out: none.
  smoke?: Smoke | null
}

export const PART = 'fight-beams'
// His size for the tube: the old figure's own size is 1 here; the hero's kit may say otherwise later (PICKED for the first pass).
export const BIG = 1
const COLD: [number, number, number] = [0.72, 0.86, 1]
const WHITE: [number, number, number] = [1, 1, 1]

const ray = (r: Ray | null): number[] => (r ? [1, r.x, r.y, r.z, r.toX, r.toY, r.power, r.open, r.toZ ?? r.z] : [0, 0, 0, 0, 0, 0, 0, 0, 0])
const ball = (b: Ball | null): number[] => (b ? [1, b.x, b.y, b.z, b.r, b.alpha] : [0, 0, 0, 0, 0, 0])
const RAY = 9, BALL = 6
const HIS = 0, ITS = HIS + RAY, MID = ITS + RAY, DOME = MID + BALL, WHITE_AT = DOME + BALL, SPARK = WHITE_AT + BALL, SMOKE = SPARK + 6, LENGTH = SMOKE

/** The one shape of the beams layer for a frame: an anchor that carries the state as numbers. A cell pushes it on the draw list. */
export function shapeOf(state: BeamsState): Shape {
  const s = state.spark, k = state.smoke
  const v = [...ray(state.his), ...ray(state.its), ...ball(state.ball), ...ball(state.dome), ...ball(state.white), ...(s ? [1, s.x, s.y, s.z, s.r, s.k] : [0, 0, 0, 0, 0, 0]), ...(k ? [1, k.x, k.y, k.z, k.age, k.k] : [0, 0, 0, 0, 0, 0])]
  return { id: PART, part: PART, kind: 'anchor', x: 0, y: 0, w: 1920, h: 1080, z0: 0, z1: 0, tone: 'dark', v }
}

// The age of a tube whose head's front lies `far` px from the hands with nothing to meet: the old headAt, turned round.
function ageOf(far: number): number {
  const [first, share, gather] = TUBE.travel
  const out = LAND * first
  if (far <= 0) return 0
  if (far < TUBE.reach * share) return out * (1 - Math.sqrt(1 - far / (TUBE.reach * share)))
  if (far < TUBE.reach) return out + (LAND - out) * ((far / TUBE.reach - share) / (1 - share)) ** (1 / gather)
  return LAND + (far - TUBE.reach) / TUBE.speed
}

interface Made { his: Tube; its: Tube; dome: THREE.Mesh; glows: THREE.Mesh[]; puffs: THREE.Mesh[]; round: THREE.SphereGeometry; flat: THREE.PlaneGeometry }

// The soft rounds: how many radii of its body each is wide, how strong at its middle, and how fast it falls off (PICKED, first pass).
const GLOW = { ball: [2.6, 2.2, 2.6], white: [1.7, 4, 2], spark: [3.5, 2, 3] } as const
// The smoke: wisps to a hand, the life of a puff in seconds, its grey, and how far apart the two hands are, px (the old film's numbers but the last).
const WISP = { puffs: 5, life: 1.5, grey: 0.36, apart: 9 } as const
const hash01 = (a: number, b: number): number => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x) }
// `depth`: whether what stands before it hides it. The ball's and the hand light's do (no light through a slab in front); the white's does not: it is
// the flash that eats the picture.
const soft = (order: number, depth: boolean): THREE.Mesh => {
  const m = new THREE.Mesh(undefined, new THREE.ShaderMaterial({
    uniforms: { uSize: { value: 1 }, uColour: { value: new THREE.Color(1, 1, 1) }, uK: { value: 0 }, uFall: { value: 2 }, uBody: { value: 0 } },
    vertexShader: `
      uniform float uSize;
      varying vec2 vAt;
      void main() {
        vAt = position.xy * 2.0;
        vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        mv.xy += position.xy * 2.0 * uSize;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColour;
      uniform float uK;
      uniform float uFall;
      uniform float uBody;
      varying vec2 vAt;
      void main() {
        float a = pow(max(0.0, 1.0 - length(vAt)), uFall) * uK;
        // Light adds itself to the picture (uBody 0); smoke lies over it (uBody 1).
        gl_FragColor = vec4(uColour * a, min(1.0, a) * uBody);
      }`,
    transparent: true, depthWrite: false, depthTest: depth, toneMapped: false, fog: false, premultipliedAlpha: true
  }))
  m.frustumCulled = false
  m.castShadow = false
  m.receiveShadow = false
  m.renderOrder = order
  m.userData.order = order
  m.visible = false
  return m
}
function poseGlow(m: THREE.Mesh, v: readonly number[], i: number, look: readonly [number, number, number], tint: readonly [number, number, number]): void {
  m.visible = !!v[i] && v[i + 4]! > 0.5 && v[i + 5]! > 0.004
  if (!m.visible) return
  m.position.set(v[i + 1]! - 960, 540 - v[i + 2]!, v[i + 3]!)
  const u = (m.material as THREE.ShaderMaterial).uniforms
  u.uSize!.value = v[i + 4]! * look[0]
  u.uK!.value = look[1] * Math.min(1, v[i + 5]!)
  u.uFall!.value = look[2]
  u.uBody!.value = 0
  ;(u.uColour!.value as THREE.Color).setRGB(tint[0], tint[1], tint[2])
}
// The wisps of his two hands: puffs leave a hand one after another, rise up the page, widen and thin. Every puff is a plain function of the seconds
// since the beam went out; nothing is kept from frame to frame. The smoke keeps low, under him, as in the old film: it never lies over his white face.
function poseSmoke(puffs: THREE.Mesh[], v: readonly number[], i: number): void {
  const on = !!v[i] && v[i + 5]! > 0.004
  const age = v[i + 4]!
  puffs.forEach((m, q) => {
    const hand = q % 2, j = (q - hand) / 2
    const born = (j / WISP.puffs) * WISP.life
    m.visible = on && age >= born
    if (!m.visible) return
    const u = (((age - born) % WISP.life) + WISP.life) % WISP.life / WISP.life
    const seed = hash01(j, 7 + hand)
    const side = hand ? 1 : -1
    const sway = Math.sin(u * 5 + seed * 6 + hand) * (3 + 9 * u)
    const alpha = Math.min(1, 1.7 * v[i + 5]! * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - 0.55 * u))
    m.visible = alpha > 0.004
    if (!m.visible) return
    m.position.set(v[i + 1]! + side * WISP.apart + sway + side * (4 + 14 * u) - 960, 540 - (v[i + 2]! - (3 + 58 * u)), Math.min(v[i + 3]!, 3 + 5 * u))
    const un = (m.material as THREE.ShaderMaterial).uniforms
    un.uSize!.value = 7 + 19 * u
    un.uK!.value = alpha * 1.3
    un.uFall!.value = 1.4
    un.uBody!.value = 1
    ;(un.uColour!.value as THREE.Color).setRGB(WISP.grey, WISP.grey, WISP.grey)
  })
}

const plain = (order: number, depth: boolean): THREE.Mesh => {
  const m = new THREE.Mesh(undefined, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.6, 1.6), transparent: true, opacity: 1, depthWrite: false, depthTest: depth, side: THREE.DoubleSide, toneMapped: false, fog: false }))
  m.frustumCulled = false
  m.castShadow = false
  m.receiveShadow = false
  m.renderOrder = order
  m.userData.order = order
  m.visible = false
  return m
}

// The old tube lies flat over the floor at the height of its root. A beam that ends higher or lower than it starts (he in the air from 51.1, the
// beam slanting down into the bores) is the same tube, as long as the whole way, tipped about its root: each of its meshes is turned after the old
// body has posed it; the old body is not changed.
const tipAxis = new THREE.Vector3()
const tip = new THREE.Matrix4()
const shift = new THREE.Matrix4()
function poseTube(tube: Tube, v: readonly number[], i: number, time: number): void {
  if (!v[i]) { tube.pose(null, time, BIG, null); return }
  const x = v[i + 1]!, y = v[i + 2]!, z = v[i + 3]!, dx = v[i + 4]! - x, dy = v[i + 5]! - y, dz = v[i + 8]! - z
  const power = v[i + 6]!, open = v[i + 7]!
  const r = TUBE.radius * BIG * (0.35 + 0.65 * power) * (0.25 + 0.75 * open)
  const flat = Math.hypot(dx, dy)
  // The tube's head is drawn a little past its front (TUBE.lead radii): the front is set back by that much, so the head ends on the place.
  const far = Math.max(1, Math.hypot(flat, dz) - r * TUBE.lead)
  const aim = Math.atan2(dy, dx)
  tube.pose({ x, y, z, aim, open, power, age: ageOf(far), keep: null }, time, BIG, null)
  if (Math.abs(dz) < 0.5 || flat < 1) return
  // About the level line across the beam through its root, by the angle of the slant.
  tipAxis.set(-Math.sin(aim), -Math.cos(aim), 0)
  tip.makeRotationAxis(tipAxis, Math.atan2(dz, flat))
  tip.premultiply(shift.makeTranslation(x - 960, 540 - y, z)).multiply(shift.makeTranslation(960 - x, y - 540, -z))
  for (const m of tube.meshes) m.matrix.premultiply(tip)
}

function poseBall(m: THREE.Mesh, v: readonly number[], i: number): void {
  m.visible = !!v[i] && v[i + 4]! > 0.5 && v[i + 5]! > 0.004
  if (!m.visible) return
  m.position.set(v[i + 1]! - 960, 540 - v[i + 2]!, v[i + 3]!)
  m.scale.setScalar(v[i + 4]!)
  ;(m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, v[i + 5]!)
}

export const parts: Record<string, PartMaker> = {
  [PART]: {
    key: (s: Shape): string | null => (s.kind === 'anchor' ? PART : ''),
    make(): THREE.Object3D {
      const object = new THREE.Group()
      const round = new THREE.SphereGeometry(1, 40, 24)
      const flat = new THREE.PlaneGeometry(1, 1)
      const made: Made = { his: makeTube(), its: makeTube(), dome: plain(TONGUE.over + 5, true), glows: [soft(TONGUE.over + 8, true), soft(TONGUE.over + 9, false), soft(TONGUE.over + 8.5, true)], puffs: Array.from({ length: 2 * WISP.puffs }, () => soft(TONGUE.over + 4, true)), round, flat }
      made.dome.geometry = round
      object.add(made.dome)
      for (const m of [...made.glows, ...made.puffs]) { m.geometry = flat; object.add(m) }
      ;[made.its, made.his].forEach((tube, t) => tube.meshes.forEach((m, i) => {
        m.frustumCulled = false
        m.castShadow = false
        m.receiveShadow = false
        m.renderOrder = TONGUE.over + t * 2.5 + i * 0.5
        m.userData.order = m.renderOrder
        m.visible = false
        object.add(m)
      }))
      object.userData.made = made
      return object
    },
    pose(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
      const made = o.userData.made as Made
      const v = s.v ?? []
      if (v.length < LENGTH) { o.visible = false; return }
      o.visible = true
      poseTube(made.his, v, HIS, ctx.time)
      poseTube(made.its, v, ITS, ctx.time)
      poseBall(made.dome, v, DOME)
      poseGlow(made.glows[0]!, v, MID, GLOW.ball, WHITE)
      poseGlow(made.glows[1]!, v, WHITE_AT, GLOW.white, WHITE)
      poseGlow(made.glows[2]!, v, SPARK, GLOW.spark, COLD)
      poseSmoke(made.puffs, v, SMOKE)
      // The light of the layer: the beams and the ball are the light of the finish. Four lamps at most.
      if (v[MID] && v[MID + 5]! > 0.004) ctx.light({ x: v[MID + 1]!, y: v[MID + 2]!, z: v[MID + 3]! + 6, colour: WHITE, power: 3 * Math.min(1, v[MID + 5]!), reach: 1100, shadow: true })
      if (v[HIS]) ctx.light({ x: v[HIS + 1]! + (v[HIS + 4]! - v[HIS + 1]!) * 0.12, y: v[HIS + 2]! + (v[HIS + 5]! - v[HIS + 2]!) * 0.12, z: v[HIS + 3]! + (v[HIS + 8]! - v[HIS + 3]!) * 0.12 + 6, colour: COLD, power: 1.1 * v[HIS + 6]!, reach: 620 })
      if (v[ITS]) ctx.light({ x: v[ITS + 1]! + (v[ITS + 4]! - v[ITS + 1]!) * 0.12, y: v[ITS + 2]! + (v[ITS + 5]! - v[ITS + 2]!) * 0.12, z: v[ITS + 3]! + (v[ITS + 8]! - v[ITS + 3]!) * 0.12 + 6, colour: WHITE, power: 1.1 * v[ITS + 6]!, reach: 620 })
      if (v[WHITE_AT] && v[WHITE_AT + 5]! > 0.004) ctx.light({ x: v[WHITE_AT + 1]!, y: v[WHITE_AT + 2]!, z: v[WHITE_AT + 3]! + 6, colour: WHITE, power: 4.5 * Math.min(1, v[WHITE_AT + 5]!), reach: 2200, shadow: true })
      if (v[SPARK] && !v[HIS]) ctx.light({ x: v[SPARK + 1]!, y: v[SPARK + 2]!, z: v[SPARK + 3]! + 6, colour: COLD, power: 0.9 * v[SPARK + 5]!, reach: 320 })
    },
    drop(o: THREE.Object3D): void {
      const made = o.userData.made as Made | undefined
      if (!made) return
      made.his.dispose()
      made.its.dispose()
      made.round.dispose()
      made.flat.dispose()
      for (const m of [made.dome, ...made.glows, ...made.puffs]) (m.material as THREE.Material).dispose()
    }
  }
}
