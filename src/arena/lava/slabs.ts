// The nine floor slabs of the boss arena as bodies, for the film only: the pose of each by film frame (how far it is lifted, how far it is tilted about two axes) and which slab holds a point of the page.
// Pure functions of the film frame, read from the cue table and the list of breaks. With no film frame every slab lies at rest: the live site and every still read rest.
// What rides on a slab (a mark, a crater, the arrow, a stump) asks slabAt for its slab once and slabMatrix or slabCarry for where the slab has taken it.
import * as THREE from 'three'
import { CUE, SCENE, filmFrameNow } from '../../boss/film/cues'
import { FILM_BREAKS } from '../../boss/film/breaks'
import { PAGE, SLABS, type Pt } from '../layout'

// Every number of the motion. Lifts in page px, tilts in radians, times in seconds.
export const SLAB = {
  // How thick a slab is as a body: what shows of its side when it tilts or lifts.
  thick: 64,
  // The slam cracks every slab: a jolt down and back, and what it leaves.
  slam: { jolt: 9, swing: 24, die: 5.5, tilt: 0.012, lift: 5 },
  // The power-up: the floor heaves in rings that run out from this point of the page (where the arrow stands; movable).
  power: { x: 960, y: 800, speed: 1500, heave: 17, swing: 9.5, die: 2.4, lean: 0.03, tilt: 0.008 },
  // The second stage: the dome of heat runs out from the boss and leaves the slabs leaning away from it.
  dome: { x: 960, y: 548, speed: 2200, heave: 12, swing: 13, die: 3.2, tilt: 0.02 },
  // The three beams: two slabs tilt and stay tilted, floating on the lava.
  tilted: { slabs: ['right', 'bottom-left'] as readonly string[], after: 0.9, every: 0.5, takes: 0.9, tilt: 0.105, lift: 9 },
  // The fall: the middle slab breaks under the boss, sinks and tilts; the rest jolt.
  fall: { sink: 14, tilt: 0.07, takes: 0.45, jolt: 8, swing: 17, die: 4 },
  // The finishing beam: one more jolt through the whole floor.
  fire: { jolt: 10, swing: 20, die: 4.5, speed: 2600 },
  // Once lava stands under them the slabs ride it.
  ride: { lift: 1.3, tilt: 0.0035, slow: 1.1 }
} as const

export interface SlabPose {
  index: number
  // Up out of the floor, page px (negative: sunk).
  lift: number
  // Turned about the page's x axis and about its y axis through `pivot`, radians. In the arena's frame (x right, y up the screen, z toward the eye): tiltX > 0 lifts the slab's upper edge, tiltY > 0 lifts its left edge.
  tiltX: number
  tiltY: number
  // The point the slab turns about: its middle, page px.
  pivot: Pt
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => { const k = clamp01(v); return k * k * (3 - 2 * k) }
const hash = (a: number, b = 0): number => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) }
const since = (frame: number, from: number): number => (frame - from) / SCENE.fps
// A swing that dies: 0 at its start, so no slab ever jumps.
const jolt = (t: number, size: number, swing: number, die: number): number => (t <= 0 ? 0 : size * Math.exp(-t * die) * Math.sin(t * swing))
// Goes a little past and comes back.
const past = (v: number): number => { const k = clamp01(v); const c = 1.6; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2) }

function middleOf(outline: Pt[]): Pt {
  let a = 0, cx = 0, cy = 0
  for (let i = 0; i < outline.length; i++) {
    const p = outline[i]!, q = outline[(i + 1) % outline.length]!
    const k = p.x * q.y - q.x * p.y
    a += k
    cx += (p.x + q.x) * k
    cy += (p.y + q.y) * k
  }
  return { x: cx / (3 * a), y: cy / (3 * a) }
}

// The middle of every slab, page px.
export const SLAB_MIDDLES: readonly Pt[] = SLABS.map((s) => middleOf(s.outline))

const inside = (o: Pt[], x: number, y: number): boolean => {
  let hit = false
  for (let i = 0, j = o.length - 1; i < o.length; j = i++) {
    const a = o[i]!, b = o[j]!
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) hit = !hit
  }
  return hit
}

// Which slab holds a point of the page, 0 to 8 as in SLABS. A point in a seam belongs to the slab whose side of the seam's middle it lies on; a point off the page to the slab nearest to it.
export function slabAt(x: number, y: number): number {
  const px = Math.min(PAGE.w - 0.01, Math.max(0.01, x)), py = Math.min(PAGE.h - 0.01, Math.max(0.01, y))
  for (let i = 0; i < SLABS.length; i++) if (inside(SLABS[i]!.outline, px, py)) return i
  let best = 0, least = Infinity
  SLAB_MIDDLES.forEach((m, i) => {
    const d = Math.hypot(m.x - px, m.y - py)
    if (d < least) { least = d; best = i }
  })
  return best
}

const cracked = SLABS.map((_, i) => FILM_BREAKS.find((b) => b.thing === 'slab' && b.index === i && b.how === 'cracked')?.frame ?? CUE.SLAM)
const blown = FILM_BREAKS.find((b) => b.thing === 'slab' && b.how === 'blown')
const REST: readonly SlabPose[] = SLABS.map((_, i) => ({ index: i, lift: 0, tiltX: 0, tiltY: 0, pivot: SLAB_MIDDLES[i]! }))

