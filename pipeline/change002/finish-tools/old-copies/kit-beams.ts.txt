import * as THREE from 'three'
import { LAND, makeTube, TONGUE, TUBE, type Tube } from '../../../boss/finish/tube'
import type { PartMaker, RealContext } from '../../../real/types'
import type { Shape } from '../../../stage/types'

// THE FIGHT SCENE, the kit of the beams layer (the finish helper's file). FIRST PASS, BLOCKING: every new thing stands as the nearest thing that exists.
//   his beam            the old finishing beam's tube (src/boss/finish/tube.ts), called and not changed
//   the machine's beam  a second tube of the same kind, from the bores to the ball: one tube for its three beams, no braid (STAND-IN)
//   the ball            a hot white core with a falling glow, a soft round that faces the lens (STAND-IN)
//   the dome            a wide soft round on the floor that grows and thins, brightest in its middle, with no edge (STAND-IN)
//   the white           a soft round of white that grows from the core (STAND-IN)
//   the light between his hands   a small soft round in his beam's blue-white (STAND-IN). The old orb of his hands (src/cursor/stand/orb.ts) is the
//                                 nearer thing, but the old test of the legs rule (tests/b-finish.test.ts) lets no file outside the finish take that
//                                 folder in, and the lead keeps that test as it is (2:20 AM MT, December 4).
// THE GLOW (STAND-IN, the director's orders of 2:23 and 2:37 AM MT, December 4, line L): the ball, the white and the hand light are each a soft round
// of light that faces the lens, a hot core with a falling glow and no hard edge; there is no flat disc among them.
// THE SMOKE (STAND-IN, the director's order of 2:35): when his beam has gone out, small pale lumps of smoke rise over his fists, two of them
// standing in the air at a time, as the old film's first fixed frame (12833) has them.
// THE SPARKS (STAND-IN, the director's orders of 2:53 and 3:03): where his beam strikes the machine in bars 52 and 53, hot sparks are thrown back
// from the strike and fall. What lights the floor, him and the machine's
// front are the layer's lamps: true lights of the page's own pool (src/post/emitters.ts), the ball's and the white's throwing shadows.
// A cell gives the whole state of a frame as plain numbers (BeamsState); the maker keeps no memory from frame to frame: it sets every value on every pose.
// Places are page px on the 1920 by 1080 page (x right, y down) and px over the floor, as the contract's Spot.

// A beam from x, y, z to toX, toY, toZ. `toZ` left out: it ends at the height it starts at and lies flat over the floor.
export interface Ray { x: number; y: number; z: number; toX: number; toY: number; toZ?: number; power: number; open: number }
export interface Ball { x: number; y: number; z: number; r: number; alpha: number }
export interface Spark { x: number; y: number; z: number; r: number; k: number }
// The smoke of his hands after the beam: where his palms are, the seconds since the beam went out, and how thick it is, 0 to 1.
export interface Smoke { x: number; y: number; z: number; age: number; k: number }
// The sparks thrown from where a beam strikes: the place, the way back along the beam on the page (radians), the seconds since the strike, how many, 0 to 1.
export interface Sparks { x: number; y: number; z: number; back: number; age: number; k: number }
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
  // The sparks of his beam's strike on the machine. Left out: none.
  sparks?: Sparks | null
}

export const PART = 'fight-beams'
// His size for the tube: the old figure's own size is 1 here; the hero's kit may say otherwise later (PICKED for the first pass).
export const BIG = 1
const COLD: [number, number, number] = [0.72, 0.86, 1]
const WHITE: [number, number, number] = [1, 1, 1]

const ray = (r: Ray | null): number[] => (r ? [1, r.x, r.y, r.z, r.toX, r.toY, r.power, r.open, r.toZ ?? r.z] : [0, 0, 0, 0, 0, 0, 0, 0, 0])
const ball = (b: Ball | null): number[] => (b ? [1, b.x, b.y, b.z, b.r, b.alpha] : [0, 0, 0, 0, 0, 0])
const RAY = 9, BALL = 6
const HIS = 0, ITS = HIS + RAY, MID = ITS + RAY, DOME = MID + BALL, WHITE_AT = DOME + BALL, SPARK = WHITE_AT + BALL, SMOKE = SPARK + 6, SPARKS = SMOKE + 6, LENGTH = SPARKS + 7

