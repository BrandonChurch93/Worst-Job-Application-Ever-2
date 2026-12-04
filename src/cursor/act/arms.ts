import * as THREE from 'three'
import { config } from '../../config'
import { studio } from '../../post/studio'
import { grainNormalMap } from '../../shell/materials'
import type { ArmsLook, ArmsModel } from '../contract'

// Sizes in page pixels. The arm is a rubber hose 7% of the body's height thick, the hand a fifth of it long.
// A hose is `rest` long and never shorter. A hand nearer than that leaves the rest as slack: the hose leaves the body outward (`out`), bows round in one loop and comes to the hand along the line of its reach (`into`). A hand further away stretches it: it is still `taut` longer than the straight line, so it keeps a curve, and it thins by `thin` at full strain and by the root of its stretch. `most` is the longest a short reach may be for its length, so a hand that is still growing out does not throw a loop. An open hand that pushes bends back at the wrist by `wrist`; an open hand that hangs lets its fingers fall by `droop`.
const H = config.cursor.heightPxAt1080
export const ARM = { radius: H * 0.04, rest: 43, taut: 1.15, most: 2.1, out: 0.16, into: 0.3, ease: 0.45, thin: 0.12, along: 34, round: 12, seat: [5, 8], grainPx: 64, wrist: 2.5, droop: 0.6, low: 0.15, rise: 0.55, thick: 1.3, taper: 0.4, cuff: [1.3, 1.62, 1.62, 1.2] }
export const HAND = { palm: [4.5, 4, 2.3], palmY: 3.6, finger: 1.42, joint: 2.9, joints: 10, curl: 0.5, knuckle: 0.65 }
// A hand that holds a sheet by its side edge: the arm leaves the shoulder outward and back (`side`, `back`), bends at an elbow and comes to the edge from outside the sheet (`into`). The two arms are not a pair: `lead` and `hand` set how far each elbow stands off at its shoulder end and at its hand end, first the left arm, then the right.
const ELBOW = { lead: [0.8, 0.7], back: [0.4, 0.1], hand: [0.55, 1], side: 0.6, into: 0.3, least: 0.22 }
// The same hand: the palm stands outside the edge, the fingers go down behind the sheet and the thumb lies on its face.
// An open hand: the two arms hang and reach each in its own way, the left with the wider bow. An open hand that reaches past the far side of the body goes over the white face: the arm swings `swing` out round the body's edge, is `clear` over the face by `up` of its length and stays there.
const OPEN = { lead: [1.1, 0.72], ease: [0.3, 0.62], swing: 9, clear: 1.5, up: 0.17, root: 8.5, turn: 0.24 }
// An arm with a set elbow: the hose runs from the shoulder to the elbow and from there to the wrist, two straight runs, and turns the corner within `round` hose radii of the elbow on each run, and within no more than `most` of the shorter run.
const JOINT = { round: 2, most: 0.45 }
const WRAP = { low: 0.76, rise: 0.22, dive: 1.05, tip: 0.5, under: -1.4, thumb: [1.7, 5.2, 2.1], turn: 0.3, flat: 0.12 }

export interface Arms extends ArmsModel {
  // How far the arms have grown, 0 to 1 and a little over: the hands swell with it. `each`: each arm's own share of it.
  grown: number
  each?: [number, number] | null
  // How thick the hoses are and how large the hands, as a share of the approved arms: 1 everywhere but on the standing figure.
  bulk: number
  glove: number
  // How much further a gripping hand closes, 0 to 1: 0 is the approved grip, 1 a fist with the fingers folded under.
  clench: number
  // A hand set by more than its arm: which way its fingers point and which way its back faces (unit vectors in the shoulders' space), by what share, and how far the fingers are spread and bent to a claw. Null everywhere but in the standing figure's two-handed hold.
  turned: [Turned | null, Turned | null]
  // 0 to 1: the slack is pulled out of both hoses, so each runs straight from its shoulder to its wrist, over the body if the wrist is on its far side. 0 everywhere but on the standing figure's thrust.
  taut: number
  // 0 to 1: both hoses start behind the body and come out at its edge, and one whose hand is on the far side of the body runs behind it. 0 everywhere but on the film's charge.
  behind?: number
  // How thick the fingers are, as a share of their own. 1 everywhere but on the film's charge.
  slim?: number
  // The film's own numbers for a held hand, in place of HOLD's. Left out or null everywhere but in the film.
  cup?: { fan: number; thumb: number; root: number; tip: number; in: number; size: number; long: number; thin: number; taper?: number; stub?: readonly [number, number] } | null
  // For each arm, which way its elbow goes, in the shoulders' space. The length of each, 0 to 1, is how far it takes the place of the bow away from the other arm. Left out or null: the bow as it always was.
  bend?: readonly [readonly [number, number], readonly [number, number]] | null
  // The film's fist, 0 or 1: a gripping hand that is clenched is one soft mass with four finger rolls and the thumb laid across them. Left out or 0 everywhere but in the film.
  fist?: number
  // How far the more closed of the two hands is that fist, 0 to 1, as last drawn.
  shut?: number
  // For each arm, a set elbow: a point in the shoulders' space. An arm that has one runs from its shoulder to that point and from there to its wrist, two straight runs with a rounded corner, as long as that path is: it has no slack, and `bend` and `taut` are not read for it. Left out or null: the hose as it always was.
  elbow?: readonly [readonly [number, number, number] | null, readonly [number, number, number] | null] | null
  // The height of the body's top face, in the same space as the shoulders.
  over: number
  // From the first shoulder to the second, a unit vector in the plane of the page: each hose bows away from the other.
  axis: [number, number]
  // For each hand that holds a sheet by its side edge, the unit vector from that edge into the sheet. Null for a hand that holds nothing.
  inward: [[number, number] | null, [number, number] | null]
}

