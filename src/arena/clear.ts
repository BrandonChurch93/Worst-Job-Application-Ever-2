// The ground the arena keeps clear for the arrow's last stand: the stand, the line from it to the button, and the kneel spot. Ruled by the Builder: no loose piece of the arena lies within `KEEP.clear` px of them.
// Here is where every loose piece comes to rest: the toppled column of a pillar, its rubble, the shards of a pane. Pure, no three.js; wreck.ts draws from these.
import type { ViewBreak } from '../boss/view'
import { FALLEN } from '../boss/plan'
import { SIZE } from '../boss/look1/pose'
import { kneelSpot } from '../boss/finish/acting'
import { LAST } from '../boss/tune'
import { lineOf } from './breaks'
import { rnd } from './change'
import { ARENA, PAGE, PANES, PILLARS } from './layout'

// stand: the far end of the kept line (the fight's LAST.stand as it was without the look; the Builder's ruling names it and a test holds it, and no rest place on the live site moves). kneel: where it kneels after. button: where the button is left. clear: px kept free round them and round the line from the stand to the button.
// figure: where the finish puts the standing figure for the charge and the blast now, read by name; it lies on the kept line. feet: where its feet are then,
// as plain numbers: the standing figure itself is reached from nowhere but the finish (tests/b-finish.test.ts), so its `feetFor` is not taken in here; my test holds
// these numbers to feetFor(LAST.stand).
export const KEEP = { stand: { x: 440, y: 650 }, kneel: { x: 816, y: 650 }, button: { x: FALLEN.x, y: FALLEN.y }, clear: 140, figure: { x: LAST.stand[0], y: LAST.stand[1] }, feet: { x: 567.316, y: 741.789 } }
export const RUBBLE_EACH = 11
export const SHARDS_EACH = 22
// How long the toppled part of a pillar is, and how far from its foot it lies when nothing is in the way.
export const LYING = { long: ARENA.pillar.high * 0.78, off: 34 }

// The nearest place of the kept ground to (x, y), and how far it is.
export function nearKeep(x: number, y: number): { d: number; qx: number; qy: number } {
  const a = KEEP.stand, b = KEEP.button
  const vx = b.x - a.x, vy = b.y - a.y
  const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (y - a.y) * vy) / (vx * vx + vy * vy)))
  let qx = a.x + vx * t, qy = a.y + vy * t
  let d = Math.hypot(x - qx, y - qy)
  const dk = Math.hypot(x - KEEP.kneel.x, y - KEEP.kneel.y)
  if (dk < d) { d = dk; qx = KEEP.kneel.x; qy = KEEP.kneel.y }
  return { d, qx, qy }
}

// The film's measure: as nearKeep, and from the feet of the standing figure as well, which stand off the kept line.
export function nearStand(x: number, y: number): number {
  return Math.min(nearKeep(x, y).d, Math.hypot(x - KEEP.feet.x, y - KEEP.feet.y))
}

