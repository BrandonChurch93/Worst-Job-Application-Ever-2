// The film's broken pillars, from the one list of breaks: where each is cut or shot through, which way the cut slopes, and where the upper part slides, falls and stays.
// Pure, no three.js; stands.ts draws from these.
import { FILM_BREAKS } from '../../boss/film/breaks'
import { hash01 } from '../../core/random'
import { KEEP, nearKeep, pushClear } from '../clear'
import { ARENA, PAGE, PANES, PILLARS } from '../layout'
import { filmLens, type FilmLens } from '../../boss/film/shots'
import { lx, ly, slabOf, type Lump } from './plan'
import { ARROW, SIGHT, arrowHalts, inSight, nearArrow, offArrow } from './arrow'

export const CUT = {
  // The waist: the share of a pillar's height the cut goes through at its middle.
  // (The Builder, 8:38 AM MT: no face of a stump over a tenth of the film's frame; a shot pillar's stump is low, and the shot takes `gone` px of the column with it, so the fallen part is shorter too.)
  waist: { cut: [0.42, 0.56], shot: [0.2, 0.3] }, gone: { cut: 0, shot: 44 },
  // A shot pillar beside a place the arrow rests under a close lens (the Builder, 10:28 AM MT: beside the arrow the stump filled the frame): broken lower, to `share` of the height, with a steep torn top; the upper part is thrown to the far side from the lens of that rest, `off` px and more, `arc` px high on its way.
  // near: how close to the resting arrow that is, px. least: the lowest point of the torn top, px. rubble: how many lumps stay at its foot, how far from its middle, their sizes, px.
  // (The Builder, 5:22 PM MT, December 2: "the top of cut pillar 4 lies as the new lens asks"; "the stump's torn face STAYS AS IT IS ON THE TIP, so that nothing can change
  // from ARMS to the press by construction". MEASURED by the wiring helper with the face following the lens: 77 and 141 px at the picture's top right corner on two frames of
  // the walk.) face: the way a low stump's torn face slopes, by the pillar's index, radians, arena frame: the way its top went on the join. It is kept here as a number and
  // does not follow the lens of the arrow's rest, which only says where the top lies; so a lens that is moved moves the top and never the stump.
  low: { near: 120, share: 1 / 3, slope: 0.5, jag: 5, least: 4, off: 80, arc: 46, rubble: 12, far: [36, 74], size: [5, 15], face: { 4: 0.9434230552347144 }, unseen: { pad: 16, more: 0.06 } },
  // How steep the cut face is, radians, and how rough: a beam leaves a clean slanted face, a shot a torn one.
  slope: { cut: [0.3, 0.46], shot: [0.1, 0.22] }, jag: { cut: 1.4, shot: 8 },
  // The upper part: seconds it slides down the face, how far (in sides), seconds it falls, the bounce.
  slide: { cut: 0.42, shot: 0.14 }, slid: 0.62, lean: 0.1, fall: 0.5, bounce: { seconds: 0.16, high: 5, tip: 0.06 },
  // How far from the foot its near end comes to rest, and the ways it may fall when the first is not free.
  off: [46, 80, 120, 170, 230], ways: [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1416],
  // Kept free of the boss's home.
  home: { x: 960, y: 548, clear: 190 },
  // The cut face: seconds it cools in, and the share of its heat it keeps.
  cool: 1.3, kept: 0.16
} as const

const span = (r: readonly number[], u: number): number => r[0]! + (r[1]! - r[0]!) * u

export interface PillarCut {
  index: number; id: number; born: number; how: 'cut' | 'shot'
  // the foot, arena frame, and its slab
  x: number; y: number; slab: number
  // height of the cut at the pillar's middle, its slope, the roughness of its face
  waist: number; slope: number; jag: number
  // the way the face slopes down and the upper part goes (radians, arena frame), how long that part is, how far from the foot its near end rests
  dir: number; long: number; off: number
  slide: number
  // the way the torn face itself slopes down: the stump's top and the top's torn end, and the dust of the break. The same as dir but at a low stump (CUT.low.face).
  face: number
  // broken low beside a resting arrow
  low?: boolean
}

