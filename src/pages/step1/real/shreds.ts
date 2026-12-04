import * as THREE from 'three'
import { config } from '../../../config'
import { hash01 } from '../../../core/random'
import { askew, restPose, STRIPS } from '../../../cursor/body'
import { OUTLINE, STRIP_AXIS, UNIT, type BodyModel, type EffectsModel, type StripPose } from '../../../cursor/contract'
import { lookOf } from '../../../cursor/look'
import { makeBody } from '../../../cursor/model/body'
import { makeEffects } from '../../../cursor/model/effects'
import type { RealContext } from '../../../real/types'
import { smooth } from '../../../stage/camera'
import type { Shape } from '../../../stage/types'
import { FILM_SLOT } from '../resume/layout'
import { M } from './machineShape'
import { SHREDS, TWIN } from './shredsShape'

// The arrow in the cutters, as the film's machine draws it while the page has the arrow off the page: one body that goes into the nip tail first, and one that comes out under the cover as strips in the same frames.
// The body that goes in is the arrow as it stood, white with its dark rim, tipped up `tip` about its tail as the nip takes the tail down and drawn in along its own length; what is under the steel is hidden by the steel. It is cut as it goes: from `from` seconds its strips part toward the teeth, `fan` radians and `gap` px a strip at the outside and more as it goes, every other one `step` px ahead and `rise` px up, and it shudders `shake` px to and fro on alternate frames.
export const FEED = { tail: [8.25, 18.4] as [number, number], turn: -Math.atan2(STRIP_AXIS[0], STRIP_AXIS[1]), tip: 0.2, tipIn: 0.14, own: 0.2, through: { y: 2.5, z: 31 }, settle: 0.1, bitIn: 7 / 60, pitch: 0.5, nipZ: 25, long: 80, from: 0.03, shake: 0.85, partIn: 0.12, fan: 0.1, gap: 3.4, more: 0.9, step: 1.6, rise: 0.9, dry: 0.15, low: 0.3 }
// As they hang out of the cover the strips stand `apart` px from one another, straight down the tray under the middle of the mouth, rolled no more than `roll` radians so that their white is up, and swing `far` radians to and fro, `hz` times a second, each out of step with its neighbour.
const SWING = { far: 0.13, hz: 3.4, apart: 1.3, roll: 0.14 }
interface Twin { body: BodyModel; strips: boolean; effects: EffectsModel | null }

// From the middle of each strip of the cut body to the end of the arrow's tail, in page pixels with y up the page.
const TO_TAIL: [number, number][] = (() => {
  const across = (p: [number, number]): number => p[0] * STRIP_AXIS[1] - p[1] * STRIP_AXIS[0]
  const along = (p: [number, number]): number => p[0] * STRIP_AXIS[0] + p[1] * STRIP_AXIS[1]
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
    const m = (from + to) / 2
    const mid = lo + (i + 0.5) * width
    out.push([(FEED.tail[0] - (m * STRIP_AXIS[0] + mid * STRIP_AXIS[1])) * UNIT, -(FEED.tail[1] - (m * STRIP_AXIS[1] - mid * STRIP_AXIS[0])) * UNIT])
  }
  return out
})()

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
  group.userData.twin = { body, strips, effects } satisfies Twin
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
    const share = clamp01((t - from) / (through - SHREDS.start))
    const to = lying(i, seed)
    const start = askew(i, seed)
    const side = i - (STRIPS - 1) / 2
    const hang = { x: start.x * 0.5 + side * SWING.apart * STRIP_AXIS[1], y: start.y * 0.5 + side * SWING.apart * STRIP_AXIS[0] }
    const fell = smooth((t - from - (through - SHREDS.start)) / SHREDS.fall)
    const u = (t - zip) / zipFor
    if (share < 1) {
      poses.push({ x: hang.x, y: hang.y, z: 3 + 5 * h(2), rot: start.rot + ((h(3) - 0.5) * 0.08 + SWING.far * Math.sin(t * 2 * Math.PI * SWING.hz + i * 1.9)) * share, tilt: (h(4) - 0.5) * SWING.roll * share, below: lip, out: share })
      continue
    }
    const lay: StripPose = { x: lerp(hang.x, to.x, fell), y: lerp(hang.y, to.y, fell), z: lerp(3 + 5 * h(2), to.z, fell) + SHREDS.lift * Math.sin(Math.PI * fell), rot: lerp(start.rot, to.rot, fell), tilt: (h(4) - 0.5) * SWING.roll * (1 - fell) }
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
function parted(t: number, through: number): StripPose[] {
  const g = smooth((t - FEED.from) / FEED.partIn) * (1 + FEED.more * clamp01(t / through))
  const out: StripPose[] = []
  for (let i = 0; i < STRIPS; i++) {
    const side = (i - (STRIPS - 1) / 2) / ((STRIPS - 1) / 2)
    const across = side * FEED.gap * g
    const along = (i % 2 ? 1 : -1) * FEED.step * g
    out.push({ x: along * STRIP_AXIS[0] + across * STRIP_AXIS[1], y: -along * STRIP_AXIS[1] + across * STRIP_AXIS[0], z: (i % 2 ? 1 : -1) * FEED.rise * g, rot: side * FEED.fan * g, tilt: 0 })
  }
  return out
}