// Where a hose leaves the body its near wall is drawn at the depth of its far wall, in depth alone and not on the screen: the body covers the end of a round hose as it covers a hose that began inside it. The hose sits so for the first `seat[0]` radii of its length and not at all from `seat[1]`. Each point carries the hose's direction there and how deep it sits. A hose bent tighter than it is thick folds, and pieces of its far wall turn their faces to the eye there: a piece whose normal stands more than 130 degrees off its face is not drawn.
export function seat<T extends THREE.Material>(material: T): T {
  const lit = material.onBeforeCompile
  const key = material.customProgramCacheKey
  material.onBeforeCompile = (shader, renderer) => {
    lit.call(material, shader, renderer)
    shader.fragmentShader = shader.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
if ( dot( normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) ), vNormal ) < -0.65 * length( vNormal ) ) discard;`)
    shader.vertexShader = 'attribute vec4 aSeat;\n' + shader.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
if ( aSeat.w > 0.0 ) {
\tvec3 seatAway = isOrthographic ? vec3( 0.0, 0.0, -1.0 ) : normalize( mvPosition.xyz );
\tfloat seatAlong = dot( normalize( normalMatrix * aSeat.xyz ), seatAway );
\tfloat seatDeep = 2.0 * aSeat.w * max( 0.0, -dot( normalize( normalMatrix * normal ), seatAway ) ) / max( 1.0 - seatAlong * seatAlong, 0.15 ) * length( modelMatrix[ 0 ].xyz );
\tvec4 seatAt = projectionMatrix * vec4( mvPosition.xyz + seatAway * seatDeep, 1.0 );
\tgl_Position.z = seatAt.z / seatAt.w * gl_Position.w;
}`)
  }
  material.customProgramCacheKey = () => key.call(material) + '-seat'
  return material
}

// A piece of rubber that is no hose has no seat.
export function unseated<T extends THREE.BufferGeometry>(shape: T): T {
  shape.setAttribute('aSeat', new THREE.BufferAttribute(new Float32Array(shape.getAttribute('position').count * 4), 4))
  return shape
}

let shared: { grain: THREE.DataTexture; palm: THREE.BufferGeometry; joint: THREE.BufferGeometry } | null = null

// Near black rubber with no coat over it: the grained rubber itself gives one wide soft sheen along the lit side of a hose, and no line and no points of light. Each pair of arms has a rubber of its own, made when the pair is made. Pieces of one render order are drawn in the order their materials were made, so one rubber for every pair would be drawn before or after a body by which frame first asked for arms.
function rubberOf(grain: THREE.DataTexture): THREE.MeshPhysicalMaterial {
  return seat(
    studio(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color().setHex(0x080808, THREE.SRGBColorSpace),
        roughness: 0.48,
        metalness: 0,
        normalMap: grain,
        normalScale: new THREE.Vector2(0.07, 0.07),
        specularIntensity: 0.45
      })
    )
  )
}

let round: Float32Array | null = null
let narrowed = 1

function narrow(to: number): void {
  if (to === narrowed || !shared) return
  const at = shared.joint.getAttribute('position') as THREE.BufferAttribute
  round ??= (at.array as Float32Array).slice()
  for (let i = 0; i < at.count; i++) {
    const k = 1 - (1 - to) * Math.min(1, Math.max(0, round[i * 3 + 1]! / HAND.joint))
    at.setXYZ(i, round[i * 3]! * k, round[i * 3 + 1]!, round[i * 3 + 2]! * k)
  }
  at.needsUpdate = true
  narrowed = to
}

