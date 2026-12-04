import * as THREE from 'three'
import { config } from '../../../config'
import { hash01 } from '../../../core/random'
import { askew, restPose, STRIPS } from '../../../cursor/body'
import { OUTLINE, SHOULDERS, STRIP_AXIS, UNIT, type BodyModel, type EffectsModel, type StripPose } from '../../../cursor/contract'
import { lookOf } from '../../../cursor/look'
import { makeArms, type Arms, type Turned } from '../../../cursor/act/arms'
import { makeBody } from '../../../cursor/model/body'
import { makeEffects } from '../../../cursor/model/effects'
import type { RealContext } from '../../../real/types'
import { studio } from '../../../post/studio'
import { smooth } from '../../../stage/camera'
import type { Shape } from '../../../stage/types'
import { FILM_SLOT } from '../resume/layout'
import { CINE, DRAG_LONG, lastJerk, lastTook, lastUp } from '../resume/script'
import { flareOf } from './machine'
import { M } from './machineShape'
import { BLUNT, bracedAt, SHREDS, TWIN } from './shredsShape'

// The arrow in the cutters, as the film's machine draws it while the page has the arrow off the page: one body that goes into the nip tail first, and one that comes out under the cover as strips in the same frames.
// The body that goes in is the arrow as it stood, white with its dark rim, tipped up `tip` about its tail as the nip takes the tail down and drawn in along its own length; what is under the steel is hidden by the steel. It is cut as it goes: from `from` seconds its strips part toward the teeth, `fan` radians and `gap` px a strip at the outside and more as it goes, every other one `step` px ahead and `rise` px up, and it shudders `shake` px to and fro on alternate frames.
export const FEED = { tail: [8.25, 18.4] as [number, number], turn: -Math.atan2(STRIP_AXIS[0], STRIP_AXIS[1]), tip: 0.2, tipIn: 0.14, own: 0.2, through: { y: 2.5, z: 31 }, settle: 0.1, bitIn: 7 / 60, pitch: 0.5, nipZ: 25, long: 80, from: 0.03, shake: 0.85, partIn: 0.12, fan: 0.1, gap: 3.4, more: 0.9, step: 1.6, rise: 0.9, dry: 0.15, low: 0.3 }
// As they hang out of the cover the strips stand `apart` px from one another, straight down the tray under the middle of the mouth, rolled no more than `roll` radians so that their white is up, and swing `far` radians to and fro, `hz` times a second, each out of step with its neighbour.
const SWING = { far: 0.13, hz: 3.4, apart: 1.3, roll: 0.14 }
const TALLY = { step: 5, z: 0.3, layer: 0.1, fan: 0.12, lean: 0.03, apart: 0.5, low: 0.09, up: 5, sag: 0.05, calm: 0.25, across: [[4, 0.15, 12], [10, -0.14, 14], [1, 0.1, 10]] as [number, number, number][] }
interface Twin { body: BodyModel; strips: boolean; effects: EffectsModel | null; arms: Arms | null }
// A TRIAL of the longer drag: the arms he grows for the tug of war, on the body the machine draws: each leaves `root` of the way in from its shoulder, as on the page, and a hand held is `hold` px over what it holds. Once a shoulder is under the cutters its arm leaves the mouth at the `lip`: px north of the line the rollers meet on and px over it. An arm the cutters have taken whole ends `gone` px over the page, under the line the rollers meet on, where no eye reaches.
const BRACE = { root: 0.2, hold: 1, beads: 0, bulk: 1.3, glove: 0.8, grain: 0.02, dull: 1, dim: 1, tuck: 0.75, keep: 8, lip: [1.5, 5] as [number, number], gone: 8 }
// Braced, he rears about the nip: radians more upright than the cutters hold him, by the frames since the loss. Up as the first blow lands, let down as the second throws him across. As the last pull takes him he tips up `last` more, so that what is through the cutters goes down under the cover and none of it shows on the tray; once he is through he is not drawn. His tail bends no more than `bend` while he is braced.
const REAR = { keys: [[35, 0], [41, 0.21], [67, 0.21], [72, 0]] as [number, number][], bend: 0.03, last: 0.8 }
const reared = (n: number): number => REAR.keys.reduce((was, [at, far], i) => (i === 0 ? far : was + (far - REAR.keys[i - 1]![1]) * smooth((n - REAR.keys[i - 1]![0]) / (at - REAR.keys[i - 1]![0]))), 0)
// The red of strain on his tip, in the frames since the loss: while he is braced (`brace`: from, full, until, gone, how much) and while he holds on at the last (`hold`).
// Through the slip the arms stand as at the frame's start for the whole of the frame, so the flung arm is drawn solid.
const SOLID = [[68, 80], [131, 146], [155, 162]]
const STRAIN = { brace: [41, 58, 67, 71, 0], hold: [113, 124, 133, 141, 0] }
// A TRIAL of the flare on his arms: while it is over `least` of its full a rim of the mouth's amber stands on the edge of each arm that faces the mouth, where the rubber turns from the eye by more than `edge`, and dies with it; the hands take none; the rubber itself takes no light from the flare.
const RIM = { colour: [1, 0.5, 0.1], gain: 1.4, edge: [0.5, 0.72], facing: [0.05, 0.55], least: 0.125, z: 24 }
const rim = { mouth: { value: new THREE.Vector3() }, gain: { value: 0 } }
function rimmed(material: THREE.Material): void {
  const lit = material.onBeforeCompile
  const key = material.customProgramCacheKey
  material.onBeforeCompile = (shader, renderer) => {
    lit.call(material, shader, renderer)
    shader.uniforms.rimMouth = rim.mouth
    shader.uniforms.rimGain = rim.gain
    shader.vertexShader = 'varying vec3 vRimAt;\nvarying float vRimHand;\n' + shader.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef USE_INSTANCING\nvRimAt = ( modelMatrix * instanceMatrix * vec4( transformed, 1.0 ) ).xyz;\nvRimHand = 1.0;\n#else\nvRimAt = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;\nvRimHand = 0.0;\n#endif')
    shader.fragmentShader =
      'varying vec3 vRimAt;\nvarying float vRimHand;\nuniform vec3 rimMouth;\nuniform float rimGain;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
{
\tfloat rimEdge = ( 1.0 - vRimHand ) * smoothstep( ${RIM.edge[0]}, ${RIM.edge[1]}, 1.0 - abs( dot( normal, normalize( vViewPosition ) ) ) );
\tfloat rimFaces = smoothstep( ${RIM.facing[0]}, ${RIM.facing[1]}, dot( inverseTransformDirection( normal, viewMatrix ), normalize( rimMouth - vRimAt ) ) );
\ttotalEmissiveRadiance += vec3( ${RIM.colour[0]}, ${RIM.colour[1]}, ${RIM.colour[2]} ) * rimGain * rimEdge * rimFaces;
}`
      )
  }
  material.customProgramCacheKey = () => key.call(material) + '-rim'
}
// A TRIAL of the last pull: down in the mouth he takes no colour from its heat. Where his enamel is lit more than `from` coloured, wholly so at `to`, it is drawn without the colour, `bright` of the way from its own light to its brightest part, by `by` of the whole, which comes within `within` frames of the pull.
const COOL = { from: 0.08, to: 0.3, bright: 1, within: 2 }
const cool = { by: { value: 0 } }
function cooled(material: THREE.Material): void {
  const lit = material.onBeforeCompile
  const key = material.customProgramCacheKey
  material.onBeforeCompile = (shader, renderer) => {
    lit.call(material, shader, renderer)
    shader.uniforms.coolBy = cool.by
    shader.fragmentShader =
      'uniform float coolBy;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `{
\tfloat coolHigh = max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) );
\tfloat coolLow = min( outgoingLight.r, min( outgoingLight.g, outgoingLight.b ) );
\tfloat coolOwn = dot( outgoingLight, vec3( 0.3, 0.6, 0.1 ) );
\tfloat coloured = smoothstep( ${COOL.from.toFixed(3)}, ${COOL.to.toFixed(3)}, ( coolHigh - coolLow ) / max( coolHigh, 0.001 ) );
\toutgoingLight = mix( outgoingLight, vec3( mix( coolOwn, coolHigh, ${COOL.bright.toFixed(3)} ) ), coolBy * coloured );
}
#include <opaque_fragment>`
      )
  }
  material.customProgramCacheKey = () => key.call(material) + '-cool'
}
const strained = (n: number): number => Math.max(...[STRAIN.brace, STRAIN.hold].map(([a, b, c, d, most]) => most! * smooth((n - a!) / (b! - a!)) * (1 - smooth((n - c!) / (d! - c!)))))
const reach = { from: [new THREE.Vector3(), new THREE.Vector3()] as [THREE.Vector3, THREE.Vector3], to: [new THREE.Vector3(), new THREE.Vector3()] as [THREE.Vector3, THREE.Vector3], a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), q: new THREE.Quaternion() }