// The Builder, 1:28 PM MT: the kept ground is opened for the lips of the finishing cut. A fixed rim slab of the wreck may stand inside the band of the kept line,
// where a loose piece may not, if it stands no higher than `high` px over the floor, is there no earlier than the frame the beam's head passes its place, comes no
// nearer than `button` px to the button's outline, and leaves a flat gap `walk` px wide where the figure walks from WALK (`walkLine`). Loose pieces are not excepted: they keep out as before (nearKeep, pushClear).
export const LIP = { high: 60, button: 70, walk: 120 } as const
// The words over the fallen button ("Click to submit"): a box about their middle, which the page sets `LAST.words` px from the button's middle; page px.
// The Builder, 5:41 PM MT: nothing lies across the words, dark or pale. `off`: how far round the box nothing of the arena's stains may lie; `soft`: over how many px
// further a stain comes back whole.
export const WORDS = { w: 240, h: 80, off: 20, soft: 60 } as const
export function wordsBox(): { x0: number; y0: number; x1: number; y1: number } {
  const cx = KEEP.button.x, cy = KEEP.button.y + LAST.words
  return { x0: cx - WORDS.w / 2, y0: cy - WORDS.h / 2, x1: cx + WORDS.w / 2, y1: cy + WORDS.h / 2 }
}
// How far (x, y) lies from the words' box; 0 on it and inside it.
export function offWords(x: number, y: number): number {
  const b = wordsBox()
  return Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1))
}
// The button's outline as it lies after the fall: a box of its own size about its middle, page px.
const outline = (): { x0: number; y0: number; x1: number; y1: number } => ({ x0: KEEP.button.x - SIZE.button.w / 2, y0: KEEP.button.y - SIZE.button.h / 2, x1: KEEP.button.x + SIZE.button.w / 2, y1: KEEP.button.y + SIZE.button.h / 2 })
// How far (x, y) lies from the button's outline; 0 on it and inside it.
export function offButton(x: number, y: number): number {
  const b = outline()
  return Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1))
}
// The floor that is kept under the Submit button and under its words (the Builder, 3:08 to 3:42 AM MT, December 2): it does not break, tilt, sink or scorch
// for any cue of the fight. A rule of the floor, not a list of blows: no part of a new hole, its rim, its rubble or its stain may lie inside the two boxes
// (the button's outline and the words' box). Not a margin round them: "the rule is there to keep the two boxes as he saw them, not to sweep the floor round
// them". What he has seen there on the join cb4be3a6 stays (the lava's pools he has seen, lava/index.ts GEYSERS_SEEN; the finishing blast's own ground,
// whose cut is ruled by `LIP` and `WORDS`).
// How far (x, y) lies from the nearer of the two boxes; 0 on them and inside them. Page px.
export function offKept(x: number, y: number): number {
  return Math.min(offWords(x, y), offButton(x, y))
}
// May nothing new lie here? `r`: the radius of the hole with its rim and rubble; `stain`: how far beyond that its scorch fades out. True: keep out.
export function floorKept(x: number, y: number, r = 0, stain = 0): boolean {
  return offKept(x, y) <= r + stain
}
const offLine = (x: number, y: number, a: { x: number; y: number }, b: { x: number; y: number }): number => {
  const vx = b.x - a.x, vy = b.y - a.y
  const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (y - a.y) * vy) / Math.max(vx * vx + vy * vy, 1e-9)))
  return Math.hypot(x - a.x - vx * t, y - a.y - vy * t)
}
// The walk as the page walks it: one straight line of the feet's middle that ends where the page's own `kneelSpot` puts it for the fallen button, and is
// `LAST.far` px long from where the blast left the feet, at the height the feet stood. The acting helper measured it on the film (2:10 PM MT): from (510.3, 741.8)
// at WALK to (817.5, 659.0), where it kneels; this, by the names, gives (508.9, 741.8) to (817.5, 659.0).
export function walkLine(): { from: { x: number; y: number }; to: { x: number; y: number } } {
  const to = kneelSpot({ x: FALLEN.x, y: FALLEN.y, w: SIZE.button.w })
  const rise = KEEP.feet.y - to.y
  return { from: { x: to.x - Math.sqrt(Math.max(LAST.far * LAST.far - rise * rise, 0)), y: KEEP.feet.y }, to }
}
// How far (x, y) lies from the figure's walk: the measured line only (the Builder, 1:57 PM MT).
export function offWalk(x: number, y: number): number {
  const w = walkLine()
  return offLine(x, y, w.from, w.to)
}
// May a fixed rim slab stand here? Its middle (page px), its half size on the floor, its height over the floor, the film frame it is first there, and
// the film frame the beam's head passes its place.
export function lipMayStand(slab: { x: number; y: number; half: number; high: number; born: number }, passes: number): boolean {
  if (slab.high > LIP.high) return false
  if (slab.born < passes) return false
  if (offButton(slab.x, slab.y) - slab.half < LIP.button) return false
  if (offWalk(slab.x, slab.y) - slab.half < LIP.walk / 2) return false
  return true
}

// A piece of radius r that would rest at (x, y), moved straight out of the kept ground if it lies in it. `flip` says which way one that lies right on the line goes.
export function pushClear(x: number, y: number, r: number, flip: boolean): { x: number; y: number } {
  const n = nearKeep(x, y)
  const need = KEEP.clear + r
  if (n.d >= need) return { x, y }
  if (n.d < 1e-3) return { x, y: y + (flip ? -need : need) }
  return { x: n.qx + ((x - n.qx) / n.d) * need, y: n.qy + ((y - n.qy) / n.d) * need }
}