// The height of the cut face over the point (u, v) of the pillar's section, measured from the floor.
export function faceAt(c: PillarCut, u: number, v: number): number {
  const rough = c.jag * (hash01(c.id, Math.round(u * 3) * 31 + Math.round(v * 3), 401) - 0.5) * 2
  const z = c.waist - Math.tan(c.slope) * (u * Math.cos(c.face) + v * Math.sin(c.face)) + rough
  return c.low ? Math.max(CUT.low.least + 0.3 * rough, z) : z
}

// The lens that stands nearest a place while the arrow rests beside it: its eye on the floor, arena frame.
function lensBy(px: number, py: number, from: number, to: number): { x: number; y: number } | null {
  let best: { x: number; y: number } | null = null, least = Infinity
  for (let f = from; f <= to; f += 2) {
    const l = filmLens(f)
    if (!l) continue
    const d = Math.hypot(l.eye[0] - lx(px), l.eye[1] - ly(py))
    if (d < least) { least = d; best = { x: l.eye[0], y: l.eye[1] } }
  }
  return best
}

// (The Builder, 6:03 PM MT, December 2, on the critic's digest 498: the lying top of a pillar broken low lies wholly out of the picture of the arrow's rest beside it.)
// The lenses of that rest, and whether a point of the arena (z up) stands in one's picture, the frame taken wider by `more` of its half on every side.
function restLenses(from: number, to: number): FilmLens[] {
  const out: FilmLens[] = []
  for (let f = from; f <= to; f += 2) { const l = filmLens(f); if (l) out.push(l) }
  return out
}
function inPicture(l: FilmLens, x: number, y: number, z: number, more: number): boolean {
  const d = [l.target[0] - l.eye[0], l.target[1] - l.eye[1], l.target[2] - l.eye[2]], n = Math.hypot(d[0]!, d[1]!, d[2]!) || 1
  const f = [d[0]! / n, d[1]! / n, d[2]! / n]
  const s = [f[1]! * l.up[2] - f[2]! * l.up[1], f[2]! * l.up[0] - f[0]! * l.up[2], f[0]! * l.up[1] - f[1]! * l.up[0]], m = Math.hypot(s[0]!, s[1]!, s[2]!) || 1
  const r = [s[0]! / m, s[1]! / m, s[2]! / m], u = [r[1]! * f[2]! - r[2]! * f[1]!, r[2]! * f[0]! - r[0]! * f[2]!, r[0]! * f[1]! - r[1]! * f[0]!]
  const v = [x - l.eye[0], y - l.eye[1], z - l.eye[2]]
  const deep = v[0]! * f[0]! + v[1]! * f[1]! + v[2]! * f[2]!
  if (deep <= 1) return false
  const half = deep * Math.tan((l.fov * Math.PI) / 360) * (1 + more)
  return Math.abs(v[0]! * r[0]! + v[1]! * r[1]! + v[2]! * r[2]!) < half * (PAGE.w / PAGE.h) && Math.abs(v[0]! * u[0]! + v[1]! * u[1]! + v[2]! * u[2]!) < half
}
// Whether any of a lying top stands in one of those pictures: its box on the floor from `off` to `off + long` along `dir` from the foot (arena frame), taken `pad` px larger on every side.
export function topSeen(lenses: readonly FilmLens[], x: number, y: number, dir: number, off: number, long: number): boolean {
  const side = ARENA.pillar.side, U = CUT.low.unseen, dx = Math.cos(dir), dy = Math.sin(dir)
  for (const l of lenses) for (let i = 0; i <= 14; i++) {
    const s = off - U.pad + ((long + 2 * U.pad) * i) / 14
    for (const w of [-1, 0, 1]) for (const z of [0, side / 2, side + U.pad]) if (inPicture(l, x + dx * s - dy * w * (side / 2 + U.pad), y + dy * s + dx * w * (side / 2 + U.pad), z, U.more)) return true
  }
  return false
}
// The same for a cut as it lies: null where no arrow rests beside it.
export function topInRest(c: PillarCut, rest: { from: number; to: number } | undefined): boolean | null {
  return rest ? topSeen(restLenses(Math.max(c.born, rest.from), rest.to), c.x, c.y, c.dir, c.off, c.long) : null
}