// How far from the end of the arrow's tail each strip of the cut body begins and ends, along the tail, in page pixels.
const RUN: [number, number][] = []
// From the middle of each strip of the cut body to the end of the arrow's tail, in page pixels with y up the page.
const TO_TAIL: [number, number][] = (() => {
  const across = (p: [number, number]): number => p[0] * STRIP_AXIS[1] - p[1] * STRIP_AXIS[0]
  const along = (p: [number, number]): number => p[0] * STRIP_AXIS[0] + p[1] * STRIP_AXIS[1]
  const tail = along(FEED.tail)
  const reach = OUTLINE.map(across)
  const lo = Math.min(...reach)
  const width = (Math.max(...reach) - lo) / STRIPS
  const out: [number, number][] = []
  for (let i = 0; i < STRIPS; i++) {
    let from = Infinity
    let to = -Infinity
    OUTLINE.forEach((a, n) => {
      const b = OUTLINE[(n + 1) % OUTLINE.length]!
      const sa = across(a)
      const sb = across(b)
      for (const edge of [lo + i * width, lo + (i + 1) * width, sa, sb]) {
        if (edge < lo + i * width - 1e-9 || edge > lo + (i + 1) * width + 1e-9 || edge < Math.min(sa, sb) - 1e-9 || edge > Math.max(sa, sb) + 1e-9) continue
        const u = Math.abs(sb - sa) < 1e-9 ? 0 : (edge - sa) / (sb - sa)
        const at = along(a) + (along(b) - along(a)) * u
        from = Math.min(from, at)
        to = Math.max(to, at)
        if (Math.abs(sb - sa) < 1e-9) {
          from = Math.min(from, along(b))
          to = Math.max(to, along(b))
        }
      }
    })
    RUN.push([(tail - to) * UNIT, (tail - from) * UNIT])
    const m = (from + to) / 2
    const mid = lo + (i + 0.5) * width
    out.push([(FEED.tail[0] - (m * STRIP_AXIS[0] + mid * STRIP_AXIS[1])) * UNIT, -(FEED.tail[1] - (m * STRIP_AXIS[1] - mid * STRIP_AXIS[0])) * UNIT])
  }
  return out
})()

