// The wounds of the boss arena in the film, as numbers: where each hole is, its own outline, what it lifts and throws, the trench the swept beam cuts and the ring cracks of the slam.
// Read from the boss helper's one list of breaks and from nothing else. Everything is in the arena's own frame: x = page x - 960, y = 540 - page y, z up, page px. Nothing here draws.
import { FILM_BREAKS, SWEEP, sweepAngleAt, sweepReach, type FilmBreak } from '../../boss/film/breaks'
import { SHOCK, shockAt } from '../../boss/film/act'
import { CUE, SCENE, cueEnd } from '../../boss/film/cues'
import { hash01 } from '../../core/random'
import { slabAt } from '../lava/slabs'
import { KEEP, nearKeep, pushClear } from '../clear'
import { PAGE } from '../layout'
import { SOLID } from '../../boss/tune'
import { ARROW, FINISH, arrowHalts, arrowPasses, asJoin, byFinish, inBoxes, nearArrow, offArrow, pushOff, restsAsJoin, restsAt, type Halt } from './arrow'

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
  slam: { first: 140, step: 150, rings: 3, speed: 46, wide: 24, ringWide: 10, glow: 8, cool: 0.6, kept: 0.34, gap: 0.3, edge: 10, rays: 9, root: [55, 95], ray: [420, 900], forks: 2, taper: 0.55, hot: 0.2, plate: { every: [70, 150], least: 9, long: [30, 62], wide: [44, 96], thick: [10, 17] }, thrown: { count: 40, far: [110, 640], size: [8, 26] }, stains: 16, stain: [70, 170], stainFar: [60, 470], stainDark: 0.5, dust: 12, dustSize: [110, 190], dustFar: [140, 420], near: { chips: 26, far: [68, 260], size: [6, 19], hair: 7, hairFrom: [70, 110], hairLong: [110, 280], hairWide: 3.2 }, front: { plates: 5, tries: 40, far: [100, 175], long: [42, 64], wide: [60, 98], thick: [12, 17], tip: [0.16, 0.36], apart: 82, fan: 3.1416 } }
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
export interface Wedge { lip?: boolean; gone?: number; hole: number; x: number; y: number; out: number; long: number; wide: number; thick: number; tip: number; turn: number; shade: number; slab: number; cold?: boolean; from?: number; life?: readonly number[]; seed?: number }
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
    const thick = span(WOUND.wedge.thick, h(o.id, 100 + j, 302)) * (big ? 1 : 0.5)
    // Round the place the arrow stands for the finish a plate lies nearly flat: its top no higher than the finish allows.
    const free = span(WOUND.wedge.tip, h(o.id, 60 + j, 302))
    const flat = byFinish(p.x + Math.cos(outward) * long * 0.5 + PAGE.w / 2, PAGE.h / 2 - (p.y + Math.sin(outward) * long * 0.5), long * 0.5 + WOUND.wedge.finish)
    const tip = flat ? Math.min(free, Math.asin(Math.max(0, FINISH.high - 2 - thick) / long)) : free
    const wx = p.x + Math.cos(outward) * long * Math.cos(tip), wy = p.y + Math.sin(outward) * long * Math.cos(tip)
    // No lifted piece where the arrow rests afterwards.
    if (nearArrow(wx + PAGE.w / 2, PAGE.h / 2 - wy, o.born, long + 20)) continue
    out.push({ hole: n, x: wx, y: wy, out: outward, long, wide, thick, tip, turn: 0.5 * (h(o.id, 120 + j, 302) - 0.5), shade: 0.62 + 0.38 * h(o.id, 140 + j, 302), slab: o.slab })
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
  for (let k = 0; k <= 40; k++) for (const s of salt % 2 === 0 ? [1, -1] : [-1, 1]) {
    const q = inside(pushClear(edge.x + s * k * 12, edge.y, 14, salt % 2 === 0))
    if (nearKeep(q.x, q.y).d >= KEEP.clear && !nearArrow(q.x, q.y, born, 0) && !overBar(q.x, q.y)) return q
  }
  return edge
}
// A thrown piece: where it starts, where it comes to rest and stays, its size, the seconds it is in the air and how high it goes.
// chunk: a small block broken out of the floor, drawn in the floor's own stuff with a pale top and dark broken sides, lying on its flat side (not a tumbled stone).
export interface Lump { hole: number; born: number; x0: number; y0: number; x: number; y: number; size: number; flat: number; air: number; high: number; spin: number; turn: number; pale: number; slab: number; glass?: boolean; gone?: number; streak?: number; plate?: boolean; chunk?: boolean; breaks?: boolean; slab0?: number }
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
export interface Crack { pts: { x: number; y: number; w: number; a?: number }[]; born: number; hot: number; cool: number; kept: number; glow: number; lip?: boolean; fork?: boolean }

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
  if (!was.pts.some(P) && !now.pts.some(P)) return [now]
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