// The place a lying top takes among the offsets and the ways of CUT, the ways counted from `first`: the first FREE one.
// A thrown top (low) keeps to the far side, no more than a sixth of a turn off the way from the lens, and starts no nearer than CUT.low.off.
// With lenses of a rest (lensed) it takes the first free place that is `unseen`, on the far side first and then on any side; where none is unseen, the first free place as before.
// With no free place at all: the first way at the first offset.
export function topPlace(first: number, low: boolean, lensed: boolean, free: (dir: number, off: number) => boolean, unseen: (dir: number, off: number) => boolean): { dir: number; off: number } {
  let dir = first, off: number = CUT.off[0], found = false
  for (const far of low && lensed ? [true, false] : [true]) for (const o of CUT.off) {
    if (low && o < CUT.low.off) continue
    for (const w of CUT.ways) {
      if (low && far && Math.abs(w) > 1.05) continue
      if (!free(first + w, o)) continue
      if (!found) { dir = first + w; off = o; found = true }
      if (!lensed || unseen(first + w, o)) return { dir: first + w, off: o }
    }
  }
  return { dir, off }
}

// PROBE ONLY, in no commit: see where it is read below. Off unless the build's environment says VITE_WJA_TOP_HELD=1.
const TOP_HELD = import.meta.env.VITE_WJA_TOP_HELD === '1'

export function pillarCuts(): PillarCut[] {
  const P = ARENA.pillar, half = P.side / 2
  const out: PillarCut[] = []
  for (const b of FILM_BREAKS) {
    if (b.thing !== 'pillar' || (b.how !== 'cut' && b.how !== 'shot') || out.some((c) => c.index === b.index)) continue
    const p = PILLARS[b.index]!
    const how = b.how
    // (Only where a lens stands close to that rest: the camera helper's close rows.)
    const rest = how === 'shot' ? arrowHalts().find((a) => a.to >= b.frame && a.gap >= ARROW.close && Math.hypot(a.x - p.x, a.y - p.y) < CUT.low.near) : undefined
    const low = !!rest
    const waist = P.high * span(CUT.waist[how], hash01(b.id, 1, 400)) * (low ? CUT.low.share : 1)
    const long = P.high - waist - CUT.gone[how]
    const lens = rest ? lensBy(p.x, p.y, Math.max(b.frame, rest.from), rest.to) : null
    // A shot throws the top on along its way; a beam's cut lets it slide off outward, away from the boss, a little along the sweep.
    // Beside a resting arrow it is thrown away from the lens of that rest, so that it lies behind the stump and not before it.
    const first = lens ? Math.atan2(ly(p.y) - lens.y, lx(p.x) - lens.x) : Math.atan2(-(p.y - b.fromY), p.x - b.fromX) + (how === 'cut' ? 0.7 * (hash01(b.id, 2, 400) - 0.5) : 0.3 * (hash01(b.id, 2, 400) - 0.5))
    const free = (dir: number, off: number): boolean => {
      for (let s = off; s <= off + long + 0.01; s += long / 12) {
        const x = p.x + Math.cos(dir) * s, y = p.y - Math.sin(dir) * s
        if (x < half || x > PAGE.w - half || y < half || y > PAGE.h - half) return false
        if (nearKeep(x, y).d < KEEP.clear + half) return false
        if (Math.hypot(x - CUT.home.x, y - CUT.home.y) < CUT.home.clear) return false
        if (low && nearArrow(x, y, b.frame, half + 20)) return false
      }
      return true
    }
    const kept = low ? (CUT.low.face as Readonly<Record<number, number>>)[b.index] : undefined
    // (Out of the picture of that rest, whole, where a free way is: topPlace above.)
    const lenses = rest ? restLenses(Math.max(b.frame, rest.from), rest.to) : []
    let { dir, off } = topPlace(first, low, lenses.length > 0, free, (d, o) => !topSeen(lenses, lx(p.x), ly(p.y), d, o, long))
    // PROBE ONLY, in no commit (the Builder, 5:22 PM MT, December 2: "a probe-only switch (an env name, off by default, in no commit) that also holds the TOP at its old
    // direction"). With VITE_WJA_TOP_HELD=1 in the environment of the build the top of a low stump lies the way its kept face slopes, at the first rest that is free there.
    if (TOP_HELD && kept !== undefined) { dir = kept; off = CUT.off[0]; for (const o of CUT.off) { if (o < CUT.low.off) continue; if (free(kept, o)) { off = o; break } } }
    out.push({ index: b.index, id: b.id, born: b.frame, how, x: lx(p.x), y: ly(p.y), slab: slabOf(p.x, p.y), waist, slope: low ? CUT.low.slope : span(CUT.slope[how], hash01(b.id, 3, 400)), jag: low ? CUT.low.jag : CUT.jag[how], dir, long, off, slide: CUT.slide[how], face: kept ?? dir, ...(low ? { low } : {}) })
  }
  return out
}