// The arrow's length along its tail. In the longer drag it comes out under the cover as it goes in above, tail first and no faster: as many pixels of it lie under the cover's edge as the cutters have had, so a strip shows only once the arrow is in as far as that strip begins. Its place in the tray is lower than the edge, and it drops to it over the last LAST_DROP of the way through. LIP_FIRST is the share of a strip the body shows at the edge before it comes.
const WHOLE = Math.max(...RUN.map(([, far]) => far))
const LAST_DROP = 0.2
const LIP_FIRST = 0.12

export const isArrow = (s: Shape): boolean => s.id === 'shredder-arrow'
export const isShreds = (s: Shape): boolean => s.id === 'shredder-shreds'

export function makeTwin(strips: boolean): THREE.Group {
  if (!makeBody) throw new Error('The arrow in the cutters needs the body')
  const group = new THREE.Group()
  const tip = new THREE.Group()
  const body = makeBody()
  tip.add(body.root)
  group.add(tip)
  const effects = !strips && makeEffects ? makeEffects() : null
  if (effects) {
    effects.root.visible = false
    tip.add(effects.root)
  }
  const arms = !strips && makeArms && CINE.on && DRAG_LONG.on ? makeArms() : null
  if (arms) {
    arms.root.visible = false
    group.add(arms.root)
    const rubbers = new Map<THREE.MeshPhysicalMaterial, [number, THREE.Color]>()
    arms.root.traverse((m) => {
      const rubber = (m as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined
      if (!rubber?.normalScale) return
      rubber.normalScale.setScalar(BRACE.grain)
      if (!rubbers.has(rubber)) rimmed(rubber)
      rubbers.set(rubber, [rubber.specularIntensity, rubber.color.clone()])
    })
    arms.root.userData.rubbers = rubbers
    const enamels = new Set<THREE.Material>()
    body.root.traverse((m) => {
      const enamel = (m as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined
      if (!enamel || Array.isArray(enamel) || !(enamel as THREE.MeshPhysicalMaterial).isMeshPhysicalMaterial || enamels.has(enamel)) return
      enamels.add(enamel)
      cooled(enamel)
    })
  }
  group.userData.twin = { body, strips, effects, arms } satisfies Twin
  return group
}

const lerp = (a: number, b: number, u: number): number => a + (b - a) * u
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))

