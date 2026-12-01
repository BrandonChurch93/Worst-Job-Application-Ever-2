// The larger wreck the slam leaves in the ground behind the arrow where it hides (the Builder, 12:28 AM MT, December 1: "larger rubble and wreck behind him while he hides, 8416 to 8683"):
// a few big slabs of floor heaved up and broken loose, each over its own dark gap, and the lumps broken off them. Numbers only, in the arena's frame; nothing here draws.
import { CUE } from '../../boss/film/cues'
import { arrowAt } from '../../boss/film/path'
import { filmLens } from '../../boss/film/shots'
import { hash01 } from '../../core/random'
import { KEEP, nearKeep } from '../clear'
import { ARENA, PAGE, PILLARS } from '../layout'
import { arrowPasses, byFinish, nearArrow } from './arrow'
import { pillarCuts } from './cuts'
import { HOLES, SLAM_AT, lx, ly, overBar, slabOf, slamFront, slamHalt, slamPlates, trench, wallAt, type Lump, type Wedge } from './plan'

// touch: the share of two plates' half sizes kept between a slab and a plate the slam lifts anyway; gun: px clear of a corner gun's hole, where the gun stands till then.
// slabs: how many at most; far: px from the arrow's place; long, wide, thick: their three sizes; tip: radians; high: the most a raised edge stands over the floor; apart: px between two.
// hide: the film frames he hides (the lenses whose far side counts as "behind him"); side: how far to the near side of him a slab may still lie, px; view: half the width of a lens's picture, radians, and a little more.
// sight: nothing within this of the ground line from a lens to the arrow, from the slam to round two; lens: nor within this of where a lens stands; every: frames between two lenses read.
// hole: clear of a hole that is open by then, in its radii (a hole that opens there later takes the slab: `blown`, the share of the slab's half size its mouth must reach); pillar, lying, cut: px clear of a pillar's foot, of a cut pillar's fallen part, of the first beam's trench; walk: of the arrow's later way.
// rocks: lumps broken off each slab, their size and how far from its raised edge they lie.
// (The Builder, 1:02 AM MT, December 1, on the blocks at 8500: "a piece of that floor: the pale floor surface on top, rough dark broken sides, sizes spread at least three to one, each turned and
// tipped its own way, some half sunk, some leaning on each other".) plate: px, how thick the floor's plate breaks (no block is thicker: wedges and plates, not cubes);
// sunk: the share of the largest blocks that stand tipped and half sunk in the floor; lean: the share of the smaller ones that lean on their slab's largest; heavy: px, from this size a block
// leaves a dark line of contact and cracks where it landed.
export const HEAVE = {
  slabs: 7, tries: 900, far: [100, 380], long: [64, 150], wide: [70, 165], thick: [14, 26], tip: [0.14, 0.4], high: 62, apart: 96, touch: 0.8, gun: 12,
  hide: [8416, CUE.TURN], side: 30, view: 0.66, sight: 70, lens: 150, every: 3,
  hole: 1.5, blown: 0.7, pillar: 14, lying: 44, cut: 12, walk: 24,
  rocks: [2, 4], rock: [11, 46], rockFar: [8, 64], plate: [10, 17], sunk: 0.5, lean: 0.5, heavy: 30
} as const

const h = (a: number, b: number): number => hash01(a, b, 391)
const span = (r: readonly number[], u: number): number => r[0]! + (r[1]! - r[0]!) * u

