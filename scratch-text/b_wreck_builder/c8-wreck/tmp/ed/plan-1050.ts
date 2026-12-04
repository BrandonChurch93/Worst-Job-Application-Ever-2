// The wounds of the boss arena in the film, as numbers: where each hole is, its own outline, what it lifts and throws, the trench the swept beam cuts and the ring cracks of the slam.
// Read from the boss helper's one list of breaks and from nothing else. Everything is in the arena's own frame: x = page x - 960, y = 540 - page y, z up, page px. Nothing here draws.
import { FILM_BREAKS, SWEEP, sweepAngleAt, sweepReach, type FilmBreak } from '../../boss/film/breaks'
import { SHOCK, shockAt } from '../../boss/film/act'
import { CUE, SCENE, cueEnd } from '../../boss/film/cues'
import { arrowAt } from '../../boss/film/path'
import { filmLens } from '../../boss/film/shots'
import { hash01 } from '../../core/random'
import { slabAt } from '../lava/slabs'
import { KEEP, nearKeep, pushClear } from '../clear'
import { PAGE } from '../layout'
import { SOLID } from '../../boss/tune'
import { ARROW, BOXES, FINISH, arrowHalts, arrowPasses, asJoin, byFinish, inBoxes, nearArrow, offArrow, pushOff, restsAsJoin, restsAt, type Halt } from './arrow'

export const fps = SCENE.fps
const HOME = { x: 960, y: 548 } as const
export const lx = (x: number): number => x - PAGE.w / 2
export const ly = (y: number): number => PAGE.h / 2 - y

// Every number of the wounds.
export const WOUND = {
  // ride: how much of its slab's pose a wound takes (0 to 1). 1 since the floor's own bodies take the pose (the arena helper's bodies.ts).
  ride: 1,
  // crater: how deep a blown hole is for its radius, the seconds its floor takes to cool, what stays lit for good, the sides of its bowl and its rings.
  crater: { deep: 0.62, cool: 3, kept: 0.36, sides: 30, rings: [1, 0.86, 0.66, 0.42, 0.2, 0], fall: [0, 0.34, 0.66, 0.88, 1, 1], lobes: [0.12, 0.13, 0.1, 0.07], long: [1.05, 1.3] },
  // pit: the same for one shot of a strafing gun: long in the gun's line, shallow, soon cold. grow: its radius for the list's; soot: how far its soot reaches for a crater's.
  // Beside a place the arrow rests at (`off` px past his clear ground), or where he passes within `pass` px of its middle at any later frame, a pit keeps the smaller size and soot it had (near):
  // the hole does not come nearer to him than it was.
  pit: { deep: 0.5, cool: 0.9, kept: 0.1, sides: 16, lobes: [0.2, 0.12, 0.12, 0.06], long: [1.25, 1.6], grow: 0.95, soot: 0.85, off: 40, pass: 80, near: 0.62 },
  // wedge: the pieces of floor a blast lifts round its rim: how many, how long for the radius, how thick, how far tipped (radians), the seconds they take to come up.
  // hop: how high a plate jumps as the shock wall lifts it, in heights of that wall; hopLong: seconds.
  wedge: { count: [5, 8], long: [0.7, 1.15], thick: [8, 14], tip: [0.22, 0.75], rise: 0.09, pit: [3, 5], hop: 0.9, hopLong: 0.2, finish: 0 },
  // rubble: thrown pieces that stay where they fall: how many, their size, how far for the radius, the seconds in the air, how high.
  rubble: { count: [12, 18], size: [4, 13], far: [1.25, 4.6], air: [0.22, 0.62], high: [24, 150], chips: [4, 7], chip: [2.2, 5.5], spread: 0.6 },
  // crack: ring and ray cracks round a crater, in radii; widths in px.
  crack: { taper: 1.25, ring: [1.3, 1.75], rays: [5, 8], ray: [1.6, 3.2], wide: 5, ringWide: 3.4, step: 10, bend: 0.42, fine: 2.6 },
  // puff: dust thrown out once when a hole is made and smoke that keeps rising from it: how many, sizes for the radius, how far out and how high (px).
  puff: { dust: 7, dustSize: 0.8, out: [1.2, 2.6], smoke: 6, smokeSize: 0.9, high: [90, 190], pit: 2, trench: 3, trenchSize: 26, trenchHigh: [50, 120] },
  // burnt: the ground round the fallen boss (the Builder, 6:37 AM MT: a dark burnt middle, soot and cooled crust). How far it reaches, px; how dark; its outline's corners; px a frame its edge runs out; frames in which the old glow there dies.
  burnt: { reach: 340, dark: 0.88, sides: 30, speed: 34, cool: 24 },
  // soot: the stain thrown downrange, in radii.
  soot: { near: 1.6, far: 3.4, sides: 22, dark: 0.8 },
  // (The Builder, 8:06 AM MT, on the approved picture: a pale ash margin outside the char, cream white and soft with black flecks on it, about as wide as the char band on each side; the molten blotches small, in two fine rows along the inner edges of the char.)
  // ash: how far the margin reaches beyond the char, px; how much of it shows; within how many px of a resting arrow it thins to nothing, so that the white arrow never lies on pale ash.
  // trench: the channel the swept beam cuts. Steps along it, half width and its play, depth, where its lips, scorch and glow end (px from the middle), cooling seconds, what stays lit.
  trench: { steps: 230, half: 6.5, deep: 20, lip: 20, char: [40, 52], halo: 84, fleck: [8, 84], flecks: 0.95, glow: 20, ash: { wide: [56, 92], dark: 0.8, clear: 120 }, molten: { island: [70, 190], gap: [80, 210], every: 3, strand: [6, 17], thick: [2, 3.8], turn: 1.25, swell: [0.3, 1.3], knot: 7, fork: 0.6, at: [0.42, 0.9], cool: 5, kept: 0.7 }, chip: [3, 10], thrown: [16, 120], slag: { every: 5, size: [9, 19], at: [0.7, 1.08], glass: 13, chunk: [34, 62], lip: [0.7, 1.3], clear: 180 }, run: [3, 14], bite: 0.3, biteWide: [1.5, 2.2], runWide: [0.7, 1.2], lipWide: [3, 9], cool: 3.4, kept: 0.3, wobble: 7 },
  // slam: the ring cracks through the slabs: first radius, step, count, px a frame the ring runs, widths, cooling, what stays lit.
  // fissure: a wide crack is a cut through the floor. From what width it opens, px; how its width changes along it; how deep it is for its half width; its broken lip, px; the soot at its edge, px; its glow.
  fissure: { open: 6, vary: [0.6, 1.45], deep: 1.7, lip: [2.5, 7], gaps: 0.3, soot: 7, glow: 16 },
  slam: { first: 140, step: 150, rings: 3, speed: 46, wide: 24, ringWide: 10, glow: 8, cool: 0.6, kept: 0.34, gap: 0.3, edge: 10, rays: 9, root: [55, 95], ray: [420, 900], forks: 2, taper: 0.55, hot: 0.2, plate: { every: [70, 150], least: 9, long: [30, 62], wide: [44, 96], thick: [10, 17] }, thrown: { count: 40, far: [110, 640], size: [8, 26] }, stains: 16, stain: [70, 170], stainFar: [60, 470], stainDark: 0.5, dust: 12, dustSize: [110, 190], dustFar: [140, 420], near: { chips: 26, far: [80, 270], size: [6, 19], hop: [5, 16], air: [0.1, 0.2], hair: 7, hairFrom: [50, 110], hairLong: [90, 230], hairWide: 1.6, hairMost: 2.6, hairStep: 5 }, front: { plates: 5, tries: 320, far: [118, 210], long: [28, 46], wide: [44, 72], thick: [3.2, 4.4], rise: [2.4, 3.6], apart: 70, fan: 3.1416 }, grit: { stones: 14, size: [1.6, 4.4], thick: [0.5, 0.8], by: [2, 9], hop: [2, 6], air: [0.08, 0.16] }, frontWas: { plates: 5, tries: 40, far: [100, 175], long: [42, 64], wide: [60, 98], tip: [0.16, 0.36], apart: 82, fan: 3.1416 } }
} as const

const h = (a: number, b: number, c: number): number => hash01(a, b, c)
const span = (r: readonly [number, number] | readonly number[], u: number): number => r[0]! + (r[1]! - r[0]!) * u

// Which slab a place of the page lies on: the arena helper's own law.
export const slabOf = (x: number, y: number): number => slabAt(x, y)

export type HoleKind = 'crater' | 'pit' | 'slam' | 'gun'
export interface Hole {
  id: number
  kind: HoleKind
  // the film frame it is made at
  born: number
  // its middle and radius, in the arena's frame
  x: number; y: number; r: number
  deep: number
  // the way the blow went (radians, arena frame), and how long the hole is that way
  dir: number
  long: number
  // its own outline: r * (1 + sum of amp[i] * cos(n[i] * angle - phase[i])) for n = 1, 2, 3, 5
  amp: [number, number, number, number]
  phase: [number, number, number, number]
  cool: number
  kept: number
  slab: number
  // a strafing gun's pit beside a place the arrow rests at or passes: it stays small
  close?: boolean
}

const N = [1, 2, 3, 5] as const
// The hole's edge at an angle of its own frame (0 is downrange), as a distance from its middle before the stretch.
export function edgeOf(o: Hole, angle: number): number {
  let k = 1
  for (let i = 0; i < 4; i++) k += o.amp[i]! * Math.cos(N[i]! * angle - o.phase[i]!)
  return o.r * k
}
// A place on the hole's edge, or `at` of the way out to it, in the arena's frame.
export function onEdge(o: Hole, angle: number, at = 1): { x: number; y: number } {
  const e = edgeOf(o, angle) * at
  const qx = e * Math.cos(angle) * o.long, qy = e * Math.sin(angle)
  const c = Math.cos(o.dir), s = Math.sin(o.dir)
  return { x: o.x + qx * c - qy * s, y: o.y + qx * s + qy * c }
}
// Whether a place of the floor lies in the hole's mouth: the same law the picture throws pixels away by.
export function inMouth(o: Hole, x: number, y: number): boolean {
  const c = Math.cos(o.dir), s = Math.sin(o.dir)
  const dx = x - o.x, dy = y - o.y
  const qx = (dx * c + dy * s) / o.long, qy = -dx * s + dy * c
  return Math.hypot(qx, qy) < edgeOf(o, Math.atan2(qy, qx))
}

function holeOf(b: FilmBreak): Hole {
  const shot = b.how === 'shot'
  const kind: HoleKind = b.thing === 'gun' ? 'gun' : shot ? 'pit' : b.cue === 'SLAM' ? 'slam' : 'crater'
  const law = shot ? WOUND.pit : WOUND.crater
  const s = b.id
  // The slam's feet come straight down: no downrange. A rocket and a volley come in from the boss's side and throw away from it.
  const dir = Math.atan2(-(b.y - b.fromY), b.x - b.fromX) + (kind === 'pit' ? 0 : 0.5 * (h(s, 1, 301) - 0.5))
  const amp: Hole['amp'] = [law.lobes[0] * (0.4 + 0.6 * h(s, 2, 301)), law.lobes[1] * (0.3 + 0.7 * h(s, 3, 301)), law.lobes[2] * (0.2 + 0.8 * h(s, 4, 301)), law.lobes[3] * (0.3 + 0.7 * h(s, 5, 301))]
  const phase: Hole['phase'] = [0.6 * (h(s, 6, 301) - 0.5), 6.283 * h(s, 7, 301), 6.283 * h(s, 8, 301), 6.283 * h(s, 9, 301)]
  const close = shot && (nearArrow(b.x, b.y, b.frame, WOUND.pit.off) || arrowPasses(b.x, b.y, b.frame, WOUND.pit.pass))
  const r = b.r > 0 ? b.r * (shot ? (close ? WOUND.pit.near : WOUND.pit.grow) : 0.85 + 0.3 * h(s, 10, 301)) : 40
  return {
    id: b.id, kind, born: b.frame, x: lx(b.x), y: ly(b.y), r, deep: r * law.deep * (0.8 + 0.4 * h(s, 11, 301)), dir,
    long: kind === 'slam' ? 1 : span(law.long, h(s, 12, 301)), amp, phase, cool: law.cool * (0.7 + 0.6 * h(s, 13, 301)), kept: law.kept * (0.6 + 0.8 * h(s, 14, 301)), slab: slabOf(b.x, b.y), ...(close ? { close } : {})
  }
}

// Every hole of the list: the craters, the pits of the strafing guns, the slam's two, and the one under each corner gun that is blown or cut (the first break of a gun only).
export const HOLES: readonly Hole[] = (() => {
  const guns = new Set<number>()
  const out: Hole[] = []
  for (const b of FILM_BREAKS) {
    if (b.thing === 'crater') out.push(holeOf(b))
    else if (b.thing === 'gun' && !guns.has(b.index)) { guns.add(b.index); out.push(holeOf(b)) }
  }
  return out
})()

// A piece of floor lifted at a hole's rim: where its low outer end lies, the way it points (outward), its three sizes and how far it is tipped up.
// from: the film frame it lifts at, where that is not the frame its hole opens (the slam's plates lift as the shock wall reaches them).
// gone: the film frame from which the plate is no longer there (the cut's lip slabs behind the arrow's last walk).
// lip: a large slab of the cut's lips (furrow.ts, FURROW.lift), which the Builder allowed inside the button's kept ground (8:09 PM MT): the button's sweep does not take it; its own test holds its limits.
export interface Wedge { hot?: boolean; lip?: boolean; gone?: number; hole: number; x: number; y: number; out: number; long: number; wide: number; thick: number; tip: number; turn: number; shade: number; slab: number; cold?: boolean; low?: boolean; sink?: number; from?: number; life?: readonly number[]; seed?: number; back?: readonly [number, number, number]; heave?: boolean; quick?: number; settle?: readonly [number, number, number]; whole?: boolean; shape?: number }
// (Wedge.settle: a piece the slam's wall heaves and leaves tilted: [held, down, kept]: it begins to sink `held` seconds after `from`, takes `down` seconds, and keeps the
// share `kept` of its tip. Wedge.whole: drawn heaved whole, as a lip of the wall is: a dark broken face under its low end, low.ts HEAVE.under.)
// (Wedge.shape: which of low.ts HEAVE_SHAPES it is cut to, an angular outline with straight broken edges; none: the one ragged outline of a low piece.)
// (Wedge.heave: drawn as a solid wedge of the floor (low.ts heaveGeometry): flush at its low end, its broken end long * sin(tip) high, dark faced, with a lit lip.)
// (Wedge.hot: a lip of the slam's wall that shows a thin hot edge in the gap under its low end: only those no lens shows near the Submit button, LIP_GAP.button.)
// (Wedge.quick: the seconds a piece takes to come up, where that is not WOUND.wedge.rise: the slab under him and the plates by him are up within two frames.)
// (Wedge.back: a plate the slam's wall only heaves: [up, held, down] in seconds from `from`: it tips up in `up`, begins to lie back at `held` and is flat and gone `down` later.)
export function wedgesOf(o: Hole, n: number): Wedge[] {
  const big = o.kind !== 'pit'
  const count = Math.round(span(big ? WOUND.wedge.count : WOUND.wedge.pit, h(o.id, 20, 302)))
  const out: Wedge[] = []
  for (let j = 0; j < count; j++) {
    const a = ((j + 0.8 * (h(o.id, 21 + j, 302) - 0.5)) / count) * 6.283
    // Fewer and smaller on the side the blow came from: the floor is thrown downrange.
    const down = 0.5 + 0.5 * Math.cos(a)
    if (!big && down < 0.25) continue
    const long = o.r * span(WOUND.wedge.long, h(o.id, 40 + j, 302)) * (big ? 0.75 + 0.35 * down : 0.9)
    const p = onEdge(o, a, 1.02)
    const q = onEdge(o, a, 1.3)
    const outward = Math.atan2(q.y - p.y, q.x - p.x)
    const wide = Math.min(long * 1.5, ((6.283 * o.r) / count) * (0.62 + 0.4 * h(o.id, 80 + j, 302)))
    const thick0 = span(WOUND.wedge.thick, h(o.id, 100 + j, 302)) * (big ? 1 : 0.5)
    // Round the place the arrow stands for the finish a plate lies nearly flat: its top no higher than the finish allows.
    const free = span(WOUND.wedge.tip, h(o.id, 60 + j, 302))
    const flat = byFinish(p.x + Math.cos(outward) * long * 0.5 + PAGE.w / 2, PAGE.h / 2 - (p.y + Math.sin(outward) * long * 0.5), long * 0.5 + WOUND.wedge.finish)
    // Nor does one stand in the way of a low lens (WAY below; MEASURED 4:03 AM MT, December 2, on the slam tree: eleven plates round the strafing guns' pits stood 8 to 18 px high
    // within 130 px of the slam's low eye or between it and him). There the plate stays, as a thin broken slab lying nearly flat: its top no higher than WAY.low.
    const low = long * Math.sin(free) + thick0 > WAY.low && inWay(p.x + Math.cos(outward) * long * Math.cos(free), p.y + Math.sin(outward) * long * Math.cos(free), long * 0.6)
    const thick = low ? Math.min(thick0, WAY.low * 0.6) : thick0
    const tip = low ? Math.asin((WAY.low - thick) / long) : flat ? Math.min(free, Math.asin(Math.max(0, FINISH.high - 2 - thick) / long)) : free
    const wx = p.x + Math.cos(outward) * long * Math.cos(tip), wy = p.y + Math.sin(outward) * long * Math.cos(tip)
    // No lifted piece where the arrow rests afterwards.
    if (nearArrow(wx + PAGE.w / 2, PAGE.h / 2 - wy, o.born, long + 20)) continue
    // (The sheet critic on sheet 81s, 6:04 AM MT, December 2, of such a plate through the slam's low lens: "a ribbon lying on the floor"; "out of this view, or solid and
    // dark-sided; either".) In a low lens's way it is a solid wedge of the floor (Wedge.heave): no hollow under it, dark broken sides, a lit lip; and none is broken loose on the
    // slab he lies on when the slam lands, which breaks then (TIPPED.under).
    if (low && onLay(wx, wy, long / 2)) continue
    out.push({ hole: n, x: wx, y: wy, out: outward, long, wide, thick, tip, turn: 0.5 * (h(o.id, 120 + j, 302) - 0.5), shade: low ? 0.9 + 0.1 * h(o.id, 140 + j, 302) : 0.62 + 0.38 * h(o.id, 140 + j, 302), slab: o.slab, ...(low ? { heave: true } : {}) })
  }
  return out
}