// Where one strip lies on the tray's floor once it is out: the arrow fallen open.
function lying(i: number, seed: number): StripPose {
  const h = (k: number): number => hash01(i, k, seed)
  const side = i - (STRIPS - 1) / 2
  const rot = (side / ((STRIPS - 1) / 2)) * SHREDS.fan + (h(1) - 0.5) * 0.12
  const along = SHREDS.drift * (0.4 + 0.6 * h(2)) + (i % 2 ? 2.6 : -2.6)
  return { x: side * SHREDS.apart * STRIP_AXIS[1] + along * STRIP_AXIS[0], y: side * SHREDS.apart * STRIP_AXIS[0] - along * STRIP_AXIS[1], z: 0.3 + ((i * 7) % STRIPS) * 0.16, rot, tilt: 0 }
}

// v: the place of the tip of the whole arrow these strips make, the seconds since its tail met the cutters, the seconds it takes to go through, the second the strips begin to gather and how long that takes.
export function shredStrips(v: number[]): StripPose[] {
  const [x, y, t, through, zip, zipFor] = v as [number, number, number, number, number, number]
  const seed = config.seed + 77
  const lip = y - (FILM_SLOT.cy - M.cover.south)
  const poses: StripPose[] = []
  for (let i = 0; i < STRIPS; i++) {
    const h = (k: number): number => hash01(i, k + 10, seed)
    const from = SHREDS.start + SHREDS.stagger * h(1)
    const had = v[7] ?? 0
    const share = v[8] ? had : (v[10] ?? 0) > 0 ? had + (1 - had) * lastTook(t * 60) : clamp01(had + (1 - had) * clamp01((t - from) / (through - SHREDS.start)))
    const sway = v[9] ?? t
    const to = lying(i, seed)
    const start = askew(i, seed)
    const side = i - (STRIPS - 1) / 2
    const hang = { x: start.x * 0.5 + side * SWING.apart * STRIP_AXIS[1], y: start.y * 0.5 + side * SWING.apart * STRIP_AXIS[0] }
    const fell = smooth((t - from - (through - SHREDS.start)) / SHREDS.fall)
    const u = (t - zip) / zipFor
    const tally = v[7] !== undefined
    const zig = (h(5) - 0.5) * 2 * TALLY.step
    const over = TALLY.across.find((a) => a[0] === i)
    const flat = { x: zig * STRIP_AXIS[0] + side * TALLY.apart * STRIP_AXIS[1], y: -zig * STRIP_AXIS[1] + side * TALLY.apart * STRIP_AXIS[0], z: TALLY.z + ((i * 7) % STRIPS) * TALLY.layer + (over ? over[2] : 0), rot: (side / ((STRIPS - 1) / 2)) * TALLY.fan + (h(6) - 0.5) * 2 * TALLY.lean + (over ? over[1] : 0) }
    if (share < 1) {
      if (tally) poses.push({ ...flat, tilt: 0, below: lip, out: clamp01(1 - (WHOLE * (1 - share) + lip * clamp01((1 - share) / LAST_DROP)) / (lip + WHOLE - RUN[i]![0] - LIP_FIRST * (RUN[i]![1] - RUN[i]![0]))) })
      else poses.push({ x: hang.x, y: hang.y, z: 3 + 5 * h(2), rot: start.rot + ((h(3) - 0.5) * 0.08 + SWING.far * Math.sin(sway * 2 * Math.PI * SWING.hz + i * 1.9)) * share, tilt: (h(4) - 0.5) * SWING.roll * share, below: lip, out: share })
      continue
    }
    const lay: StripPose = tally
      ? { x: lerp(flat.x, to.x, fell), y: lerp(flat.y, to.y, fell), z: lerp(flat.z, to.z, fell) + SHREDS.lift * Math.sin(Math.PI * fell), rot: lerp(flat.rot, to.rot, fell), tilt: 0 }
      : { x: lerp(hang.x, to.x, fell), y: lerp(hang.y, to.y, fell), z: lerp(3 + 5 * h(2), to.z, fell) + SHREDS.lift * Math.sin(Math.PI * fell), rot: lerp(start.rot, to.rot, fell), tilt: (h(4) - 0.5) * SWING.roll * (1 - fell) }
    if (u <= 0) {
      poses.push(lay)
      continue
    }
    if (u >= SHREDS.whole) {
      poses.push({ x: 0, y: 0, z: 0, rot: 0, tilt: 0 })
      continue
    }
    const far = Math.abs(side) / ((STRIPS - 1) / 2)
    const meet = smooth((u - SHREDS.meet * 0.3 * far) / (SHREDS.meet * (1 - 0.3 * far)))
    const went = clamp01((u - SHREDS.shut - SHREDS.lag * far) / SHREDS.shutFor)
    const shut = (went + smooth(went)) / 2
    const stood = askew(i, seed)
    const out = (1 - shut) * SHREDS.step
    const rot = lerp(lay.rot, stood.rot * out - Math.sign(side) * far ** SHREDS.even * SHREDS.open, meet) * (1 - shut)
    // The strip turns about the end of the arrow's tail, so the strips are a fan hinged there.
    const [tx, ty] = TO_TAIL[i]!
    const px = tx - (Math.cos(rot) * tx - Math.sin(rot) * ty)
    const py = ty - (Math.cos(rot) * ty + Math.sin(rot) * tx)
    poses.push({ x: lerp(lay.x, px + stood.x * out, meet), y: lerp(lay.y, py + stood.y * out, meet), z: lerp(lay.z, stood.z * out, meet) + SHREDS.hop * Math.sin(Math.PI * meet) * (1 - shut), rot, tilt: 0 })
  }
  return poses
}