// The film's lens over the floor and the arrow under it, every few frames from the slam to round two (arena frame).
interface Sight { f: number; ex: number; ey: number; ax: number; ay: number }
let sights: Sight[] | null = null
export function heaveSights(): readonly Sight[] {
  if (sights) return sights
  sights = []
  for (let f = SLAM_AT.frame; f <= CUE.ROUND2; f += HEAVE.every) {
    const l = filmLens(f), a = arrowAt(f)
    if (l && a) sights.push({ f, ex: l.eye[0], ey: l.eye[1], ax: lx(a.x), ay: ly(a.y) })
  }
  return sights
}
// Is a thing of this half size at (x, y) between a lens and the arrow in one of those frames, or right by a lens?
export function inHeaveSight(x: number, y: number, half: number): boolean {
  for (const s of heaveSights()) {
    if (Math.hypot(x - s.ex, y - s.ey) < HEAVE.lens + half) return true
    const vx = s.ax - s.ex, vy = s.ay - s.ey
    const t = Math.max(0, Math.min(1, ((x - s.ex) * vx + (y - s.ey) * vy) / Math.max(1e-6, vx * vx + vy * vy)))
    if (Math.hypot(x - s.ex - vx * t, y - s.ey - vy * t) < HEAVE.sight + half) return true
  }
  return false
}
// Does (x, y) lie behind the arrow for the lenses of the frames he hides? In the picture of at least one of them and beyond him; and for none of them in the picture and before him
// (no more than `side` px to the near side counts as beside him).
export function behindHim(x: number, y: number): boolean {
  let seen = false
  for (const s of heaveSights()) {
    if (s.f < HEAVE.hide[0] || s.f > HEAVE.hide[1]) continue
    const vx = s.ax - s.ex, vy = s.ay - s.ey, m = Math.hypot(vx, vy) || 1
    const wx = x - s.ex, wy = y - s.ey, d = Math.hypot(wx, wy) || 1
    if ((wx * vx + wy * vy) / (m * d) < Math.cos(HEAVE.view)) continue
    if (((x - s.ax) * vx + (y - s.ay) * vy) / m < -HEAVE.side) return false
    seen = true
  }
  return seen
}

// Would a thing of this half size at (x, y) lie where the top of a cut pillar comes to lie?
function underTop(x: number, y: number, half: number): boolean {
  for (const c of pillarCuts()) for (let s = c.off; s <= c.off + c.long + 0.01; s += c.long / 8) if (Math.hypot(x - (c.x + Math.cos(c.dir) * s), y - (c.y + Math.sin(c.dir) * s)) < half + HEAVE.lying) return true
  return false
}

// Nine places of a slab as it lies: its four corners, the middles of its four sides and its own middle (arena frame).
export function slabPlaces(w: Wedge): { x: number; y: number }[] {
  const run = w.long * Math.cos(w.tip), ux = Math.cos(w.out), uy = Math.sin(w.out)
  const out: { x: number; y: number }[] = []
  for (const k of [0, 0.5, 1]) for (const v of [-0.5, 0, 0.5]) out.push({ x: w.x - ux * run * k - uy * w.wide * v, y: w.y - uy * run * k + ux * w.wide * v })
  return out
}

// May a slab whose middle is (x, y), of this half size, lifted at the frame `from`, lie there?
function free(x: number, y: number, half: number, from: number): boolean {
  const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
  if (px < half * 0.7 + 8 || px > PAGE.w - half * 0.7 - 8 || py < half * 0.7 + 8 || py > PAGE.h - half * 0.7 - 8) return false
  if (overBar(px, py, half + 16) || nearKeep(px, py).d < KEEP.clear + half || byFinish(px, py, half)) return false
  if (arrowPasses(px, py, from, half + HEAVE.walk) || !behindHim(x, y)) return false
  for (const p of PILLARS) if (Math.max(Math.abs(px - p.x), Math.abs(py - p.y)) < ARENA.pillar.foot / 2 + half + HEAVE.pillar) return false
  if (underTop(x, y, half)) return false
  for (const o of HOLES) if (o.born <= from + 1 && Math.hypot(x - o.x, y - o.y) < o.r * HEAVE.hole + half) return false
  for (const o of HOLES) if (o.kind === 'gun' && Math.hypot(x - o.x, y - o.y) < o.r + half + HEAVE.gun) return false
  for (const s of trench()) if (Math.hypot(x - s.x, y - s.y) < s.half + HEAVE.cut + half * 0.6) return false
  return true
}