// Where a thrown piece may rest, in page px: on the page, and never on the ground the arena keeps clear for the arrow's last stand.
// The box round the health bar (the boss helper's, page px) and a margin: nothing thrown comes to rest in it and no plate lifts in it.
export const overBar = (px: number, py: number, more = 24): boolean => px > SOLID.bar[0] - more && px < SOLID.bar[2] + more && py < SOLID.bar[3] + more
function rest(px: number, py: number, salt: number, born: number): { x: number; y: number } {
  const inside = (q: { x: number; y: number }) => ({ x: Math.min(PAGE.w - 8, Math.max(8, q.x)), y: Math.min(PAGE.h - 8, Math.max(8, q.y)) })
  if (overBar(px, py)) py = SOLID.bar[3] + 24 + (salt % 7) * 9
  // Nor where the arrow rests from then on.
  const free = inside(offArrow(px, py, born, 14))
  let at = inside(pushClear(free.x, free.y, 14, salt % 2 === 0))
  for (let k = 0; k < 3 && nearArrow(at.x, at.y, born, 0); k++) at = inside(offArrow(at.x, at.y, born, 14 + 10 * k))
  // (The wiring helper's draft base de41714c, December 1, 11:15 PM MT, the fight helper's new path with the film-only lengths on: the push off the arrow's rests above came last and put
  // five thrown pieces back onto the ground kept for his last walk, as near as 102 px to its line where 140 is kept; with the lengths off, fourteen.) Both hold at once: a piece the
  // push off his rests has left on the kept ground is set at the kept ground's edge again and slid along that edge, 12 px at a time to either side, to the nearest place where he
  // does not rest. Where the first push already left it clear of both, as on every piece of join cb4be3a6, nothing is changed.
  if (nearKeep(at.x, at.y).d >= KEEP.clear) return at
  const edge = inside(pushClear(at.x, at.y, 14, salt % 2 === 0))
  // (MEASURED 7:15 AM MT, December 2, on the slam tree: nine pieces of five wounds slid to the one first free place, page (475,496), and lay there as one heap: the "white box"
  // of sheet 82o.) Not every piece to the first free place: each takes one of the first REST_SPREAD.places free places along the edge by its own number and stands
  // off the edge by its own measure.
  let skip = Math.floor(h(salt, Math.round(px), 415) * REST_SPREAD.places), first: { x: number; y: number } | null = null
  const off = 14 + REST_SPREAD.off * h(salt, Math.round(py), 416)
  for (let k = 0; k <= 40; k++) for (const s of salt % 2 === 0 ? [1, -1] : [-1, 1]) {
    if (k === 0 && s !== (salt % 2 === 0 ? 1 : -1)) continue
    const q = inside(pushClear(edge.x + s * k * 12, edge.y, off, salt % 2 === 0))
    if (nearKeep(q.x, q.y).d < KEEP.clear || nearArrow(q.x, q.y, born, 0) || overBar(q.x, q.y)) continue
    first ??= q
    // (and none of them to rest close before a low lens: a 4 px stone lay 110 px from the slam's low eye and read as a dark smear 25 film px wide, 7:25 AM MT)
    if (inWay(lx(q.x), ly(q.y), REST_SPREAD.eye, CUE.TURN, false)) continue
    if (skip-- <= 0) return q
  }
  return first ?? edge
}
const REST_SPREAD = { places: 7, off: 26, eye: 60 } as const
// A thrown piece: where it starts, where it comes to rest and stays, its size, the seconds it is in the air and how high it goes.
// chunk: a small block broken out of the floor, drawn in the floor's own stuff with a pale top and dark broken sides, lying on its flat side (not a tumbled stone).
export interface Lump { hole: number; born: number; x0: number; y0: number; x: number; y: number; size: number; flat: number; air: number; high: number; spin: number; turn: number; pale: number; slab: number; glass?: boolean; gone?: number; streak?: number; plate?: boolean; chunk?: boolean; thick?: number; breaks?: boolean; slab0?: number; lava?: boolean; floor?: boolean; face?: [number, number, number]; faceAt?: number; rollRate?: number }
export function rubbleOf(o: Hole, n: number): Lump[] {
  const big = o.kind !== 'pit'
  const R = WOUND.rubble
  const count = Math.round(span(big ? R.count : R.chips, h(o.id, 20, 303)))
  const out: Lump[] = []
  for (let j = 0; j < count; j++) {
    const u = h(o.id, 30 + j, 303)
    // Downrange for the most part: a cone for a gun's pit, nearly all round for a blast.
    const a = o.dir + (big ? 6.283 * (h(o.id, 50 + j, 303) - 0.5) * (0.45 + 0.55 * h(o.id, 70 + j, 303)) : R.spread * 2 * (h(o.id, 50 + j, 303) - 0.5))
    const far = o.r * o.long * span(R.far, u * u) * (big ? 1 : 1.5)
    const x = o.x + Math.cos(a) * far, y = o.y + Math.sin(a) * far
    const { x: px, y: py } = rest(x + PAGE.w / 2, PAGE.h / 2 - y, j, o.born)
    out.push({
      hole: n, born: o.born, x0: o.x, y0: o.y, x: lx(px), y: ly(py), size: span(big ? R.size : R.chip, h(o.id, 90 + j, 303) ** 1.6), flat: 0.45 + 0.5 * h(o.id, 110 + j, 303),
      air: span(R.air, u), high: span(R.high, h(o.id, 130 + j, 303)) * (big ? 1 : 0.3), spin: 4 + 14 * h(o.id, 150 + j, 303), turn: 6.283 * h(o.id, 170 + j, 303), pale: h(o.id, 190 + j, 303), slab: slabOf(px, py)
    })
  }
  return out
}
// Where a thrown piece is, `age` seconds after its hole was made: on its way, then at rest for good.
export function lumpAt(l: Lump, age: number): { x: number; y: number; z: number; turn: number; shown: boolean } {
  if (age < 0) return { x: l.x0, y: l.y0, z: 0, turn: l.turn, shown: false }
  const k = Math.min(1, age / l.air)
  // (A piece that is gone at the end of its flight does not come down: it rises to its height and is taken there.)
  const z = l.size * l.flat * 0.5 + l.high * (l.gone !== undefined ? 1 - (1 - k) ** 2 : 4 * k * (1 - k))
  return { x: l.x0 + (l.x - l.x0) * k, y: l.y0 + (l.y - l.y0) * k, z, turn: l.turn + l.spin * Math.min(age, l.air), shown: true }
}

// A crack as a line of places with a width at each, the film frame it opens at, and how it is lit: `hot` 0 to 1 of it glows, `kept` of the glow stays for good.
// `lip`: wide enough to show the lit side of its groove.
export interface Crack { pts: { x: number; y: number; w: number; a?: number }[]; born: number; hot: number; cool: number; kept: number; glow: number; lip?: boolean; fork?: boolean; torn?: boolean; dim?: number; wave?: boolean; ends?: readonly [boolean, boolean]; main?: boolean }

const inPage = (x: number, y: number, edge: number): boolean => x > -PAGE.w / 2 + edge && x < PAGE.w / 2 - edge && y > -PAGE.h / 2 + edge && y < PAGE.h / 2 - edge

// One crack: it runs out from its root, bending as it goes, thick at the root and thin at its end, and `forks` more leave it on the way.
function run(out: Crack[], seed: number, salt: number, x: number, y: number, a: number, reach: number, wide: number, forks: number, life: Omit<Crack, 'pts'>, edge: number, taper: number = WOUND.crack.taper): void {
  const C = WOUND.crack
  const pts: Crack['pts'] = [{ x, y, w: wide }]
  const at = Array.from({ length: forks }, (_, k) => 0.2 + 0.5 * h(seed, salt * 8 + k, 340))
  for (let d = C.step, i = 0; d < reach; d += C.step, i++) {
    a += C.bend * (h(seed, salt * 64 + i, 341) - 0.5)
    x += Math.cos(a) * C.step
    y += Math.sin(a) * C.step
    if (!inPage(x, y, edge)) break
    const w = wide * (1 - d / reach) ** taper
    pts.push({ x, y, w })
    for (let k = 0; k < forks; k++) {
      if (Math.abs(d - at[k]! * reach) >= C.step / 2) continue
      const turn = (h(seed, salt * 8 + k, 342) < 0.5 ? -1 : 1) * (0.45 + 0.5 * h(seed, salt * 8 + k, 343))
      run(out, seed, salt * 5 + k + 11, x, y, a + turn, (reach - d) * (0.45 + 0.35 * h(seed, salt * 8 + k, 344)), w * 0.75, forks > 1 ? 1 : 0, life, edge, taper)
    }
  }
  if (pts.length > 2) out.push({ ...life, pts })
}
// A torn dry crack: straight pieces of unlike length meeting at kinks, its width other at every step, a break on its way, a chip out of its lip. It stops at the bare floor.
function torn(out: Crack[], seed: number, x: number, y: number, a: number, reach: number, wide: number, life: Omit<Crack, 'pts'>): void {
  const N = WOUND.slam.near, step = N.hairStep
  let pts: Crack['pts'] = []
  const close = (): void => { if (pts.length > 2) out.push({ ...life, pts }); pts = [] }
  const gap = 0.3 + 0.4 * h(seed, 1, 345), chip = 0.15 + 0.6 * h(seed, 2, 345)
  let piece = 0, left = 0, k = 1, broke = false, chipped = false, forked = false
  for (let d = 0; d < reach; d += step) {
    if (left <= 0) {
      // a new straight piece: a kink of a quarter to three quarters of a right angle, to one side or the other, and a width of its own
      if (piece > 0) a += (h(seed, 10 + piece, 346) < 0.5 ? -1 : 1) * (0.35 + 0.8 * h(seed, 20 + piece, 346))
      left = reach * (0.1 + 0.26 * h(seed, 30 + piece, 346))
      k = 0.35 + 1.1 * h(seed, 40 + piece, 346)
      // (The sheet critic on sheet 75a: forks.) Once, at a kink past its middle, a thinner crack forks off to the other side and runs a third as far.
      if (!forked && seed < 2000 && piece > 0 && d >= 0.45 * reach) {
        forked = true
        torn(out, seed + 2000, x, y, a + (h(seed, 9, 345) < 0.5 ? -1 : 1) * (0.5 + 0.5 * h(seed, 11, 345)), reach * (0.28 + 0.14 * h(seed, 12, 345)), wide * 0.7, life)
      }
      // the chip: a short wide notch out of the lip at this kink
      if (!chipped && piece > 0 && d >= chip * reach) {
        chipped = true
        const b = a + (h(seed, 3, 345) < 0.5 ? -1 : 1) * (1.1 + 0.5 * h(seed, 4, 345)), long = 5 + 5 * h(seed, 5, 345)
        out.push({ ...life, pts: [{ x, y, w: wide * 1.5 }, { x: x + Math.cos(b) * long * 0.5, y: y + Math.sin(b) * long * 0.5, w: wide * 1.1 }, { x: x + Math.cos(b) * long, y: y + Math.sin(b) * long, w: 0.3 }] })
      }
      piece++
    }
    // the break: it stops, and goes on a few px on and to the side
    if (!broke && d >= gap * reach) {
      broke = true
      close()
      const side = (h(seed, 6, 345) < 0.5 ? -1 : 1) * (3 + 3 * h(seed, 7, 345)), on = 6 + 6 * h(seed, 8, 345)
      x += Math.cos(a) * on - Math.sin(a) * side
      y += Math.sin(a) * on + Math.cos(a) * side
    }
    if (!inPage(x, y, 6) || inBare(x, y, 0, BARE.patch)) break
    const end = Math.min(1, (reach - d) / (0.3 * reach)), start = pts.length === 0 ? 0.25 : 1
    pts.push({ x, y, w: Math.min(N.hairMost, Math.max(0.25, wide * k * start * end ** 0.8 * (0.55 + 0.9 * h(seed, 100 + Math.round(d / step), 347)))) })
    x += Math.cos(a) * step
    y += Math.sin(a) * step
    left -= step
  }
  close()
}
// A ring as broken arcs, each thin at both its ends.
function arcs(out: Crack[], seed: number, at: (angle: number, i: number) => { x: number; y: number }, steps: number, gap: number, wide: number, life: Omit<Crack, 'pts'>, edge: number): void {
  let pts: Crack['pts'] = []
  const close = (): void => {
    if (pts.length > 3) out.push({ ...life, pts: pts.map((p, i) => ({ x: p.x, y: p.y, w: wide * Math.sin((Math.PI * (i + 0.5)) / pts.length) ** 0.7 })) })
    pts = []
  }
  for (let i = 0; i <= steps; i++) {
    const p = at((i / steps) * 6.283, i)
    if (h(seed, Math.floor(i / 6), 345) < gap || !inPage(p.x, p.y, edge)) { close(); continue }
    pts.push({ x: p.x, y: p.y, w: wide })
  }
  close()
}