// The film's fist, after the approved fists of the power-up: small, four finger ridges in a row, the thumb across them, a ringed cuff. `square`: how square the palm becomes (the power of the rounded block). `deep`, `sinks`: how much deeper the block is than the open palm and how far it sinks to the side the fingers fold to. `front`, `high`: where every finger leaves the block, so the knuckles are one straight row. `row`: how wide the row of four is, as a share of the open glove's. `wide`: how much thicker the folded fingers are. `thumb`: where the thumb starts on its own side, to lie across the folded fingers, how far its tip bends, how much thicker it is, how much shorter, and how far it slants toward the knuckles, radians. `size`: how much larger the fist is than the open hand. `cuff`: the share of its flare the glove's cuff keeps, so that it is a thin ring barely wider than the arm. `roll`: how far the fist is rolled about its own arm, radians, so the lens sees the folded fingers and the thumb across them and not the back of the hand.
const FISTED = { square: 2.8, deep: 1.2, sinks: -0.35, front: 6.1, high: 0.3, row: 0.75, wide: 1.22, thumb: [3.7, 3.7, -3.2, -0.55, 1.1, 0.95, 0.3], size: 1, cuff: 0.75, roll: Math.PI }
let ball: { at: Float32Array; to: Float32Array; n: Float32Array; m: Float32Array } | null = null
let squared = 0

function square(to: number): void {
  if (to === squared || !shared) return
  const at = shared.palm.getAttribute('position') as THREE.BufferAttribute
  const nor = shared.palm.getAttribute('normal') as THREE.BufferAttribute
  if (!ball) {
    const a = (at.array as Float32Array).slice()
    const n = (nor.array as Float32Array).slice()
    const b = new Float32Array(a.length)
    const m = new Float32Array(a.length)
    const r = HAND.palm
    for (let i = 0; i < at.count; i++) {
      const u = [a[i * 3]! / r[0]!, a[i * 3 + 1]! / r[1]!, a[i * 3 + 2]! / r[2]!]
      const l = Math.pow(Math.pow(Math.abs(u[0]!), FISTED.square) + Math.pow(Math.abs(u[1]!), FISTED.square) + Math.pow(Math.abs(u[2]!), FISTED.square), 1 / FISTED.square) || 1
      for (let c = 0; c < 3; c++) {
        b[i * 3 + c] = (u[c]! / l) * r[c]!
        m[i * 3 + c] = (Math.sign(u[c]!) * Math.pow(Math.abs(u[c]! / l), FISTED.square - 1)) / r[c]!
      }
      const k = Math.hypot(m[i * 3]!, m[i * 3 + 1]!, m[i * 3 + 2]!) || 1
      for (let c = 0; c < 3; c++) m[i * 3 + c] = m[i * 3 + c]! / k
    }
    ball = { at: a, to: b, n, m }
  }
  for (let i = 0; i < at.count * 3; i++) {
    ;(at.array as Float32Array)[i] = ball.at[i]! + (ball.to[i]! - ball.at[i]!) * to
    ;(nor.array as Float32Array)[i] = ball.n[i]! + (ball.m[i]! - ball.n[i]!) * to
  }
  at.needsUpdate = true
  nor.needsUpdate = true
  squared = to
}

function parts() {
  if (shared) return shared
  const grain = grainNormalMap(ARM.grainPx, config.seed + 7, 1.6)
  grain.repeat.set(2, 5)
  const palm = unseated(new THREE.SphereGeometry(1, 20, 14).scale(HAND.palm[0]!, HAND.palm[1]!, HAND.palm[2]!))
  const joint = unseated(new THREE.CapsuleGeometry(HAND.finger, HAND.joint, 4, 10).translate(0, HAND.joint / 2, 0))
  shared = { grain, palm, joint }
  return shared
}

export interface Turned { along: [number, number, number]; back: [number, number, number]; share: number; claw: number; hold?: number }
// A turned hand is an open glove: a flatter palm and four fingers about as long as the palm is wide, side by side in a small fan, the thumb out to the side. `claw` curls them, and the whole hand is `size` larger. The fourth finger is nothing on a hand that is not turned.
const GLOVE = { size: 1.25, palm: [1.28, 1.12, 0.62], thin: 1, curl: 0.45, tip: 0.55, thumb: 0.4, thumbAt: [5.6, 2], thumbOut: -0.95, thumbLong: 1.1 }

// The two-handed hold of the standing figure, as looked up. For each number, first the charge at the hip (`hold` 0), then the fire (`hold` 1): how much of the glove's fan the four fingers keep, how much of it the thumb keeps, how much further the fingers bend at the root, at the tip, and the thumb, radians, and then how much larger the whole hand is, how much longer its fingers and how much thinner. At the charge the fingers lie close together and bend as if round a ball. At the fire each hand is a claw: larger, its fingers long, a little apart, bent forward over the beam at the root and hooked at the tip, so that from behind the two hands are two claws one above the other and not a wall of fingers. A turned hand that is given no `hold` is the glove as it was.
export const HOLD = { fan: [0, 0.35], thumb: [0.45, 0.7], root: [0.3, 0.65], tip: [0.45, 0.35], in: [0.35, 0.3], size: [1, 1.3], long: [1, 1.35], thin: [1, 0.85] }

interface Finger { base: THREE.Object3D; tip: THREE.Object3D; x: number; y: number; open: number; shut: number; long: number; thumb: boolean; gx: number; gy: number; fan: number; glong: number; extra: boolean }