// The rubble at the foot of a pillar broken low: small grey lumps round it, none where the arrow rests and none on the kept ground.
export function stumpRubble(c: PillarCut): Lump[] {
  if (!c.low) return []
  const L = CUT.low, out: Lump[] = []
  // (On the camera helper's b029f52a the arrow rests right beside this stump, on several sides in turn: the lumps are sought where it never rests, many tries, the same count as before.)
  for (let j = 0; j < L.rubble * 40 && out.length < L.rubble; j++) {
    const a = 6.283 * hash01(c.id, 10 + j, 402), far = span(L.far, hash01(c.id, 50 + j, 403)), size = span(L.size, hash01(c.id, 90 + j, 404) ** 1.5)
    const x = c.x + Math.cos(a) * far, y = c.y + Math.sin(a) * far
    const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
    if (nearArrow(px, py, c.born, size / 2 + 6) || nearKeep(px, py).d < KEEP.clear + size / 2) continue
    if (px < 12 || px > PAGE.w - 12 || py < 12 || py > PAGE.h - 12) continue
    const slab = slabOf(px, py)
    if (slab < 0) continue
    out.push({ hole: -1, born: c.born, x0: c.x, y0: c.y, x, y, size, flat: 0.5 + 0.45 * hash01(c.id, 130 + j, 402), air: 0.22 + 0.3 * hash01(c.id, 170 + j, 402), high: 14 + 30 * hash01(c.id, 210 + j, 402), spin: 4 + 10 * hash01(c.id, 250 + j, 402), turn: 6.283 * hash01(c.id, 290 + j, 402), pale: hash01(c.id, 330 + j, 402), slab })
  }
  return out
}

// Where the upper part is, `age` seconds after the cut: the middle of its cut face in the arena's frame, and how far it has tipped over (0 upright, a quarter turn lying). At rest for good after `landed`.
export const landed = (c: PillarCut): number => c.slide + CUT.fall + CUT.bounce.seconds
export function halfAt(c: PillarCut, age: number): { x: number; y: number; z: number; tip: number } {
  const side = ARENA.pillar.side
  const dx = Math.cos(c.dir), dy = Math.sin(c.dir)
  const t = Math.max(0, age)
  const q = Math.min(1, t / c.slide) ** 2
  const run = CUT.slid * side * q
  // (A top thrown off a low stump does not slide down the face: it leaves level and flies in an arc.)
  const slope = c.low ? 0 : c.slope
  const ax = c.x + dx * run * Math.cos(slope), ay = c.y + dy * run * Math.cos(slope), az = c.waist - run * Math.sin(slope)
  if (t <= c.slide) return { x: ax, y: ay, z: az, tip: CUT.lean * q }
  const u = Math.min(1, (t - c.slide) / CUT.fall)
  const rx = c.x + dx * c.off, ry = c.y + dy * c.off, rz = side / 2
  const go = 1 - (1 - u) * (1 - u)
  let z = az + (rz - az) * u * u + (c.low ? CUT.low.arc * 4 * u * (1 - u) : 0), tip = CUT.lean + (Math.PI / 2 - CUT.lean) * u ** 1.6
  const v = Math.min(1, Math.max(0, (t - c.slide - CUT.fall) / CUT.bounce.seconds))
  if (u >= 1 && v < 1) { z += CUT.bounce.high * Math.sin(Math.PI * v); tip -= CUT.bounce.tip * Math.sin(Math.PI * v) }
  return { x: ax + (rx - ax) * go, y: ay + (ry - ay) * go, z, tip }
}