// The middle of the slam: between the two feet, in the arena's frame; and the frame they land.
export const SLAM_AT = (() => {
  const feet = HOLES.filter((o) => o.kind === 'slam')
  if (!feet.length) return { x: lx(HOME.x), y: ly(HOME.y), frame: CUE.SLAM }
  return { x: feet.reduce((a, o) => a + o.x, 0) / feet.length, y: feet.reduce((a, o) => a + o.y, 0) / feet.length, frame: Math.min(...feet.map((o) => o.born)) }
})()

// The film frame at which the slam's shock wall, running out over the floor from the feet, reaches a place `d` px from them.
// (The wall is the boss helper's: its start is the first frame its shockAt answers, its speed and reach its SHOCK. Nothing of it is copied here.)
export const wallAt = (() => {
  let start = CUE.SLAM
  for (let k = 0; k < 240 && !shockAt(start, 'slam'); k++) start++
  return (d: number): number => start + SHOCK.slam.long * (1 - Math.sqrt(Math.max(0, 1 - d / SHOCK.slam.far)))
})()

// The slam's cracks through all nine slabs: long cracks that run out from the feet to the page's edges, forking, thick where they start; and a few broken rings between them.
export function slamCracks(): Crack[] {
  const S = WOUND.slam
  const out: Crack[] = []
  for (let j = 0; j < S.rays; j++) {
    const a = ((j + 0.6 * (h(j, 1, 308) - 0.5)) / S.rays) * 6.283
    const d = span(S.root, h(j, 3, 308))
    run(out, 900 + j, 1, SLAM_AT.x + Math.cos(a) * d, SLAM_AT.y + Math.sin(a) * d, a, span(S.ray, h(j, 2, 308)), S.wide * (0.7 + 0.3 * h(j, 4, 308)), S.forks, { born: SLAM_AT.frame + 1, hot: 1, cool: S.cool, kept: S.kept, glow: S.glow, lip: true }, S.edge, S.taper)
  }
  for (let j = 0; j < S.rings; j++) {
    const R = S.first + S.step * j
    arcs(out, 950 + j, (a) => { const r = R + 16 * Math.sin(a * 3 + j * 1.7) + 9 * Math.sin(a * 7 + j); return { x: SLAM_AT.x + Math.cos(a) * r, y: SLAM_AT.y + Math.sin(a) * r } }, Math.max(48, Math.round((6.283 * R) / 13)), S.gap, S.ringWide * (1 - 0.25 * j), { born: Math.max(SLAM_AT.frame, wallAt(R)), hot: 1, cool: S.cool, kept: S.kept * (1 - 0.15 * j), glow: S.glow, lip: j === 0 }, S.edge)
  }
  // Fine dry cracks in the ground round the arrow, with no lava in them: the floor there is broken too.
  const at = slamHalt()
  if (at) {
    const N = S.near
    for (let k = 0; k < N.hair; k++) {
      const a = 6.283 * (k + 0.7 * h(k, 1, 373)) / N.hair, d = span(N.hairFrom, h(k, 2, 373))
      run(out, 980 + k, 1, at.x + Math.cos(a) * d, at.y + Math.sin(a) * d, a + 1.7 * (h(k, 3, 373) - 0.5), span(N.hairLong, h(k, 4, 373)), N.hairWide, 1, { born: SLAM_AT.frame + 3, hot: 0, cool: 1, kept: 0, glow: 0 }, 6)
    }
  }
  return out.flatMap(beside)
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
// Larger plates of floor the slam breaks loose on the lens's side of the arrow (the Builder, 7:33 AM MT): three to five, low, each tipped up toward the lens so its dark gap shows,
// none within the arrow's clear ground. The lens stands beyond the arrow as seen from the boss, so they lie on that side and beside the arrow, never between it and the boss.
export function slamFront(hole: number): Wedge[] {
  const at = slamHalt()
  if (!at) return []
  const F = WOUND.slam.front
  const toward = Math.atan2(at.y - SLAM_AT.y, at.x - SLAM_AT.x)
  const out: Wedge[] = []
  for (let j = 0; j < F.tries && out.length < F.plates; j++) {
    const a = toward + (h(j, 1, 386) - 0.5) * 2 * F.fan, far = span(F.far, h(j, 2, 386))
    const long = span(F.long, h(j, 3, 386)), wide = span(F.wide, h(j, 4, 386)), tip = span(F.tip, h(j, 5, 386))
    // The raised edge is the one toward the lens; the plate's low end lies `long` nearer the boss.
    const rx = at.x + Math.cos(a) * far, ry = at.y + Math.sin(a) * far
    const x = rx - Math.cos(toward) * long * Math.cos(tip), y = ry - Math.sin(toward) * long * Math.cos(tip)
    const mx = (rx + x) / 2 + PAGE.w / 2, my = PAGE.h / 2 - (ry + y) / 2
    if (!inPage(rx, ry, 24) || !inPage(x, y, 24) || overBar(mx, my, 40) || nearArrow(mx, my, SLAM_AT.frame, Math.max(long, wide) / 2 + 6) || nearKeep(mx, my).d < KEEP.clear) continue
    if (out.some((o) => Math.hypot(o.x - x, o.y - y) < F.apart)) continue
    out.push({ hole, x, y, out: toward + Math.PI, long, wide, thick: span(F.thick, h(j, 6, 386)), tip, turn: 0.5 * (h(j, 7, 386) - 0.5), shade: 0.62 + 0.38 * h(j, 8, 386), slab: slabOf(mx, my), cold: true, from: wallAt(Math.hypot(x - SLAM_AT.x, y - SLAM_AT.y)) })
  }
  return out
}
// The dark gap a lifted plate leaves: a short wide dry cut under its raised edge.
export function gapUnder(w: Wedge): Crack {
  const ux = Math.cos(w.out), uy = Math.sin(w.out), run = w.long * Math.cos(w.tip)
  const cx = w.x - ux * run * 0.62, cy = w.y - uy * run * 0.62
  const pts = [-0.6, -0.34, 0.34, 0.6].map((k, i) => ({ x: cx - uy * w.wide * k, y: cy + ux * w.wide * k, w: i === 0 || i === 3 ? 3 : w.long * 0.8 }))
  return { pts, born: HOLES[w.hole]!.born, hot: 0, cool: 1, kept: 0, glow: 0 }
}
// Chips of floor the slam throws down round the arrow: small, close; they stay.
// (The Builder, 12:32 AM MT, December 1: as tumbled dark stones they read as paper cutouts through the low lens at 8400 to 8500. Fewer, larger, each a small thick block of the floor with a lit top and dark sides.)
export function slamNear(hole: number): Lump[] {
  const at = slamHalt()
  if (!at) return []
  const N = WOUND.slam.near, R = WOUND.rubble
  return Array.from({ length: N.chips }, (_, j) => {
    const a = 6.283 * h(j, 1, 372), far = span(N.far, h(j, 2, 372) ** 1.6)
    const { x: px, y: py } = rest(at.x + Math.cos(a) * far + PAGE.w / 2, PAGE.h / 2 - (at.y + Math.sin(a) * far), j, SLAM_AT.frame)
    const toward = Math.atan2(at.y - SLAM_AT.y, at.x - SLAM_AT.x)
    return { hole, born: SLAM_AT.frame + Math.round(6 * h(j, 8, 372)), x0: SLAM_AT.x + Math.cos(toward) * 90, y0: SLAM_AT.y + Math.sin(toward) * 90, x: lx(px), y: ly(py), size: span(N.size, h(j, 3, 372) ** 1.8), flat: 0.4 + 0.5 * h(j, 4, 372), air: span(R.air, h(j, 5, 372)) * 1.2, high: span(R.high, h(j, 6, 372)) * 0.8, spin: 5 + 14 * h(j, 7, 372), turn: 6.283 * h(j, 9, 372), pale: h(j, 10, 372), slab: slabOf(px, py), chunk: true }
  })
}
// What the slam throws: pieces all round the feet that stay where they fall.
export function slamRubble(hole: number): Lump[] {
  const T = WOUND.slam.thrown, R = WOUND.rubble
  return Array.from({ length: T.count }, (_, j) => {
    const u = h(j, 1, 370), a = 6.283 * h(j, 2, 370)
    const far = span(T.far, u ** 1.5)
    const { x: px, y: py } = rest(SLAM_AT.x + Math.cos(a) * far + PAGE.w / 2, PAGE.h / 2 - (SLAM_AT.y + Math.sin(a) * far), j, SLAM_AT.frame)
    return { hole, born: SLAM_AT.frame, x0: SLAM_AT.x + Math.cos(a) * 60, y0: SLAM_AT.y + Math.sin(a) * 60, x: lx(px), y: ly(py), size: span(T.size, h(j, 3, 370) ** 1.7), flat: 0.45 + 0.5 * h(j, 4, 370), air: span(R.air, u) * 1.3, high: span(R.high, h(j, 5, 370)), spin: 4 + 14 * h(j, 6, 370), turn: 6.283 * h(j, 7, 370), pale: h(j, 8, 370), slab: slabOf(px, py) }
  })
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
