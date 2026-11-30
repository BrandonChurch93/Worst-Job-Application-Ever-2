// The wounds of the boss arena in the film, as numbers: where each hole is, its own outline, what it lifts and throws, the trench the swept beam cuts and the ring cracks of the slam.
// Read from the boss helper's one list of breaks and from nothing else. Everything is in the arena's own frame: x = page x - 960, y = 540 - page y, z up, page px. Nothing here draws.
import { FILM_BREAKS, SWEEP, sweepAngleAt, sweepReach, type FilmBreak } from '../../boss/film/breaks'
import { CUE, SCENE, cueEnd } from '../../boss/film/cues'
import { hash01 } from '../../core/random'
import { slabAt } from '../lava/slabs'
import { PAGE } from '../layout'

export const fps = SCENE.fps
const HOME = { x: 960, y: 548 } as const
export const lx = (x: number): number => x - PAGE.w / 2
export const ly = (y: number): number => PAGE.h / 2 - y

// Every number of the wounds.
export const WOUND = {
  // crater: how deep a blown hole is for its radius, the seconds its floor takes to cool, what stays lit for good, the sides of its bowl and its rings.
  crater: { deep: 0.62, cool: 1.5, kept: 0.3, sides: 30, rings: [1, 0.9, 0.72, 0.5, 0.26, 0], fall: [0, 0.3, 0.62, 0.86, 1, 1], lobes: [0.12, 0.13, 0.1, 0.07], long: [1.05, 1.3] },
  // pit: the same for one shot of a strafing gun: long in the gun's line, shallow, soon cold.
  pit: { deep: 0.5, cool: 0.9, kept: 0.1, sides: 16, lobes: [0.2, 0.12, 0.12, 0.06], long: [1.5, 2.1], grow: 0.85 },
  // wedge: the pieces of floor a blast lifts round its rim: how many, how long for the radius, how thick, how far tipped (radians), the seconds they take to come up.
  wedge: { count: [8, 12], long: [0.5, 0.95], thick: [5, 9], tip: [0.22, 0.75], rise: 0.09, pit: [3, 5] },
  // rubble: thrown pieces that stay where they fall: how many, their size, how far for the radius, the seconds in the air, how high.
  rubble: { count: [12, 18], size: [4, 13], far: [1.25, 4.6], air: [0.22, 0.62], high: [24, 150], chips: [4, 7], chip: [2.2, 5.5], spread: 0.6 },
  // crack: ring and ray cracks round a crater, in radii; widths in px.
  crack: { ring: [1.3, 1.75], rays: [5, 9], ray: [1.5, 2.9], wide: 3.2, step: 9, bend: 0.5 },
  // soot: the stain thrown downrange, in radii.
  soot: { near: 1.5, far: 3.1, sides: 22, dark: 0.62 },
  // trench: the channel the swept beam cuts. Steps along it, half width and its play, depth, where its lips, scorch and glow end (px from the middle), cooling seconds, what stays lit, beads a step.
  trench: { steps: 230, half: 17, play: 0.45, deep: 26, lip: 32, scorch: 54, glow: 70, cool: 3.4, kept: 0.5, wobble: 7, bead: [12, 26] },
  // slam: the ring cracks through the slabs: first radius, step, count, px a frame the ring runs, widths, cooling, what stays lit.
  slam: { first: 125, step: 150, rings: 4, speed: 46, wide: 5, hot: 2.2, glow: 8, cool: 2.2, kept: 0.26, gap: 0.36, edge: 14, rays: 7, ray: [220, 520] }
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
  const r = b.r > 0 ? b.r * (shot ? WOUND.pit.grow : 0.85 + 0.3 * h(s, 10, 301)) : 40
  return {
    id: b.id, kind, born: b.frame, x: lx(b.x), y: ly(b.y), r, deep: r * law.deep * (0.8 + 0.4 * h(s, 11, 301)), dir,
    long: kind === 'slam' ? 1 : span(law.long, h(s, 12, 301)), amp, phase, cool: law.cool * (0.7 + 0.6 * h(s, 13, 301)), kept: law.kept * (0.6 + 0.8 * h(s, 14, 301)), slab: slabOf(b.x, b.y)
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
export interface Wedge { hole: number; x: number; y: number; out: number; long: number; wide: number; thick: number; tip: number; turn: number; shade: number; slab: number }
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
    const tip = span(WOUND.wedge.tip, h(o.id, 60 + j, 302))
    const wide = Math.min(long * 1.5, ((6.283 * o.r) / count) * (0.62 + 0.4 * h(o.id, 80 + j, 302)))
    const thick = span(WOUND.wedge.thick, h(o.id, 100 + j, 302)) * (big ? 1 : 0.5)
    out.push({ hole: n, x: p.x + Math.cos(outward) * long * Math.cos(tip), y: p.y + Math.sin(outward) * long * Math.cos(tip), out: outward, long, wide, thick, tip, turn: 0.5 * (h(o.id, 120 + j, 302) - 0.5), shade: 0.62 + 0.38 * h(o.id, 140 + j, 302), slab: o.slab })
  }
  return out
}