let made: Wedge[] | null = null
// The slabs: each with its low end, the way from its raised edge to it, and the frame the slam's shock wall lifts it.
export function heaveSlabs(hole: number): readonly Wedge[] {
  if (made) return made
  made = []
  const at = slamHalt()
  if (!at) return made
  const others = [...slamPlates(hole), ...slamFront(hole)].map((w) => ({ x: w.x - Math.cos(w.out) * w.long * Math.cos(w.tip) / 2, y: w.y - Math.sin(w.out) * w.long * Math.cos(w.tip) / 2, half: Math.max(w.long, w.wide) / 2 }))
  const mids: { x: number; y: number }[] = []
  // Where the lenses of the hide stand, on the whole: the raised edges are turned that way, more or less.
  const hid = heaveSights().filter((s) => s.f >= HEAVE.hide[0] && s.f <= HEAVE.hide[1])
  const lens = hid.length ? { x: hid.reduce((a, s) => a + s.ex, 0) / hid.length, y: hid.reduce((a, s) => a + s.ey, 0) / hid.length } : { x: SLAM_AT.x, y: SLAM_AT.y }
  for (let j = 0; j < HEAVE.tries && made.length < HEAVE.slabs; j++) {
    // Three sizes, the large ones first.
    const size = made.length < 2 ? 0.8 + 0.2 * h(j, 3) : made.length < 5 ? 0.35 + 0.3 * h(j, 3) : 0.2 * h(j, 3)
    const long = span(HEAVE.long, size), wide = span(HEAVE.wide, 0.6 * size + 0.4 * h(j, 4)), thick = span(HEAVE.thick, 0.5 * size + 0.5 * h(j, 6))
    const half = Math.max(long, wide) / 2
    const a = 6.283 * h(j, 1), far = span(HEAVE.far, h(j, 2))
    const mx = at.x + Math.cos(a) * far, my = at.y + Math.sin(a) * far
    const from = wallAt(Math.hypot(mx - SLAM_AT.x, my - SLAM_AT.y))
    if (!free(mx, my, half, from)) continue
    if (mids.some((o) => Math.hypot(o.x - mx, o.y - my) < HEAVE.apart) || others.some((o) => Math.hypot(o.x - mx, o.y - my) < (o.half + half) * HEAVE.touch)) continue
    const tip = Math.min(span(HEAVE.tip, h(j, 5)), Math.asin(Math.min(1, (HEAVE.high - thick) / long)))
    // out: from the raised edge to the low end. Away from the lens, turned up to a quarter turn either way: some show their dark broken edge, some their top.
    const out = Math.atan2(my - lens.y, mx - lens.x) + 3.1 * (h(j, 7) - 0.5)
    const run = long * Math.cos(tip)
    // No corner, side or middle of it on the arrow's clear ground, in a lens's line to the arrow or right by a lens.
    const w: Wedge = { hole, x: mx + Math.cos(out) * run / 2, y: my + Math.sin(out) * run / 2, out, long, wide, thick, tip, turn: 0.4 * (h(j, 8) - 0.5), shade: 0.6 + 0.4 * h(j, 9), slab: slabOf(mx + PAGE.w / 2, PAGE.h / 2 - my), cold: true, from, seed: 7000 + j }
    if (slabPlaces(w).some((q) => nearArrow(q.x + PAGE.w / 2, PAGE.h / 2 - q.y, from, 0) || inHeaveSight(q.x, q.y, 0))) continue
    mids.push({ x: mx, y: my })
    // A crater that is blown there later takes the slab with it.
    const gone = Math.min(...HOLES.filter((o) => o.born > from + 1 && Math.hypot(mx - o.x, my - o.y) < o.r * 1.15 + half * HEAVE.blown).map((o) => o.born), Infinity)
    made.push({ ...w, ...(gone < Infinity ? { gone } : {}) })
  }
  return made
}