// The panes of glass. A shot goes through a pane and it bursts round the hole: a few upright jagged shards stay in its rail, with gaps. The blast of the second stage breaks those lower. The shards lie where they fall.
// (The Builder, 8:38 AM MT: shards. Flat pieces with 3 to 5 sharp corners and straight edges, an edge 6 to 8 px thick on the film's frame, pale frosted grey-green at 55 to 65 per cent so the floor and the fire show through; most 18 to 40 px long on the frame, at most three up to 70; under 14 in view; none over the boss's helm or core or the health bar; none at rest within 80 px of the arrow. The film's lenses stand some 250 to 450 px from the glass and show a px of the floor as 3 to 5 px of the frame: so the sizes here are small.)
export const GLASS = {
  // How thick the glass is, px.
  thick: 1.7,
  // How much of it shows (0 to 1): frosted, and the floor shows through; and the share of the lying pieces that lean on an edge.
  frost: 0.6, lean: 0.3,
  // The hole a shot leaves: its half width along the rail, px.
  shot: { gap: 58 },
  // What stands in the rail after the shot and after the blast: how many shards, how high and how wide (in heights), px; how far one leans and turns, radians.
  rail: { count: [[5, 5.4], [5, 7]], high: [[24, 37], [16, 26]], wide: [0.4, 0.7], lean: 0.3, yaw: 0.5 },
  // The pieces on the floor: how many each break throws, their length, how many of them are big and how long those are, how far they go, the seconds they fly.
  // spin: how far a piece tumbles in flight, radians: slowly, so that it reads as a body and not as a blur.
  shards: 8, shard: [8, 10.5], big: 2, bigger: [13, 15.5], thrown: [40, 170], fly: 0.5, spin: 1.5,
  // A shot's shards leave the rim of the hole, at its two sides: how far from the hole's middle, px, how high that middle is, and the most of a turn up or down from level, radians.
  // (The lens of that moment looks through the hole at the boss: what leaves the sides and goes on outward crosses neither the boss's helm and core nor the bar.)
  ring: { r: [90, 115], high: 100, tilt: 0.5 },
  // The burst itself (the Builder, 9:14 AM MT: 20 to 30 pieces in the first 12 frames, the nearest six 60 to 120 px long on the film's frame, the rest 20 to 50; they fan outward from the two sides of the hole and spin).
  // These fly and do not stay: each breaks to dust where it lands. count: how many a shot throws beside the shards that stay; big: how many of them are large; sizes, px; out: how far along the rail, away from the hole; off: how far from the pane, away from the boss; fly: seconds; spin: radians; up, down: the most of a turn up and down from level they leave at.
  // panes: how many of the large ones are whole pieces of pane, and their length (the Builder, 9:56 AM MT: for the first 10 frames a few large panes turning near the lens, at least twice the size, each with one bright rim).
  burst: { count: 16, big: 6, panes: 4, pane: [34, 48], bigger: [14, 22], size: [5, 10], out: [50, 190], off: [20, 150], fly: 0.6, spin: 5, up: 0.08, down: 0.5 },
  // The clear ground round a resting arrow for glass, px (the Builder, 8:38 AM MT: 80, in every row).
  clear: 80,
  // Round the arrow (the Builder, 7:33 AM MT): within `near` px of any place the film rests it lie at most `few` pieces, none longer than `small` (half the arrow, which is 74 px from corner to corner).
  near: 150, few: 2, small: 36,
  // Half the width of the lane the thrown arrow keeps clear of shards, px.
  lane: 46
} as const