// No crack runs under the arrow where it rests afterwards: there the crack bends round the clear ground and lies beside it.
// By the two boxes of the walk (BOXES in arrow.ts; the Builder, 3:26 and 3:42 AM MT, December 2): a crack that lies in their picture, on the join's rests or on the film's, is laid
// as the join had it, whole, so the ground round the words is the ground he saw; where such a crack would then run under a place the arrow rests at now, it breaks off at the
// clear ground and goes on beyond it (its ends thinned over three points). Every other crack bends round his rests as before.
function beside(c: Crack): Crack[] {
  const now = besideOf(c, arrowHalts())
  if (restsAsJoin()) return [now]
  const P = (p: { x: number; y: number; w: number }): boolean => inBoxes(p.x + PAGE.w / 2, PAGE.h / 2 - p.y, p.w / 2)
  const was = besideOf(c, asJoin())
  if (!was.pts.some(P) && !now.pts.some(P)) return unknot(c, now)
  const more = c.hot > 0 ? ARROW.hot : 0
  const under = (p: { x: number; y: number; w: number }): boolean => arrowHalts().some((a) => a.to >= c.born && Math.hypot(p.x + PAGE.w / 2 - a.x, PAGE.h / 2 - p.y - a.y) < a.gap + p.w / 2 + more)
  const out: Crack[] = []
  let run: Crack['pts'] = []
  const close = (): void => { if (run.length > 1) out.push({ ...was, pts: run }); run = [] }
  was.pts.forEach((p) => { if (under(p)) close(); else run.push(p) })
  close()
  if (out.length === 1 && out[0]!.pts.length === was.pts.length) return [was]
  return out.map((k) => ({ ...k, pts: k.pts.map((p, i) => ({ ...p, w: p.w * Math.min(1, (Math.min(i, k.pts.length - 1 - i) + 1) / 3) })) }))
}
// (The sheet critic on sheet 79s, 4:37 AM MT, December 2: "name the glowing lump at the lower right; if it is yours, make it a lit break, not a ball". MEASURED 5:45 AM MT on the
// slam tree: it was the slam's crack 24. Along his crawl the rests lie in a row, each half a gap on; every place of the crack that lay in one gap was moved straight out of it, on
// its own, and so its 30 places stood in two knots, 16 of them within 15 px of (387,595) and four within 13 px of (135,615), with one step of 250 px between: a wide glowing cut
// folded on itself 148 px from the low lens's eye, and one long glowing bar across the floor to it.) Where bending a crack round the rests has folded it back on itself, squeezed
// its places together or pulled two of them apart, it breaks off there and goes on where it runs true again: a step holds if it is still `short` to `long` times as long as it was
// laid and has not turned more than about `turn` (its cosine) from its line; nor does a place hold that lies further from where it was laid than one bend can move it (a rest's gap and 4 px, and ARROW.hot for a glowing one); a piece of fewer than
// `least` places or shorter than `span` px is not drawn; a broken end thins over three places.
export const UNKNOT = { short: 0.4, long: 2.5, turn: 0.2, least: 4, span: 40 } as const
function unknot(c: Crack, now: Crack): Crack[] {
  const n = c.pts.length
  if (now.pts.length !== n || n < 2) return [now]
  const holds = (i: number): boolean => {
    const a = c.pts[i]!, b = c.pts[i + 1]!, p = now.pts[i]!, q = now.pts[i + 1]!
    const was = Math.hypot(b.x - a.x, b.y - a.y), is = Math.hypot(q.x - p.x, q.y - p.y)
    if (was < 1e-6) return true
    return is >= UNKNOT.short * was && is <= UNKNOT.long * was + 2 && ((b.x - a.x) * (q.x - p.x) + (b.y - a.y) * (q.y - p.y)) / (was * is) >= UNKNOT.turn
  }
  const most = ARROW.gap + 4 + (c.hot > 0 ? ARROW.hot : 0)
  const moved = (i: number): boolean => Math.hypot(now.pts[i]!.x - c.pts[i]!.x, now.pts[i]!.y - c.pts[i]!.y) > most
  const runs: { from: number; to: number }[] = []
  let from = -1
  for (let i = 0; i < n; i++) {
    if (moved(i)) { if (from >= 0) runs.push({ from, to: i - 1 }); from = -1; continue }
    if (from < 0) from = i
    if (i + 1 < n && !holds(i)) { runs.push({ from, to: i }); from = -1 }
  }
  if (from >= 0) runs.push({ from, to: n - 1 })
  if (runs.length === 1 && runs[0]!.from === 0 && runs[0]!.to === n - 1) return [now]
  const reach = (r: { from: number; to: number }): number => { let d = 0; for (let i = r.from; i < r.to; i++) d += Math.hypot(now.pts[i + 1]!.x - now.pts[i]!.x, now.pts[i + 1]!.y - now.pts[i]!.y); return d }
  return runs.filter((r) => r.to - r.from + 1 >= UNKNOT.least && reach(r) >= UNKNOT.span).map((r) => {
    const m = r.to - r.from + 1
    return { ...now, pts: now.pts.slice(r.from, r.to + 1).map((p, i) => ({ ...p, w: p.w * Math.min(1, ((Math.min(r.from > 0 ? i : 3, r.to < n - 1 ? m - 1 - i : 3)) + 1) / 3) })) }
  })
}
function besideOf(c: Crack, list: readonly Halt[]): Crack {
  const pts = c.pts.map((p) => ({ ...p, x: p.x + PAGE.w / 2, y: PAGE.h / 2 - p.y }))
  // A glowing one keeps further off than a dry one.
  const more = c.hot > 0 ? ARROW.hot : 0
  for (const a of list) {
    if (a.to < c.born) continue
    // The crack's nearest point to the halt, and the side of the halt it passes on.
    let near = Infinity, at = 0
    pts.forEach((p, i) => { const d = Math.hypot(p.x - a.x, p.y - a.y) - p.w / 2; if (d < near) { near = d; at = i } })
    const need = a.gap + 4 + more
    if (near >= need) continue
    const p = pts[at]!, m = Math.hypot(p.x - a.x, p.y - a.y)
    const q = pts[Math.min(pts.length - 1, at + 1)]!, r = pts[Math.max(0, at - 1)]!, t = Math.hypot(q.x - r.x, q.y - r.y) || 1
    const nx = m > 4 ? (p.x - a.x) / m : -(q.y - r.y) / t, ny = m > 4 ? (p.y - a.y) / m : (q.x - r.x) / t
    // The whole stretch near the halt moves over to that side, most at the halt, easing out: one bend, not a corner.
    const reach = need * 3.2
    for (const o of pts) {
      const d = Math.hypot(o.x - a.x, o.y - a.y)
      if (d >= reach) continue
      const k = 1 - d / reach, ease = k * k * (3 - 2 * k)
      o.x += nx * (need - near) * Math.min(1, ease * 2.2)
      o.y += ny * (need - near) * Math.min(1, ease * 2.2)
    }
  }
  // Whatever is still inside a gap is moved straight out of it.
  return { ...c, pts: pts.map((p) => { const q = pushOff(list, p.x, p.y, c.born, p.w / 2 + more); return { ...p, x: lx(Math.min(PAGE.w - 4, Math.max(4, q.x))), y: ly(Math.min(PAGE.h - 4, Math.max(4, q.y))) } }) }
}
// The cracks round a hole: a broken ring outside its rim and rays that run out from it, forking as they go.
export function cracksOf(o: Hole): Crack[] {
  if (o.kind === 'pit') return []
  const C = WOUND.crack
  const out: Crack[] = []
  const slam = o.kind === 'slam'
  const ring = span(C.ring, h(o.id, 20, 304))
  arcs(out, o.id, (a, i) => onEdge(o, a, ring * (1 + 0.06 * Math.sin(a * 5 + o.id) + 0.03 * (h(o.id, 60 + i, 304) - 0.5))), 40, 0.3, C.ringWide, { born: o.born + 1, hot: slam ? 1 : 0.55, cool: 1.2, kept: 0.12, glow: 0 }, 6)
  const rays = Math.round(span(C.rays, h(o.id, 21, 304)))
  for (let j = 0; j < rays; j++) {
    const a = o.dir + ((j + 0.7 * (h(o.id, 160 + j, 304) - 0.5)) / rays) * 6.283
    const from = onEdge(o, a - o.dir, 1.04)
    run(out, o.id, j + 1, from.x, from.y, a, o.r * span(C.ray, h(o.id, 180 + j, 304)), C.wide, 1, { born: o.born, hot: slam ? 1 : 0.55, cool: 1.4, kept: slam ? WOUND.slam.kept : 0.14, glow: slam ? WOUND.slam.glow : 0 }, 6)
  }
  return out.flatMap(beside)
}

// The middle of the slam, in the arena's frame, and the frame the feet land. It was the point between the two feet, page (833, 407), until 7:50 AM MT, December 2.
// (The Builder, 7:50 AM MT, December 2: "one centre of the slam for you, the boss helper and the acting helper: print a of the foreleg that strikes, page (773, 460) ... He
// lies 549 px off, the front is at him on 8238.8".) It is the print of the first foot of the slam.
export const SLAM_AT = (() => {
  const feet = HOLES.filter((o) => o.kind === 'slam')
  if (!feet.length) return { x: lx(HOME.x), y: ly(HOME.y), frame: CUE.SLAM }
  return { x: feet[0]!.x, y: feet[0]!.y, frame: Math.min(...feet.map((o) => o.born)) }
})()
// The point between the two feet, page (833, 407): where the slam's lasting marks are laid out from (its rays and rings, the plates along them, the front plates' bearing,
// its thrown rubble), as on join cb4be3a6. (The Builder, 5:19 AM MT, December 2: "your plan and its list stay exactly as on join cb4be3a6"; 5:52 AM MT: "The ground round the
// words is laid as he saw it on cb4be3a6".) MEASURED 8:20 AM MT with those marks laid out from the new centre: the picture of the two boxes on the walk changed. Only WHEN
// each mark opens follows the wall from SLAM_AT; where it lies does not move.
export const SLAM_MID = (() => {
  const feet = HOLES.filter((o) => o.kind === 'slam')
  if (!feet.length) return { x: SLAM_AT.x, y: SLAM_AT.y }
  return { x: feet.reduce((a, o) => a + o.x, 0) / feet.length, y: feet.reduce((a, o) => a + o.y, 0) / feet.length }
})()

// The film frame at which the slam's shock wall, running out over the floor from the feet, reaches a place `d` px from them.
// (The wall is the boss helper's: its start is the first frame its shockAt answers, its speed and reach its SHOCK. Nothing of it is copied here.)
export const wallAt = (() => {
  let start = CUE.SLAM
  for (let k = 0; k < 240 && !shockAt(start, 'slam'); k++) start++
  return (d: number): number => start + SHOCK.slam.long * (1 - Math.sqrt(Math.max(0, 1 - d / SHOCK.slam.far)))
})()

// (The sheet critic, 4:04 AM MT, December 2, and the camera helper, on the low lens of the slam: "the orange channel stands whole on 8230. It must run from the feet to him along
// its length over 8230 to 8240, not switch on"; "the floor answers in order of distance".) A crack of the slam marked `wave` opens along its length as the shock wall passes: each
// of its points on the frame the wall reaches it (600 px from the feet on 8240, MEASURED on the slam tree), never before the crack's own first frame.
export const waveAt = (c: Crack, x: number, y: number): number => (c.wave ? Math.max(c.born, wallAt(Math.hypot(x - SLAM_AT.x, y - SLAM_AT.y))) : c.born)
// The slam's cracks through all nine slabs: long cracks that run out from the feet to the page's edges, forking, thick where they start; and a few broken rings between them.
export function slamCracks(): Crack[] {
  const S = WOUND.slam
  const out: Crack[] = []
  for (let j = 0; j < S.rays; j++) {
    const a = ((j + 0.6 * (h(j, 1, 308) - 0.5)) / S.rays) * 6.283
    const d = span(S.root, h(j, 3, 308))
    run(out, 900 + j, 1, SLAM_MID.x + Math.cos(a) * d, SLAM_MID.y + Math.sin(a) * d, a, span(S.ray, h(j, 2, 308)), S.wide * (0.7 + 0.3 * h(j, 4, 308)), S.forks, { born: SLAM_AT.frame + 1, hot: 1, cool: S.cool, kept: S.kept, glow: S.glow, lip: true, wave: true }, S.edge, S.taper)
  }
  for (let j = 0; j < S.rings; j++) {
    const R = S.first + S.step * j
    arcs(out, 950 + j, (a) => { const r = R + 16 * Math.sin(a * 3 + j * 1.7) + 9 * Math.sin(a * 7 + j); return { x: SLAM_MID.x + Math.cos(a) * r, y: SLAM_MID.y + Math.sin(a) * r } }, Math.max(48, Math.round((6.283 * R) / 13)), S.gap, S.ringWide * (1 - 0.25 * j), { born: Math.max(SLAM_AT.frame, wallAt(R)), hot: 1, cool: S.cool, kept: S.kept * (1 - 0.15 * j), glow: S.glow, lip: j === 0 }, S.edge)
  }
  // Fine dry cracks in the ground beyond the arrow's bare floor, with no lava in them: the floor there is broken too.
  // (The sheet critic on sheets 72 and 73, December 2: single black strokes of one width, curved, read as drawn, as marker strokes; under the close lens of 8516 as flat black bars.
  // "Unlike widths, a break and a chip on each, no even curve"; "no even bar longer than 60 px at 1920".) Each is torn: straight pieces of unlike length that meet at kinks, its
  // width other at every few px, a break where it stops and goes on a little to the side, and a chip broken out of its lip at one kink. None on the bare floor where he lands and lies.
  // (The sheet critic on sheet 79s, 4:37 AM MT, December 2, through the slam's low lens: "twigs on a table", not joined, not pointing back to the blow. The Builder, 5:00 AM MT:
  // "the cracks as one joined net with width and a lit lip".) They are laid as a net now (slamNet below): main lines that point back to the feet, links between neighbours, a branch
  // and a chip on each. The loose hairs round him, which pointed every way, are no longer drawn.
  out.push(...slamNet())
  // (a dry crack that the bend round one of his rests has pushed onto his bare patch breaks off at the patch)
  return out.flatMap(beside).flatMap((c) => {
    if (!c.torn || !c.pts.some((p) => inBare(p.x, p.y, 0, BARE.patch))) return [c]
    const runs: Crack[] = []
    let pts: Crack['pts'] = []
    const close = (): void => { if (pts.length > 1) runs.push({ ...c, pts }); pts = [] }
    for (const p of c.pts) { if (inBare(p.x, p.y, 0, BARE.patch)) close(); else pts.push(p) }
    close()
    return runs
  })
}