// The arrow's strips as the teeth part them: whole at the tip, apart at the tail.
function parted(t: number, through: number, calm = 1): StripPose[] {
  const g = smooth((t - FEED.from) / FEED.partIn) * (1 + FEED.more * clamp01(t / through))
  const out: StripPose[] = []
  for (let i = 0; i < STRIPS; i++) {
    const side = (i - (STRIPS - 1) / 2) / ((STRIPS - 1) / 2)
    const across = side * FEED.gap * g
    const along = (i % 2 ? 1 : -1) * FEED.step * g * calm
    out.push({ x: along * STRIP_AXIS[0] + across * STRIP_AXIS[1], y: -along * STRIP_AXIS[1] + across * STRIP_AXIS[0], z: (i % 2 ? 1 : -1) * FEED.rise * g * calm, rot: side * FEED.fan * g, tilt: 0 })
  }
  return out
}

// His arms while the cutters have him: from his shoulders as the body is drawn to where the hands are asked, in the space of the body the machine draws.
function braced(o: THREE.Object3D, twin: Twin, arms: Arms, at: number, time: number, tucked: number): void {
  const n = SOLID.some(([a, b]) => at > a! && at < b!) ? Math.floor(at + 0.3) : at
  const hands = [bracedAt(0, n), bracedAt(1, n)]
  arms.root.visible = n >= 0 && (hands[0] !== null || hands[1] !== null)
  if (!arms.root.visible || !o.parent) return
  o.updateWorldMatrix(true, true)
  const grip: [number, number] = [0, 0]
  const each: [number, number] = [0, 0]
  const elbow: [[number, number, number] | null, [number, number, number] | null] = [null, null]
  const turned: [Turned | null, Turned | null] = [null, null]
  reach.q.copy(o.quaternion).invert()
  for (let i = 0; i < 2; i++) {
    const s = SHOULDERS[i]!
    const other = SHOULDERS[1 - i]!
    const from = reach.from[i]!
    const to = reach.to[i]!
    twin.body.root.localToWorld(twin.body.anchor(s[0] + (other[0] - s[0]) * BRACE.root * (1 - BRACE.tuck * tucked), s[1], from))
    o.worldToLocal(from)
    if (from.y < BRACE.lip[0]) from.set(from.x, BRACE.lip[0], Math.max(from.z, BRACE.lip[1]))
    o.localToWorld(from)
    const h = hands[i]
    if (!h) {
      o.parent.worldToLocal(from)
      from.z = Math.min(from.z, BRACE.gone)
      o.worldToLocal(o.parent.localToWorld(from))
      to.copy(from)
      continue
    }
    o.parent.worldToLocal(reach.a.copy(from))
    const at = (k: { p: [number, number, number]; rel?: boolean }, out: THREE.Vector3): THREE.Vector3 => (k.rel ? out.set(reach.a.x + k.p[0], reach.a.y + k.p[1], reach.a.z + k.p[2]) : out.set(FILM_SLOT.cx - 960 + k.p[0], 540 - FILM_SLOT.cy + k.p[1], k.p[2] + BRACE.hold))
    at(h.a, to)
    at(h.b, reach.b)
    to.lerp(reach.b, h.u)
    const el = h.a.el.map((from, k) => lerp(from, h.b.el[k]!, h.u))
    const pole = Math.hypot(el[2]!, el[3]!, el[4]!) || 1
    const joint = reach.c.lerpVectors(reach.a, to, el[0]!)
    joint.set(joint.x + (el[1]! * el[2]!) / pole, joint.y + (el[1]! * el[3]!) / pole, joint.z + (el[1]! * el[4]!) / pole)
    o.worldToLocal(o.parent.localToWorld(joint))
    o.parent.localToWorld(to)
    o.worldToLocal(to)
    o.worldToLocal(from)
    grip[i] = lerp(h.a.grip, h.b.grip, h.u)
    each[i] = lerp(h.a.grown, h.b.grown, h.u)
    joint.lerpVectors(from, joint, Math.min(1, each[i]!))
    elbow[i] = [joint.x, joint.y, joint.z]
    const lay = h.b.lay ?? h.a.lay
    if (lay) {
      const along = reach.b.set(...lay.along).applyQuaternion(reach.q)
      const back = reach.c.set(...lay.back).applyQuaternion(reach.q)
      turned[i] = { along: [along.x, along.y, along.z], back: [back.x, back.y, back.z], share: h.a.lay && h.b.lay ? 1 : h.b.lay ? h.u : 1 - h.u, claw: lay.claw, ...(lay.hold === undefined ? {} : { hold: lay.hold }) }
    }
    to.lerpVectors(from, to, Math.min(1, each[i]!))
  }
  arms.grown = 1
  arms.bulk = BRACE.bulk
  arms.glove = BRACE.glove
  arms.each = each
  arms.bend = null
  Object.assign(arms, { elbow })
  arms.inward = [null, null]
  arms.turned = turned
  arms.cup = hands.some((h) => (h?.b.lay ?? h?.a.lay)?.blunt) ? BLUNT : null
  arms.over = 2 * Math.max(reach.from[0]!.z, reach.from[1]!.z)
  const ax = reach.from[1]!.x - reach.from[0]!.x
  const ay = reach.from[1]!.y - reach.from[0]!.y
  const al = Math.hypot(ax, ay) || 1
  arms.axis = [ax / al, ay / al]
  arms.apply(reach.from, reach.to, { grip, strain: 0.6, time })
}