const RING = ARM.round + 1
// One ring more than the hose is long: the hand end is shut, so no ground shows through the cuff.
const RINGS = ARM.along + 2

// One arm: a tube written into the shared tube of the pair, and a hand whose pieces are instances of three shared shapes.
class Limb {
  readonly hand = new THREE.Group()
  private palm = new THREE.Object3D()
  private fingers: Finger[] = []
  private c = new THREE.Vector3()
  private e = new THREE.Vector3()
  private lift = 0
  private wrap = 0
  private cross = 0
  private top = 0
  private sx = 0
  private ox = 0
  private oy = 0
  private sy = 0
  private lx = 0
  private ly = 0
  private ax = 0
  private ay = 0
  private p = new THREE.Vector3()
  private t = new THREE.Vector3()
  private f = new THREE.Vector3()
  private n1 = new THREE.Vector3()
  private n2 = new THREE.Vector3()
  private basis = new THREE.Matrix4()
  private q = new THREE.Quaternion()
  private knee: THREE.Vector3 | null = null
  private k0 = new THREE.Vector3()
  private k1 = new THREE.Vector3()
  private k2 = new THREE.Vector3()
  private run: [number, number, number] = [0, 0, 0]
  elbow: readonly [number, number, number] | null = null

  constructor(private side: number, private slot: number) {
    this.palm.position.set(0, HAND.palmY, 0)
    this.hand.add(this.palm)
    const lay: [number, number, number, number, number, boolean][] = [
      [-3, 6.2, 0.2, 0.14, 1, false], [0, 6.9, 0, 0, 1.1, false], [3, 6.2, -0.2, -0.14, 1, false], [3.7, 2.6, -1, -0.6, 0.8, true], [1.4, 7.1, 0, 0, 1, false]
    ]
    const glove: [number, number, number, number][] = [[-4.2, 6.4, 0.22, 1.12], [-1.4, 7.1, 0.07, 1.3], [4.2, 6.3, -0.22, 1.05], [GLOVE.thumbAt[0]!, GLOVE.thumbAt[1]!, GLOVE.thumbOut, GLOVE.thumbLong], [1.4, 7.1, -0.07, 1.25]]
    for (const [k, [x, y, open, shut, long, thumb]] of lay.entries()) {
      const [gx, gy, fan, glong] = glove[k]!
      const base = new THREE.Object3D()
      base.rotation.order = 'ZXY'
      base.scale.set(k === 4 ? 0 : 1, k === 4 ? 0 : long, k === 4 ? 0 : 1)
      const tip = new THREE.Object3D()
      tip.position.set(0, HAND.joint, 0)
      tip.scale.set(0.92, 0.9, 0.92)
      base.add(tip)
      this.hand.add(base)
      this.fingers.push({ base, tip, x: x * side, y, open: open * side, shut: shut * side, long, thumb, gx: gx * side, gy, fan: fan * side, glong, extra: k === 4 })
    }
  }

  private at(out: THREE.Vector3, u: number, from: THREE.Vector3, to: THREE.Vector3): void {
    if (this.knee) {
      const [first, corner, last] = this.run
      const s = u * (first + corner + last)
      if (s <= first) out.lerpVectors(from, this.k1, first > 0 ? s / first : 0)
      else if (s >= first + corner) out.lerpVectors(this.k2, to, last > 0 ? Math.min(1, (s - first - corner) / last) : 1)
      else {
        const w = (s - first) / corner
        const m = 1 - w
        out.set(m * m * this.k1.x + 2 * m * w * this.knee.x + w * w * this.k2.x, m * m * this.k1.y + 2 * m * w * this.knee.y + w * w * this.k2.y, m * m * this.k1.z + 2 * m * w * this.knee.z + w * w * this.k2.z)
      }
      return
    }
    const v = 1 - u
    const a = v * v * v
    const b = 3 * v * v * u
    const c = 3 * v * u * u
    const d = u * u * u
    const w = Math.min(1, Math.max(0, (u - ARM.low) / ARM.rise))
    const z = from.z + (to.z - from.z) * u + this.lift * 4 * u * v
    let high = from.z + (z - from.z) * w * w * (3 - 2 * w)
    if (this.cross > 0) {
      const r = Math.min(1, u / OPEN.up)
      const f = Math.min(1, Math.max(0, (u - 0.72) / 0.28))
      const over = from.z + (this.top - from.z) * r * r * (3 - 2 * r)
      high += (over + (to.z - this.top) * f * f * (3 - 2 * f) - high) * this.cross
    }
    if (this.wrap > 0) {
      const f = Math.min(1, Math.max(0, (u - WRAP.low) / WRAP.rise))
      high += (from.z + (to.z - from.z) * f * f * (3 - 2 * f) - high) * this.wrap
    }
    const off = u < OPEN.turn ? OPEN.root * this.cross * Math.sin((Math.PI * u) / OPEN.turn) : 0
    out.set(a * from.x + b * this.c.x + c * this.e.x + d * to.x + this.side * this.ox * off, a * from.y + b * this.c.y + c * this.e.y + d * to.y + this.side * this.oy * off, high)
  }