/** The one shape of the beams layer for a frame: an anchor that carries the state as numbers. A cell pushes it on the draw list. */
export function shapeOf(state: BeamsState): Shape {
  const s = state.spark, k = state.smoke, f = state.sparks
  const v = [...ray(state.his), ...ray(state.its), ...ball(state.ball), ...ball(state.dome), ...ball(state.white), ...(s ? [1, s.x, s.y, s.z, s.r, s.k] : [0, 0, 0, 0, 0, 0]), ...(k ? [1, k.x, k.y, k.z, k.age, k.k] : [0, 0, 0, 0, 0, 0]), ...(f ? [1, f.x, f.y, f.z, f.age, f.k, f.back] : [0, 0, 0, 0, 0, 0, 0])]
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

interface Made { his: Tube; its: Tube; glows: THREE.Mesh[]; puffs: THREE.Mesh[]; flat: THREE.PlaneGeometry; bare: Bare[] }

// THE OLD HEAD, LEFT OUT. The old tube draws its head as a flat white round that faces the lens and is drawn before whatever stands in the beam
// (the first of the bodies of its tongues mesh, seed 300). In the fight a beam always ends IN something, the ball or the machine's hull, and that
// round stood there as a flat white disc with a hard edge (the picture critic's word on bars 47, 51, 52 and 53). Here the tongues are drawn from a
// second geometry of this file's own that shares the old one's corners and carries every seed but the first; the old body is not changed, and its
// tube then ends as its own wall does, softly.
interface Bare { mesh: THREE.Mesh; full: THREE.InstancedBufferGeometry; lean: THREE.InstancedBufferGeometry }
function bareOf(tube: Tube): Bare {
  const mesh = tube.meshes[tube.meshes.length - 1]!
  const full = mesh.geometry as THREE.InstancedBufferGeometry
  const lean = new THREE.InstancedBufferGeometry()
  lean.setAttribute('position', full.getAttribute('position'))
  lean.setAttribute('aT', full.getAttribute('aT'))
  lean.setIndex(full.getIndex())
  lean.setAttribute('aSeed', new THREE.InstancedBufferAttribute(Float32Array.from(full.getAttribute('aSeed').array).slice(1), 1))
  mesh.geometry = lean
  return { mesh, full, lean }
}

// The soft rounds: how many radii of its body each is wide, how strong at its middle, and how fast it falls off (PICKED, first pass).
const GLOW = { ball: [1.9, 2.1, 3.6], white: [1.7, 4, 2], spark: [3.5, 2, 3], dome: [1, 1, 1.3] } as const
// The smoke: how many lumps go round, the life of one in seconds, its grey, which way it drifts on the page (the lens of the last frames looks
// straight down, so a rise over the floor is not seen: the old film let its smoke drift up the page too), how far from the fist it is born and how
// far it drifts, px, its radius from birth to its end, px, and where in its round the first lump is when the beam goes out (PICKED by measure
// against the old film's frame 12833: two small pale lumps, 32 and 43 px up the page from his right fist, 4 px in radius as seen; a soft round is seen at about half its radius).
// SOFT AND GREY (the picture critic's word of 4:14 AM MT, December 4: flat white rounds against 12833's soft grey): a lump is `grey`, at most
// `thick` of the way to hiding what is under it, and falls off from its middle to nothing (`fall`), so it has no rim.
const WISP = { puffs: 4, life: 1.8, grey: 0.6, thick: 0.62, fall: 1.7, way: [-0.55, -0.83], from: 8, drift: 44, r: [8.5, 12], phase: 0.95 } as const
// The sparks of a strike: how many, the life of one in seconds, its speed along the floor, least and most, px a second, how fast it leaves the
// floor, px a second, the fall, px a second a second, and its radius, px (PICKED).
const FLECK = { most: 16, life: 0.5, speed: [200, 560], up: [150, 430], fall: 1100, r: 6 } as const
const HOT: [number, number, number] = [1, 0.62, 0.22]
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
        // A light is white only at its hot middle; its falling glow is in its own colour. Smoke is its grey all through.
        vec3 c = mix(uColour, mix(vec3(1.0), uColour, uBody), smoothstep(0.35, 1.0, a));
        // Light adds itself to the picture (uBody 0); smoke lies over it (uBody 1).
        gl_FragColor = vec4(c * a, min(1.0, a) * uBody);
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
// The smoke over his fist: lumps leave it one after another, drift up the page, widen, stand pale for the middle of their way and thin out: two
// stand at a time. Every lump is a plain function of the seconds since the beam went out; nothing is kept from frame to frame.
function poseSmoke(puffs: THREE.Mesh[], v: readonly number[], i: number): boolean {
  const on = !!v[i] && v[i + 5]! > 0.004
  const age = v[i + 4]!
  puffs.forEach((m, j) => {
    m.visible = on && j < WISP.puffs
    if (!m.visible) return
    const turn = age / WISP.life + WISP.phase - j / WISP.puffs
    const u = turn - Math.floor(turn)
    const seed = hash01(j, 7 + Math.floor(turn))
    const rise = Math.min(1, Math.max(0, (u - 0.3) / 0.2)), fade = Math.min(1, Math.max(0, (1 - u) / 0.14))
    const alpha = Math.min(1, v[i + 5]! * rise * rise * (3 - 2 * rise) * fade)
    m.visible = alpha > 0.004
    if (!m.visible) return
    const far = WISP.from + WISP.drift * u, sway = Math.sin(u * 4 + seed * 6) * 1.5 * u
    m.position.set(v[i + 1]! + WISP.way[0] * far - WISP.way[1] * sway - 960, 540 - (v[i + 2]! + WISP.way[1] * far + WISP.way[0] * sway), v[i + 3]!)
    const un = (m.material as THREE.ShaderMaterial).uniforms
    un.uSize!.value = WISP.r[0] + (WISP.r[1] - WISP.r[0]) * u
    un.uK!.value = alpha * WISP.thick
    un.uFall!.value = WISP.fall
    un.uBody!.value = 1
    ;(un.uColour!.value as THREE.Color).setRGB(WISP.grey, WISP.grey, WISP.grey)
  })
  return on
}
// The sparks of a strike: each is thrown back from the strike, to one side or the other of the beam, leaves the floor and falls, and the next one
// of its place is thrown as it dies. A plain function of the seconds since the strike.
function poseSparks(puffs: THREE.Mesh[], v: readonly number[], i: number): void {
  const on = !!v[i] && v[i + 5]! > 0.004
  const age = v[i + 4]!
  const count = Math.round(FLECK.most * Math.min(1, v[i + 5]!))
  puffs.forEach((m, j) => {
    const late = (j / FLECK.most) * FLECK.life
    m.visible = on && j < count && age >= late
    if (!m.visible) return
    const t = (age - late) % FLECK.life
    const round = Math.floor((age - late) / FLECK.life)
    const u = t / FLECK.life
    const a = hash01(j, round), b = hash01(j + 31, round), c = hash01(j + 67, round)
    const aim = v[i + 6]! + (a - 0.5) * 2.6
    const far = (FLECK.speed[0] + (FLECK.speed[1] - FLECK.speed[0]) * b) * t * (1 - 0.45 * u)
    const z = Math.max(1, v[i + 3]! + (FLECK.up[0] + (FLECK.up[1] - FLECK.up[0]) * c) * t - 0.5 * FLECK.fall * t * t)
    m.position.set(v[i + 1]! + Math.cos(aim) * far - 960, 540 - (v[i + 2]! + Math.sin(aim) * far), z)
    const un = (m.material as THREE.ShaderMaterial).uniforms
    un.uSize!.value = FLECK.r * (0.7 + 0.6 * c)
    un.uK!.value = 1.8 * (1 - u) ** 1.2
    un.uFall!.value = 1.4
    un.uBody!.value = 0
    ;(un.uColour!.value as THREE.Color).setRGB(HOT[0], HOT[1], HOT[2])
  })
}

// The old tube lies flat over the floor at the height of its root. A beam that ends higher or lower than it starts (he in the air from 51.1, the
// beam slanting down into the bores) is the same tube, as long as the whole way, tipped about its root: each of its meshes is turned after the old
// body has posed it; the old body is not changed.
// THE OLD DIVE: on a film frame the old body lets its beam sink from the hands to a third of its width over the floor within its first radii
// (its `uRise`: the old figure fired from the floor). Here the palms and the bores stand high and the beam must run straight between them, so
// after the old body has posed the tube its rise is set to nothing (or to what keeps a low beam clear of the floor).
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
  for (const m of tube.meshes) {
    const rise = (m.material as THREE.ShaderMaterial).uniforms.uRise
    if (rise) rise.value = Math.max(0, r - Math.min(z, v[i + 8]!))
  }
  if (Math.abs(dz) < 0.5 || flat < 1) return
  // About the level line across the beam through its root, by the angle of the slant.
  tipAxis.set(-Math.sin(aim), -Math.cos(aim), 0)
  tip.makeRotationAxis(tipAxis, Math.atan2(dz, flat))
  tip.premultiply(shift.makeTranslation(x - 960, 540 - y, z)).multiply(shift.makeTranslation(960 - x, y - 540, -z))
  for (const m of tube.meshes) m.matrix.premultiply(tip)
}