// The pose of a slab at a film frame. Frames may be fractions (the shutter's samples). No film frame, or a frame outside the scene: at rest.
export function slabPose(index: number, frame: number | null): SlabPose {
  const rest = REST[index] ?? REST[0]!
  if (frame === null || frame < SCENE.first || frame > SCENE.last) return rest
  const m = rest.pivot
  let lift = 0, tx = 0, ty = 0
  // The slab's own way to lean: one direction on the floor, the same at every frame.
  const own = hash(index, 1) * Math.PI * 2
  const lean = (size: number, towardX: number, towardY: number): void => {
    // To lift the side that looks toward (towardX, towardY) of the page (y down): about the x axis by the y share, about the y axis by the x share.
    tx += size * -towardY
    ty += size * -towardX
  }
  const away = (from: { x: number; y: number }): { x: number; y: number; far: number } => {
    const dx = m.x - from.x, dy = m.y - from.y
    const far = Math.hypot(dx, dy)
    return far < 1 ? { x: Math.cos(own), y: Math.sin(own), far } : { x: dx / far, y: dy / far, far }
  }
  // 1. The slam.
  {
    const t = since(frame, cracked[index]!)
    if (t > 0) {
      const s = SLAB.slam
      lift -= jolt(t, s.jolt, s.swing, s.die)
      const k = smooth(t / 0.25)
      lift += (hash(index, 2) - 0.5) * s.lift * k
      lean(s.tilt * k, Math.cos(own), Math.sin(own))
    }
  }
  // 2. The power-up's rings.
  {
    const p = SLAB.power
    const a = away(p)
    const t = since(frame, CUE.POWERUP) - a.far / p.speed
    if (t > 0) {
      lift += jolt(t, p.heave, p.swing, p.die)
      // The side toward the arrow lifts first as the ring passes under.
      lean(jolt(t, p.lean, p.swing, p.die), -a.x, -a.y)
      lean(p.tilt * smooth(t / 0.6), a.x, a.y)
    }
  }
  // 3. The dome of heat.
  {
    const d = SLAB.dome
    const a = away(d)
    const t = since(frame, CUE.STAGE2) - a.far / d.speed
    if (t > 0) {
      lift += jolt(t, d.heave, d.swing, d.die)
      // What it leaves: the side toward the boss stands higher, as if the floor had been pushed up there.
      if (index !== 0) lean(d.tilt * smooth(t / 0.5), -a.x, -a.y)
      // From here on the slab rides the lava.
      const r = SLAB.ride
      const on = smooth(t / 2)
      lift += on * r.lift * Math.sin(t * r.slow + index * 1.7)
      lean(on * r.tilt * Math.sin(t * r.slow * 0.8 + index * 2.9), Math.cos(own + 1), Math.sin(own + 1))
    }
  }
  // 4. The two that tilt.
  {
    const s = SLAB.tilted
    const n = s.slabs.indexOf(SLABS[index]!.id)
    if (n >= 0) {
      const t = since(frame, CUE.BEAMS3) - s.after - n * s.every
      if (t > 0) {
        const k = past(t / s.takes)
        const a = away(SLAB.dome)
        // Its outer edge goes under, its inner edge stands up out of the floor.
        lean(s.tilt * k, -a.x * 0.8 + Math.cos(own) * 0.2, -a.y * 0.8 + Math.sin(own) * 0.2)
        lift += s.lift * k
      }
    }
  }
  // 5. The fall.
  if (blown) {
    const f = SLAB.fall
    const t = since(frame, blown.frame)
    if (t > 0) {
      if (index === blown.index) {
        const k = past(t / f.takes)
        lift -= f.sink * k
        lean(f.tilt * k, Math.cos(own), Math.sin(own))
      } else {
        const a = away(SLAB.dome)
        lift += jolt(t - a.far / SLAB.dome.speed, f.jolt, f.swing, f.die)
      }
    }
  }
  // 6. The finishing beam.
  {
    const f = SLAB.fire
    const a = away(SLAB.dome)
    lift += jolt(since(frame, CUE.FIRE) - a.far / f.speed, f.jolt, f.swing, f.die)
  }
  return { index, lift, tiltX: tx, tiltY: ty, pivot: m }
}

// The same for the picture now being drawn: rest whenever it is not a frame of the real film.
export const slabPoseNow = (index: number): SlabPose => slabPose(index, filmFrameNow())

const turnX = new THREE.Matrix4(), turnY = new THREE.Matrix4(), move = new THREE.Matrix4()

// The pose as a matrix in the arena's own frame (x = page x - 960, y = 540 - page y, z = 0 on the floor, page px): it takes a point of the slab at rest to where the slab has carried it.
export function slabMatrix(index: number, frame: number | null, out = new THREE.Matrix4()): THREE.Matrix4 {
  const p = slabPose(index, frame)
  const cx = p.pivot.x - PAGE.w / 2, cy = PAGE.h / 2 - p.pivot.y
  out.makeTranslation(cx, cy, p.lift)
  out.multiply(turnX.makeRotationX(p.tiltX)).multiply(turnY.makeRotationY(p.tiltY)).multiply(move.makeTranslation(-cx, -cy, 0))
  return out
}

const carried = new THREE.Vector3(), carry = new THREE.Matrix4()

// Where the floor has carried a point of the page (page px, `z` above the floor at rest): the point in the arena's frame, and the slab it rides.
export function slabCarry(x: number, y: number, frame: number | null, z = 0): { x: number; y: number; z: number; slab: number } {
  const slab = slabAt(x, y)
  carried.set(x - PAGE.w / 2, PAGE.h / 2 - y, z).applyMatrix4(slabMatrix(slab, frame, carry))
  return { x: carried.x, y: carried.y, z: carried.z, slab }
}