  private bow(from: THREE.Vector3, to: THREE.Vector3, ex: number, ey: number, px: number, py: number, d: number, h: number): number {
    const g = this.wrap
    const lead = h * ELBOW.lead[this.slot]!
    const hand = h * ELBOW.hand[this.slot]! + ELBOW.least * d
    const o = h * OPEN.lead[this.slot]!
    const ease = OPEN.ease[this.slot]!
    this.c.set(from.x + (px * o - ex * ARM.out * o + this.sx) * (1 - g) + this.lx * lead * g, from.y + (py * o - ey * ARM.out * o + this.sy) * (1 - g) + this.ly * lead * g, 0)
    this.e.set(to.x + (px * o * ease - ex * ARM.into * d) * (1 - g) + this.ax * hand * g, to.y + (py * o * ease - ey * ARM.into * d) * (1 - g) + this.ay * hand * g, 0)
    let length = 0
    let x0 = from.x
    let y0 = from.y
    let z0 = from.z
    for (let i = 1; i <= 16; i++) {
      this.at(this.p, i / 16, from, to)
      length += Math.hypot(this.p.x - x0, this.p.y - y0, this.p.z - z0)
      x0 = this.p.x
      y0 = this.p.y
      z0 = this.p.z
    }
    return length
  }

  pose(d3: Draw, from: THREE.Vector3, to: THREE.Vector3, grip: number, strain: number, grown: number, axis: [number, number], inward: [number, number] | null, over: number, bulk = 1, glove = 1, clench = 0, turned: Turned | null = null, taut = 0, bend: readonly [number, number] | null = null, behind = 0, slim = 1, cup: Arms['cup'] = null, fist = 0): number {
    const elbow = this.elbow
    const dx = to.x - from.x
    const dy = to.y - from.y
    const across = elbow ? 0 : Math.min(1, Math.max(0, (-this.side * (dx * axis[0] + dy * axis[1]) - 6) / 10)) * (1 - taut)
    this.knee = null
    if (behind > 0) {
      from = this.f.copy(from)
      from.z += (-(ARM.radius * ARM.thick * bulk + OPEN.clear) - from.z) * behind
    }
    const d = Math.max(1e-3, Math.hypot(dx, dy, to.z - from.z))
    const flat = Math.max(1e-3, Math.hypot(dx, dy))
    const ex = dx / flat
    const ey = dy / flat
    const slack = Math.min(d * ARM.most, Math.max(ARM.rest * Math.min(1, Math.max(0.2, grown)), d * ARM.taut))
    let length = slack + (d * 1.002 - slack) * taut
    if (elbow) {
      const knee = this.k0.set(elbow[0], elbow[1], elbow[2])
      const upper = Math.max(1e-3, knee.distanceTo(from))
      const fore = Math.max(1e-3, knee.distanceTo(to))
      const back = Math.min(JOINT.round * ARM.radius * ARM.thick * bulk, JOINT.most * Math.min(upper, fore))
      this.k1.lerpVectors(knee, from, back / upper)
      this.k2.lerpVectors(knee, to, back / fore)
      this.run = [upper - back, back + this.k1.distanceTo(this.k2) / 2, fore - back]
      length = this.run[0] + this.run[1] + this.run[2]
    }
    let px = -ey
    let py = ex
    const own = bend ? Math.min(1, Math.hypot(bend[0], bend[1])) : 0
    const want = bend ? ((px * axis[0] + py * axis[1]) * this.side * 0.857 + py * 0.514) * (1 - own) + px * bend[0] + py * bend[1] : (px * axis[0] + py * axis[1]) * this.side * 0.857 + py * 0.514
    if (want < 0) {
      px = -px
      py = -py
    }
    // An arm whose hand is on the far side of the body goes under it and comes out at the far edge: no arm lies over the white face.
    this.wrap = inward ? grip : 0
    this.cross = across * (1 - grip * (1 - behind))
    this.top = Math.max(to.z, over + ARM.radius * ARM.thick + OPEN.clear)
    if (behind > 0) this.top += (from.z - this.top) * behind
    this.ox = axis[0]
    this.oy = axis[1]
    this.sx = this.side * axis[0] * OPEN.swing * this.cross
    this.sy = this.side * axis[1] * OPEN.swing * this.cross
    if (inward) {
      this.lx = this.side * axis[0] * ELBOW.side - ex * ELBOW.back[this.slot]!
      this.ly = this.side * axis[1] * ELBOW.side - ey * ELBOW.back[this.slot]!
      const ix = -inward[0] - ex * ELBOW.into
      const iy = -inward[1] - ey * ELBOW.into
      const il = Math.hypot(ix, iy) || 1
      this.ax = ix / il
      this.ay = iy / il
    }
    this.lift = 0
    if (elbow) this.knee = this.k0
    else {
      let lo = 0
      let hi = length
      for (let i = 0; i < 14; i++) {
        const mid = (lo + hi) / 2
        if (this.bow(from, to, ex, ey, px, py, flat, mid) < length) lo = mid
        else hi = mid
      }
      const h = lo * (Math.min(1, Math.abs(want) * 3) * (1 - this.wrap) + this.wrap)
      this.bow(from, to, ex, ey, px, py, flat, h)
      this.lift = (1 + h * 0.1) * (1 - across)
    }
    const thin = Math.pow(Math.min(1, ARM.rest / length), 0.2) * (1 - ARM.thin * strain)
    const shut = fist * (1 - (turned ? Math.min(1, Math.max(0, turned.share)) : 0)) * (1 - this.wrap) * clench * grip * grip * (3 - 2 * grip)
    const pos = d3.position.array as Float32Array
    const nor = d3.normal.array as Float32Array
    const sunk = d3.seat.array as Float32Array
    const full = ARM.radius * ARM.thick * bulk
    let k = this.slot * RINGS * RING * 3
    for (let i = 0; i < RINGS; i++) {
      const u = Math.min(i, ARM.along) / ARM.along
      this.at(this.t, Math.min(1, u + 0.015), from, to)
      this.at(this.p, Math.max(0, u - 0.015), from, to)
      this.t.sub(this.p).normalize()
      this.at(this.p, u, from, to)
      this.n1.set(this.t.y, -this.t.x, 0)
      if (this.n1.lengthSq() < 1e-6) this.n1.set(1, 0, 0)
      this.n1.normalize()
      this.n2.crossVectors(this.n1, this.t)
      // The shoulder end is closed to a round nose: an arm that starts on the body's face must not show an open tube.
      const nose = i === 0 ? 0.04 : i === 1 ? 0.6 : i === 2 ? 0.9 : 1
      const cuff = i > ARM.along ? 0.04 : ARM.cuff[i - ARM.along + ARM.cuff.length - 1] ?? 1
      const r = ARM.radius * thin * (ARM.thick - ARM.taper * u) * (0.35 + 0.65 * Math.min(1, grown)) * nose * cuff * bulk * (cuff > 1 ? (1 + (cuff - 1) * (1 + (FISTED.cuff - 1) * shut)) / cuff : 1)
      const gone = Math.min(1, Math.max(0, (u * length / full - ARM.seat[0]) / (ARM.seat[1] - ARM.seat[0])))
      const deep = (r / nose) * (1 - gone * gone * (3 - 2 * gone))
      for (let j = 0; j <= ARM.round; j++) {
        const w = (j / ARM.round) * Math.PI * 2
        const cx = Math.cos(w)
        const sx = Math.sin(w)
        const nx = this.n1.x * cx + this.n2.x * sx
        const ny = this.n1.y * cx + this.n2.y * sx
        const nz = this.n1.z * cx + this.n2.z * sx
        pos[k] = this.p.x + nx * r
        pos[k + 1] = this.p.y + ny * r
        pos[k + 2] = this.p.z + nz * r
        nor[k] = nx
        nor[k + 1] = ny
        nor[k + 2] = nz
        const q = (k / 3) * 4
        sunk[q] = this.t.x
        sunk[q + 1] = this.t.y
        sunk[q + 2] = this.t.z
        sunk[q + 3] = deep
        k += 3
      }
    }
    this.at(this.t, 1, from, to)
    this.at(this.p, 0.9, from, to)
    this.t.sub(this.p)
    this.t.z *= 0.5
    this.t.normalize()
    const open = 1 - grip
    const hang = open * (1 - strain) * ARM.droop * Math.max(0, -this.t.y)
    const back = Math.min(1, open * strain * ARM.wrist)
    if (hang > 0 || back > 0) {
      const flatT = Math.hypot(this.t.x, this.t.y) || 1
      let a = Math.atan2(this.t.y, this.t.x)
      const turn = (goal: number, share: number): void => {
        let by = goal - a
        while (by > Math.PI) by -= Math.PI * 2
        while (by < -Math.PI) by += Math.PI * 2
        a += by * share
      }
      turn(-Math.PI / 2, hang)
      turn(Math.PI / 2, back)
      this.t.set(Math.cos(a) * flatT, Math.sin(a) * flatT, this.t.z).normalize()
    }
    this.n1.set(this.t.y, -this.t.x, 0)
    if (this.n1.lengthSq() < 1e-6) this.n1.set(1, 0, 0)
    this.n1.normalize()
    this.n2.crossVectors(this.n1, this.t)
    this.basis.makeBasis(this.n1, this.t, this.n2)
    this.hand.quaternion.setFromRotationMatrix(this.basis)
    const claw = turned ? turned.claw * turned.share : 0
    if (turned && turned.share > 0) {
      this.t.set(turned.along[0], turned.along[1], turned.along[2]).normalize()
      this.n2.set(turned.back[0], turned.back[1], turned.back[2])
      this.n1.crossVectors(this.t, this.n2).normalize()
      this.n2.crossVectors(this.n1, this.t)
      this.basis.makeBasis(this.n1, this.t, this.n2)
      this.hand.quaternion.slerp(this.q.setFromRotationMatrix(this.basis), Math.min(1, turned.share))
    }
    if (shut > 0) this.hand.quaternion.multiply(this.q.setFromAxisAngle(UP, FISTED.roll * shut * this.side))
    this.hand.position.copy(to)
    const g = turned ? Math.min(1, Math.max(0, turned.share)) : 0
    const size = (0.25 + 0.75 * Math.min(1.15, Math.max(0, grown))) * HAND_SCALE * (1 + FIST * grip) * glove
    const held = turned && turned.hold !== undefined ? g : 0
    const fired = Math.min(1, Math.max(0, turned?.hold ?? 0))
    const taper = 1 + ((cup?.taper ?? 1) - 1) * held
    const stub = cup?.stub ?? null
    narrow(taper)
    const of = (key: keyof typeof HOLD): number => (cup ? cup[key] : HOLD[key][0]! + (HOLD[key][1]! - HOLD[key][0]!) * fired)
    this.hand.scale.setScalar(size * (1 + (GLOVE.size - 1) * g) * (1 + (of('size') - 1) * held) * (1 + (FISTED.size - 1) * shut))
    const fan = 1 + (of('fan') - 1) * held
    const thumbFan = 1 + (of('thumb') - 1) * held
    const w = this.wrap
    const v = 1 - w
    this.palm.scale.set(1 + (GLOVE.palm[0]! - 1) * g, 1 + (GLOVE.palm[1]! - 1) * g, (1 + (GLOVE.palm[2]! - 1) * g) * (1 + (FISTED.deep - 1) * shut))
    this.palm.position.z = FISTED.sinks * shut
    const mid = (a: number, b: number): number => a + (b - a) * shut
    for (const f of this.fingers) {
      const splay = f.open + (f.shut - f.open) * grip
      const wide = (1 + (GLOVE.thin - 1) * g) * (f.extra ? Math.max(g, shut) : 1) * (1 + (of('thin') - 1) * held) * slim
      const fat = f.thumb && stub ? 1 + (stub[0] - 1) * held : 1
      const short = f.thumb && stub ? 1 + (stub[1] - 1) * held : 1
      const thick = 1 + ((f.thumb ? FISTED.thumb[4]! : FISTED.wide) - 1) * shut
      f.base.scale.set(wide * fat * thick, (f.long + (f.glong - f.long) * g) * (f.extra ? Math.max(g, shut) : 1) * (1 + (of('long') - 1) * held) * short * (f.thumb ? 1 + (FISTED.thumb[5]! - 1) * shut : 1), wide * fat * thick)
      f.tip.scale.set(0.92 * taper, 0.9, 0.92 * taper)
      const x = f.x + (f.gx - f.x) * g
      const y = f.y + (f.gy - f.y) * g
      if (f.thumb) {
        const out = splay * v + WRAP.turn * this.side * w
        f.base.position.set(x * v + WRAP.thumb[0]! * this.side * w, y * v + WRAP.thumb[1]! * w, -0.4 * grip * v + WRAP.thumb[2]! * w)
        f.base.rotation.set(-0.9 * grip * v - WRAP.flat * w - GLOVE.thumb * claw - of('in') * held, -0.5 * grip * this.side * v, out + (f.fan * thumbFan - out) * g)
        f.tip.rotation.x = (-0.9 * grip - 0.1) * v - WRAP.flat * w - GLOVE.thumb * claw - of('in') * held
        if (shut > 0) {
          f.base.position.set(mid(f.base.position.x, FISTED.thumb[0]! * this.side), mid(f.base.position.y, FISTED.thumb[1]!), mid(f.base.position.z, FISTED.thumb[2]!))
          f.base.rotation.set(mid(f.base.rotation.x, 0), mid(f.base.rotation.y, 0), mid(f.base.rotation.z, this.side * (Math.PI / 2 - FISTED.thumb[6]!)))
          f.tip.rotation.x = mid(f.tip.rotation.x, FISTED.thumb[3]!)
        }
      } else {
        const out = splay * (1 - 0.6 * clench * grip)
        f.base.position.set(x, y, WRAP.under * w)
        f.base.rotation.set((-(HAND.curl + 1.15 * clench) * grip - 0.14) * v - WRAP.dive * w - GLOVE.curl * claw - of('root') * held, 0, out + (f.fan * fan - out) * g)
        f.tip.rotation.x = (-(HAND.knuckle + 1.1 * clench) * grip - 0.22) * v - WRAP.tip * w - GLOVE.tip * claw - of('tip') * held
        if (shut > 0) {
          f.base.position.set(mid(x, f.gx * FISTED.row), mid(y, FISTED.front), mid(f.base.position.z, FISTED.high))
          f.base.rotation.set(mid(f.base.rotation.x, -Math.PI / 2), 0, mid(f.base.rotation.z, 0))
          f.tip.rotation.x = mid(f.tip.rotation.x, -Math.PI / 2)
        }
      }
    }
    this.hand.updateMatrixWorld(true)
    d3.palms.setMatrixAt(this.slot, this.palm.matrixWorld)
    this.fingers.forEach((f, i) => {
      d3.joints.setMatrixAt(this.slot * HAND.joints + i * 2, f.base.matrixWorld)
      d3.joints.setMatrixAt(this.slot * HAND.joints + i * 2 + 1, f.tip.matrixWorld)
    })
    return shut
  }
}