export const parts: Record<string, PartMaker> = {
  [PART]: {
    key: (s: Shape): string | null => (s.kind === 'anchor' ? PART : ''),
    make(): THREE.Object3D {
      const object = new THREE.Group()
      const flat = new THREE.PlaneGeometry(1, 1)
      const made: Made = { his: makeTube(), its: makeTube(), glows: [soft(TONGUE.over + 8, true), soft(TONGUE.over + 9, false), soft(TONGUE.over + 8.5, true), soft(TONGUE.over + 5, true)], puffs: Array.from({ length: Math.max(WISP.puffs, FLECK.most) }, () => soft(TONGUE.over + 4, true)), flat, bare: [] }
      made.bare.push(bareOf(made.his), bareOf(made.its))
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
      // The old body has just said how many of its tongues are drawn: the same, less its head.
      for (const b of made.bare) b.lean.instanceCount = Math.max(0, b.full.instanceCount - 1)
      poseGlow(made.glows[3]!, v, DOME, GLOW.dome, COLD)
      poseGlow(made.glows[0]!, v, MID, GLOW.ball, COLD)
      poseGlow(made.glows[1]!, v, WHITE_AT, GLOW.white, WHITE)
      poseGlow(made.glows[2]!, v, SPARK, GLOW.spark, COLD)
      // The lumps are the smoke's when there is smoke; else they are the sparks of the strike.
      if (!poseSmoke(made.puffs, v, SMOKE)) poseSparks(made.puffs, v, SPARKS)
      // The light of the layer: the beams and the ball are the light of the finish. Five lamps at most. A beam drawn narrow (low power) lights
      // no less than six tenths of a whole one.
      if (v[MID] && v[MID + 5]! > 0.004) ctx.light({ x: v[MID + 1]!, y: v[MID + 2]!, z: v[MID + 3]! + 6, colour: WHITE, power: 3 * Math.min(1, v[MID + 5]!), reach: 1100, shadow: true })
      if (v[HIS]) ctx.light({ x: v[HIS + 1]! + (v[HIS + 4]! - v[HIS + 1]!) * 0.12, y: v[HIS + 2]! + (v[HIS + 5]! - v[HIS + 2]!) * 0.12, z: v[HIS + 3]! + (v[HIS + 8]! - v[HIS + 3]!) * 0.12 + 6, colour: COLD, power: 1.1 * Math.max(0.6, v[HIS + 6]!), reach: 620 })
      // Alone (the machine's beam swallowed), his beam lights what it strikes: a lamp a little before its end, over the floor it runs along.
      if (v[HIS] && !v[ITS]) {
        const dx = v[HIS + 4]! - v[HIS + 1]!, dy = v[HIS + 5]! - v[HIS + 2]!, dz = v[HIS + 8]! - v[HIS + 3]!
        const k = Math.max(0.5, 1 - 200 / Math.max(1, Math.hypot(dx, dy, dz)))
        ctx.light({ x: v[HIS + 1]! + dx * k, y: v[HIS + 2]! + dy * k, z: v[HIS + 3]! + dz * k + 30, colour: COLD, power: 2.4, reach: 900 })
        // A long beam (bars 52 and 53) also lights what it passes: a lamp at its middle, low over the floor it runs along.
        if (Math.hypot(dx, dy, dz) > 600) ctx.light({ x: v[HIS + 1]! + dx * 0.5, y: v[HIS + 2]! + dy * 0.5, z: v[HIS + 3]! + dz * 0.5 + 20, colour: COLD, power: 2, reach: 800 })
      }
      if (v[ITS]) ctx.light({ x: v[ITS + 1]! + (v[ITS + 4]! - v[ITS + 1]!) * 0.12, y: v[ITS + 2]! + (v[ITS + 5]! - v[ITS + 2]!) * 0.12, z: v[ITS + 3]! + (v[ITS + 8]! - v[ITS + 3]!) * 0.12 + 6, colour: WHITE, power: 1.1 * Math.max(0.6, v[ITS + 6]!), reach: 620 })
      if (v[WHITE_AT] && v[WHITE_AT + 5]! > 0.004) ctx.light({ x: v[WHITE_AT + 1]!, y: v[WHITE_AT + 2]!, z: v[WHITE_AT + 3]! + 6, colour: WHITE, power: 4.5 * Math.min(1, v[WHITE_AT + 5]!), reach: 2200, shadow: true })
      // The light between his hands lights him and the floor the more the wider it has grown (2.4 strong and 600 px far at 40 px of radius).
      if (v[SPARK] && !v[HIS]) ctx.light({ x: v[SPARK + 1]!, y: v[SPARK + 2]!, z: v[SPARK + 3]! + 6, colour: COLD, power: 0.06 * v[SPARK + 4]! * v[SPARK + 5]!, reach: 240 + 9 * v[SPARK + 4]! })
    },
    drop(o: THREE.Object3D): void {
      const made = o.userData.made as Made | undefined
      if (!made) return
      made.his.dispose()
      made.its.dispose()
      made.flat.dispose()
      // The old body disposes the geometry it made; the mesh is given it back first.
      for (const b of made.bare) { b.mesh.geometry = b.full; b.lean.dispose() }
      for (const m of [...made.glows, ...made.puffs]) (m.material as THREE.Material).dispose()
    }
  }
}