export function poseTwin(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
  const twin = o.userData.twin as Twin
  const v = s.v ?? []
  const tip = o.children[0]!
  o.rotation.set(0, 0, 0)
  o.scale.setScalar(1)
  twin.body.lit?.identity()
  twin.body.root.visible = true
  if (twin.strips) {
    const hung = 1 - smooth((v[2]! - v[3]!) / SHREDS.fall)
    const tally = v[7] !== undefined
    o.position.set(lerp(v[0]!, FILM_SLOT.cx, hung) - 960, 540 - v[1]!, M.dish.floor + 0.4 + (tally ? TALLY.up * hung : 0))
    if ((v[6] ?? 0) > 0) o.scale.set(1, 1, lerp(1, tally ? TALLY.low : FEED.low, hung))
    if (tally) o.rotation.set(TALLY.sag * hung, 0, 0)
    tip.position.set(0, 0, 0)
    tip.rotation.set(0, 0, 0)
    twin.body.root.rotation.set(0, 0, FEED.turn * hung)
    const pose = restPose(v[0]!, v[1]!, { acting: 'nervous', damage: ['shredded'], strips: shredStrips(v) })
    twin.body.apply(lookOf(pose, ctx.time).body)
    return
  }
  // v: where the tip stood, how high, its turn, its length and its tail's bend as the page let it go, the seconds since, and the seconds the arrow takes to go through.
  const [x, y, z, turn, squash, bend, t, through] = v as [number, number, number, number, number, number, number, number]
  const bit = v[8] ?? -1
  const sunk = v[9] ?? 0
  if (bit >= 0 || sunk > 0) {
    // The cutters have its tail before the page lets it go: it lies where the page has it, tipped up about the nip, and from the second it is let go it is turned square and drawn in from as deep as it stood.
    const k = bit >= 0 ? 0.5 - 0.5 * Math.cos(Math.PI * clamp01(bit / FEED.bitIn)) : 1
    const settle = bit >= 0 ? 0 : smooth(t / FEED.settle)
    const nx = FILM_SLOT.cx - 960
    const ny = 540 - FILM_SLOT.cy - FEED.through.y
    const px = x - 960 - nx
    const py = 540 - y - ny
    const jerk = (v[11] ?? 0) > 0 && bit < 0 ? lastJerk(t * 60) : 0
    const dir = Math.atan2(px, py) * (1 - settle) + jerk
    const far = lerp(Math.hypot(px, py), Math.hypot(FEED.tail[0] * UNIT, FEED.tail[1] * UNIT * squash) - FEED.long * squash, bit >= 0 ? 0 : (v[11] ?? 0) > 0 && bit < 0 ? lastTook(t * 60) : Math.pow(clamp01(t / through), 1.25))
    const laid = lerp(turn, lerp(-Math.atan2(px, py) - Math.atan2(FEED.tail[0], FEED.tail[1] * squash), FEED.turn, settle), k)
    o.position.set(nx + FEED.shake * (Math.round(t * 60) % 2 ? 1 : -1) * settle, ny, lerp(z, FEED.nipZ, k))
    const since = (v[10] ?? -1) * 60
    const quick = bit < 0 ? (v[11] ?? 0) : 0
    const pitch = FEED.pitch * k + (twin.arms && since >= 0 ? reared(since) : 0) + (quick > 0 ? REAR.last * lastUp(t * 60) : 0)
    twin.body.root.visible = !(quick > 0 && t > quick + 0.5 / 60)
    o.rotation.set(pitch, 0, 0)
    const lc = Math.cos(pitch)
    const ls = Math.sin(pitch)
    twin.body.lit?.set(1, 0, 0, 0, lc, -ls, 0, ls, lc)
    tip.position.set(far * Math.sin(dir), far * Math.cos(dir), 0)
    tip.rotation.set(0, 0, 0)
    twin.body.root.rotation.set(0, 0, laid - jerk)
    const all = lookOf(TWIN.pose ? { ...TWIN.pose, x, y } : restPose(x, y, { acting: 'nervous', squash, bend }), ctx.time)
    const look = all.body
    if (twin.arms) {
      look.bend = Math.max(-REAR.bend, Math.min(REAR.bend, look.bend))
    }
    if (bit < 0) look.strips = parted(t, through, twin.arms && DRAG_LONG.count.on ? TALLY.calm : 1)
    look.own = bit >= 0 ? 0 : FEED.own * smooth(t / FEED.tipIn)
    if (twin.arms && since >= 0) look.heat = strained(since)
    twin.body.apply(look)
    if (twin.effects) {
      const wet = bit >= 0 ? 1 : 1 - smooth(t / FEED.dry)
      twin.effects.root.visible = wet > 0
      if (wet > 0) twin.effects.apply({ ...all.effects, sweat: all.effects.sweat * wet * (twin.arms ? BRACE.beads : 1) }, twin.body, laid)
    }
    if (twin.arms) {
      const flare = flareOf(ctx.byId.get('shredder-machine'))
      const shade = Math.min(1, flare * BRACE.keep)
      for (const [rubber, [sheen, black]] of twin.arms.root.userData.rubbers as Map<THREE.MeshPhysicalMaterial, [number, THREE.Color]>) {
        rubber.specularIntensity = sheen * (1 - BRACE.dull * shade)
        rubber.color.copy(black).multiplyScalar(1 - BRACE.dim * shade)
      }
      rim.gain.value = RIM.gain * Math.max(0, (flare - RIM.least) / (1 - RIM.least))
      cool.by.value = quick > 0 ? clamp01((t * 60) / COOL.within) : 0
      if (o.parent) o.parent.localToWorld(rim.mouth.value.set(FILM_SLOT.cx - 960, 540 - FILM_SLOT.cy, RIM.z))
      braced(o, twin, twin.arms, (v[10] ?? -1) * 60, ctx.time, flare)
    }
    return
  }
  const settle = smooth(t / FEED.settle)
  const angle = lerp(turn, FEED.turn, settle)
  const tx = FEED.tail[0] * UNIT
  const ty = -FEED.tail[1] * UNIT * squash
  const c = Math.cos(turn)
  const n = Math.sin(turn)
  // Where the tail's end was on the page as the page let the arrow go, and where the nip has it.
  const wasX = x - 960 + tx * c - ty * n
  const wasY = 540 - y + tx * n + ty * c
  const nipX = FILM_SLOT.cx - 960
  const nipY = 540 - FILM_SLOT.cy - FEED.through.y
  const tipped = FEED.tip * smooth(t / FEED.tipIn)
  const drawn = FEED.long * squash * Math.pow(clamp01((t - FEED.from) / (through - FEED.from)), 1.25)
  const jar = FEED.shake * (Math.round(t * 60) % 2 ? 1 : -1) * settle
  o.position.set(lerp(wasX, nipX, settle) + jar, lerp(wasY, nipY, settle), lerp(z, FEED.through.z, settle))
  o.rotation.set(tipped, 0, 0)
  const ca = Math.cos(angle)
  const na = Math.sin(angle)
  tip.position.set(-(tx * ca - ty * na), -(tx * na + ty * ca) - drawn, 0)
  tip.rotation.set(0, 0, 0)
  twin.body.root.rotation.set(0, 0, angle)
  const pose = restPose(x, y, { acting: 'nervous', squash, bend })
  const look = lookOf(pose, ctx.time).body
  look.strips = parted(t, through)
  look.own = FEED.own * smooth(t / FEED.tipIn)
  twin.body.apply(look)
}

export function dropTwin(o: THREE.Object3D): void {
  const twin = o.userData.twin as Twin | undefined
  if (twin) {
    twin.body.dispose()
    twin.effects?.dispose()
    twin.arms?.dispose()
  }
}