// The lumps broken off each slab: larger than what the slam throws elsewhere, lying by its raised edge from the frame it lifts. The first of each slab is its largest;
// some of the rest lean on it.
export function heaveRocks(hole: number): Lump[] {
  const out: Lump[] = []
  heaveSlabs(hole).forEach((w, n) => {
    const run = w.long * Math.cos(w.tip)
    const ex = w.x - Math.cos(w.out) * run, ey = w.y - Math.sin(w.out) * run
    const count = Math.round(span(HEAVE.rocks, h(n, 20)))
    let first: Lump | null = null
    for (let k = 0; k < count; k++) {
      const size = span(HEAVE.rock, k === 0 ? 0.6 + 0.4 * h(n, 30) : 0.55 * h(n, 30 + k) ** 1.6)
      // Along the raised edge and a little before it, on the side the edge faces.
      const along = (h(n, 40 + k) - 0.5) * w.wide * 1.2, off = span(HEAVE.rockFar, h(n, 50 + k)) + size / 2
      let x = ex - Math.cos(w.out) * off - Math.sin(w.out) * along, y = ey - Math.sin(w.out) * off + Math.cos(w.out) * along
      const flat = 0.55 + 0.4 * h(n, 60 + k), turn = 6.283 * h(n, 100 + k)
      const thick = Math.min(size * Math.max(0.42, Math.min(0.75, flat)), span(HEAVE.plate, h(n, 120 + k)))
      // How it lies: on the floor a little askew; or, a large one, tipped and half sunk in it; or, a smaller one, leaning on its slab's largest.
      const way = 6.283 * h(n, 130 + k)
      let rest = { ax: Math.cos(way), ay: Math.sin(way), tip: 0.04 + 0.2 * h(n, 140 + k), sink: 0.08 + 0.2 * h(n, 150 + k), thick, taper: 0.15 + 0.6 * h(n, 160 + k) } as NonNullable<Lump['rest']>
      if (k === 0 && h(n, 170) < HEAVE.sunk) rest = { ...rest, tip: 0.28 + 0.3 * h(n, 140), sink: 0.36 + 0.14 * h(n, 150) }
      else if (k > 0 && first && h(n, 170 + k) < HEAVE.lean) {
        const a = 6.283 * h(n, 180 + k), tip = 0.5 + 0.35 * h(n, 140 + k)
        const far = first.size * 0.5 + size * 0.5 * Math.cos(tip) * 0.7
        x = first.x + Math.cos(a) * far
        y = first.y + Math.sin(a) * far
        rest = { ...rest, ax: -Math.cos(a), ay: -Math.sin(a), tip, sink: 0.04, on: true }
      }
      const born = Math.ceil(w.from ?? SLAM_AT.frame)
      const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
      if (px < 12 || px > PAGE.w - 12 || py < 12 || py > PAGE.h - 12 || overBar(px, py, size) || nearKeep(px, py).d < KEEP.clear + size || byFinish(px, py, size)) continue
      if (nearArrow(px, py, born, size / 2 + 10) || arrowPasses(px, py, born, size / 2 + HEAVE.walk) || !behindHim(x, y) || inHeaveSight(x, y, size / 2)) continue
      if (PILLARS.some((p) => Math.max(Math.abs(px - p.x), Math.abs(py - p.y)) < ARENA.pillar.foot / 2 + size / 2 + 4)) continue
      if (HOLES.some((o) => Math.hypot(x - o.x, y - o.y) < o.r * 1.25 + size / 2) || underTop(x, y, size / 2)) continue
      const l: Lump = { hole, born, x0: ex - Math.sin(w.out) * along * 0.6, y0: ey + Math.cos(w.out) * along * 0.6, x, y, size, flat, air: 0.22 + 0.2 * h(n, 70 + k), high: 14 + 30 * h(n, 80 + k), spin: 3 + 6 * h(n, 90 + k), turn, pale: h(n, 110 + k), slab: slabOf(px, py), chunk: true, rest }
      if (k === 0) first = l
      out.push(l)
    }
  })
  return out
}