// A thrown piece: where it starts, where it comes to rest and stays, its size, the seconds it is in the air and how high it goes.
export interface Lump { hole: number; born: number; x0: number; y0: number; x: number; y: number; size: number; flat: number; air: number; high: number; spin: number; turn: number; pale: number; slab: number }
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
    const px = Math.min(PAGE.w - 8, Math.max(8, x + PAGE.w / 2)), py = Math.min(PAGE.h - 8, Math.max(8, PAGE.h / 2 - y))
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
  const z = l.size * l.flat * 0.5 + l.high * 4 * k * (1 - k)
  return { x: l.x0 + (l.x - l.x0) * k, y: l.y0 + (l.y - l.y0) * k, z, turn: l.turn + l.spin * Math.min(age, l.air), shown: true }
}

// A crack as a line of places with a width at each, the film frame it opens at, and how it is lit: `hot` 0 to 1 of it glows, `kept` of the glow stays for good.
export interface Crack { pts: { x: number; y: number; w: number }[]; born: number; hot: number; cool: number; kept: number; glow: number }

const inPage = (x: number, y: number, edge: number): boolean => x > -PAGE.w / 2 + edge && x < PAGE.w / 2 - edge && y > -PAGE.h / 2 + edge && y < PAGE.h / 2 - edge

// The cracks round a hole: a broken ring outside its rim and rays that run out from it, bending as they go.
export function cracksOf(o: Hole): Crack[] {
  if (o.kind === 'pit') return []
  const C = WOUND.crack
  const out: Crack[] = []
  const hot = o.kind === 'slam' ? 1 : 0.55
  const ring = span(C.ring, h(o.id, 20, 304))
  let pts: Crack['pts'] = []
  const steps = 40
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * 6.283
    const gap = h(o.id, 30 + Math.floor(i / 4), 304) < 0.3
    const p = onEdge(o, a, ring * (1 + 0.1 * (h(o.id, 60 + i, 304) - 0.5)))
    if (gap || !inPage(p.x, p.y, 6)) { if (pts.length > 2) out.push({ pts, born: o.born + 1, hot, cool: 1.2, kept: 0.12, glow: 0 }); pts = []; continue }
    pts.push({ x: p.x, y: p.y, w: C.wide * (0.5 + 0.6 * h(o.id, 110 + i, 304)) })
  }
  if (pts.length > 2) out.push({ pts, born: o.born + 1, hot, cool: 1.2, kept: 0.12, glow: 0 })
  const rays = Math.round(span(C.rays, h(o.id, 21, 304)))
  for (let j = 0; j < rays; j++) {
    let a = o.dir + ((j + 0.7 * (h(o.id, 160 + j, 304) - 0.5)) / rays) * 6.283
    const reach = o.r * span(C.ray, h(o.id, 180 + j, 304)) * (o.kind === 'slam' ? 1.5 : 1)
    const from = onEdge(o, a - o.dir, 1.04)
    let x = from.x, y = from.y
    const line: Crack['pts'] = [{ x, y, w: C.wide * 1.25 }]
    for (let d = C.step, i = 0; d < reach; d += C.step, i++) {
      a += C.bend * (h(o.id, 200 + j * 16 + i, 304) - 0.5)
      x += Math.cos(a) * C.step
      y += Math.sin(a) * C.step
      if (!inPage(x, y, 6)) break
      line.push({ x, y, w: C.wide * 1.25 * (1 - d / reach) + 0.6 })
    }
    if (line.length > 2) out.push({ pts: line, born: o.born, hot, cool: 1.4, kept: o.kind === 'slam' ? WOUND.slam.kept : 0.14, glow: o.kind === 'slam' ? WOUND.slam.glow : 0 })
  }
  return out
}

