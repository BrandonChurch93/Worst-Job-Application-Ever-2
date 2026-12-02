import * as THREE from 'three'
import { config } from '../../../config'
import { hash01 } from '../../../core/random'
import { askew, restPose, STRIPS } from '../../../cursor/body'
import { STRIP_AXIS, UNIT, type BodyModel, type StripPose } from '../../../cursor/contract'
import { lookOf } from '../../../cursor/look'
import { makeBody } from '../../../cursor/model/body'
import type { RealContext } from '../../../real/types'
import { smooth } from '../../../stage/camera'
import type { Shape } from '../../../stage/types'
import { FILM_SLOT } from '../resume/layout'
import { M } from './machineShape'
import { SHREDS } from './shredsShape'

// The arrow in the cutters, as the film's machine draws it while the page has the arrow off the page: one body that goes into the nip tail first, and one that comes out under the cover as strips in the same frames.
// The body that goes in is the arrow as it stood, tipped up about its tail as the nip takes the tail down and drawn in along its own length; what is under the steel is hidden by the steel. Tipped from the key light it would go grey, so it is given `own` of its own colour back.
export const FEED = { tail: [8.25, 18.4] as [number, number], turn: -Math.atan2(STRIP_AXIS[0], STRIP_AXIS[1]), tip: 0.72, tipIn: 0.14, own: 0.36, through: { y: 2.5, z: 31 }, settle: 0.1, long: 80, from: 0.03, shake: 1.4 }
interface Twin { body: BodyModel; strips: boolean }

export const isArrow = (s: Shape): boolean => s.id === 'shredder-arrow'
export const isShreds = (s: Shape): boolean => s.id === 'shredder-shreds'

export function makeTwin(strips: boolean): THREE.Group {
  if (!makeBody) throw new Error('The arrow in the cutters needs the body')
  const group = new THREE.Group()
  const tip = new THREE.Group()
  const body = makeBody()
  tip.add(body.root)
  group.add(tip)
  group.userData.twin = { body, strips } satisfies Twin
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
function strips(v: number[]): StripPose[] {
  const [x, y, t, through, zip, zipFor] = v as [number, number, number, number, number, number]
  const seed = config.seed + 77
  const lip = y - (FILM_SLOT.cy - M.cover.south)
  const out: StripPose[] = []
  for (let i = 0; i < STRIPS; i++) {
    const h = (k: number): number => hash01(i, k + 10, seed)
    const from = SHREDS.start + SHREDS.stagger * h(1)
    const share = clamp01((t - from) / (through - SHREDS.start))
    const to = lying(i, seed)
    const start = askew(i, seed)
    const fell = smooth((t - from - (through - SHREDS.start)) / SHREDS.fall)
    const u = (t - zip) / zipFor
    if (share < 1) {
      out.push({ x: start.x * 0.5, y: start.y * 0.5, z: 3 + 5 * h(2), rot: start.rot + (h(3) - 0.5) * 0.08 * share, tilt: (h(4) - 0.5) * 0.5 * share, below: lip, out: share })
      continue
    }
    const lay: StripPose = { x: lerp(start.x * 0.5, to.x, fell), y: lerp(start.y * 0.5, to.y, fell), z: lerp(3 + 5 * h(2), to.z, fell) + SHREDS.lift * Math.sin(Math.PI * fell), rot: lerp(start.rot, to.rot, fell), tilt: (h(4) - 0.5) * 0.5 * (1 - fell) }
    if (u <= 0) {
      out.push(lay)
      continue
    }
    if (u >= SHREDS.whole) {
      out.push({ x: 0, y: 0, z: 0, rot: 0, tilt: 0 })
      continue
    }
    const begin = (i / STRIPS) * SHREDS.stand
    const up = smooth((u - begin) / SHREDS.rise)
    const snap = smooth((u - SHREDS.snap) / (SHREDS.whole - SHREDS.snap))
    const stood = askew(i, seed)
    out.push({
      x: lerp(lay.x, stood.x, up) * (1 - snap), y: lerp(lay.y, stood.y, up) * (1 - snap), z: (lerp(lay.z, stood.z, up) + SHREDS.hop * Math.sin(Math.PI * up)) * (1 - snap),
      rot: lerp(lay.rot, stood.rot, up) * (1 - snap), tilt: 0
    })
  }
  return out
}

export function poseTwin(o: THREE.Object3D, s: Shape, ctx: RealContext): void {
  const twin = o.userData.twin as Twin
  const v = s.v ?? []
  const tip = o.children[0]!
  o.rotation.set(0, 0, 0)
  o.scale.setScalar(1)
  if (twin.strips) {
    o.position.set(v[0]! - 960, 540 - v[1]!, M.dish.floor + 0.4)
    tip.position.set(0, 0, 0)
    tip.rotation.set(0, 0, 0)
    twin.body.root.rotation.set(0, 0, 0)
    const pose = restPose(v[0]!, v[1]!, { acting: 'scared', damage: ['shredded'], strips: strips(v) })
    twin.body.apply(lookOf(pose, ctx.time).body)
    return
  }
  // v: where the tip stood, how high, its turn, its length and its tail's bend as the page let it go, the seconds since, and the seconds the arrow takes to go through.
  const [x, y, z, turn, squash, bend, t, through] = v as [number, number, number, number, number, number, number, number]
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
  const jar = FEED.shake * Math.sin(t * 150) * settle
  o.position.set(lerp(wasX, nipX, settle) + jar, lerp(wasY, nipY, settle), lerp(z, FEED.through.z, settle))
  o.rotation.set(tipped, 0, 0)
  const ca = Math.cos(angle)
  const na = Math.sin(angle)
  tip.position.set(-(tx * ca - ty * na), -(tx * na + ty * ca) - drawn, 0)
  tip.rotation.set(0, 0, 0)
  twin.body.root.rotation.set(0, 0, angle)
  const pose = restPose(x, y, { acting: 'scared', squash, bend })
  const look = lookOf(pose, ctx.time).body
  look.own = FEED.own * smooth(t / FEED.tipIn)
  twin.body.apply(look)
}

export function dropTwin(o: THREE.Object3D): void {
  const twin = o.userData.twin as Twin | undefined
  if (twin) twin.body.dispose()
}