// The net of dry cracks the slam tears through the floor round where he lies and lands, the nearest ground to its low lens.
// mains: lines that run out from the feet, side by side, through the fan between where he lay at the blow and where he lands and `more` radians to each side; each starts `before`
// px short of his landing's distance from the feet and ends `beyond` px past it, in straight pieces of `knot` px that meet at kinks up to `off` px to either side of its line.
// wide: a main's width on the feet's side of him and on the far side, the lens's, page px; most: the widest a main may be (the Builder, 6:01 and 6:11 AM MT, December 2:
// "3.2 page px only for the mains of the slam's net; every other dry crack keeps 2.6"; it was near.hairMost, 2.6, and NET.wide [1.1, 2.3]). links: cross cracks from each main to its neighbour on the
// far side, the first `linkFrom` px past his landing's distance and one every `linkStep` px, so the floor between lies in plates; one more on the feet's side. branch: the length
// of the one branch that leaves each main at a kink. Every place opens on the frame the slam's wall reaches it (wave), so the net is seen to run on from him toward the lens.
// None of it on the bare patch where he lies, flies and lands: a line stops at that patch and goes on beyond it.
export const NET = { mains: 6, more: 0.14, before: [150, 225], beyond: [185, 245], knot: [16, 40], off: 5, wide: [1.1, 3.2], most: 3.2, links: 3, linkFrom: 48, linkStep: 44, branch: [26, 58] } as const
interface NetLine { a: number; r0: number; r1: number; at: (r: number) => { x: number; y: number }; knots: number[] }
// Where he lay when the blow landed (arena frame).
export function slamLay(): { x: number; y: number } | null {
  const a = arrowAt(SLAM_AT.frame)
  return a ? { x: lx(a.x), y: ly(a.y) } : null
}
let netLines: { far: number; lines: NetLine[] } | null | undefined
function netOf(): { far: number; lines: NetLine[] } | null {
  if (netLines !== undefined) return netLines
  const k = skid(), lay = slamLay()
  if (!k || !lay) return (netLines = null)
  const angle = (x: number, y: number): number => Math.atan2(y - SLAM_AT.y, x - SLAM_AT.x)
  const a0 = angle(lay.x, lay.y)
  let turn = angle(k.x1, k.y1) - a0
  while (turn > Math.PI) turn -= 2 * Math.PI
  while (turn < -Math.PI) turn += 2 * Math.PI
  const mid = a0 + turn / 2, half = Math.abs(turn) / 2 + NET.more, far = Math.hypot(k.x1 - SLAM_AT.x, k.y1 - SLAM_AT.y)
  const lines: NetLine[] = []
  for (let i = 0; i < NET.mains; i++) {
    const a = mid - half + (2 * half * (i + 0.5 + 0.5 * (h(i, 1, 401) - 0.5))) / NET.mains
    const r0 = far - span(NET.before, h(i, 2, 401)), r1 = far + span(NET.beyond, h(i, 3, 401))
    const knots: number[] = [], offs: number[] = []
    for (let r = r0, j = 0; r < r1 + NET.knot[1]; j++) { knots.push(r); offs.push(j === 0 ? 0 : (j % 2 ? 1 : -1) * NET.off * (0.35 + 0.65 * h(i, 10 + j, 401))); r += span(NET.knot, h(i, 60 + j, 401)) }
    const at = (r: number): { x: number; y: number } => {
      let j = 0
      while (j + 2 < knots.length && knots[j + 1]! < r) j++
      const t = Math.min(1, Math.max(0, (r - knots[j]!) / (knots[j + 1]! - knots[j]!))), o = offs[j]! + (offs[j + 1]! - offs[j]!) * t
      const bx = SLAM_AT.x + Math.cos(a) * r - Math.sin(a) * o, by = SLAM_AT.y + Math.sin(a) * r + Math.cos(a) * o
      // (on the near ground of the slam's low lens the line is torn, not ruled: NEAR_CUT)
      const z = nearZig(i, r - r0, bx, by, NEAR_CUT.every, NEAR_CUT.off, a + Math.PI / 2)
      return { x: bx - Math.sin(a) * z, y: by + Math.cos(a) * z }
    }
    lines.push({ a, r0, r1, at, knots })
  }
  return (netLines = { far, lines })
}
// The near ground of the slam's low lens (the sheet critic on sheet 82u, 8:18 AM MT, December 2: "dark ruled strokes: a long X and one line across the foot, like marker
// pen, even in width"; asked: "The cracks are the gaps left between them: 2 to 8 px wide and changing along their length, dark inside, a lit lip on the far side; no straight
// stroke longer than 80 px"). NEAR_CUT: from: within this many page px of that lens's eye a crack of the net is torn so; ramp: the px over which that sets in; every, off:
// a main turns every `every` px along its way by `off` px to one side and then the other, both in px of the film at 960 as that lens shows the place (a step into the
// depth is seen foreshortened by the eye's height over its distance, so it is laid longer on the floor), never more than `most` page px to a side, at every `knot[0]` to
// `knot[1]` of its places; linkEvery, linkOff: the same for a cross crack, toward and from the feet; px: the least and most
// width in px of the film at 960 that a crack shows there; thin: how far that width falls and rises along it; thinEvery: every how many of its places; high: how high that
// eye stands over the floor (MEASURED on the slam tree: 44 px), by which a cross crack is seen foreshortened.
export const NEAR_CUT = { from: 330, ramp: 90, every: 26, off: 6, linkEvery: 24, linkOff: 9, most: 7, knot: [1, 6], clear: 132, px: [2, 8], thin: [0.35, 1], thinEvery: 4, high: 44 } as const
// How far a place on the floor lies from the eye of the slam's low lens, where that lens shows it 12 frames after the blow; null where it does not.
let nearLens: { eye: readonly number[] } | null | undefined
export function nearSeen(x: number, y: number): number | null {
  if (nearLens === undefined) { const l = filmLens(SLAM_AT.frame + 12); nearLens = l && l.eye[2]! <= WAY.lens ? { eye: l.eye } : null }
  if (!nearLens) return null
  const q = filmPx(SLAM_AT.frame + 12, x, y, 0)
  if (!q || q[0] < -60 || q[0] > 1020 || q[1] < 0 || q[1] > 600) return null
  return Math.hypot(x - nearLens.eye[0]!, y - nearLens.eye[1]!)
}
function nearZig(i: number, s: number, x: number, y: number, every: number, off: number, to: number): number {
  const d = nearSeen(x, y)
  if (d === null || d >= NEAR_CUT.from || !nearLens) return 0
  // (by his bare patch a line runs as it did: the patch's edge is not moved)
  const by = inBare(x, y, 0, BARE.patch + 8) ? 0 : inBare(x, y, 0, BARE.patch + 24) ? 0.5 : 1
  // (to: the way it is moved, rad; how many px of the film one page px that way shows as, and one page px along the line)
  // (so low a lens shows a line and a step to its side nearly along one another: what counts is how far the step leaves the line as the lens draws it)
  const f = SLAM_AT.frame + 12, q = filmPx(f, x, y, 0), qa = filmPx(f, x - Math.sin(to), y + Math.cos(to), 0), qs = filmPx(f, x + Math.cos(to), y + Math.sin(to), 0)
  if (!q || !qa || !qs) return 0
  const ax = qa[0] - q[0], ay = qa[1] - q[1], along = Math.hypot(ax, ay) || 1, side = Math.max(0.05, Math.abs(ax * (qs[1] - q[1]) - ay * (qs[0] - q[0])) / along)
  // (it turns at its own places, every so many of them: a turn between two places would be cut off)
  const step = WOUND.slam.near.hairStep, most = Math.min(NEAR_CUT.most, off / side), k = s / (step * Math.min(NEAR_CUT.knot[1], Math.max(NEAR_CUT.knot[0], Math.round(every / (along * step))))), j = Math.floor(k), t = k - j
  // (to one side and then the other, by unlike steps; about one turn in three is slight, so that long and short strokes change)
  const at = (n: number): number => (n % 2 ? 1 : -1) * (h(i, n, 430) < 0.3 ? 0.2 : 0.45 + 0.55 * h(i, n, 421))
  return by * (at(j) * (1 - t) + at(j + 1) * t) * most * Math.min(1, (NEAR_CUT.from - d) / NEAR_CUT.ramp)
}
// The fan the net lies in, as seen from the feet: its two outer mains' angles and his landing's distance.
export function slamFan(): { from: number; to: number; far: number } | null {
  const net = netOf()
  return net ? { from: net.lines[0]!.a, to: net.lines[net.lines.length - 1]!.a, far: net.far } : null
}
export function slamNet(): Crack[] {
  const net = netOf()
  if (!net) return []
  const N = WOUND.slam.near, step = N.hairStep, out: Crack[] = []
  const life = { born: SLAM_AT.frame + 3, hot: 0, cool: 1, kept: 0, glow: 0, torn: true, wave: true } as const
  // (a piece of a line is kept when it has three places or more; its widths never stand even: where they would, its thinnest place is halved)
  const close = (pts: Crack['pts'], main = false): void => {
    if (pts.length < 3) return
    // (on the near ground of the slam's low lens: 2 to 8 px of the film wide, falling and rising along its length: NEAR_CUT)
    const id = out.length
    pts.forEach((p, n) => {
      const d = nearSeen(p.x, p.y)
      if (d === null || d >= NEAR_CUT.from) return
      const k = n / NEAR_CUT.thinEvery, j = Math.floor(k), t = k - j
      const m = NEAR_CUT.thin[0] + (NEAR_CUT.thin[1] - NEAR_CUT.thin[0]) * (h(id, j, 422) * (1 - t) + h(id, j + 1, 422) * t)
      // (a main runs toward the lens and shows its width in full; a cross crack lies across and shows it foreshortened by the eye's height over its distance)
      const one = main ? d / SEEN.px : (d * d) / (NEAR_CUT.high * SEEN.px)
      p.w = Math.max(0.25, Math.min(main ? NET.most : N.hairMost, Math.max(NEAR_CUT.px[0] * one, Math.min(p.w, NEAR_CUT.px[1] * one) * m)))
    })
    const w = pts.map((p) => p.w)
    if (pts.length >= 6 && Math.max(...w) / Math.min(...w) <= 1.7) pts[w.indexOf(Math.min(...w))]!.w *= 0.5
    // (nor three places in a row of one width, as where the widest allowed cuts them off: the middle one is narrower by a fifth)
    for (let i = 1; i + 1 < pts.length; i++) if (Math.abs(pts[i - 1]!.w - pts[i]!.w) + Math.abs(pts[i]!.w - pts[i + 1]!.w) <= 0.02) pts[i]!.w *= 0.8
    // (main: a main line of the net: the one kind of dry crack that may be wider than near.hairMost, up to NET.most)
    out.push({ ...life, pts, ...(main ? { main: true } : {}) })
  }
  const free = (x: number, y: number): boolean => inPage(x, y, 6) && !inBare(x, y, 0, BARE.patch)
  // (within NEAR_CUT.clear px of the slam's low lens no cross crack, branch or notch is laid: there the floor breaks in rows of pieces, NEAR_HEAVE, and the gaps between
  // them are its cracks; the mains run on through)
  const cleared = (x: number, y: number): boolean => { const d = nearSeen(x, y); return d !== null && d < NEAR_CUT.clear }
  const cap = (w: number): number => Math.min(N.hairMost, Math.max(0.25, w))
  net.lines.forEach((l, i) => {
    let pts: Crack['pts'] = []
    for (let r = l.r0, n = 0; r <= l.r1; r += step, n++) {
      const p = l.at(r)
      if (!free(p.x, p.y)) { close(pts, true); pts = []; continue }
      const base = NET.wide[0] + (NET.wide[1] - NET.wide[0]) * Math.min(1, Math.max(0, (r - net.far + 40) / 100))
      const ends = Math.min(1, (r - l.r0 + step) / 30, (l.r1 - r + step) / 40) ** 0.8
      pts.push({ x: p.x, y: p.y, w: Math.min(NET.most, Math.max(0.25, base * ends * (0.6 + 0.8 * h(i, 100 + n, 402)))) })
    }
    close(pts, true)
    // one branch, at a kink beyond him: it leaves to the side (the outer mains away from the net), bends once and thins out
    {
      const past = l.knots.filter((r) => r > net.far + 55 && r < l.r1 - 30), r = past[Math.floor(h(i, 4, 403) * past.length)] ?? net.far + 80
      const side = i === 0 ? -1 : i === NET.mains - 1 ? 1 : h(i, 5, 403) < 0.5 ? -1 : 1, long = span(NET.branch, h(i, 6, 403)) * (i === 0 || i === NET.mains - 1 ? 1 : 0.6)
      let { x, y } = l.at(r), a = l.a + side * (0.5 + 0.4 * h(i, 7, 403))
      const b: Crack['pts'] = []
      for (let d = 0, n = 0; d <= long; d += step, n++) {
        if (!free(x, y) || cleared(x, y)) break
        b.push({ x, y, w: cap(1.5 * (1 - d / (long + step)) ** 0.8 * (0.6 + 0.8 * h(i, 120 + n, 403))) })
        if (n === Math.floor(long / step / 2)) a -= side * (0.25 + 0.3 * h(i, 8, 403))
        x += Math.cos(a) * step
        y += Math.sin(a) * step
      }
      close(b)
    }
    // one chip: a short wide notch out of its lip at another kink
    {
      const past = l.knots.filter((r) => r > net.far + 40 && r < l.r1 - 20), r = past[Math.floor(h(i, 9, 403) * past.length)] ?? net.far + 60
      const p = l.at(r), b = l.a + (h(i, 10, 403) < 0.5 ? -1 : 1) * (1.1 + 0.5 * h(i, 11, 403)), long = 5 + 5 * h(i, 12, 403)
      if (!cleared(p.x, p.y) && free(p.x, p.y) && free(p.x + Math.cos(b) * long * 0.5, p.y + Math.sin(b) * long * 0.5) && free(p.x + Math.cos(b) * long, p.y + Math.sin(b) * long)) out.push({ ...life, pts: [{ x: p.x, y: p.y, w: N.hairMost }, { x: p.x + Math.cos(b) * long * 0.5, y: p.y + Math.sin(b) * long * 0.5, w: 1.7 }, { x: p.x + Math.cos(b) * long, y: p.y + Math.sin(b) * long, w: 0.3 }] })
    }
  })
  // the links: from a main to its neighbour, a little askew, with one kink
  for (let i = 0; i + 1 < net.lines.length; i++) {
    const p = net.lines[i]!, q = net.lines[i + 1]!
    for (let j = -1; j < NET.links; j++) {
      const ra = j < 0 ? net.far - 45 - 25 * h(i, 1, 404) : net.far + NET.linkFrom + NET.linkStep * (j + 0.5 * (i % 2)) + 14 * (h(i, 2 + j, 404) - 0.5)
      const rb = ra + (h(i, 20 + j, 404) < 0.5 ? -1 : 1) * (8 + 14 * h(i, 30 + j, 404))
      if (ra < p.r0 + 10 || ra > p.r1 - 12 || rb < q.r0 + 10 || rb > q.r1 - 12) continue
      const a = p.at(ra), b = q.at(rb), bend = (h(i, 40 + j, 404) < 0.5 ? -1 : 1) * (3 + 4 * h(i, 50 + j, 404))
      const m = { x: (a.x + b.x) / 2 + Math.cos(p.a) * bend, y: (a.y + b.y) / 2 + Math.sin(p.a) * bend }
      const long = Math.hypot(m.x - a.x, m.y - a.y) + Math.hypot(b.x - m.x, b.y - m.y), n = Math.max(4, Math.round(long / step))
      const pts: Crack['pts'] = []
      for (let k = 0; k <= n; k++) {
        const t = k / n, u = t < 0.5 ? t * 2 : (t - 0.5) * 2, from = t < 0.5 ? a : m, to = t < 0.5 ? m : b
        const bx = from.x + (to.x - from.x) * u, by = from.y + (to.y - from.y) * u
        // (torn on the near ground of the slam's low lens, toward and from the feet, its two ends where they were: NEAR_CUT)
        const z = nearZig(40 + i * 5 + j, k * step, bx, by, NEAR_CUT.linkEvery, NEAR_CUT.linkOff, p.a) * Math.min(1, 4 * t, 4 * (1 - t))
        pts.push({ x: bx + Math.cos(p.a) * z, y: by + Math.sin(p.a) * z, w: cap((0.9 + 0.8 * h(i, 60 + j, 404)) * (0.6 + 0.8 * h(i * 7 + j + 1, 70 + k, 404))) })
      }
      // (a cross crack that would lie on a place the arrow rests at later, and so would not be drawn, is not laid)
      if (pts.every((v) => free(v.x, v.y) && !cleared(v.x, v.y)) && beside({ ...life, pts }).reduce((m, c) => m + c.pts.length, 0) * 2 >= pts.length) close(pts)
    }
  }
  return out
}
// The floor's plates the slam tips and leaves tipped (the sheet critic on sheet 79s: "two or three plates between the cracks tip, one edge 6 to 20 px up at 960 (none over 60), dark
// on the broken side. The flat table is the fault"; "on 8241, 8242 the slab under him breaks and tips". The Builder, 5:03 AM MT: "The slab that breaks and tips on 8241 and 8242 is
// the one he lay on before the blow, never nearer than 64 page px to where he lands and lies; the bare line of his flight and landing stays bare".)
// (Sheet l9s, MEASURED 5:30 AM MT, December 2, through the slam's low lens: the plates as they were, thin slabs over a hollow, 14 to 30 in 100 darker at the side, could not be
// told from the floor. Each is now a solid wedge of the floor (Wedge.heave): one sees its dark broken face, as high as it rises, and the lit lip on it.)
// under: the slab he lay on, broken in `parts` pieces side by side: the whole's length along the line from the feet and its width, each piece's share of the width, of the
// length and its rise, page px, and how many frames after the first it breaks. cells: how many plates between the net's mains tip besides; they are looked for from `past[0]` px
// short of his landing's distance from the feet to `past[1]` px beyond it, every `step` px, and those the low lens sees best are taken (within `view` rad of the middle between
// where he lay and where he lands, as seen from the eye; the nearer the better); their sizes as a share of the room between the two mains; rise: how far the broken edge stands
// up, in px of the film at 960 through the slam's low lens (a page px there shows as about `px` / its distance from the eye), never over WAY.low less `under6` page px. None on
// his bare floor, none on a line from a lens to him, none within WAY.eye px of the low lens's eye (the camera helper's 130 px).
// lips: low wedges the wall heaves on its way from the feet to him, in the same fan, `far` px short of his landing's distance, `apart` px and their length from each other
// along the way where they lie side by side: with the dust they are the front one sees crossing the floor. Their sizes in page px; rise as the cells', in film px, and never
// over `high` page px, nor over WAY.low less `under6` in the low lens's way to him; back: each tips up, lies back and is gone (Wedge.back), so that none is left where the
// arrow rests later: MEASURED 5:08 AM MT, December 2: of 400 places in the fan 246 lie within the gap of a place the arrow rests on later in the film, and no lip that stayed
// found room. Each lies with its low end toward the feet and its raised, broken edge away from them, toward the low lens.
// (The sheet critic on sheet 81s, 6:04 AM MT, December 2: "pen lines on a table that is still flat. No piece lifted, tipped or thrown"; the slab he lay on "three low grey
// steps ... a kerb". "In the last 300 px before him the floor itself must heave as the wall passes on 8238 to 8241: a band 40 to 60 px deep at 960 in which the pieces between
// the cracks tip up 12 to 20 px at their near edge and drop back cracked behind the wall; each piece under about 60 px; dark broken sides; chips thrown forward." "The slab
// under him up within 2 frames, dark broken side, lit rim ... Its pieces must reach 20 to 30 px past his outline on 8241 and 8242, or he hides them again." The Builder, 6:01
// AM MT: "12 page px only for lips outside the camera's wedge; inside the wedge and within 130 px of the eye the camera's 6 stands; no lip on his bare floor, none where he
// lies or lands"; by the walk every lip is down.)
// (The sheet critic on sheet 82u, 8:18 AM MT, December 2: "The slab under him: a stack of low grey steps, like contour lines"; asked: "three or four unlike pieces tipped
// different ways, 20 to 30 px past his outline, dark gaps of 3 to 6 px between". It was nine pieces in two rows, all tipped one way: parts [[0.22, 0.4, 5.48, 0, 0],
// [0.17, 0.3, 4.2, 0.5, 0], [0.24, 0.44, 5.2, 0.2, 0], [0.19, 0.34, 3.6, 0.5, 0], [0.18, 0.44, 4.8, 0.3, 0], [0.27, 0.42, 3.4, 0.4, 1], [0.23, 0.36, 2.6, 1, 1],
// [0.26, 0.46, 3.8, 0.7, 1], [0.24, 0.4, 3, 1.3, 1]], row 0.44.) Now four: parts: each piece's middle along the wall's way and across it from where he lay, its size along
// and across, the way its raised end points as a turn from the wall's way (rad), its rise in page px (never over WAY.low less under6), how many frames after the wall it
// breaks, and its turn; gap: page px kept between two; crack: the least and most width of the dry cracks between them (slabGaps).
// under (as it was written for the rows): the slab he lay on, its length along the wall's way and its width, page px (it was 66 by 60, as wide as he: he hid it); parts: each
// piece's share of the width, its length as a share of the slab's, its rise in page px (never over WAY.low less under6), how many frames after the wall it breaks, and its row
// (0: its broken end on the slab's leading edge; 1: its broken end `row` of the slab's length behind that, under the low ends of the first row); quick: seconds to come up.
// lips: the heave of the floor on the wall's way: `count` at most; `share` of them in the last `band` px before where he lay and the rest from there back to `far[1]` px short
// of it; in the net's fan and `beside` radians past it on his side; widePx and risePx: each one's width and the rise of its broken end in px of the film at 960 through the
// slam's low lens (a page px there shows as about `px` / its distance from the eye), the rise never over `high` page px, nor over WAY.low less under6 in the lens's way to
// him; long: page px, and never under `steep` times its rise; apart: page px between two along the way; back: up, held and down, seconds (Wedge.back); chips: how many each
// throws forward, their sizes, how far, how high and how long in the air (page px, seconds).
export const TIPPED = { under: { long: 66, wide: 90.4, quick: 0.02, gap: 2.1, crack: [1.2, 2.1], cuts: [-24.6, 0, 21.6], parts: [[-4, -34.9, 58, 20.6, 0.12, 5.48, 0, 0.03], [3, -12.3, 66, 24.6, 3.0, 4.4, 0.3, -0.03], [5, 10.8, 52, 21.6, -0.15, 5.2, 0.6, 0.04], [-5, 33.4, 62, 23.6, 3.3, 3.8, 1, -0.03]] }, cells: 4, past: [135, 190], step: 18, view: 0.5, long: [22, 34], share: 0.62, rise: [11, 18], px: 675, under6: 0.52, quick: 0.03,
  lips: { count: 64, tries: 4000, far: [14, 470], band: 300, share: 0.75, beside: 0.2, long: [14, 24], steep: 2, widePx: [26, 56], risePx: [12, 20], high: 12, apart: 8, back: [0.02, 0.05, 0.07], chips: [1, 3], chip: [2.5, 10], chipFar: [10, 52], chipHigh: [3, 11], chipAir: [0.08, 0.19] } } as const