// The side of the blast's line a solid at (x, y) is thrown to: a unit vector across the line, in page px.
function awayOf(x: number, y: number, k: ViewBreak, seed: number): { ax: number; ay: number; ux: number; uy: number } {
  const l = lineOf(k, seed)
  const side = -(x - k.x0) * l.uy + (y - k.y0) * l.ux >= 0 ? 1 : -1
  return { ax: -l.uy * side, ay: l.ux * side, ux: l.ux, uy: l.uy }
}

// How the toppled part of pillar i lies after blast k: from `off` px from the foot, `LYING.long` px on in the direction (dx, dy), page px.
// It falls away from the blast's line; if it would then lie in the kept ground or off the page, it falls the nearest other way, and if its foot is too near, the piece is thrown clear to the far side.
export function columnLie(seed: number, i: number, k: ViewBreak): { dx: number; dy: number; off: number } {
  const p = PILLARS[i]!
  const w = awayOf(p.x, p.y, k, seed)
  const lean = 0.55 * (rnd(seed, 905, i) - 0.3)
  const first = Math.atan2(w.ay + lean * w.uy, w.ax + lean * w.ux)
  const half = ARENA.pillar.side / 2
  const free = (dx: number, dy: number, off: number): boolean => {
    for (let s = off; s <= off + LYING.long + 0.01; s += LYING.long / 16) {
      const x = p.x + dx * s, y = p.y + dy * s
      if (x < half || x > PAGE.w - half || y < half || y > PAGE.h - half) return false
      if (nearKeep(x, y).d < KEEP.clear + half) return false
    }
    return true
  }
  for (const off of [LYING.off, 80, 130, 180, 230]) {
    for (let n = 0; n <= 16; n++) {
      for (const sign of n === 0 || n === 16 ? [1] : [1, -1]) {
        const a = first + (sign * n * Math.PI) / 16
        if (free(Math.cos(a), Math.sin(a), off)) return { dx: Math.cos(a), dy: Math.sin(a), off }
      }
    }
  }
  return { dx: Math.cos(first), dy: Math.sin(first), off: LYING.off }
}

// Where lump j of pillar i's rubble comes to rest after blast k, and its size.
export function rubbleRest(seed: number, i: number, j: number, k: ViewBreak): { x: number; y: number; size: number } {
  const p = PILLARS[i]!
  const w = awayOf(p.x, p.y, k, seed)
  const a = Math.atan2(w.ay, w.ax) - (rnd(seed, 910 + i, j) - 0.5) * 2.6
  const far = 34 + 120 * rnd(seed, 920 + i, j) ** 1.5
  const size = 14 + 38 * rnd(seed, 930 + i, j) ** 1.7
  const at = pushClear(p.x + Math.cos(a) * far, p.y + Math.sin(a) * far, size / 2, rnd(seed, 936 + i, j) < 0.5)
  return { x: at.x, y: at.y, size }
}

// Where shard j of pane i comes to rest after blast k: `along` is the place on the pane it broke from, `near` how near that is to where the blast went through.
export function shardRest(seed: number, i: number, j: number, k: ViewBreak, at: number): { x: number; y: number; along: number; size: number } {
  const p = PANES[i]!
  const l = lineOf(k, seed)
  const push = l.ux >= 0 ? 1 : -1
  const along = p.y0 + (p.y1 - p.y0) * rnd(seed, 960 + i, j)
  const near = 1 - Math.min(1, Math.abs(along - at) / 260)
  // Most fall the way the blast went, some the other way.
  const dir = rnd(seed, 961 + i, j) < 0.7 ? push : -push
  const far = (24 + 170 * rnd(seed, 962 + i, j) ** 1.3) * (0.5 + 0.7 * near) * dir
  const size = 26 + 66 * rnd(seed, 963 + i, j) ** 1.8
  const rest = pushClear(p.x + far, along + (rnd(seed, 968 + i, j) - 0.5) * 60, size / 2, rnd(seed, 977 + i, j) < 0.5)
  return { x: rest.x, y: rest.y, along, size }
}