// The middle of the slam: between the two feet, in the arena's frame; and the frame they land.
export const SLAM_AT = (() => {
  const feet = HOLES.filter((o) => o.kind === 'slam')
  if (!feet.length) return { x: lx(HOME.x), y: ly(HOME.y), frame: CUE.SLAM }
  return { x: feet.reduce((a, o) => a + o.x, 0) / feet.length, y: feet.reduce((a, o) => a + o.y, 0) / feet.length, frame: Math.min(...feet.map((o) => o.born)) }
})()

// The slam's ring cracks through all nine slabs: rings that run out from the feet, each broken into arcs, and long rays between them.
export function slamCracks(): Crack[] {
  const S = WOUND.slam
  const out: Crack[] = []
  for (let j = 0; j < S.rings; j++) {
    const R = S.first + S.step * j
    const born = SLAM_AT.frame + R / S.speed
    const steps = Math.max(48, Math.round((6.283 * R) / 13))
    let pts: Crack['pts'] = []
    let drift = 0
    const close = (): void => { if (pts.length > 3) out.push({ pts, born, hot: 1, cool: S.cool, kept: S.kept * (1 - 0.07 * j), glow: S.glow }); pts = [] }
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * 6.283
      drift += 5 * (h(j, i, 305) - 0.5)
      drift *= 0.93
      const r = R + drift + 16 * Math.sin(a * 3 + j * 1.7) + 9 * Math.sin(a * 7 + j)
      const x = SLAM_AT.x + Math.cos(a) * r, y = SLAM_AT.y + Math.sin(a) * r
      if (h(j, Math.floor(i / 7), 306) < S.gap || !inPage(x, y, S.edge)) { close(); continue }
      pts.push({ x, y, w: S.wide * (0.45 + 0.75 * h(j, i >> 1, 307)) * (1 - 0.07 * j) })
    }
    close()
  }
  for (let j = 0; j < S.rays; j++) {
    let a = ((j + 0.6 * (h(j, 1, 308) - 0.5)) / S.rays) * 6.283
    const reach = span(S.ray, h(j, 2, 308))
    let d = 70 + 40 * h(j, 3, 308)
    let x = SLAM_AT.x + Math.cos(a) * d, y = SLAM_AT.y + Math.sin(a) * d
    const line: Crack['pts'] = []
    for (let i = 0; d < reach; d += 11, i++) {
      a += 0.34 * (h(j, 10 + i, 308) - 0.5)
      x += Math.cos(a) * 11
      y += Math.sin(a) * 11
      if (!inPage(x, y, S.edge)) break
      line.push({ x, y, w: S.wide * 0.8 * (1 - d / reach) + 0.7 })
    }
    if (line.length > 3) out.push({ pts: line, born: SLAM_AT.frame + 1, hot: 1, cool: S.cool, kept: S.kept * 0.8, glow: S.glow * 0.8 })
  }
  return out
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
  return raw.map((p, i) => {
    const a = raw[Math.max(0, i - 1)]!, b = raw[Math.min(raw.length - 1, i + 1)]!
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const lump = 0.5 + 0.5 * Math.sin(i * 0.9 + 3 * h(i >> 3, 2, 309))
    return { x: p.x, y: p.y, nx: -(b.y - a.y) / d, ny: (b.x - a.x) / d, half: T.half * (1 - T.play / 2 + T.play * (0.6 * lump + 0.4 * h(i, 3, 309))), born: p.born, slab: slabOf(p.x + PAGE.w / 2, PAGE.h / 2 - p.y), deep: T.deep * (0.8 + 0.4 * h(i >> 1, 4, 309)) }
  })
}
export const SWEEP_REACH = SWEEP.reach