// The way the slab he lay on is cut along: from where he lay toward the eye of the slam's low lens, so that the gaps between its pieces run toward that lens and show their
// width (MEASURED 9:10 AM MT, December 2, by plan: cut along the wall's way they ran 112 px across the film for 35 down, askew to the lens); the wall's way where there
// is no such lens.
function slabWay(lay: { x: number; y: number }): number {
  const lens = filmLens(SLAM_AT.frame + 12)
  return lens && lens.eye[2]! <= WAY.lens ? Math.atan2(lens.eye[1]! - lay.y, lens.eye[0]! - lay.x) : Math.atan2(lay.y - SLAM_AT.y, lay.x - SLAM_AT.x)
}
export function slamTipped(hole: number): Wedge[] {
  const net = netOf(), lay = slamLay(), k = skid()
  if (!net || !lay || !k) return []
  const out: Wedge[] = []
  const plate = (cx: number, cy: number, a: number, long: number, wide: number, rise: number, n: number, late = 0, quick: number = TIPPED.quick, flip = false): Wedge => {
    const tip = Math.asin(Math.min(0.9, rise / long)), run = long * Math.cos(tip)
    // (x, y: its low end, toward the feet; `out` points from its raised end to its low end)
    // (flip: a lip of the wall, the other way round. The wall comes from the feet and kicks up the end it reaches first; the piece's top then faces down the wall's way, to
    // the slam's low lens, and its low end lies on the side of the lens. The sheet critic on sheet 82t, 7:47 AM MT, December 2: "Each lip a piece of floor tipping: top face
    // in the floor's own colour, lit, 8 to 20 px high at film size, at most about 60 px long, a dark gap under it; the hot edge thin and in the gap, not a stroke along the top.")
    const sgn = flip ? -1 : 1
    const x = cx - (sgn * Math.cos(a) * run) / 2, y = cy - (sgn * Math.sin(a) * run) / 2
    if (flip) return { hole, x, y, out: a, long, wide, thick: 1, tip, turn: 0.16 * (h(n, 1, 405) - 0.5), shade: 0.9 + 0.08 * h(n, 2, 405), slab: slabOf(cx + PAGE.w / 2, PAGE.h / 2 - cy), cold: true, low: true, heave: true, sink: 0, quick, from: wallAt(Math.hypot(x - SLAM_AT.x, y - SLAM_AT.y)) + late, seed: 4050 + n }
    return { hole, x, y, out: a + Math.PI, long, wide, thick: 1, tip, turn: 0.16 * (h(n, 1, 405) - 0.5), shade: 0.9 + 0.08 * h(n, 2, 405), slab: slabOf(cx + PAGE.w / 2, PAGE.h / 2 - cy), cold: true, low: true, heave: true, sink: 0, quick, from: wallAt(Math.hypot(x - SLAM_AT.x, y - SLAM_AT.y)) + late, seed: 4050 + n }
  }
  const eyes = lyingSights().filter((v) => v.f <= SLAM_AT.frame + 30 && v.e[2]! <= WAY.lens)
  const near = (x: number, y: number): number => Math.min(...eyes.map((v) => Math.hypot(x - v.e[0]!, y - v.e[1]!)), 400)
  const most = WAY.low - TIPPED.under6
  // the slab he lay on, in its pieces side by side
  const U = TIPPED.under
  if (Math.hypot(lay.x - k.x1, lay.y - k.y1) >= BARE.r + Math.max(U.long, U.wide) / 2) {
    const a = slabWay(lay)
    U.parts.forEach(([s, t, along, across, dir, rise, late, turn], n) => {
      const cx = lay.x + Math.cos(a) * s - Math.sin(a) * t, cy = lay.y + Math.sin(a) * s + Math.cos(a) * t
      // (a piece whose raised end points across the wall's way is long across it)
      const side = Math.abs(Math.sin(dir)) > 0.7, long = (side ? across : along) - U.gap, wide = (side ? along : across) - U.gap
      out.push({ ...plate(cx, cy, a + dir, long, wide, Math.min(most, rise), n, late, U.quick), turn, shape: n % 4 })
    })
  }
  const under = out.length
  // the plates between the mains, on the feet's side of him and beyond him: those the low lens sees best
  const apart = (cx: number, cy: number, half: number, more: number, of: readonly Wedge[] = out): boolean => of.every((o) => { const run = o.long * Math.cos(o.tip); return Math.hypot(o.x + (Math.cos(o.out + Math.PI) * run) / 2 - cx, o.y + (Math.sin(o.out + Math.PI) * run) / 2 - cy) >= half + Math.max(o.long, o.wide) / 2 + more })
  const eye = eyes[0]?.e
  const mid = eye ? Math.atan2((lay.y + k.y1) / 2 - eye[1]!, (lay.x + k.x1) / 2 - eye[0]!) : 0
  const seen = (x: number, y: number): boolean => { if (!eye) return true; let d = Math.atan2(y - eye[1]!, x - eye[0]!) - mid; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.abs(d) < TIPPED.view }
  const cells: { i: number; r: number; cx: number; cy: number; room: number; score: number }[] = []
  for (let i = 0; i + 1 < net.lines.length; i++) for (let r = net.far - TIPPED.past[0]; r <= net.far + TIPPED.past[1]; r += TIPPED.step) {
    const p = net.lines[i]!, q = net.lines[i + 1]!
    if (r < Math.max(p.r0, q.r0) + 12 || r > Math.min(p.r1, q.r1) - 12) continue
    const a = p.at(r), b = q.at(r), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2
    cells.push({ i, r, cx, cy, room: Math.hypot(b.x - a.x, b.y - a.y), score: (seen(cx, cy) ? 1000 : 0) - near(cx, cy) + 40 * h(i, Math.round(r), 407) })
  }
  cells.sort((p, q) => q.score - p.score)
  for (const c of cells) {
    if (out.length >= TIPPED.cells + under) break
    const p = net.lines[c.i]!, q = net.lines[c.i + 1]!, { cx, cy } = c
    const long = span(TIPPED.long, h(c.i, 3 + Math.round(c.r), 406)), wide = c.room * TIPPED.share, half = Math.max(long, wide) / 2
    if (wide < 14 || !inPage(cx, cy, half + 8) || inBare(cx, cy, half) || onSight(cx, cy, half) || inWay(cx, cy, half, SLAM_AT.frame + 30, false) || !apart(cx, cy, half, 24)) continue
    if (overBar(cx + PAGE.w / 2, PAGE.h / 2 - cy, 40) || nearKeep(cx + PAGE.w / 2, PAGE.h / 2 - cy).d < KEEP.clear) continue
    out.push(plate(cx, cy, (p.a + q.a) / 2, long, wide, Math.min(most, (span(TIPPED.rise, h(c.i, 5 + Math.round(c.r), 406)) * near(cx, cy)) / TIPPED.px), out.length + 1))
  }
  // the lips on the wall's way
  const laid: { r: number; a: number; wide: number }[] = []
  const stays = out.slice()
  const L = TIPPED.lips, first = net.lines[0]!.a, last = net.lines[net.lines.length - 1]!.a, all = out.length + L.count
  // (his side of the fan: the side where he lay when the blow landed)
  const layA = Math.atan2(lay.y - SLAM_AT.y, lay.x - SLAM_AT.x), layR = Math.hypot(lay.x - SLAM_AT.x, lay.y - SLAM_AT.y)
  const lo = Math.min(first, last), hi = Math.max(first, last), a0 = Math.abs(layA - lo) < Math.abs(layA - hi) ? lo - L.beside : lo, a1 = Math.abs(layA - lo) < Math.abs(layA - hi) ? hi : hi + L.beside
  for (let j = 0; j < L.tries && out.length < all; j++) {
    const t = ((j % L.count) + h(j, 2, 408)) / L.count
    const a = a0 + (a1 - a0) * h(j, 1, 408), r = layR - (t < L.share ? L.far[0] + (L.band - L.far[0]) * (t / L.share) : L.band + (L.far[1] - L.band) * ((t - L.share) / (1 - L.share)))
    const cx = SLAM_AT.x + Math.cos(a) * r, cy = SLAM_AT.y + Math.sin(a) * r, d = Math.min(...eyes.map((v) => Math.hypot(cx - v.e[0]!, cy - v.e[1]!)), 640)
    const px = cx + PAGE.w / 2, py = PAGE.h / 2 - cy
    const wide = (span(L.widePx, h(j, 4, 408)) * d) / TIPPED.px
    const rise = Math.min(inWay(cx, cy, wide / 2 + 12, SLAM_AT.frame + 30) ? most : L.high, (span(L.risePx, h(j, 6, 408)) * d) / TIPPED.px)
    const long = Math.max(span(L.long, h(j, 3, 408)), rise * L.steep), half = Math.max(long, wide) / 2
    const w = plate(cx, cy, a, long, wide, rise, 20 + j, 0, TIPPED.quick, true)
    const from = w.from!, gone = from + (L.back[1] + L.back[2]) * fps
    if (r >= net.far - 2 || !inPage(cx, cy, half + 8) || inBare(cx, cy, half) || onSight(cx, cy, half) || inWay(cx, cy, half, SLAM_AT.frame + 30, false) || !apart(cx, cy, half, 4, stays) || laid.some((o) => Math.abs(o.r - r) < L.apart + long && Math.abs(o.a - a) * r < (o.wide + wide) / 2 + 4) || overBar(px, py, 40) || nearArrow(px, py, from, half + 6, gone)) continue
    laid.push({ r, a, wide })
    out.push({ ...w, back: L.back, gone, ...(lipFree(w) ? { hot: true } : {}) })
  }
  return out
}
// (The sheet critic on sheet 82v, 9:00 AM MT, December 2: "a round plinth with a stepped rim, a coaster"; asked: "the four pieces pulled apart so the 3 to 6 px gaps show,
// angular, reaching 20 to 30 px past him; no round rim". The four now lie side by side across the wall's way, which is the way of the slam's low lens, so each gap runs
// toward that lens and shows its width; TIPPED.under.cuts: where the three gaps lie across the wall's way from where he lay. It was two cracks, one across and one along.)
// The dry cracks in the gaps between the pieces of the slab he lay on, along the wall's way, torn, open from the frame the wall
// is at him (the sheet critic on sheet 82u: "dark gaps of 3 to 6 px between"; through the slam's low lens a page px there shows as about 2.7 px of the film).
export function slabGaps(): Crack[] {
  const lay = slamLay(), k = skid(), U = TIPPED.under
  if (!lay || !k || Math.hypot(lay.x - k.x1, lay.y - k.y1) < BARE.r + Math.max(U.long, U.wide) / 2) return []
  const a = slabWay(lay), born = Math.ceil(wallAt(Math.hypot(lay.x - SLAM_AT.x, lay.y - SLAM_AT.y)))
  const at = (s: number, t: number): { x: number; y: number } => ({ x: lay.x + Math.cos(a) * s - Math.sin(a) * t, y: lay.y + Math.sin(a) * s + Math.cos(a) * t })
  const line = (id: number, ends: readonly (readonly [number, number])[]): Crack => {
    const pts: Crack['pts'] = []
    for (let i = 0; i + 1 < ends.length; i++) {
      const [s0, t0] = ends[i]!, [s1, t1] = ends[i + 1]!, n = Math.max(2, Math.round(Math.hypot(s1 - s0, t1 - t0) / 6))
      for (let j = i ? 1 : 0; j <= n; j++) {
        const u = j / n, end = (i === 0 && j === 0) || (i + 2 === ends.length && j === n)
        pts.push({ ...at(s0 + (s1 - s0) * u + 1.4 * (h(id, i * 20 + j, 423) - 0.5), t0 + (t1 - t0) * u + 1.4 * (h(id, i * 20 + j, 424) - 0.5)), w: end ? 0.5 : span(U.crack, h(id, i * 20 + j, 425)) })
      }
    }
    return { pts, born, hot: 0, cool: 1, kept: 0, glow: 0, torn: true }
  }
  return U.cuts.map((t, i) => line(1 + i, [[-U.long / 2, t + 0.8], [-8, t - 0.7], [10, t + 0.9], [U.long / 2, t - 0.5]]))
}
// The pieces of floor the wall heaves on the near ground of the slam's low lens (the sheet critic on sheet 82u, 8:18 AM MT, December 2: "The near ground, more than half the
// picture, is an empty flat grey field"; asked: "where the wall passes, three to five pieces of floor heave up within one frame, 15 to 30 px high in this lens, none over 60 px
// long, a lit top face and a dark gap under; they sink back tilted. The cracks are the gaps left between them"). Each lies on the far bank of a crack of the net, as the eye of
// that lens sees it: some with the raised end at the crack (its dark broken face and lit lip toward the lens), the others with the low end at it (the lit top toward the lens,
// a dark face under: Wedge.whole). The camera's bound holds: none rises over WAY.low less under6 page px, for all that ground is the lens's way; none on his bare floor,
// none on a line from a lens to him, none by the arrow.
// (The sheet critic on sheet 82v, 9:00 AM MT, December 2: "three small grey lumps with round tops, alike and far apart ...: cakes on a table, not a floor that broke"; "my ask of
// three to five pieces of 15 to 30 px was too small for this field". Asked: "THE NEAR GROUND BREAKS ALONG THE WALL'S LINE, not in spots: where the wall stands on a frame, a
// band of floor lifts along its whole seen length: eight to twelve pieces side by side on 8242 inside this cut, three or four unlike angular outlines with straight broken
// edges, 20 to 60 px long (none over 60, the Builder's bound), 15 to 35 px high, tipped unlike ways, a lit top face, a dark side. The gaps between neighbours are the cracks
// (2 to 8 px, dark inside, a lit lip on the far side). No drawn line apart from the gaps"; "on each frame the band stands where the wall stands ...; behind it the pieces lie
// sunk and tilted, before it the floor is whole"; "No soft smudge beside a piece". It was five single pieces, each on the far bank of a crack of the net.)
// NEAR_HEAVE: rows: the page px from the blow at which a band of floor lifts as the wall stands there; mid, low: the px of the film's width at 960 between which, and the px
// of its height above which, that lens shows a piece; longPx, highPx, gapPx: a piece's length along the wall's line, its rise and the gap to its neighbour, in px of the
// film at 960; deep: its size along the wall's way, page px; skip: page px gone on where a piece may not lie; late: frames after the wall, at most; whole, side: the share
// with the low end toward the lens (a lit top, a dark face under it) and the share tipped along the wall's line, to one side or the other; the rest show their raised
// broken end to the lens; quick: seconds to come up; settle: held, down, and the least and most share of the tip it keeps; hinge: the width of the break under a row, page
// px; shapes: how many outlines (low.ts HEAVE_SHAPES).
export const NEAR_HEAVE = { rows: [606, 620, 634, 648, 662, 676], mid: [300, 860], low: 534, longPx: [28, 56], highPx: [17, 34], deep: [6.5, 10], gapPx: [3, 8], skip: 3, late: 0.35, whole: 0.3, side: 0.35, quick: 1 / 60, settle: [0.012, 0.05, 0.34, 0.55], hinge: [1.3, 2.6], shapes: 4 } as const
interface RowPiece { w: Wedge; row: number; r: number; t0: number; t1: number; deep: number; gap: number; next: boolean }
function nearRows(hole: number): RowPiece[] {
  const lens = filmLens(SLAM_AT.frame + 12)
  if (!lens || lens.eye[2]! > WAY.lens || !slamLay()) return []
  const N = NEAR_HEAVE, most = WAY.low - TIPPED.under6, f = SLAM_AT.frame + 12, stays = slamTipped(hole).filter((w) => !w.back)
  const a0 = Math.atan2(lens.eye[1]! - SLAM_AT.y, lens.eye[0]! - SLAM_AT.x)
  const out: RowPiece[] = []
  N.rows.forEach((r, row) => {
    let last: RowPiece | null = null
    for (let t = a0 - 0.7, k = 0; t < a0 + 0.7; k++) {
      const x = SLAM_AT.x + Math.cos(t) * r, y = SLAM_AT.y + Math.sin(t) * r
      const d = nearSeen(x, y), q = d === null ? null : filmPx(f, x, y, 0)
      if (d === null || !q || q[0] < N.mid[0] || q[0] > N.mid[1] || q[1] > N.low) { t += 2 / r; last = null; continue }
      const id = row * 500 + k, px1 = SEEN.px / d
      // (none over 60 px of the film, the Builder's bound: the length is measured as that lens draws it, end to end, and cut back to longPx's most where it would be more)
      let along = span(N.longPx, h(id, 1, 428)) / px1
      { const e = filmPx(f, SLAM_AT.x + Math.cos(t + along / r) * r, SLAM_AT.y + Math.sin(t + along / r) * r, 0); const seen = e ? Math.hypot(e[0] - q[0], e[1] - q[1]) : 0; if (seen > N.longPx[1]) along *= N.longPx[1] / seen }
      const deep = span(N.deep, h(id, 2, 428)), rise = Math.min(most, span(N.highPx, h(id, 3, 428)) / px1), gap = span(N.gapPx, h(id, 4, 428)) / px1
      const tm = t + along / 2 / r, cx = SLAM_AT.x + Math.cos(tm) * r, cy = SLAM_AT.y + Math.sin(tm) * r, px = cx + PAGE.w / 2, py = PAGE.h / 2 - cy
      const half = Math.max(along, deep) / 2, from = wallAt(r) + N.late * h(id, 5, 428)
      if (!inPage(cx, cy, half + 8) || inBare(cx, cy, half) || onSight(cx, cy, half) || onLay(cx, cy, half + 6) || overBar(px, py, 40) || stays.some((o) => Math.hypot(o.x - cx, o.y - cy) < half + Math.max(o.long, o.wide) / 2 + 4) || nearArrow(px, py, Math.floor(from), half + 6, CUE.TURN)) { t += N.skip / r; last = null; continue }
      // (kind 0: its raised broken end toward the lens; 1: its low end toward the lens, heaved whole; 2, 3: tipped along the wall's line. `out` points from the raised end to the low end.)
      const u = h(id, 6, 428), kind = u < N.whole ? 1 : u < N.whole + N.side ? (h(id, 7, 428) < 0.5 ? 2 : 3) : 0
      const dir = kind === 0 ? tm + Math.PI : kind === 1 ? tm : kind === 2 ? tm + Math.PI / 2 : tm - Math.PI / 2
      const long = kind >= 2 ? along : deep, wide = kind >= 2 ? deep : along
      const tip = Math.asin(Math.min(0.9, rise / long)), run = long * Math.cos(tip)
      const w: Wedge = { hole, x: cx + (Math.cos(dir) * run) / 2, y: cy + (Math.sin(dir) * run) / 2, out: dir, long, wide, thick: 1, tip, turn: 0.2 * (h(id, 8, 428) - 0.5), shade: 0.9 + 0.08 * h(id, 9, 428), slab: slabOf(px, py), cold: true, low: true, heave: true, sink: 0, quick: N.quick, from, seed: 4280 + id, settle: [N.settle[0], N.settle[1], span([N.settle[2], N.settle[3]], h(id, 10, 428))], shape: Math.min(N.shapes - 1, Math.floor(h(id, 11, 428) * N.shapes)), ...(kind === 1 ? { whole: true } : {}) }
      const piece: RowPiece = { w, row, r, t0: t, t1: t + along / r, deep, gap, next: false }
      if (last) last.next = true
      out.push(piece)
      last = piece
      t += (along + gap) / r
    }
  })
  return out
}
export function slamHeaved(hole: number): Wedge[] {
  return nearRows(hole).map((p) => p.w)
}
// The breaks of those rows, dry and torn: under each piece the floor is broken along the wall's line (the hinge: dark, seen in the gaps and under a low end), and between
// two neighbours a gap runs along the wall's way, as wide as they stand apart. Each opens on the frame its piece comes up.
export function rowGaps(hole: number): Crack[] {
  const N = NEAR_HEAVE, out: Crack[] = []
  const at = (r: number, t: number): { x: number; y: number } => ({ x: SLAM_AT.x + Math.cos(t) * r, y: SLAM_AT.y + Math.sin(t) * r })
  nearRows(hole).forEach((p, i) => {
    const life = { born: Math.floor(p.w.from!), hot: 0, cool: 1, kept: 0, glow: 0, torn: true } as const
    const t1 = p.next ? p.t1 + p.gap / p.r : p.t1, n = Math.max(2, Math.round(((t1 - p.t0) * p.r) / 3))
    const pts: Crack['pts'] = []
    for (let j = 0; j <= n; j++) pts.push({ ...at(p.r + 1.2 * (h(i, j, 429) - 0.5), p.t0 + ((t1 - p.t0) * j) / n), w: span(N.hinge, h(i, 20 + j, 429)) })
    out.push({ ...life, pts })
    if (p.next) {
      const t = p.t1 + p.gap / p.r / 2
      out.push({ ...life, pts: [-p.deep / 2 - 1, -p.deep / 6, p.deep / 6, p.deep / 2 + 1].map((v, j) => ({ ...at(p.r + v, t + (0.5 * (h(i, 40 + j, 429) - 0.5)) / p.r), w: j === 0 || j === 3 ? 0.4 : Math.min(WOUND.slam.near.hairMost, p.gap * (0.8 + 0.4 * h(i, 50 + j, 429))) })) })
    }
  })
  return out
}
// The dark gap under a lip of the wall: the crack it broke off along, open at its low end, on the side of the slam's low lens; and, thin and inside that gap, the hot edge of
// the floor beneath (the sheet critic, 7:47 AM MT, December 2: "a dark gap under it; the hot edge thin and in the gap, not a stroke along the top"; "no hot edge of yours
// within 60 px of its box and none in the 10 px ring", the Submit button's box as a lens of the slam shows it, in film px at 960). LIP_GAP: the gap's width at its middle and
// the hot edge's, page px; off: how far before the low end it lies; cool: seconds the hot edge takes to go out; button: film px at 960 kept free of it round the button's box.
export const LIP_GAP = { wide: 1.3, hot: 0.4, off: 0.7, cool: 0.5, button: 60, high: 30 } as const
export function filmPx(f: number, x: number, y: number, z: number): [number, number] | null {
  const l = filmLens(f)
  if (!l) return null
  const fw = [l.target[0]! - l.eye[0]!, l.target[1]! - l.eye[1]!, l.target[2]! - l.eye[2]!], fl = Math.hypot(fw[0]!, fw[1]!, fw[2]!) || 1
  fw[0]! /= fl; fw[1]! /= fl; fw[2]! /= fl
  let rt = [fw[1]! * l.up[2]! - fw[2]! * l.up[1]!, fw[2]! * l.up[0]! - fw[0]! * l.up[2]!, fw[0]! * l.up[1]! - fw[1]! * l.up[0]!]
  const rl = Math.hypot(rt[0]!, rt[1]!, rt[2]!) || 1
  rt = [rt[0]! / rl, rt[1]! / rl, rt[2]! / rl]
  const up = [rt[1]! * fw[2]! - rt[2]! * fw[1]!, rt[2]! * fw[0]! - rt[0]! * fw[2]!, rt[0]! * fw[1]! - rt[1]! * fw[0]!]
  const d = [x - l.eye[0]!, y - l.eye[1]!, z - l.eye[2]!], w = d[0]! * fw[0]! + d[1]! * fw[1]! + d[2]! * fw[2]!
  if (w <= 1) return null
  const t = Math.tan((l.fov * Math.PI) / 360)
  return [480 + ((d[0]! * rt[0]! + d[1]! * rt[1]! + d[2]! * rt[2]!) / w / t) * 270, 270 - ((d[0]! * up[0]! + d[1]! * up[1]! + d[2]! * up[2]!) / w / t) * 270]
}
// How far, in film px at 960, a place on the floor lies from the Submit button's box in the picture of film frame f; Infinity where there is no lens or the button is behind it.
export function offButtonSeen(f: number, x: number, y: number): number {
  const p = filmPx(f, x, y, 0)
  if (!p) return Infinity
  const B = BOXES.button
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
  for (const [bx, by] of [[B[0], B[1]], [B[2], B[1]], [B[2], B[3]], [B[0], B[3]]]) for (const z of [0, LIP_GAP.high]) {
    const q = filmPx(f, lx(bx!), ly(by!), z)
    if (!q) return Infinity
    x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1])
  }
  return Math.hypot(Math.max(x0 - p[0], 0, p[0] - x1), Math.max(y0 - p[1], 0, p[1] - y1))
}
export function lipFree(w: Wedge): boolean {
  const born = Math.ceil(w.from ?? SLAM_AT.frame), last = w.gone ?? born + 12
  for (let f = born; f <= last + 1; f++) if (offButtonSeen(f, w.x, w.y) < LIP_GAP.button + (w.wide * 675) / 300) return false
  return true
}
export function lipGap(w: Wedge): Crack[] {
  const ux = Math.cos(w.out), uy = Math.sin(w.out), c = Math.cos(w.out + w.turn), s = Math.sin(w.out + w.turn), id = Math.round(w.x * 7 + w.y * 13)
  const born = Math.ceil(w.from ?? SLAM_AT.frame)
  const at = (k: number): { x: number; y: number } => ({ x: w.x + ux * LIP_GAP.off - s * w.wide * k, y: w.y + uy * LIP_GAP.off + c * w.wide * k })
  const gap: Crack = { pts: [-0.46, -0.24, 0, 0.22, 0.44].map((k, i) => ({ ...at(k + 0.04 * (h(id, i, 417) - 0.5)), w: LIP_GAP.wide * (i === 0 || i === 4 ? 0.35 : 0.75 + 0.25 * h(id, i, 418)) })), born, hot: 0, cool: 1, kept: 0, glow: 0, torn: true }
  if (!w.hot) return [gap]
  return [gap, { pts: [-0.3, 0, 0.28].map((k, i) => ({ ...at(k), w: LIP_GAP.hot * (i === 1 ? 1 : 0.6) })), born, hot: 1, cool: LIP_GAP.cool, kept: 0, glow: 0 }]
}
// The chips a lip throws forward as it breaks (the sheet critic on sheet 81s: "chips thrown forward"; "chips of unlike size, none on him"; on sheet 73: chips under 20 px jump
// and fall inside 12 frames, none between the lens and him): from its broken end on along the wall's way, small thick stones of the floor. None on his bare floor, none on a
// line from a lens to him or in a low lens's way, in the air or at rest.
export function slamChips(hole: number): Lump[] {
  const L = TIPPED.lips, out: Lump[] = []
  slamTipped(hole).forEach((w, n) => {
    if (!w.back) return
    const a = w.out + Math.PI, run = w.long * Math.cos(w.tip), ex = w.x + Math.cos(a) * run, ey = w.y + Math.sin(a) * run
    const count = Math.round(span(L.chips, h(n, 1, 414)))
    for (let k = 0; k < count; k++) {
      const size = span(L.chip, h(n, 10 + k, 414) ** 2), along = (h(n, 20 + k, 414) - 0.5) * w.wide * 0.9, b = a + 0.7 * (h(n, 30 + k, 414) - 0.5), far = span(L.chipFar, h(n, 40 + k, 414) ** 1.4)
      const x0 = ex - Math.sin(a) * along, y0 = ey + Math.cos(a) * along
      const { x: px, y: py } = rest(x0 + Math.cos(b) * far + PAGE.w / 2, PAGE.h / 2 - (y0 + Math.sin(b) * far), n * 8 + k, SLAM_AT.frame)
      const x = lx(px), y = ly(py)
      if (!inPage(x, y, 8) || overBar(px, py, 24) || Math.hypot(x - x0, y - y0) > L.chipFar[1] * 1.5) continue
      if ([0, 0.5, 1].some((t) => { const qx = x0 + (x - x0) * t, qy = y0 + (y - y0) * t; return inBare(qx, qy, size) || onSight(qx, qy, size) || inWay(qx, qy, size, SLAM_AT.frame + 40) })) continue
      out.push({ hole, born: Math.ceil(w.from!), x0, y0, x, y, size, flat: 0.5 + 0.45 * h(n, 50 + k, 414), thick: 0.5 + 0.4 * h(n, 60 + k, 414), air: span(L.chipAir, h(n, 70 + k, 414)), high: span(L.chipHigh, h(n, 80 + k, 414)), spin: 3 + 9 * h(n, 90 + k, 414), turn: 6.283 * h(n, 100 + k, 414), pale: h(n, 110 + k, 414), slab: slabOf(px, py), chunk: true, floor: true })
    }
  })
  return out
}
// Plates of floor the slam lifts along its widest cracks, tipped up at the crack and away from it, on one side or the other.
export function slamPlates(hole: number): Wedge[] {
  const S = WOUND.slam, P = S.plate
  const out: Wedge[] = []
  slamCracks().forEach((c, n) => {
    if (!c.lip) return
    let next = span(P.every, h(n, 1, 360)) * 0.4, gone = 0
    for (let i = 1; i < c.pts.length - 1; i++) {
      const p = c.pts[i]!, a = c.pts[i - 1]!, b = c.pts[i + 1]!
      gone += Math.hypot(p.x - a.x, p.y - a.y)
      if (gone < next || p.w < P.least) continue
      next = gone + span(P.every, h(n, 2 + i, 360))
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1
      const side = h(n, 3 + i, 361) < 0.5 ? -1 : 1
      const nx = (-(b.y - a.y) / d) * side, ny = ((b.x - a.x) / d) * side
      const k = p.w / S.wide
      const long = span(P.long, h(n, 4 + i, 362)) * (0.6 + 0.4 * k), thick = span(P.thick, h(n, 7 + i, 365)), free = span(WOUND.wedge.tip, h(n, 5 + i, 363)) * (0.55 + 0.45 * k)
      // Round the place the arrow stands for the finish a plate lies nearly flat, as a hole's plates do there: its top no higher than the finish allows.
      const flat = byFinish(p.x + nx * (p.w / 2 + long * 0.5) + PAGE.w / 2, PAGE.h / 2 - (p.y + ny * (p.w / 2 + long * 0.5)), long * 0.5 + WOUND.wedge.finish)
      const tip = flat ? Math.min(free, Math.asin(Math.max(0, FINISH.high - 2 - thick) / long)) : free
      const x = p.x + nx * (p.w / 2 + long * Math.cos(tip)), y = p.y + ny * (p.w / 2 + long * Math.cos(tip))
      if (!inPage(x, y, 4) || overBar(x + PAGE.w / 2, PAGE.h / 2 - y, 40) || nearArrow(x + PAGE.w / 2, PAGE.h / 2 - y, SLAM_AT.frame, long + 30)) continue
      // (The Builder, 2:13 AM MT, December 2, on the slam's low lens: "none rises between the lens and him". These tall plates were not yet under the rule the low ones keep.)
      if (inBare(x, y, long * 0.5) || onSight(x, y, long * 0.6) || inWay(x, y, long * 0.6)) continue
      out.push({ hole, x, y, out: Math.atan2(ny, nx), long, wide: span(P.wide, h(n, 6 + i, 364)) * (0.6 + 0.4 * k), thick, tip, turn: 0.3 * (h(n, 8 + i, 366) - 0.5), shade: 0.5 + 0.5 * h(n, 9 + i, 367), slab: slabOf(p.x + PAGE.w / 2, PAGE.h / 2 - p.y), from: Math.max(c.born, wallAt(Math.hypot(x - SLAM_AT.x, y - SLAM_AT.y))) })
    }
  })
  return out
}
// Where the arrow lies when the slam lands (arena frame): the ground round it is the nearest floor to the lens in the shots that follow.
export function slamHalt(): { x: number; y: number } | null {
  const f = SLAM_AT.frame + 12
  const a = arrowHalts().find((q) => q.from <= f && q.to >= f) ?? arrowHalts().find((q) => q.from > f)
  return a ? { x: lx(a.x), y: ly(a.y) } : null
}
// The film's lens and the arrow under it while he lies, every few frames from CUE.CRAWL to CUE.TURN (arena frame): where the lens stands, the way it looks, its picture's half
// height and half width as tangents, and how deep in the picture he lies.
// (The Builder, 10:30 PM MT, December 1, on the critic's finding that two front plates stood lower left in the lying lens of 8452 to 8515, as large in the picture as he is: "No plate
// comes or goes at a cut: the plan holds from the slam's landing through the lie and on, the same in every shot that shows that floor; what you take out is never thrown up at all.
// Take the lens's side from the camera helper's lie lens".) Read by name through filmLens at each frame, so it follows the lens as the camera helper sets it; no frame is typed here.
// (The sheet critic on sheet 72, 12:04 AM MT, December 2: where the plates were the floor stays broken but low; "nothing higher than his own thickness; nothing nearer the lens
// than he on the line to him". The Builder, 11:51 PM MT, on the two dark blocks that hang before the slam's lens on 8241 to 8251, MEASURED to be two of these plates in their
// hop: keep them down or out of the lens's way until he has landed.) So every front plate is low, and none lies on the line from a lens to him: from the frame the feet land to
// CUE.TURN, in whichever lens the film has there.
export const LIE = { every: 3, line: 16, high: 3 } as const
interface LieSight { f: number; e: readonly number[]; a: readonly number[] }
let lieSights: LieSight[] | null = null
export function lyingSights(): readonly LieSight[] {
  if (lieSights) return lieSights
  lieSights = []
  for (let f = SLAM_AT.frame; f <= CUE.TURN; f += LIE.every) {
    const l = filmLens(f), a = arrowAt(f)
    if (!l || !a) continue
    lieSights.push({ f, e: l.eye, a: [lx(a.x), ly(a.y), a.z ?? 0] })
  }
  return lieSights
}
// Does a low thing of this half size on the floor at (x, y) lie on the line from the lens to him, in one of those frames? Its distance from that line, in the room, less than its
// half size and `line` px more.
export function onSight(x: number, y: number, half: number): boolean {
  for (const s of lyingSights()) {
    const dx = s.a[0]! - s.e[0]!, dy = s.a[1]! - s.e[1]!, dz = s.a[2]! + LIE.high - s.e[2]!
    const t = Math.min(1, Math.max(0, ((x - s.e[0]!) * dx + (y - s.e[1]!) * dy + (LIE.high - s.e[2]!) * dz) / (dx * dx + dy * dy + dz * dz || 1)))
    if (Math.hypot(x - s.e[0]! - dx * t, y - s.e[1]! - dy * t, LIE.high - s.e[2]! - dz * t) < half + LIE.line) return true
  }
  return false
}
// (The camera helper, 2:56 AM MT, December 2, on its low lens for the slam, the eye 55 px over the floor west of him: "16 px off the line is too thin this near the eye. Asked:
// nothing of yours rising over 6 px inside the wedge from the eye" to the two sides of where he lies and of where he lands, "nor anything within 130 page px of the eye. Low flat
// plates under 6 px may stay." The Builder, 2:13 AM MT: "none rises between the lens and him".) The way of a low lens: the ground within WAY.eye px of where it stands, and the
// wedge from it to him, WAY.round px wide to each side where he is, at every frame from the slam's landing to CUE.TURN (or to until) on which the lens stands lower than WAY.lens px.
// A thing that rises more than WAY.low px over the floor, or that hops, is not placed there: it is never broken loose at all.
export const WAY = { eye: 130, round: 70, low: 6, lens: 150 } as const
export function inWay(x: number, y: number, half: number, until: number = CUE.TURN, wedge: boolean = true): boolean {
  for (const s of lyingSights()) {
    if (s.f > until) break
    if (s.e[2]! > WAY.lens) continue
    const ux = x - s.e[0]!, uy = y - s.e[1]!
    if (Math.hypot(ux, uy) < WAY.eye + half) return true
    const vx = s.a[0]! - s.e[0]!, vy = s.a[1]! - s.e[1]!, L = Math.hypot(vx, vy) || 1
    const along = (ux * vx + uy * vy) / L, across = Math.abs(ux * vy - uy * vx) / L
    if (wedge && along > 0 && along < L + WAY.round && across < half + WAY.round * Math.min(1, along / L)) return true
  }
  return false
}
// Is a place on the slab he lies on when the slam lands (TIPPED.under), with `more` px round it?
function onLay(x: number, y: number, more: number): boolean {
  const lay = slamLay()
  return !!lay && Math.hypot(x - lay.x, y - lay.y) < Math.max(TIPPED.under.long, TIPPED.under.wide) / 2 + more
}
// Does the slam's low lens see a place on the floor, on any frame it stands low (to 30 frames past the landing of the feet)? Its least distance from that eye in page px, or
// null where the lens never turns to it or the film has no such lens. SEEN: half: the half angle of that lens's picture across, with a margin (MEASURED on the slam tree:
// about 675 film px at 960 for a page px one px from the eye, so half the picture is atan(480 / 675) = 0.62); px: that scale; most: the widest piece in film px at 960 that
// may lie in that picture (the sheet critic on sheet 81s: "each piece under about 60 px (the standing bound)").
export const SEEN = { half: 0.66, px: 675, most: 60 } as const
export function slamSeen(x: number, y: number): number | null {
  let best: number | null = null
  for (const s of lyingSights()) {
    if (s.f > SLAM_AT.frame + 30) break
    if (s.e[2]! > WAY.lens) continue
    let d = Math.atan2(y - s.e[1]!, x - s.e[0]!) - Math.atan2(s.a[1]! - s.e[1]!, s.a[0]! - s.e[0]!)
    d = Math.atan2(Math.sin(d), Math.cos(d))
    if (Math.abs(d) >= SEEN.half) continue
    const far = Math.hypot(x - s.e[0]!, y - s.e[1]!)
    if (best === null || far < best) best = far
  }
  return best
}
// (The Builder, 11:51 PM MT, December 1: "bare floor where he lands and lies (8250 to 8682)"; 12:49 AM MT, December 2: "Keep a clear patch under him and one body length
// round him free of plates, piles and dark wedges; cracks may run up to it"; and no skid mark of mine: the acting helper owns it.) The line from where he comes down after the
// slam has thrown him to where he lies. r: the patch under him and a body length more, free of plates, chips, thrown pieces and soot; patch: the patch itself, where no dry crack runs.
export const BARE = { r: 64, patch: 30 } as const
let skidLine: { x0: number; y0: number; x1: number; y1: number; born: number } | null | undefined
export function skid(): { x0: number; y0: number; x1: number; y1: number; born: number } | null {
  if (skidLine !== undefined) return skidLine
  const end = slamHalt()
  if (!end) return (skidLine = null)
  let down = SLAM_AT.frame
  for (let f = SLAM_AT.frame; f <= CUE.CRAWL; f++) { const a = arrowAt(f); if (a && (a.z ?? 0) > 1) down = f + 1 }
  const a = arrowAt(down), b = arrowAt(CUE.CRAWL) ?? arrowAt(down)
  if (!a || !b) return (skidLine = null)
  const x0 = lx(a.x), y0 = ly(a.y)
  const x1 = lx(b.x), y1 = ly(b.y)
  return (skidLine = { x0, y0, x1, y1, born: down })
}
// Is a place on the bare floor: within `r` (and `more`) of where he lies or of the line from where he comes down to it?
export function inBare(x: number, y: number, more: number, r: number = BARE.r): boolean {
  const at = slamHalt(), k = skid()
  if (at && Math.hypot(x - at.x, y - at.y) < r + more) return true
  if (!k) return false
  const dx = k.x1 - k.x0, dy = k.y1 - k.y0
  const t = Math.min(1, Math.max(0, ((x - k.x0) * dx + (y - k.y0) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(x - k.x0 - dx * t, y - k.y0 - dy * t) < r + more
}
// Larger plates of floor the slam breaks loose on the lens's side of the arrow (the Builder, 7:33 AM MT): three to five, low, each tipped up toward the lens so its dark gap shows,
// none within the arrow's clear ground. The lens stands beyond the arrow as seen from the boss, so they lie on that side and beside the arrow, never between it and the boss.
// Low: its raised edge `rise` px over its low one and its body `thick`, the low end sunk a little: about 6 px at the most, less than he is thick. None on his bare floor.
export function slamFront(hole: number): Wedge[] {
  const at = slamHalt()
  if (!at) return []
  const F = WOUND.slam.front
  const toward = Math.atan2(at.y - SLAM_MID.y, at.x - SLAM_MID.x)
  const out: Wedge[] = []
  for (let j = 0; j < F.tries && out.length < F.plates; j++) {
    const a = toward + (h(j, 1, 386) - 0.5) * 2 * F.fan, far = span(F.far, h(j, 2, 386))
    const long = span(F.long, h(j, 3, 386)), wide = span(F.wide, h(j, 4, 386)), tip = Math.asin(span(F.rise, h(j, 5, 386)) / long)
    // The raised edge is the one toward the lens; the plate's low end lies `long` nearer the boss.
    const rx = at.x + Math.cos(a) * far, ry = at.y + Math.sin(a) * far
    const x = rx - Math.cos(toward) * long * Math.cos(tip), y = ry - Math.sin(toward) * long * Math.cos(tip)
    const mx = (rx + x) / 2 + PAGE.w / 2, my = PAGE.h / 2 - (ry + y) / 2
    if (!inPage(rx, ry, 24) || !inPage(x, y, 24) || overBar(mx, my, 40) || nearArrow(mx, my, SLAM_AT.frame, Math.max(long, wide) / 2 + 6) || nearKeep(mx, my).d < KEEP.clear) continue
    // (none on his bare floor, none on the line from a lens to him: such a plate is never broken loose at all)
    if (inBare(rx, ry, 0) || inBare(x, y, 0) || onSight((rx + x) / 2, (ry + y) / 2, Math.max(long, wide) / 2)) continue
    // (none within WAY.eye px of the slam's low lens; and where its raised edge, its rise and half its thickness, would stand over WAY.low px, none in the wedge to him either)
    if (inWay((rx + x) / 2, (ry + y) / 2, Math.max(long, wide) / 2, SLAM_AT.frame + 30, long * Math.sin(tip) + F.thick[1] / 2 > WAY.low)) continue
    if (out.some((o) => Math.hypot(o.x - x, o.y - y) < F.apart)) continue
    out.push({ hole, x, y, out: toward + Math.PI, long, wide, thick: span(F.thick, h(j, 6, 386)), tip, turn: 0.5 * (h(j, 7, 386) - 0.5), shade: 0.93 + 0.07 * h(j, 8, 386), slab: slabOf(mx, my), cold: true, low: true, from: wallAt(Math.hypot(x - SLAM_AT.x, y - SLAM_AT.y)) })
  }
  return out
}
// Where the higher front plates of join cb4be3a6 stood (their middles and half sizes), by that join's own rule and numbers. Nothing is drawn there now. Only the heaved slabs
// behind him read it (heave.ts): they were placed clear of those plates, and they stay where that join has them: no slab of the hide comes, goes or moves with this change.
export function slamFrontWas(): { x: number; y: number; half: number }[] {
  const at = slamHalt()
  if (!at) return []
  const F = WOUND.slam.frontWas
  const toward = Math.atan2(at.y - SLAM_MID.y, at.x - SLAM_MID.x)
  const low: { x: number; y: number }[] = [], out: { x: number; y: number; half: number }[] = []
  for (let j = 0; j < F.tries && out.length < F.plates; j++) {
    const a = toward + (h(j, 1, 386) - 0.5) * 2 * F.fan, far = span(F.far, h(j, 2, 386))
    const long = span(F.long, h(j, 3, 386)), wide = span(F.wide, h(j, 4, 386)), tip = span(F.tip, h(j, 5, 386))
    const rx = at.x + Math.cos(a) * far, ry = at.y + Math.sin(a) * far
    const x = rx - Math.cos(toward) * long * Math.cos(tip), y = ry - Math.sin(toward) * long * Math.cos(tip)
    const mx = (rx + x) / 2 + PAGE.w / 2, my = PAGE.h / 2 - (ry + y) / 2
    if (!inPage(rx, ry, 24) || !inPage(x, y, 24) || overBar(mx, my, 40) || nearArrow(mx, my, SLAM_AT.frame, Math.max(long, wide) / 2 + 6) || nearKeep(mx, my).d < KEEP.clear) continue
    if (low.some((o) => Math.hypot(o.x - x, o.y - y) < F.apart)) continue
    low.push({ x, y })
    out.push({ x: (rx + x) / 2, y: (ry + y) / 2, half: Math.max(long, wide) / 2 })
  }
  return out
}
// The outline of a low plate on the floor, arena frame, `k` of its size about its middle: the piece's five corners (stuff.ts pieceGeometry), its straight low end first.
export const LOW_RIM: readonly (readonly [number, number])[] = [[0.5, -0.5], [0.5, 0.5], [-0.22, 0.4], [-0.5, 0.04], [-0.3, -0.42]]
export function lowRim(w: Wedge, k = 1): { x: number; y: number }[] {
  const run = w.long * Math.cos(w.tip), cx = w.x - (Math.cos(w.out) * run) / 2, cy = w.y - (Math.sin(w.out) * run) / 2
  const c = Math.cos(w.out + w.turn), s = Math.sin(w.out + w.turn)
  return LOW_RIM.map(([u, v]) => ({ x: cx + k * (c * run * u - s * w.wide * v), y: cy + k * (s * run * u + c * w.wide * v) }))
}
// A low plate is cracked through along its length: two pieces side by side with a thin gap between them, the one tilted as the plate, the other less, each
// turned a little its own way. (The sheet critic on sheet 72: "a piece cracked through, sunk or tilted 5 to 12 px at 960 with a lit and a dark edge".)
// (The sheet critic on sheet 73, (b): "a gap is 2 to 6 px at 1920 with a lit edge". MEASURED on render l2c, frame 8515: the split and the gap under a piece were flat black
// 6 to 16 px wide at 1920 under the lying lens, which shows a page px as about 10 px at 1920.) LOW_GAP: how wide the split between the two pieces is, in page px; the dark
// line drawn in it and the one under a piece's broken end are no wider than 0.7.
export const LOW_GAP = [0.3, 0.55] as const
export function lowHalves(w: Wedge): Wedge[] {
  const id = Math.round(w.x * 7 + w.y * 13)
  const gap = LOW_GAP[0] + (LOW_GAP[1] - LOW_GAP[0]) * h(id, 1, 389), share = 0.38 + 0.24 * h(id, 2, 389), first = h(id, 3, 389) < 0.5 ? 1 : -1
  const wa = share * (w.wide - gap), wb = (1 - share) * (w.wide - gap)
  const sx = -Math.sin(w.out + w.turn), sy = Math.cos(w.out + w.turn)
  const a = first * (-w.wide / 2 + wa / 2), b = first * (w.wide / 2 - wb / 2)
  return [
    { ...w, x: w.x + sx * a, y: w.y + sy * a, wide: wa, seed: id },
    { ...w, x: w.x + sx * b, y: w.y + sy * b, wide: wb, tip: w.tip * (0.3 + 0.35 * h(id, 4, 389)), turn: w.turn + 0.07 * (h(id, 5, 389) - 0.5), shade: w.shade * (0.95 + 0.05 * h(id, 7, 389)), seed: id + 1 }
  ]
}
// A low plate the slam's low lens sees (slamSeen): solid pieces side by side, each no wider than SEEN.most film px in that picture, each tipped its own share of the plate's
// tip and turned a little its own way, a thin split between them. (The sheet critic on sheet 81s, of the plate as two hollow halves: "a ribbon lying on the floor"; "out of
// this view, or solid and dark-sided".) Null where that lens does not see it: there it stays in its two halves.
export function lowParts(w: Wedge): Wedge[] | null {
  const run = w.long * Math.cos(w.tip), mx = w.x - (Math.cos(w.out) * run) / 2, my = w.y - (Math.sin(w.out) * run) / 2
  const d = slamSeen(mx, my)
  if (d === null) return null
  const id = Math.round(w.x * 7 + w.y * 13), n = Math.max(2, Math.ceil((w.wide * SEEN.px) / d / (SEEN.most * 0.8)))
  const share = Array.from({ length: n }, (_, i) => 0.7 + 0.6 * h(id, 20 + i, 389)), sum = share.reduce((a, b) => a + b, 0)
  const sx = -Math.sin(w.out + w.turn), sy = Math.cos(w.out + w.turn), out: Wedge[] = []
  let at = -w.wide / 2
  share.forEach((k, i) => {
    const wide = (w.wide * k) / sum, off = at + wide / 2
    at += wide
    // (the highest of them is the plate's own tip; its neighbours lie lower, none flat)
    const tip = w.tip * (i === Math.floor(h(id, 19, 389) * n) ? 1 : 0.4 + 0.5 * h(id, 40 + i, 389))
    out.push({ ...w, x: w.x + sx * off, y: w.y + sy * off, wide: wide - LOW_GAP[1], tip, turn: w.turn + 0.1 * (h(id, 60 + i, 389) - 0.5), shade: 0.9 + 0.08 * h(id, 80 + i, 389), heave: true, sink: 0, seed: id + i })
  })
  return out
}
// The split between a low plate's two pieces: a thin dark line from its low end to where the two broken ends part.
export function lowSplit(w: Wedge): Crack {
  const id = Math.round(w.x * 7 + w.y * 13)
  const gap = LOW_GAP[0] + (LOW_GAP[1] - LOW_GAP[0]) * h(id, 1, 389), share = 0.38 + 0.24 * h(id, 2, 389), first = h(id, 3, 389) < 0.5 ? 1 : -1
  const at = first * (-w.wide / 2 + share * (w.wide - gap) + gap / 2), run = w.long * Math.cos(w.tip)
  const c = Math.cos(w.out + w.turn), s = Math.sin(w.out + w.turn), cx = w.x - (Math.cos(w.out) * run) / 2, cy = w.y - (Math.sin(w.out) * run) / 2
  const pts: Crack['pts'] = []
  for (let k = 0; k <= 8; k++) { const u = 0.52 - 0.8 * (k / 8); pts.push({ x: cx + c * run * u - s * at, y: cy + s * run * u + c * at, w: (gap + 0.1) * (k === 0 ? 0.4 : 0.5 + 0.6 * h(id, 10 + k, 389)) }) }
  return { pts, born: Math.ceil(w.from ?? HOLES[w.hole]!.born), hot: 0, cool: 1, kept: 0, glow: 0, torn: true }
}
// The dark gap a lifted plate leaves: a short wide dry cut under its raised edge.
// (The sheet critic on sheet 73: no flat black wedge beside a piece; a gap is 2 to 6 px at 1920.) Under a low plate it is a thin dark line along its raised edge, thinning to its ends.
export function gapUnder(w: Wedge): Crack {
  const ux = Math.cos(w.out), uy = Math.sin(w.out), run = w.long * Math.cos(w.tip)
  if (w.low) {
    const r = lowRim(w, 1.03), pts: Crack['pts'] = []
    // (its broken end: the three corners of the piece's outline that lie highest, and the places between them)
    const ends = [r[1]!, r[2]!, r[3]!, r[4]!, r[0]!]
    for (let i = 0; i + 1 < ends.length; i++) for (let k = 0; k < 4; k++) {
      const t = k / 4, edge = i === 0 || i === 3 ? (i === 0 ? t : 1 - t) : 1
      pts.push({ x: ends[i]!.x + (ends[i + 1]!.x - ends[i]!.x) * t, y: ends[i]!.y + (ends[i + 1]!.y - ends[i]!.y) * t, w: 0.12 + edge * (0.2 + 0.3 * h(Math.round(w.x), i * 4 + k, 388)) })
    }
    return { pts, born: Math.ceil(w.from ?? HOLES[w.hole]!.born), hot: 0, cool: 1, kept: 0, glow: 0, torn: true }
  }
  const cx = w.x - ux * run * 0.62, cy = w.y - uy * run * 0.62
  const pts = [-0.6, -0.34, 0.34, 0.6].map((k, i) => ({ x: cx - uy * w.wide * k, y: cy + ux * w.wide * k, w: i === 0 || i === 3 ? 3 : w.long * 0.8 }))
  return { pts, born: HOLES[w.hole]!.born, hot: 0, cool: 1, kept: 0, glow: 0 }
}
// Chips of floor the slam throws down round the arrow: small, close; they stay.
// (The Builder, 12:32 AM MT, December 1: as tumbled dark stones they read as paper cutouts through the low lens at 8400 to 8500. Fewer, larger, each a small thick block of the floor with a lit top and dark sides.)
export function slamNear(hole: number): Lump[] {
  const at = slamHalt()
  if (!at) return []
  const N = WOUND.slam.near
  // (The sheet critic on sheet 73, (e): the ground must still answer the slam: chips under 20 px jump and fall back inside 12 frames, none between the lens and him.) Each breaks
  // out where it lies as the slam's wall passes it, jumps a few px and is down again inside a fifth of a second. None on his bare floor, none on the line from a lens to him.
  const out: Lump[] = []
  for (let j = 0; j < N.chips; j++) {
    const a = 6.283 * h(j, 1, 372), far = span(N.far, h(j, 2, 372) ** 1.6)
    const { x: px, y: py } = rest(at.x + Math.cos(a) * far + PAGE.w / 2, PAGE.h / 2 - (at.y + Math.sin(a) * far), j, SLAM_AT.frame)
    const size = span(N.size, h(j, 3, 372) ** 1.8)
    if (inBare(lx(px), ly(py), size / 2) || onSight(lx(px), ly(py), size / 2) || inWay(lx(px), ly(py), size / 2, SLAM_AT.frame + 40)) continue
    out.push({ hole, born: Math.ceil(wallAt(Math.hypot(lx(px) - SLAM_AT.x, ly(py) - SLAM_AT.y))), x0: lx(px), y0: ly(py), x: lx(px), y: ly(py), size, flat: 0.4 + 0.5 * h(j, 4, 372), air: span(N.air, h(j, 5, 372)), high: span(N.hop, h(j, 6, 372)), spin: 1 + 3 * h(j, 7, 372), turn: 6.283 * h(j, 9, 372), pale: h(j, 10, 372), slab: slabOf(px, py), chunk: true, floor: true })
  }
  return out
}
// (The sheet critic on sheet 75a, 1:49 AM MT, December 2: "Not empty: 8 to 15 small broken stones (10 to 40 px at 1920, thick, floor grey, not brown) by the pieces, none
// inside your bare 64 page px"; "a lifted chip of 6 to 15 px at two or three bends" of a crack.) Small thick stones of the floor: by the broken ends of the front plates and at the
// kinks of the dry cracks. Each breaks out where it lies as the slam's wall passes, hops a few px and lies there. None on his bare floor, none on the line from a lens to him.
export function slamGrit(hole: number): Lump[] {
  const at = slamHalt()
  if (!at) return []
  const G = WOUND.slam.grit, out: Lump[] = []
  const places: { x: number; y: number }[] = []
  for (const w of slamFront(hole)) for (const k of [2, 3, 4]) places.push(lowRim(w, 1.1)[k]!)
  for (const c of slamCracks()) if (c.torn && c.pts.length >= 5) places.push(c.pts[Math.floor(c.pts.length * 0.4)]!, c.pts[c.pts.length - 2]!)
  for (let j = 0; j < places.length * 2 && out.length < G.stones; j++) {
    const p = places[Math.floor(h(j, 1, 394) * places.length) % places.length]!, a = 6.283 * h(j, 2, 394), far = span(G.by, h(j, 3, 394))
    const x = p.x + Math.cos(a) * far, y = p.y + Math.sin(a) * far, size = span(G.size, h(j, 4, 394) ** 1.5)
    if (!inPage(x, y, 8) || inBare(x, y, size) || onSight(x, y, size) || inWay(x, y, size, SLAM_AT.frame + 40) || out.some((o) => Math.hypot(o.x - x, o.y - y) < 5)) continue
    out.push({ hole, born: Math.ceil(wallAt(Math.hypot(x - SLAM_AT.x, y - SLAM_AT.y))), x0: x, y0: y, x, y, size, flat: 0.7 + 0.3 * h(j, 5, 394), thick: span(G.thick, h(j, 6, 394)), air: span(G.air, h(j, 7, 394)), high: span(G.hop, h(j, 8, 394)), spin: 2, turn: 6.283 * h(j, 9, 394), pale: h(j, 10, 394), slab: slabOf(x + PAGE.w / 2, PAGE.h / 2 - y), chunk: true, floor: true })
  }
  return out
}
// What the slam throws: pieces all round the feet that stay where they fall.
export function slamRubble(hole: number): Lump[] {
  const T = WOUND.slam.thrown, R = WOUND.rubble
  return Array.from({ length: T.count }, (_, j) => {
    const u = h(j, 1, 370), a = 6.283 * h(j, 2, 370)
    const far = span(T.far, u ** 1.5)
    const { x: px, y: py } = rest(SLAM_MID.x + Math.cos(a) * far + PAGE.w / 2, PAGE.h / 2 - (SLAM_MID.y + Math.sin(a) * far), j, SLAM_AT.frame)
    return { hole, born: SLAM_AT.frame, x0: SLAM_MID.x + Math.cos(a) * 60, y0: SLAM_MID.y + Math.sin(a) * 60, x: lx(px), y: ly(py), size: span(T.size, h(j, 3, 370) ** 1.7), flat: 0.45 + 0.5 * h(j, 4, 370), air: span(R.air, u) * 1.3, high: span(R.high, h(j, 5, 370)), spin: 4 + 14 * h(j, 6, 370), turn: 6.283 * h(j, 7, 370), pale: h(j, 8, 370), slab: slabOf(px, py) }
  }).filter((l) => !inBare(l.x, l.y, l.size / 2))
    // (thrown from the feet outward: none whose flight or whose rest lies in a low lens's way while it is in the air)
    .filter((l) => ![0.4, 0.6, 0.8, 1].some((t) => inWay(l.x0 + (l.x - l.x0) * t, l.y0 + (l.y - l.y0) * t, l.size / 2, SLAM_AT.frame + 60)))
}

// One step of the trench: its middle, the unit across it, its half width, the film frame the beam cut it, its slab.
export interface Station { x: number; y: number; nx: number; ny: number; half: number; born: number; slab: number; deep: number }
export function trench(): Station[] {
  const T = WOUND.trench
  const end = cueEnd('SWEEP')
  const raw: { x: number; y: number; born: number }[] = []
  for (let i = 0; i <= T.steps; i++) {
    const share = i / T.steps
    const born = CUE.SWEEP + share * (end - CUE.SWEEP)
    const a = sweepAngleAt(born)
    const reach = sweepReach(a) + T.wobble * (Math.sin(i * 0.37) * 0.6 + (h(i, 1, 309) - 0.5))
    raw.push({ x: lx(HOME.x + Math.cos(a) * reach), y: ly(HOME.y + Math.sin(a) * reach), born })
  }
  // The cut is not of one width: straight runs of unequal length along the slab's grain, and bites where a piece broke out to one side.
  let n = 0, left = 0, wide = 1, shift = 0
  return raw.map((p, i) => {
    const a = raw[Math.max(0, i - 1)]!, b = raw[Math.min(raw.length - 1, i + 1)]!
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d
    if (left <= 0) {
      n++
      const bite = h(n, 5, 309) < T.bite
      left = bite ? 1 + Math.round(2 * h(n, 7, 309)) : Math.round(span(T.run, h(n, 6, 309)))
      wide = bite ? span(T.biteWide, h(n, 8, 309)) : span(T.runWide, h(n, 9, 309))
      shift = bite ? (h(n, 10, 309) < 0.5 ? -1 : 1) * (wide - 1) * T.half : 0
    }
    left--
    return { x: p.x + nx * shift, y: p.y + ny * shift, nx, ny, half: T.half * wide, born: p.born, slab: slabOf(p.x + PAGE.w / 2, PAGE.h / 2 - p.y), deep: T.deep * (0.8 + 0.4 * h(i >> 1, 4, 309)) }
  })
}
// What the beam throws out of its cut: one piece a step, to one side or the other, that stays where it falls.
// (The chips are small blocks of the floor, as the slam's are; the slag stays a dark lump.)
export function trenchRubble(line: readonly Station[]): Lump[] {
  const T = WOUND.trench, R = WOUND.rubble
  return line.map((s, i) => {
    const side = h(i, 1, 350) < 0.5 ? -1 : 1
    const u = h(i, 2, 350)
    // Every few steps a lump of slag stays on the furrow's lip: bigger, dark, lumpy (the Builder, 9:56 AM MT).
    const slag = i % T.slag.every === 2
    const far = slag ? charHalf(i) * span(T.slag.at, u) : s.half + span(T.thrown, u * u)
    const along = 30 * (h(i, 3, 350) - 0.5)
    const at = rest(s.x + side * s.nx * far - s.ny * along + PAGE.w / 2, PAGE.h / 2 - (s.y + side * s.ny * far + s.nx * along), i, s.born)
    const x = lx(at.x), y = ly(at.y)
    return { hole: -1, born: s.born, x0: s.x, y0: s.y, x, y, size: slag ? span(T.slag.size, h(i, 4, 350)) : span(T.chip, h(i, 4, 350) ** 1.8), flat: slag ? 0.6 + 0.35 * h(i, 5, 350) : 0.45 + 0.5 * h(i, 5, 350), air: span(R.air, u), high: span(R.high, h(i, 6, 350)) * 0.4, spin: 4 + 14 * h(i, 7, 350), turn: 6.283 * h(i, 8, 350), pale: slag ? 0.12 * h(i, 9, 350) : h(i, 9, 350), slab: slabOf(x + PAGE.w / 2, PAGE.h / 2 - y), ...(slag ? {} : { chunk: true }) }
  })
}
// The glass on the furrow's lips (the Builder, 10:30 AM MT, on the approved picture: LARGE there, pieces a fifth of the trench's width and more, pale green, with a bright edge). Flat pieces of pane, lying; `size` is the length.
// None within `clear` px of a place the film rests the arrow (the Builder: at most two glass pieces there, none longer than half the arrow; the pane's own shards have that share).
export function trenchGlass(line: readonly Station[]): Lump[] {
  const S = WOUND.trench.slag
  const out: Lump[] = []
  line.forEach((s, i) => {
    if (i % S.glass !== 5) return
    const side = h(i, 1, 360) < 0.5 ? -1 : 1, far = charHalf(i) * span(S.lip, h(i, 2, 360)), size = span(S.chunk, h(i, 4, 360))
    const x = s.x + side * s.nx * far, y = s.y + side * s.ny * far
    const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
    if (px < size || px > PAGE.w - size || py < size || py > PAGE.h - size) return
    if (restsAt(px, py, size / 2).some((q) => Math.hypot(q.x - px, q.y - py) < S.clear + size / 2)) return
    const slab = slabOf(px, py)
    if (slab < 0) return
    out.push({ hole: -1, born: s.born, x0: s.x, y0: s.y, x, y, size, flat: 0.62 + 0.3 * h(i, 5, 360), air: 0, high: 0, spin: 0, turn: 6.283 * h(i, 8, 360), pale: 1, slab, glass: true })
  })
  return out
}
// How far to each side of its middle the beam's path is charred at step n: the band of the approved picture (about 90 px across, 100 where it runs slanted), never of one width.
export const charHalf = (n: number): number => WOUND.trench.char[0] + (WOUND.trench.char[1] - WOUND.trench.char[0]) * (0.5 + 0.5 * Math.sin(n * 0.13) * Math.sin(n * 0.041 + 2))
// Molten patches left in the char: two broken rows, one toward each edge of the band. Each patch is a cluster of small blotches, none a streak; they stay lit.
export function trenchMolten(line: readonly Station[]): Crack[] {
  // (The Builder, 9:14 AM MT: a dense crackle. Many short jagged strands, 6 to 24 px long and 2 to 5 px wide, packed into ragged islands 120 to 400 px long with dark gaps between; hot spots at the forks.)
  const M = WOUND.trench.molten
  const out: Crack[] = []
  let run = 0
  for (let i = 0; i + 1 < line.length; i++) run += Math.hypot(line[i + 1]!.x - line[i]!.x, line[i + 1]!.y - line[i]!.y)
  const step = run / Math.max(1, line.length - 1) || 1
  for (const side of [-1, 1]) {
    let i = 2 + Math.round((span(M.gap, h(0, side, 390)) * 0.5) / step), c = 0
    while (i < line.length - 4) {
      // One island along the inner part of the char, on this side of the cut: ragged, thinner toward its two ends.
      const n = Math.min(Math.max(4, Math.round(span(M.island, h(c, side, 391)) / step)), line.length - 3 - i)
      const count = Math.max(3, Math.round((n * step) / M.every))
      for (let j = 0; j < count; j++) {
        const where = i + (n * (j + h(c * 53 + j, side, 392))) / count, k = Math.min(line.length - 2, Math.floor(where)), f = where - k
        const s = line[k]!, t = line[k + 1]!
        const tl = Math.hypot(t.x - s.x, t.y - s.y) || 1, tx = (t.x - s.x) / tl, ty = (t.y - s.y) / tl
        const full = Math.sin((Math.PI * (j + 0.5)) / count) ** 0.5
        const across = span(M.at, 0.5 + (h(c * 53 + j, side, 393) - 0.5) * full)
        const off = side * charHalf(k) * across
        const x0 = s.x + (t.x - s.x) * f + s.nx * off, y0 = s.y + (t.y - s.y) * f + s.ny * off
        // A strand: short, at its own angle to the run, with one kink.
        const strand = (x: number, y: number, a: number, long: number, w: number, seed: number): { x: number; y: number } => {
          // It stays inside the char: one that would run out over its edge turns inward.
          const cx = s.x + (t.x - s.x) * f, cy = s.y + (t.y - s.y) * f
          if (side * ((x - cx) * s.nx + (y - cy) * s.ny) + side * Math.sin(a) * long > 0.9 * charHalf(k)) a = -a
          const ex = tx * Math.cos(a) + s.nx * Math.sin(a), ey = ty * Math.cos(a) + s.ny * Math.sin(a), el = Math.hypot(ex, ey) || 1
          const dx = ex / el, dy = ey / el
          const kink = (h(seed, side, 395) - 0.5) * 0.5 * long
          const mid = { x: x + dx * long * 0.5 - dy * kink, y: y + dy * long * 0.5 + dx * kink }
          // Nothing molten under or beside a resting arrow (the Builder: no crack of mine within 60 px of it in any row).
          if ([[x, y], [mid.x, mid.y], [x + dx * long, y + dy * long]].some(([qx, qy]) => nearArrow(qx! + PAGE.w / 2, PAGE.h / 2 - qy!, s.born, w))) return mid
          out.push({ pts: [{ x, y, w: w * 0.55 }, { x: mid.x, y: mid.y, w }, { x: x + dx * long, y: y + dy * long, w: w * 0.45 }], born: s.born + 2, hot: 1, cool: M.cool, kept: M.kept, glow: 3 })
          return mid
        }
        const a = (h(c * 53 + j, side, 396) - 0.5) * 2 * M.turn, long = span(M.strand, h(c * 53 + j, side, 397) ** 1.4), w = span(M.thick, h(c * 53 + j, side, 399)) * (h(c * 53 + j, side, 387) < M.swell[0] ? M.swell[1] : 1)
        const mid = strand(x0, y0, a, long, w, c * 53 + j)
        // A fork from its kink: there the two run together and it is hottest.
        // (The Builder, 10:30 AM MT: yellow-white at the forks.) The fork itself is a small hot knot, where it lies clear of the arrow.
        if (h(c * 53 + j, side, 398) < M.fork && !nearArrow(mid.x + PAGE.w / 2, PAGE.h / 2 - mid.y, s.born, 6)) out.push({ pts: [{ x: mid.x - tx * 3.5, y: mid.y - ty * 3.5, w: 2.2 }, { x: mid.x, y: mid.y, w: M.knot }, { x: mid.x + tx * 3.5, y: mid.y + ty * 3.5, w: 2.2 }], born: s.born + 2, hot: 1, cool: M.cool, kept: M.kept, glow: 5, fork: true })
        if (h(c * 53 + j, side, 398) < M.fork) strand(mid.x, mid.y, a + (h(c * 53 + j, side, 388) < 0.5 ? -1 : 1) * (0.6 + 0.7 * h(c * 53 + j, side, 389)), Math.max(M.strand[0], long * 0.65), w * 0.85, c * 97 + j)
      }
      i += n + Math.max(2, Math.round(span(M.gap, h(c, side, 394)) / step))
      c++
    }
  }
  return out
}
export const SWEEP_REACH = SWEEP.reach
