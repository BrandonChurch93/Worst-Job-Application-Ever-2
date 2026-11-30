// The film's broken pillars, from the one list of breaks: where each is cut or shot through, which way the cut slopes, and where the upper part slides, falls and stays.
// Pure, no three.js; stands.ts draws from these.
import { FILM_BREAKS } from '../../boss/film/breaks'
import { hash01 } from '../../core/random'
import { KEEP, nearKeep, pushClear } from '../clear'
import { ARENA, PAGE, PANES, PILLARS } from '../layout'
import { lx, ly, slabOf } from './plan'
import { ARROW, nearArrow, offArrow } from './arrow'

export const CUT = {
  // The waist: the share of a pillar's height the cut goes through at its middle.
  waist: { cut: [0.42, 0.56], shot: [0.3, 0.5] },
  // How steep the cut face is, radians, and how rough: a beam leaves a clean slanted face, a shot a torn one.
  slope: { cut: [0.3, 0.46], shot: [0.1, 0.22] }, jag: { cut: 1.4, shot: 13 },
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
}

// The height of the cut face over the point (u, v) of the pillar's section, measured from the floor.
export function faceAt(c: PillarCut, u: number, v: number): number {
  const rough = c.jag * (hash01(c.id, Math.round(u * 3) * 31 + Math.round(v * 3), 401) - 0.5) * 2
  return c.waist - Math.tan(c.slope) * (u * Math.cos(c.dir) + v * Math.sin(c.dir)) + rough
}