export function poseTwin(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
  const twin = o.userData.twin as Twin
  const v = s.v ?? []
  const tip = o.children[0]!
  o.rotation.set(0, 0, 0)
  o.scale.setScalar(1)
  twin.body.lit?.identity()
  if (twin.strips) {
    const hung = 1 - smooth((v[2]! - v[3]!) / SHREDS.fall)
    o.position.set(lerp(v[0]!, FILM_SLOT.cx, hung) - 960, 540 - v[1]!, M.dish.floor + 0.4)
    if ((v[6] ?? 0) > 0) o.scale.set(1, 1, lerp(1, FEED.low, hung))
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
    const dir = Math.atan2(px, py) * (1 - settle)
    const far = lerp(Math.hypot(px, py), Math.hypot(FEED.tail[0] * UNIT, FEED.tail[1] * UNIT * squash) - FEED.long * squash, bit >= 0 ? 0 : Math.pow(clamp01(t / through), 1.25))
    const laid = lerp(turn, lerp(-Math.atan2(px, py) - Math.atan2(FEED.tail[0], FEED.tail[1] * squash), FEED.turn, settle), k)
    o.position.set(nx + FEED.shake * (Math.round(t * 60) % 2 ? 1 : -1) * settle, ny, lerp(z, FEED.nipZ, k))
    o.rotation.set(FEED.pitch * k, 0, 0)
    const lc = Math.cos(FEED.pitch * k)
    const ls = Math.sin(FEED.pitch * k)
    twin.body.lit?.set(1, 0, 0, 0, lc, -ls, 0, ls, lc)
    tip.position.set(far * Math.sin(dir), far * Math.cos(dir), 0)
    tip.rotation.set(0, 0, 0)
    twin.body.root.rotation.set(0, 0, laid)
    const all = lookOf(TWIN.pose ? { ...TWIN.pose, x, y } : restPose(x, y, { acting: 'nervous', squash, bend }), ctx.time)
    const look = all.body
    if (bit < 0) look.strips = parted(t, through)
    look.own = bit >= 0 ? 0 : FEED.own * smooth(t / FEED.tipIn)
    twin.body.apply(look)
    if (twin.effects) {
      const wet = bit >= 0 ? 1 : 1 - smooth(t / FEED.dry)
      twin.effects.root.visible = wet > 0
      if (wet > 0) twin.effects.apply({ ...all.effects, sweat: all.effects.sweat * wet }, twin.body, laid)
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
  }
}