const HAND_SCALE = 1.3
const UP = new THREE.Vector3(0, 1, 0)
// A closed hand is a touch larger than an open one, so it is not lost on the sheet it holds.
const FIST = 0.08

interface Draw { position: THREE.BufferAttribute; normal: THREE.BufferAttribute; seat: THREE.BufferAttribute; palms: THREE.InstancedMesh; joints: THREE.InstancedMesh }

// Two thin black rubber arms with small plain hands of three fingers and a thumb. Three draws for the pair: both tubes as one mesh, then the palms and the finger joints as instances.
export const makeArms: (() => Arms) | null = () => {
  const s = parts()
  const rubber = rubberOf(s.grain)
  const root = new THREE.Group()
  const count = 2 * RINGS * RING
  const geometry = new THREE.BufferGeometry()
  const position = new THREE.BufferAttribute(new Float32Array(count * 3), 3)
  const normal = new THREE.BufferAttribute(new Float32Array(count * 3), 3)
  const sunk = new THREE.BufferAttribute(new Float32Array(count * 4), 4)
  const uv = new Float32Array(count * 2)
  const index: number[] = []
  for (let limb = 0; limb < 2; limb++) {
    for (let i = 0; i < RINGS; i++) {
      for (let j = 0; j < RING; j++) {
        const a = limb * RINGS * RING + i * RING + j
        uv[a * 2] = j / ARM.round
        uv[a * 2 + 1] = Math.min(i, ARM.along) / ARM.along
        if (i === RINGS - 1 || j === ARM.round) continue
        const b = a + RING
        index.push(a, b, a + 1, a + 1, b, b + 1)
      }
    }
  }
  geometry.setAttribute('position', position)
  geometry.setAttribute('normal', normal)
  geometry.setAttribute('aSeat', sunk)
  geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  geometry.setIndex(index)
  const add = <T extends THREE.Mesh>(m: T): T => {
    m.castShadow = true
    m.receiveShadow = true
    m.frustumCulled = false
    root.add(m)
    return m
  }
  add(new THREE.Mesh(geometry, rubber))
  const draw: Draw = {
    position,
    normal,
    seat: sunk,
    palms: add(new THREE.InstancedMesh(s.palm, rubber, 2)),
    joints: add(new THREE.InstancedMesh(s.joint, rubber, 2 * HAND.joints))
  }
  const limbs = [new Limb(-1, 0), new Limb(1, 1)]
  const arms: Arms = {
    root,
    grown: 1,
    bulk: 1,
    glove: 1,
    clench: 0,
    over: 0,
    axis: [1, 0],
    inward: [null, null],
    turned: [null, null],
    taut: 0,
    apply(from: [THREE.Vector3, THREE.Vector3], to: [THREE.Vector3, THREE.Vector3], look: ArmsLook): void {
      let shut = 0
      for (let i = 0; i < 2; i++) {
        limbs[i]!.elbow = arms.elbow?.[i] ?? null
        shut = Math.max(shut, limbs[i]!.pose(draw, from[i]!, to[i]!, Math.min(1, Math.max(0, look.grip[i]!)), Math.min(1, Math.max(0, look.strain)), arms.grown * (arms.each?.[i] ?? 1), arms.axis, arms.inward[i]!, arms.over, arms.bulk, arms.glove, arms.clench, arms.turned[i]!, Math.min(1, Math.max(0, arms.taut)), arms.bend?.[i] ?? null, Math.min(1, Math.max(0, arms.behind ?? 0)), arms.slim ?? 1, arms.cup ?? null, arms.fist ?? 0))
      }
      square(shut)
      arms.shut = shut
      position.needsUpdate = true
      normal.needsUpdate = true
      sunk.needsUpdate = true
      draw.palms.instanceMatrix.needsUpdate = true
      draw.joints.instanceMatrix.needsUpdate = true
    },
    dispose(): void {
      geometry.dispose()
      draw.palms.dispose()
      draw.joints.dispose()
      rubber.dispose()
    }
  }
  return arms
}

// What the arms are built from, for the notes and the report.
export const armsTextures = (): { name: string; px: number; megabytes: number }[] => [{ name: 'rubber grain, a tiling normal picture made from the seed', px: ARM.grainPx, megabytes: (ARM.grainPx * ARM.grainPx * 4 * 4) / 3 / 1048576 }]