// lean: how far a piece is tipped up on one edge, radians (0: it lies flat). from, high: where it leaves the pane, along the rail from its middle and over the floor.
export interface Shard { x: number; y: number; size: number; wide: number; turn: number; born: number; from: number; high: number; three: boolean; lean: number }
// A shard standing in the rail: where along it (from its middle), how wide, how high, its lean and turn, and which outline.
// A piece of the burst: where it leaves the pane (along the rail from its middle, and over the floor), how far it goes along the rail and off the pane, its size and outline.
export interface Flyer { from: number; high: number; dy: number; dx: number; size: number; wide: number; turn: number; three: boolean; pane: boolean }
export interface RailShard { s: number; w: number; high: number; lean: number; yaw: number; three: boolean }
export interface PaneCut {
  index: number; x: number; y: number; slab: number; long: number
  // the frame of the shot and of the blast (the blast alone when no shot came first), and where along the pane the shot went through (from its middle, arena y)
  shot: number; blown: number; cross: number
  // what stands in the rail after each
  rail: RailShard[][]
  shards: Shard[]
  // what the shot throws that does not stay
  burst: Flyer[]
}

function railOf(id: number, long: number, stage: 0 | 1, cross: number, holed: boolean): RailShard[] {
  const R = GLASS.rail
  const n = Math.round(span(R.count[stage]!, hash01(id, stage, 410)))
  const out: RailShard[] = []
  for (let i = 0; i < n; i++) {
    // Uneven places along the rail, with gaps; none in the hole the shot left.
    let s = -long / 2 + 14 + ((long - 28) * (i + 0.15 + 0.7 * hash01(id, i, 411 + stage))) / n
    if (holed && stage === 0 && Math.abs(s - cross) < GLASS.shot.gap) s = cross + (s >= cross ? 1 : -1) * (GLASS.shot.gap + 6 + 20 * hash01(id, i, 412))
    const high = span(R.high[stage]!, hash01(id, i, 413 + stage))
    out.push({ s, w: high * span(R.wide, hash01(id, i, 414 + stage)), high, lean: (hash01(id, i, 415 + stage) - 0.5) * 2 * R.lean, yaw: (hash01(id, i, 416 + stage) - 0.5) * 2 * R.yaw, three: hash01(id, i, 417 + stage) < 0.5 })
  }
  return out
}