export function pillarCuts(): PillarCut[] {
  const P = ARENA.pillar, half = P.side / 2
  const out: PillarCut[] = []
  for (const b of FILM_BREAKS) {
    if (b.thing !== 'pillar' || (b.how !== 'cut' && b.how !== 'shot') || out.some((c) => c.index === b.index)) continue
    const p = PILLARS[b.index]!
    const how = b.how
    const waist = P.high * span(CUT.waist[how], hash01(b.id, 1, 400))
    const long = P.high - waist
    // A shot throws the top on along its way; a beam's cut lets it slide off outward, away from the boss, a little along the sweep.
    const first = Math.atan2(-(p.y - b.fromY), p.x - b.fromX) + (how === 'cut' ? 0.7 * (hash01(b.id, 2, 400) - 0.5) : 0.3 * (hash01(b.id, 2, 400) - 0.5))
    const free = (dir: number, off: number): boolean => {
      for (let s = off; s <= off + long + 0.01; s += long / 12) {
        const x = p.x + Math.cos(dir) * s, y = p.y - Math.sin(dir) * s
        if (x < half || x > PAGE.w - half || y < half || y > PAGE.h - half) return false
        if (nearKeep(x, y).d < KEEP.clear + half) return false
        if (Math.hypot(x - CUT.home.x, y - CUT.home.y) < CUT.home.clear) return false
      }
      return true
    }
    let dir = first, off: number = CUT.off[0]
    search: for (const o of CUT.off) for (const w of CUT.ways) if (free(first + w, o)) { dir = first + w; off = o; break search }
    out.push({ index: b.index, id: b.id, born: b.frame, how, x: lx(p.x), y: ly(p.y), slab: slabOf(p.x, p.y), waist, slope: span(CUT.slope[how], hash01(b.id, 3, 400)), jag: CUT.jag[how], dir, long, off, slide: CUT.slide[how] })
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
  const ax = c.x + dx * run * Math.cos(c.slope), ay = c.y + dy * run * Math.cos(c.slope), az = c.waist - run * Math.sin(c.slope)
  if (t <= c.slide) return { x: ax, y: ay, z: az, tip: CUT.lean * q }
  const u = Math.min(1, (t - c.slide) / CUT.fall)
  const rx = c.x + dx * c.off, ry = c.y + dy * c.off, rz = side / 2
  const go = 1 - (1 - u) * (1 - u)
  let z = az + (rz - az) * u * u, tip = CUT.lean + (Math.PI / 2 - CUT.lean) * u ** 1.6
  const v = Math.min(1, Math.max(0, (t - c.slide - CUT.fall) / CUT.bounce.seconds))
  if (u >= 1 && v < 1) { z += CUT.bounce.high * Math.sin(Math.PI * v); tip -= CUT.bounce.tip * Math.sin(Math.PI * v) }
  return { x: ax + (rx - ax) * go, y: ay + (ry - ay) * go, z, tip }
}

// The panes of glass. A shot goes through a pane and it bursts round the hole: it keeps tall jagged remains toward its two ends. The blast of the second stage knocks those down to low teeth with a few splinters left standing. The shards lie where they fall.
export const GLASS = {
  // How thick the glass is drawn, px: the pane's low remains and the pieces on the floor. The approved picture has it thick and frosted.
  thick: 12, deep: 13,
  // How much of it shows (0 to 1): frosted and matte, not clear; and the share of the lying pieces that lean on an edge.
  frost: 0.94, lean: 0.3,
  // After the shot, in shares of the pane's height: what stands at the ends, what is left at the hole; the hole's half width and the run over which the remains climb back up, px.
  // (The Builder, 7:00 AM MT, on the approved picture: no saw-tooth row. What stands is a low uneven stub along the rail.)
  // (The Builder, 8:06 AM MT: no flat pale stub. What stands is a row of separate thick lumps, each with a body and a bright broken top, with gaps between.)
  shot: { ends: [0.06, 0.12], hole: [0.025, 0.05], gap: 58, climb: 150 },
  // After the blast: the ends, the low stub between, how many splinters stand and how tall.
  blown: { ends: [0.04, 0.08], low: [0.025, 0.055], splinters: 0, splinter: [0.2, 0.4] },
  // A lump of the stub: how long, px; how much its top slopes from one end to the other; the least it stands, px; the share of lumps followed by a gap, how wide the gap is, px, and what is left in it, px.
  tooth: [12, 38], notch: [0.6, 1], least: 6, gaps: 0.75, gap: [10, 54], floor: 0.5,
  // The pieces on the floor: how many each break throws (a few, large), their size, how far they go, the seconds they fly.
  // spin: how far a piece tumbles in flight, radians: slowly, so that it reads as a body and not as a blur.
  shards: 7, shard: [22, 68], thrown: [60, 260], fly: 0.5, spin: 1.5,
  // Round the arrow (the Builder, 7:33 AM MT): within `near` px of any place the film rests it lie at most `few` pieces, none longer than `small` (half the arrow, which is 74 px from corner to corner).
  near: 150, few: 2, small: 36,
  // Half the width of the lane the thrown arrow keeps clear of shards, px.
  lane: 46
} as const

// lean: how far a piece is tipped up on one edge, radians (0: it lies flat).
export interface Shard { x: number; y: number; size: number; wide: number; turn: number; born: number; from: number; high: number; three: boolean; lean: number }
export interface PaneCut {
  index: number; x: number; y: number; slab: number; long: number
  // the frame of the shot and of the blast (the blast alone when no shot came first), and where along the pane the shot went through (from its middle, arena y)
  shot: number; blown: number; cross: number
  // the skyline of what stands after each: points (along the pane from its middle, height)
  sky: [number, number][][]
  shards: Shard[]
}

function skyline(id: number, long: number, stage: 0 | 1, cross: number): [number, number][] {
  const T = ARENA.pane
  const out: [number, number][] = []
  const env = (s: number): number => {
    const end = 1 - Math.min(1, (long / 2 - Math.abs(s)) / (long / 2))
    if (stage === 0) {
      const off = Math.abs(s - cross)
      const up = Math.min(1, Math.max(0, (off - GLASS.shot.gap) / GLASS.shot.climb))
      const k = up * up * (3 - 2 * up)
      return T.high * (span(GLASS.shot.hole, hash01(id, Math.round(s / 20), 410)) * (1 - k) + span(GLASS.shot.ends, 0.5 + 0.5 * end) * k)
    }
    return T.high * (span(GLASS.blown.low, hash01(id, Math.round(s / 20), 411)) + (span(GLASS.blown.ends, hash01(id, s > 0 ? 1 : 2, 412)) - GLASS.blown.low[0]) * end ** 5)
  }
  let s = -long / 2, i = 0
  out.push([s, env(s)])
  while (s < long / 2 - 2) {
    // A lump: a body with two upright ends and a top that slopes a little.
    const w = Math.min(long / 2 - s, span(GLASS.tooth, hash01(id, i, 415 + stage)))
    const top = Math.max(GLASS.least, env(s + w / 2) * (0.8 + 0.2 * hash01(id, i, 420 + stage)))
    const slope = span(GLASS.notch, hash01(id, i, 422 + stage)), left = hash01(id, i, 417 + stage) < 0.5
    out.push([s, Math.max(GLASS.least * 0.7, top * (left ? slope : 1))])
    s += w
    out.push([s, Math.max(GLASS.least * 0.7, top * (left ? 1 : slope))])
    if (s < long / 2 - 2 && hash01(id, i, 413 + stage) < GLASS.gaps) {
      const gap = Math.min(long / 2 - s, span(GLASS.gap, hash01(id, i, 414 + stage)))
      out.push([s, GLASS.floor])
      s += gap
      out.push([s, GLASS.floor])
    }
    i++
  }
  out.push([long / 2, env(long / 2)])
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
        let size = span(GLASS.shard, hash01(b.id, j, 431) ** 1.3)
        // Out of the pane where it broke: the shot's from its hole, the blast's from all along it; most go on the way the blow went, away from the boss.
        const from = stage === 0 ? cross + (hash01(b.id, j, 432) - 0.5) * 2 * (GLASS.shot.gap + 50) : (hash01(b.id, j, 432) - 0.5) * (long - 30)
        const way = hash01(b.id, j, 433) < 0.82 ? side : -side
        const far = span(GLASS.thrown, u * u) * (way === side ? 1 : 0.45)
        // The arrow went through the hole and lies on its way: no shard comes to rest on that line.
        let down = mid - from - (hash01(b.id, j, 434) - 0.5) * far * 0.9
        if (shot && Math.abs(down - shot.y) < GLASS.lane + size) down = shot.y + (down >= shot.y ? 1 : -1) * (GLASS.lane + size)
        const free = offArrow(p.x + way * far, down, b.frame, size / 2)
        let at = pushClear(free.x, free.y, size / 2, j % 2 === 0)
        for (let k = 0; k < 5 && (nearArrow(at.x, at.y, b.frame, size / 2) || nearKeep(at.x, at.y).d < KEEP.clear); k++) { const o = offArrow(at.x, at.y, b.frame, size / 2 + 4 + 16 * k); at = pushClear(o.x, o.y, size / 2 + 8 * k, j % 2 === 0) }
        // Few and small round the arrow: the first two that land near it are small, the rest go further out.
        const reach = GLASS.near - ARROW.gap
        if (nearArrow(at.x, at.y, b.frame, reach + size / 2)) {
          if (close < GLASS.few) { close++; size = Math.min(size, GLASS.small) }
          else for (let k = 0; k < 6 && (nearArrow(at.x, at.y, b.frame, reach + size / 2) || nearKeep(at.x, at.y).d < KEEP.clear); k++) { const o = offArrow(at.x, at.y, b.frame, reach + size / 2 + 4 + 20 * k); at = pushClear(o.x, o.y, size / 2 + 8 * k, j % 2 === 0) }
        }
        shards.push({ x: lx(Math.min(PAGE.w - 12, Math.max(12, at.x))), y: ly(Math.min(PAGE.h - 12, Math.max(12, at.y))), size, wide: 0.45 + 0.8 * hash01(b.id, j, 435), turn: hash01(b.id, j, 436) * 6.283, born: b.frame, from, high: 15 + 45 * hash01(b.id, j, 437), three: j % 2 === 1 , lean: hash01(b.id, j, 438) < GLASS.lean ? 0.2 + 0.45 * hash01(b.id, j, 439) : 0 })
      }
    }
    out.push({ index, x: lx(p.x), y: ly(mid), slab: slabOf(p.x, mid), long, shot: first.frame, blown: blown ? blown.frame : Infinity, cross, sky: [skyline(first.id, long, shot ? 0 : 1, cross), skyline(first.id + 1000, long, 1, cross)], shards })
  })
  return out
}