export function paneCuts(): PaneCut[] {
  const out: PaneCut[] = []
  PANES.forEach((p, index) => {
    const rows = FILM_BREAKS.filter((b) => b.thing === 'pane' && b.index === index)
    const shot = rows.find((b) => b.how === 'shot'), blown = rows.find((b) => b.how === 'blown')
    const first = shot ?? blown
    if (!first) return
    const long = p.y1 - p.y0, mid = (p.y0 + p.y1) / 2
    const cross = shot ? Math.max(-long / 2 + 40, Math.min(long / 2 - 40, mid - shot.y)) : 0
    const side = p.x >= CUT.home.x ? 1 : -1
    const shards: Shard[] = []
    let close = 0
    for (const [stage, b] of [[0, shot], [1, blown]] as const) {
      if (!b) continue
      for (let j = 0; j < GLASS.shards; j++) {
        const u = hash01(b.id, j, 430)
        let size = j < GLASS.big ? span(GLASS.bigger, hash01(b.id, j, 431)) : span(GLASS.shard, hash01(b.id, j, 431))
        // Out of the pane where it broke: the shot's from the rim of its hole, at the two sides; the blast's from all along the rail, low. Most go on the way the blow went, away from the boss.
        const edge = hash01(b.id, j, 432) < 0.5 ? 1 : -1, tilt = (hash01(b.id, j, 440) - 0.5) * 2 * GLASS.ring.tilt, r = span(GLASS.ring.r, hash01(b.id, j, 441))
        const from = stage === 0 ? cross + edge * r * Math.cos(tilt) : (hash01(b.id, j, 432) - 0.5) * (long - 30)
        const high = stage === 0 ? GLASS.ring.high + r * Math.sin(tilt) : 5 + 12 * hash01(b.id, j, 437)
        const way = hash01(b.id, j, 433) < 0.82 ? side : -side
        const far = span(GLASS.thrown, u * u) * (way === side ? 1 : 0.45)
        // The arrow went through the hole and lies on its way: no shard comes to rest on that line. A shot's shard goes on outward from the side it left.
        let down = stage === 0 ? mid - from - edge * hash01(b.id, j, 434) * far * 0.5 : mid - from - (hash01(b.id, j, 434) - 0.5) * far * 0.9
        if (shot && Math.abs(down - shot.y) < GLASS.lane + size) down = shot.y + (down >= shot.y ? 1 : -1) * (GLASS.lane + size)
        const half = size / 2 + GLASS.clear - ARROW.gap
        const free = offArrow(p.x + way * far, down, b.frame, half)
        let at = pushClear(free.x, free.y, size / 2, j % 2 === 0)
        for (let k = 0; k < 5 && (nearArrow(at.x, at.y, b.frame, half) || nearKeep(at.x, at.y).d < KEEP.clear); k++) { const o = offArrow(at.x, at.y, b.frame, half + 4 + 16 * k); at = pushClear(o.x, o.y, size / 2 + 8 * k, j % 2 === 0) }
        // Few and small round the arrow: the first two that land near it are small, the rest go further out.
        const reach = GLASS.near - ARROW.gap
        if (nearArrow(at.x, at.y, b.frame, reach + half)) {
          if (close < GLASS.few) { close++; size = Math.min(size, GLASS.small) }
          else for (let k = 0; k < 6 && (nearArrow(at.x, at.y, b.frame, reach + half) || nearKeep(at.x, at.y).d < KEEP.clear); k++) { const o = offArrow(at.x, at.y, b.frame, reach + half + 4 + 20 * k); at = pushClear(o.x, o.y, size / 2 + 8 * k, j % 2 === 0) }
        }
        shards.push({ x: lx(Math.min(PAGE.w - 12, Math.max(12, at.x))), y: ly(Math.min(PAGE.h - 12, Math.max(12, at.y))), size, wide: 0.35 + 0.5 * hash01(b.id, j, 435), turn: hash01(b.id, j, 436) * 6.283, born: b.frame, from, high, three: j % 2 === 1 , lean: hash01(b.id, j, 438) < GLASS.lean ? 0.2 + 0.45 * hash01(b.id, j, 439) : 0 })
      }
    }
    const burst: Flyer[] = []
    if (shot) {
      const B = GLASS.burst
      for (let j = 0; j < B.count; j++) {
        // Half from each side of the hole; the big ones nearest the lens, which stands outside the pane.
        const edge = j % 2 === 0 ? 1 : -1, r = span(GLASS.ring.r, hash01(shot.id, j, 451)), tilt = B.up - (B.up + B.down) * hash01(shot.id, j, 452)
        const big = j < B.big
        const pane = j < B.panes, size = pane ? span(B.pane, hash01(shot.id, j, 455)) : big ? span(B.bigger, hash01(shot.id, j, 455)) : span(B.size, hash01(shot.id, j, 455))
        burst.push({
          // (a pane leaves with its whole length outside the hole)
          from: cross + edge * (r + (pane ? size * 0.5 : 0)) * Math.cos(tilt), high: GLASS.ring.high + r * Math.sin(tilt),
          dy: edge * span(B.out, hash01(shot.id, j, 453)), dx: side * span(B.off, big ? 0.55 + 0.45 * hash01(shot.id, j, 454) : hash01(shot.id, j, 454) * 0.7),
          size, wide: pane ? 0.62 + 0.25 * hash01(shot.id, j, 456) : 0.4 + 0.45 * hash01(shot.id, j, 456), turn: hash01(shot.id, j, 457) * 6.283, three: j % 4 < 2, pane
        })
      }
    }
    out.push({ index, x: lx(p.x), y: ly(mid), slab: slabOf(p.x, mid), long, shot: first.frame, blown: blown ? blown.frame : Infinity, cross, rail: [railOf(first.id, long, shot ? 0 : 1, cross, !!shot), railOf(first.id + 1000, long, 1, cross, !!shot)].map((r, stage) => r.filter((t) => !((stage === 0 ? first.frame <= SIGHT.to && (blown ? blown.frame : Infinity) >= SIGHT.from : (blown ? blown.frame : Infinity) <= SIGHT.to) && inSight(p.x, mid - t.s, t.w / 2)))), shards, burst })
  })
  return out
}
