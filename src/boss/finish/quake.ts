// The ground under the charge: cracks lit from inside, grit, rocks that lift and hang, arcs and the ring of pressure.
// Frame of `object`: the ground's own. Everything is a pure function of the finish's input and state.
import * as THREE from 'three'
import { hash01 } from '../../core/random'
import { feetFor } from '../../cursor/stand/rig'
import { room } from '../../post/look'
import { studio } from '../../post/studio'
import type { Emitter } from '../../real/types'
import { ARENA, PAGE, PANES, PILLARS, SLABS, inset, paneBox, pillarBox, type Pt } from '../../arena/layout'
import { roomDimNow } from '../../arena/roomlight'
import { SIZE } from '../look1/pose'
import { drawnBoxes } from '../spot'
import { LAST, SHAPE } from '../tune'
import { beamLead, type FinishInput, type FinishState } from './acting'
import { fissureLines, fissureMesh, type Seg } from './fissures'
import type { Level } from './fx'
import { filmFrameNow } from '../film/cues'
import { beamHit, headAt, headOf } from './tube'

export const QUAKE = {
  on: true,
  echo: true,
  seed: 6211,
  rays: 11,
  reach: [230, 470] as const,
  first: 0.16,
  rings: [64, 168] as const,
  wide: 40,
  ray: 7,
  crater: { inner: 15, lift: [3.5, 9] as const, outer: [1.5, 4.5] as const, far: 112, from: 0.08, full: 0.6, rest: 0, settle: [0.3, 1.6] as const, cracks: 0.34 },
  room: 0.5,
  roomBack: 0.6,
  lamp: { z: 12, power: 1.8, reach: 300, colour: [1, 0.6, 0.18] as [number, number, number] },
  dust: 4,
  echoReach: 104,
  echoRocks: 14,
  echoAt: [[115, 112], [183, 140], [240, 185], [165, 190], [270, 86], [222, 80]] as const,
  echoFilm: [[105, 130], [195, 150], [240, 170], [210, 210], [225, 90], [345, 130]] as const,
  echoDrift: 8,
  echoDrop: 1.25,
  echoBand: 24,
  echoSlot: 30,
  echoSize: [[27, 6, 75], [14, 4, 135], [25, 7, 100], [21, 5, 120], [13, 4, 60], [18, 6, 85]] as const,
  echoShade: { way: [0.5, -0.43] as const, dark: 0.8, thin: 0.2, wide: 0.5 },
  echoTurn: 0.3,
  echoShut: 6,
  echoOut: [64, 0.3] as const,
  echoHigh: [34, 96] as const,
  slabs: 5,
  slabAt: [95, 140, 185, 300, 345] as const,
  fists: 34,
  rise: 0.5,
  clear: { back: -150, side: 170, in: 0.05 },
  near: [80, 170] as const,
  sight: [30, 14] as const,
  sightIn: [0.05, 0.06] as const,
  blast: { on: true, count: 30, from: 150, gap: [5, 13] as const, side: [16, 58] as const, out: [80, 320] as const, up: [240, 560] as const, drag: [40, 200] as const, size: [8, 26] as const, lead: 30, short: 30, grow: 0.05 },
  lift: 1,
  gravity: 900,
  way: 48,
  ring: { life: 0.55, from: 40, to: 560, fire: 1.5 },
  arc: { hz: 22, from: 0.2, wide: 30, px: 1.1, cage: 30, reach: [40, 130] as const, fan: 1.1, lens: 0.4, floor: 3, out: 1.5 },
  fade: 2.2,
  cool: 0.9
} as const

const COUNTS = { low: { rocks: 48, grit: 26, arcs: 0 }, medium: { rocks: 80, grit: 56, arcs: 4 }, high: { rocks: 110, grit: 90, arcs: 6 }, film: { rocks: 170, grit: 200, arcs: 10 } } as const
const MOST = COUNTS.film
const TAU = Math.PI * 2
const clamp = (v: number): number => Math.min(1, Math.max(0, v))
const smooth = (v: number): number => { const t = clamp(v); return t * t * (3 - 2 * t) }
const h = (a: number, b: number): number => hash01(QUAKE.seed, a, b)

export type { Seg }

const rayAt = (i: number): number => ((i + 0.8 * (h(i, 11) - 0.5)) / QUAKE.rays) * TAU
const coreAt = (i: number): number => 13 + 27 * h(i % QUAKE.rays, 90)
const midAt = (i: number): number => QUAKE.rings[0] * (0.6 + 0.7 * h(i % QUAKE.rays, 91))
const farAt = (i: number): number => QUAKE.crater.far * (0.7 + 0.6 * h(i % QUAKE.rays, 92))
const wholeAt = (i: number): boolean => h(i % QUAKE.rays, 98) < 0.25
const spot = (a: number, r: number): [number, number] => [Math.cos(a) * r, Math.sin(a) * r]
const SPLIT = 5

export const cracks = (): Seg[] => fissureLines({ seed: QUAKE.seed, rays: QUAKE.rays, reach: QUAKE.reach, rayAt, coreAt, midAt, whole: wholeAt, split: SPLIT })

export interface Plate { at: [number, number][]; lift: number[]; shade: number[] }

// The pieces of floor between the cracks at the feet: the inner ring's outer edges lift, the next ring's less. Corners in order round each piece.
export function plates(): Plate[] {
  const out: Plate[] = []
  const c = QUAKE.crater
  const n = QUAKE.rays
  const up = (i: number, k: number, lo: number, hi: number): number => lo + (hi - lo) * h(i, k)
  const inner = (i: number): [number, number] => spot(rayAt(i % n), coreAt(i) - 1.6)
  const one = Array.from({ length: SPLIT + 1 }, (_, i) => inner(i))
  const two = Array.from({ length: n - SPLIT + 1 }, (_, i) => inner(SPLIT + i))
  out.push({ at: one, lift: one.map((_, i) => up(i, 103, 0.3, 1.5)), shade: one.map(() => 0.7) })
  out.push({ at: two, lift: two.map((_, i) => up(i, 104, 1, 2.8)), shade: two.map(() => 0.8) })
  for (let i = 0; i < n; i++) {
    const a0 = rayAt(i)
    const a1 = i + 1 < n ? rayAt(i + 1) : rayAt(0) + TAU
    const gap = 0.025 + 0.03 * h(i, 97)
    const kind = h(i, 98)
    const c0 = coreAt(i) + 2.5
    const c1 = coreAt(i + 1) + 2.5
    const m0 = midAt(i)
    const m1 = midAt(i + 1)
    const tip = spot((a0 + a1) / 2 + (a1 - a0) * (h(i, 105) - 0.5) * 0.5, ((farAt(i) + farAt(i + 1)) / 2) * up(i, 106, 0.9, 1.3))
    const l0 = up(i, 93, c.lift[0], c.lift[1])
    const l1 = up(i, 94, c.lift[0], c.lift[1])
    if (wholeAt(i)) {
      out.push({ at: [spot(a0 + gap * 2, c0), spot(a1 - gap * 2, c1), spot(a1 - gap, farAt(i + 1)), tip, spot(a0 + gap, farAt(i))], lift: [0.4, 0.9, l1 * 1.2, 0.6 * l0, 0.5], shade: [0.66, 0.66, 1, 1, 1] })
      continue
    }
    const low = kind > 0.8
    out.push({ at: [spot(a0 + gap * 2, c0), spot(a1 - gap * 2, c1), spot(a1 - gap, m1 - 2), spot(a0 + gap, m0 - 2)], lift: low ? [0.3, 0.5, 1.2, 0.4] : [0.4, 0.8, l1, l0], shade: low ? [0.6, 0.6, 0.74, 0.74] : [0.64, 0.64, 1, 1] })
    if (kind > 0.55 && kind < 0.68) continue
    out.push({ at: [spot(a0 + gap, m0 + 2.5), spot(a1 - gap, m1 + 2.5), spot(a1 - gap * 0.6, farAt(i + 1)), tip, spot(a0 + gap * 0.6, farAt(i))], lift: [up(i, 95, 2, 7.5), up(i, 96, 2, 7.5), up(i, 107, 0.4, 2), up(i, 108, 0.4, 1.6), up(i, 109, 0.4, 2)], shade: [0.9, 0.9, 1, 1, 1] })
  }
  return out
}

export interface Rock { kind: 0 | 1 | 2; a: number; r: number; size: [number, number, number]; from: number; high: number; spin: number; axis: [number, number, number]; turn: number; seed: number; corners?: number }

export function rocks(n: number = MOST.rocks): Rock[] {
  const out: Rock[] = []
  for (let i = 0; i < n; i++) {
    const kind = i < QUAKE.slabs ? 2 : i < QUAKE.slabs + QUAKE.fists ? 1 : 0
    const u = h(i, 51)
    const v = h(i, 52)
    const w = h(i, 53)
    const ax = h(i, 54) * TAU
    const az = h(i, 55) * 2 - 1
    const q = Math.sqrt(1 - az * az)
    const axis: [number, number, number] = [q * Math.cos(ax), q * Math.sin(ax), az]
    if (kind === 2) out.push({ kind, a: (QUAKE.slabAt[i % QUAKE.slabAt.length]! + 14 * (u - 0.5)) * (Math.PI / 180), r: 92 + 60 * v, size: [20 + 11 * w, 13 + 8 * u, 4.6 + 1.6 * v], from: 0.3 + 0.3 * w, high: 60 + 130 * u, spin: 0.45 + 0.4 * v, axis, turn: w * TAU, seed: u })
    else if (kind === 1) out.push({ kind, a: u * TAU, r: 52 + 190 * Math.sqrt(v), size: [6.5 + 7 * w, 5.5 + 5 * u, 4.5 + 4 * v], from: 0.06 + 0.34 * w, high: 50 + 310 * h(i, 56), spin: 0.4 + 0.6 * u, axis, turn: w * TAU, seed: v })
    else out.push({ kind, a: u * TAU, r: 40 + 260 * Math.sqrt(v), size: [2.2 + 2.8 * w, 2 + 2.2 * u, 1.6 + 1.8 * v], from: 0.02 + 0.36 * w, high: 30 + 390 * h(i, 56), spin: 1.6 + 2.6 * v, axis, turn: w * TAU, seed: w })
  }
  return out
}

// The pieces the power-up breaks out of the floor: each beside the cracks, clear of the figure and of its ring.
export function pieces(): Rock[] {
  return QUAKE.echoAt.map(([deg, far], i) => {
    const u = h(i, 81)
    const v = h(i, 82)
    const w = h(i, 83)
    const ax = h(i, 84) * TAU
    const flat = Math.hypot(0.8, 0.6)
    const [half, corners, high] = QUAKE.echoSize[i]!
    return { kind: 2 as const, corners, a: deg * (Math.PI / 180), r: far, size: [half, half * (0.62 + 0.3 * u), half * (0.5 + 0.2 * v)] as [number, number, number], from: 0.2 + 0.3 * h(i, 85), high, spin: (0.35 + 0.25 * u) * (i % 2 ? -1 : 1), axis: [(0.8 * Math.cos(ax)) / flat, (0.8 * Math.sin(ax)) / flat, 0.6 / flat] as [number, number, number], turn: w * TAU, seed: u }
  })
}

export interface QuakeNow { k: number; t: number; beat: number; fired: number; aim: number; x: number; y: number; echo: boolean; dim: number; over: number; drop?: number; boss?: { x: number; y: number } | null }

export function quakeNow(i: FinishInput, s: FinishState): QuakeNow | null {
  if (!QUAKE.on || !s.up) return null
  const m = i.marks ?? {}
  if (m.charge === undefined || i.time < m.charge) {
    if (!QUAKE.echo || !i.power || m.arms !== undefined) return null
    const k = clamp(s.fx.aura)
    return k <= 0 ? null : { k, t: i.time - i.power.at, beat: -1, fired: -1, aim: 0, x: s.pose.x, y: s.pose.y, echo: true, dim: 0, over: -1, drop: s.fx.burst, boss: i.button ?? null }
  }
  const feet = feetFor({ x: LAST.stand[0], y: LAST.stand[1] })
  const lit = m.fire !== undefined && i.time >= m.fire
  const fired = lit ? i.time - m.fire! - beamLead(m.thrust, m.fire) : -1
  const to = i.target ?? i.button ?? { x: feet.x + 1, y: feet.y }
  const aim = s.fx.beam ? s.fx.beam.aim : Math.atan2(to.y - feet.y, to.x - feet.x)
  const k = lit ? clamp(i.shot ?? i.charge ?? 1) : clamp(i.charge ?? 0)
  const over = m.end !== undefined ? i.time - m.end : -1
  return { k, t: i.time - (m.arms ?? m.charge), beat: lit ? -1 : i.time - m.charge, fired, aim, x: feet.x, y: feet.y, echo: false, dim: over < 0 ? 0 : smooth(over / QUAKE.fade), over }
}

// How much of the room's own light is left: down with the charge, held through the burn, back after it.
export function roomOf(q: QuakeNow | null): number {
  if (!q || q.echo) return 1
  const down = q.fired >= 0 ? q.k + (1 - q.k) * smooth(q.fired / 0.15) : smooth(q.k)
  return 1 - QUAKE.room * down * (q.over < 0 ? 1 : 1 - smooth(q.over / QUAKE.roomBack))
}

// How strong the beam's cold light is, 0 to 1, as the arena takes it. A `room` over 1 gives the room light back by that much only while the beam takes it away.
export const coldOf = (s: FinishState): number => (s.fx.beam ? clamp((0.4 + 0.6 * s.fx.beam.power) * s.fx.beam.open) : 0)

// The gold that comes up onto the figure from the broken ground while it charges.
export const rimOf = (q: QuakeNow | null): number => (!q || q.echo || q.fired >= 0 ? 0 : 0.85 * q.k)

const within = (o: Pt[], x: number, y: number): boolean => {
  let odd = false
  for (let i = 0, j = o.length - 1; i < o.length; j = i++) {
    const [a, b] = [o[i]!, o[j]!]
    if (a.y > y !== b.y > y && x < a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y)) odd = !odd
  }
  return odd
}
const INSETS = new Map<number, Pt[][]>()
const inBox = (b: { x0: number; y0: number; x1: number; y1: number }, x: number, y: number, by: number): boolean => x > b.x0 - by && x < b.x1 + by && y > b.y0 - by && y < b.y1 + by

// The health bar with its word above it, the socket, and the furthest the boss's feet stand from his middle whichever way he faces.
const BAR = { x0: ARENA.bar.x0, y0: ARENA.label.y - ARENA.label.px, x1: ARENA.bar.x1, y1: ARENA.bar.y1 }
const SLOT = { x0: ARENA.slot.x - ARENA.slot.w / 2, y0: ARENA.slot.y - ARENA.slot.h / 2, x1: ARENA.slot.x + ARENA.slot.w / 2, y1: ARENA.slot.y + ARENA.slot.h / 2 }
const REACH = Math.hypot(SIZE.feet.long, SIZE.feet.wide) / 2
let DRAWN: ReturnType<typeof drawnBoxes> | null = null

// Whether a thing `half` px across its half may come up at a place on the page: whole on one slab and on the page, and not under the health bar or its word, a pillar, a pane or a gun as they stand and as they are drawn, the socket, or the boss as far as his feet reach.
export function clearAt(x: number, y: number, half: number, boss?: { x: number; y: number } | null): boolean {
  if (x < half || y < half || x > PAGE.w - half || y > PAGE.h - half) return false
  const d = Math.round(half + ARENA.seamHalf + ARENA.chamfer)
  if (!INSETS.has(d)) INSETS.set(d, SLABS.map((slab) => inset(slab, d)))
  if (!INSETS.get(d)!.some((o) => within(o, x, y))) return false
  if (inBox(BAR, x, y, half) || inBox(SLOT, x, y, half + QUAKE.echoSlot) || PILLARS.some((p) => inBox(pillarBox(p), x, y, half)) || PANES.some((p) => inBox(paneBox(p), x, y, half))) return false
  DRAWN ??= drawnBoxes()
  if (DRAWN.some((t) => inBox(t.box, x, y, half))) return false
  return !boss || bossClear(x, y, half, boss) > 0
}

// 0 where the boss may stand over a place, whichever way he faces: all the ground his feet reach. 1 where he is `echoBand` px clear of it, between the two in that band, so that a piece he walks up to closes and does not blink out.
export const bossClear = (x: number, y: number, half: number, boss: { x: number; y: number }): number => smooth((Math.hypot(x - boss.x, y - boss.y) - REACH - half) / QUAKE.echoBand)

// A piece of the power-up comes up only where its hole may lie: elsewhere it is left out, never moved.
export const piecesFilm = (): Rock[] => pieces().map((r, i) => ({ ...r, a: QUAKE.echoFilm[i]![0] * (Math.PI / 180), r: QUAKE.echoFilm[i]![1] }))

export const pieceClear = (r: Rock, q: QuakeNow): boolean => clearAt(q.x + Math.cos(r.a) * r.r, q.y - Math.sin(r.a) * r.r, Math.max(r.size[0], r.size[1]) * 1.16, q.boss)

// How much of a thrown stone is drawn while the beam burns, 0 to 1: nothing while it stands between the lens and the beam, that is while the line from the lens through it meets the beam beyond it, between the hands and the head. `at`, `eye` and the beam's start in the ground's frame; `half` the stone's half size.
export function sightOf(at: readonly [number, number, number], eye: readonly [number, number, number], from: readonly [number, number, number], aim: number, head: number, half: number): number {
  const d = [at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]]
  const len = Math.hypot(d[0]!, d[1]!, d[2]!)
  if (len < 1e-6 || head <= 0) return 1
  const u = d.map((v) => v / len)
  const v = [Math.cos(aim), -Math.sin(aim), 0]
  const w = [eye[0] - from[0], eye[1] - from[1], eye[2] - from[2]]
  const dot = (a: number[], b: number[]): number => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!
  const [b, dd, e] = [dot(u, v), dot(u, w), dot(v, w)]
  const den = 1 - b * b
  let along = clamp((den > 1e-9 ? (e - b * dd) / den : 0) / head) * head
  const t = Math.max(len, b * along - dd)
  along = clamp((e + b * t) / head) * head
  const gap = Math.hypot(w[0]! + t * u[0]! - along * v[0]!, w[1]! + t * u[1]! - along * v[1]!, w[2]! + t * u[2]! - along * v[2]!)
  return smooth((gap - QUAKE.sight[0] - half) / QUAKE.sight[1])
}

// The ground blasted away under the beam, the film only: stones that lie in the floor along the beam's way, each torn up as the head goes over it and thrown up and out to its own side, to land and lie there. `along`: px from the feet along the aim; `side`: px across it.
export interface Flung { along: number; side: number; out: number; up: number; drag: number; size: [number, number, number]; spin: number; turn: number; axis: [number, number, number] }

export function flung(): Flung[] {
  const b = QUAKE.blast
  const mix = (r: readonly [number, number], u: number): number => r[0] + (r[1] - r[0]) * u
  const list: Flung[] = []
  let along = b.from
  for (let i = 0; i < b.count; i++) {
    const u = (n: number): number => h(700 + i, n)
    along += mix(b.gap, u(1))
    const way = i % 2 === 0 ? 1 : -1
    const size = mix(b.size, u(2) ** 2)
    const tilt = u(11) * Math.PI * 2
    list.push({ along, side: way * mix(b.side, u(3)), out: way * mix(b.out, u(4)), up: mix(b.up, u(5)), drag: mix(b.drag, u(6)), size: [size, size * (0.7 + 0.5 * u(7)), size * (0.5 + 0.4 * u(8))], spin: (u(9) - 0.5) * 14, turn: u(10) * Math.PI * 2, axis: [Math.cos(tilt), Math.sin(tilt), 0.3] })
  }
  return list
}

// The s after the fire at which the beam's head is `far` px from the hands.
export function passAt(far: number, hit: number | null): number {
  if (far <= 0) return 0
  let [lo, hi] = [0, 4]
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (headAt(mid, hit) < far) lo = mid
    else hi = mid
  }
  return hi
}

// Where a flung stone is `fired` s after the fire. `hands`: how far the hands are from the feet along the aim; `hit`: how far the boss is from the hands. Scale 0: still in the floor, or past the boss.
export function flungAt(f: Flung, fired: number, hands: number, hit: number | null): { along: number; side: number; z: number; turn: number; scale: number } {
  const none = { along: f.along, side: f.side, z: 0, turn: 0, scale: 0 }
  if (fired < 0 || (hit !== null && f.along - hands > hit - QUAKE.blast.short)) return none
  const age = fired - passAt(f.along - hands - QUAKE.blast.lead, hit)
  if (age <= 0) return none
  const rest = f.size[2] * 0.6
  const c = Math.min(age, (f.up + Math.sqrt(Math.max(0, f.up * f.up - 2 * QUAKE.gravity * rest))) / QUAKE.gravity)
  return { along: f.along + f.drag * c, side: f.side + f.out * c, z: Math.max(rest, f.up * c - 0.5 * QUAKE.gravity * c * c), turn: f.spin * c, scale: smooth(age / QUAKE.blast.grow) }
}

export interface RockAt { x: number; y: number; z: number; turn: number; scale: number; lift: number }

// Where a rock is: x and y from the feet in the ground's frame, z over the ground.
export function rockAt(r: Rock, q: QuakeNow): RockAt {
  const rest = r.size[2] * 0.8
  const t = q.fired < 0 ? q.t : q.t - q.fired
  const down = q.echo ? 1 - smooth((q.drop ?? 0) * QUAKE.echoDrop) : 1
  if (q.echo && r.kind === 2) {
    const up = smooth((q.k * down - r.from) / (1 - r.from))
    const far = r.r + QUAKE.echoDrift * up
    return { x: Math.cos(r.a) * far, y: Math.sin(r.a) * far, z: 0.5 - r.size[2] + r.high * up + 2 * up * Math.sin(t * 1.3 + r.turn), turn: (r.spin + Math.sign(r.spin) * QUAKE.echoTurn * t) * up, scale: smooth(up * QUAKE.echoShut) * (1 + 0.12 * up), lift: up }
  }
  if (q.echo) {
    const up = smooth(q.k * down * 1.4 - 0.17 - 0.4 * r.seed)
    const far = QUAKE.echoOut[0] + QUAKE.echoOut[1] * r.r
    return { x: Math.cos(r.a) * far, y: Math.sin(r.a) * far, z: rest + (QUAKE.echoHigh[0] + QUAKE.echoHigh[1] * r.seed) * up + 2 * up * Math.sin(t * 1.7 + r.turn), turn: r.spin * t * 0.4 * up, scale: smooth(up * 4), lift: up }
  }
  const k = q.fired < 0 && q.beat >= 0 ? Math.min(1, 1.9 * q.k, QUAKE.rise * q.beat) : q.k
  const lift = smooth(((k - r.from) / (1 - r.from)) * QUAKE.lift)
  const out = 1 + 0.07 * lift
  const x = Math.cos(r.a) * r.r * out
  const y = Math.sin(r.a) * r.r * out
  const hop = lift > 0 || r.kind === 2 ? 0 : Math.abs(Math.sin(t * (19 + 9 * r.seed) + r.turn)) * 2.4 * q.k
  const under = r.kind === 0 ? rest : -r.size[2] * 1.15
  const z = under + (r.high + rest - under) * lift + hop + 3 * lift * Math.sin(t * 1.7 + r.turn)
  const turn = r.spin * t * lift
  if (r.kind > 0 && lift <= 0) return { x, y, z, turn, scale: 0, lift }
  if (q.fired < 0) return { x, y, z, turn, scale: 1, lift }
  const ax = Math.cos(q.aim)
  const ay = -Math.sin(q.aim)
  const along = x * ax + y * ay
  const side = Math.abs(-x * ay + y * ax)
  if ((along > 24 && side < QUAKE.way + r.size[0]) || (lift > 0 && along > QUAKE.clear.back && side < QUAKE.clear.side)) return { x, y, z, turn, scale: 1 - smooth(q.fired / QUAKE.clear.in), lift }
  const far = lift > 0 ? 1 : 0.12
  const u = h(Math.round(r.turn * 1000), 61)
  const v = h(Math.round(r.turn * 1000), 62)
  const len = Math.hypot(x, y) || 1
  const vx = (-ax * (230 + 380 * u) + (x / len) * (70 + 190 * v)) * far * q.k
  const vy = (-ay * (230 + 380 * u) + (y / len) * (70 + 190 * v)) * far * q.k
  const vz = (110 + 250 * v) * far
  const land = (vz + Math.sqrt(vz * vz + 2 * QUAKE.gravity * Math.max(0, z - rest))) / QUAKE.gravity
  const c = Math.min(q.fired, land)
  return { x: x + vx * c, y: y + vy * c, z: Math.max(rest, z + vz * c - 0.5 * QUAKE.gravity * c * c), turn: turn + r.spin * 3.5 * c * far, scale: 1, lift }
}

const NOISE = /* glsl */ `
float h21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p) { vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y); }
`

function rockStuff(): THREE.MeshPhysicalMaterial {
  return studio(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(1, 1, 1), vertexColors: true, roughness: 0.66, metalness: 0, specularIntensity: 0.4, flatShading: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))
}

const WHITE: [number, number, number] = [0.84, 0.83, 0.81]
const stoneOf = (a: number, b: number): [number, number, number] => { const g = 0.13 + 0.17 * h(a, b); return [g * 1.07, g, g * 0.94] }

function meshOf(tris: number[][], tones: [number, number, number][]): THREE.BufferGeometry {
  const pos = new Float32Array(tris.length * 9)
  const col = new Float32Array(tris.length * 9)
  tris.forEach((t, k) => {
    pos.set(t, k * 9)
    for (let v = 0; v < 3; v++) col.set(tones[k]!, k * 9 + v * 3)
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  g.computeVertexNormals()
  return g
}

const edge = (seed: number, i: number, n: number, rag = 0): [number, number] => {
  const a = ((i + (0.6 + 0.3 * rag) * (h(seed + i, 101) - 0.5)) / n) * TAU
  const r = 0.74 - 0.14 * rag + (0.42 + 0.14 * rag) * h(seed + i, 102)
  return [Math.cos(a) * r, Math.sin(a) * r]
}

// The outline of the nth piece the power-up breaks out, in units of its half size: its own count of corners, uneven sides.
export const pieceSeed = (i: number): number => 41 + 37 * i
export const outline = (i: number, n: number): [number, number][] => Array.from({ length: n }, (_, k) => edge(pieceSeed(i), k, n, 1))

// The hole a piece of the floor leaves: its own outline, a broken lip and a dark bed.
export function pit(seed: number, n: number, rag = 0): THREE.BufferGeometry {
  const tris: number[][] = []
  const tones: [number, number, number][] = []
  for (let i = 0; i < n; i++) {
    const [ax, ay] = edge(seed, i, n, rag)
    const [bx, by] = edge(seed, (i + 1) % n, n, rag)
    const k = 0.8
    tris.push([ax, ay, 0, bx, by, 0, bx * k, by * k, 0], [ax, ay, 0, bx * k, by * k, 0, ax * k, ay * k, 0], [0, 0, 0, ax * k, ay * k, 0, bx * k, by * k, 0])
    const lip = stoneOf(seed + i, 108)
    tones.push(lip, lip, [0.035, 0.03, 0.027])
  }
  return meshOf(tris, tones)
}

// One or two short cracks from the hole of the ith piece toward the figure: each a bent line from inside the hole to a point past its edge, in px from the hole's middle in the ground's frame, with its width at each point.
export function rifts(i: number, r: Rock): { at: [number, number][]; wide: number[] }[] {
  const seed = pieceSeed(i)
  const [c, d] = [Math.cos(r.turn), Math.sin(r.turn)]
  const rim = outline(i, r.corners ?? 5).map(([x, y]) => [x * r.size[0] * c - y * r.size[1] * d, x * r.size[0] * d + y * r.size[1] * c] as const)
  const count = h(seed, 130) < 0.5 ? 2 : 1
  return Array.from({ length: count }, (_, k) => {
    const a = r.a + Math.PI + (count === 1 ? 0.5 * (h(seed, 131) - 0.5) : (k ? 1 : -1) * (0.2 + 0.35 * h(seed + k, 131)))
    const [ux, uy] = [Math.cos(a), Math.sin(a)]
    let edge = 0
    rim.forEach((p, j) => {
      const q = rim[(j + 1) % rim.length]!
      const [ex, ey] = [q[0] - p[0], q[1] - p[1]]
      const den = ux * ey - uy * ex
      if (Math.abs(den) < 1e-9) return
      const t = (p[0] * ey - p[1] * ex) / den
      const along = (p[0] * uy - p[1] * ux) / den
      if (t > 0 && along >= 0 && along <= 1) edge = Math.max(edge, t)
    })
    const past = 9 + 9 * h(seed + k, 132)
    const bend = (h(seed + k, 133) < 0.5 ? -1 : 1) * (1.5 + 2 * h(seed + k, 134))
    const veer = a + 0.5 * (h(seed + k, 135) - 0.5)
    const mid: [number, number] = [ux * (edge + 0.45 * past) - uy * bend, uy * (edge + 0.45 * past) + ux * bend]
    return { at: [[ux * edge * 0.6, uy * edge * 0.6], mid, [mid[0] + Math.cos(veer) * 0.55 * past, mid[1] + Math.sin(veer) * 0.55 * past]], wide: [2.6, 1.7, 0] }
  })
}

function riftGeometry(i: number, r: Rock): THREE.BufferGeometry {
  const tris: number[][] = []
  const tones: [number, number, number][] = []
  for (const line of rifts(i, r)) for (let k = 0; k + 1 < line.at.length; k++) {
    const [a, b] = [line.at[k]!, line.at[k + 1]!]
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    const [nx, ny] = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len]
    const [wa, wb] = [line.wide[k]! / 2, line.wide[k + 1]! / 2]
    tris.push([a[0] + nx * wa, a[1] + ny * wa, 0, a[0] - nx * wa, a[1] - ny * wa, 0, b[0] - nx * wb, b[1] - ny * wb, 0], [a[0] + nx * wa, a[1] + ny * wa, 0, b[0] - nx * wb, b[1] - ny * wb, 0, b[0] + nx * wb, b[1] + ny * wb, 0])
    tones.push([0.07, 0.055, 0.045], [0.07, 0.055, 0.045])
  }
  return meshOf(tris, tones)
}

function pitStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `varying vec3 vTone; void main() { vTone = color; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec3 vTone; void main() { gl_FragColor = vec4(vTone, 1.0); }`
  })
}

function shadeStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    vertexShader: /* glsl */ `attribute vec4 aShade; varying vec2 vUv; varying float vA; void main() { vUv = uv; vA = aShade.w; gl_Position = projectionMatrix * modelViewMatrix * vec4(aShade.xy + position.xy * aShade.z, 0.7, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec2 vUv; varying float vA; void main() { float r = length(vUv - 0.5) * 2.0; float a = smoothstep(1.0, 0.25, r) * vA; if (a < 0.004) discard; gl_FragColor = vec4(0.1, 0.08, 0.06, a); }`
  })
}

// A piece of the floor, two units across: its flat white top, broken stone on every other side. `rough` breaks the top too: a stone from under the floor.
export function chunk(seed: number, n: number, taper: number, rough = 0): THREE.BufferGeometry {
  const top: number[][] = []
  const low: number[][] = []
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.6 * (h(seed + i, 101) - 0.5)) / n) * TAU
    const [x, y] = edge(seed, i, n)
    top.push([x, y, 1 - rough * (0.35 + 0.65 * h(seed + i, 113))])
    const b = a + 0.5 * (h(seed + i, 103) - 0.5)
    const q = (0.5 + 0.55 * h(seed + i, 104)) * taper
    low.push([Math.cos(b) * q, Math.sin(b) * q, -0.55 - 0.6 * h(seed + i, 105)])
  }
  const foot = [0.3 * (h(seed, 106) - 0.5), 0.3 * (h(seed, 107) - 0.5), -1.3]
  const head = [0.5 * rough * (h(seed, 114) - 0.5), 0.5 * rough * (h(seed, 115) - 0.5), 1]
  const tris: number[][] = []
  const tones: [number, number, number][] = []
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    tris.push([...head, ...top[i]!, ...top[j]!], [...top[i]!, ...low[i]!, ...low[j]!], [...top[i]!, ...low[j]!, ...top[j]!], [...foot, ...low[j]!, ...low[i]!])
    const cap = stoneOf(seed + i, 116)
    tones.push(rough > 0 ? [cap[0] * 1.5, cap[1] * 1.5, cap[2] * 1.5] : WHITE, stoneOf(seed + i, 108), stoneOf(seed + i, 109), stoneOf(seed + i, 110))
  }
  return meshOf(tris, tones)
}

// A lump the power-up breaks out of the floor, two units across at its waist: its own outline there, a broken crown of paler stone over it, a darker broken underside, no flat face.
export function shard(i: number, n: number): THREE.BufferGeometry {
  const seed = pieceSeed(i)
  const at = outline(i, n)
  const waist = at.map(([x, y], k) => [x, y, -0.1 + 0.45 * h(seed + k, 118)])
  const ring = (k: number, turn: number, lo: number, hi: number, z0: number, z1: number, salt: number): number[] => {
    const [x, y] = at[k]!
    const [c, d] = [Math.cos(turn), Math.sin(turn)]
    const q = lo + (hi - lo) * h(seed + k, salt)
    return [(x * c - y * d) * q, (x * d + y * c) * q, z0 + (z1 - z0) * h(seed + k, salt + 1)]
  }
  const crown = at.map((_, k) => ring(k, 0.35, 0.5, 0.85, 0.5, 0.95, 119))
  const low = at.map((_, k) => ring(k, -0.3, 0.45, 0.85, -1.05, -0.55, 121))
  const peak = [0.3 * (h(seed, 114) - 0.5), 0.3 * (h(seed, 115) - 0.5), 1]
  const foot = [0.3 * (h(seed, 106) - 0.5), 0.3 * (h(seed, 107) - 0.5), -1.3]
  const tris: number[][] = []
  const tones: [number, number, number][] = []
  const pale = (k: number, b: number): [number, number, number] => { const g = 0.4 + 0.22 * h(seed + k, b); return [g * 1.05, g, g * 0.92] }
  for (let k = 0; k < n; k++) {
    const j = (k + 1) % n
    tris.push([...peak, ...crown[k]!, ...crown[j]!], [...crown[k]!, ...waist[k]!, ...waist[j]!], [...crown[k]!, ...waist[j]!, ...crown[j]!], [...waist[k]!, ...low[k]!, ...low[j]!], [...waist[k]!, ...low[j]!, ...waist[j]!], [...foot, ...low[j]!, ...low[k]!])
    tones.push(pale(k, 123), pale(k, 124), pale(k, 125), stoneOf(seed + k, 108), stoneOf(seed + k, 109), stoneOf(seed + k, 110))
  }
  return meshOf(tris, tones)
}

function craterGeometry(list: Plate[]): THREE.BufferGeometry {
  const tris: number[][] = []
  const tones: [number, number, number][] = []
  list.forEach((p, k) => {
    const at = p.at.map((c, i) => [c[0], c[1], p.lift[i]!])
    const down = p.at.map((c) => [c[0] * 0.99, c[1] * 0.99, -4])
    const tone = (i: number): [number, number, number] => [WHITE[0] * p.shade[i]!, WHITE[1] * p.shade[i]!, WHITE[2] * p.shade[i]!]
    const m = at.length
    for (let i = 1; i < m - 1; i++) {
      tris.push([...at[0]!, ...at[i + 1]!, ...at[i]!])
      tones.push(tone(i))
    }
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m
      tris.push([...at[i]!, ...at[j]!, ...down[j]!], [...at[i]!, ...down[j]!, ...down[i]!])
      tones.push(stoneOf(k * 16 + i, 111), stoneOf(k * 16 + i, 112))
    }
  })
  return meshOf(tris, tones)
}

function gritStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false,
    uniforms: { uRoom: { value: 1 }, uCold: { value: 0 } },
    vertexShader: /* glsl */ `attribute vec4 aGrit; attribute vec2 aTone; varying vec2 vUv; varying vec2 vTone; void main() { vUv = uv; vTone = aTone; vec4 mv = modelViewMatrix * vec4(aGrit.xyz, 1.0); mv.xy += position.xy * aGrit.w; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform float uRoom; uniform float uCold; varying vec2 vUv; varying vec2 vTone;
      void main() {
        float r = length(vUv - 0.5) * 2.0;
        float dust = step(0.25, vTone.x) * step(vTone.x, 0.75);
        float a = mix(smoothstep(1.0, 0.55, r), (1.0 - r) * (1.0 - r) * step(r, 1.0), dust) * vTone.y;
        if (a < 0.004) discard;
        vec3 c = vTone.x > 0.75 ? mix(vec3(1.0, 0.72, 0.28) * 1.3, vec3(0.55, 0.78, 1.2) * 0.45, uCold) : mix(vec3(0.24, 0.21, 0.19) * uRoom, vec3(0.5, 0.42, 0.33) * (0.4 + 0.6 * uRoom) + vec3(0.3, 0.16, 0.03) * (1.0 - uCold), dust);
        gl_FragColor = vec4(c, a);
      }`
  })
}

function arcStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide,
    uniforms: { uWide: { value: QUAKE.arc.wide } },
    vertexShader: /* glsl */ `
      attribute vec3 aFrom; attribute vec3 aTo; attribute vec2 aArc; uniform float uWide; varying vec2 vUv; flat varying vec2 vArc;
      void main() {
        vUv = uv; vArc = aArc;
        vec3 a = (modelMatrix * vec4(aFrom, 1.0)).xyz;
        vec3 b = (modelMatrix * vec4(aTo, 1.0)).xyz;
        vec3 side = normalize(cross(b - a, cameraPosition - mix(a, b, 0.5)));
        gl_Position = projectionMatrix * viewMatrix * vec4(a + (b - a) * uv.x + side * (uv.y - 0.5) * uWide, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform float uWide; varying vec2 vUv; flat varying vec2 vArc;
      const float ARC_PX = ${QUAKE.arc.px.toFixed(2)};
      ${NOISE}
      float kn(float i, float s) { return h21(vec2(i * 1.37 + s * 31.0, s * 17.0 + 3.1)) - 0.5; }
      float bend(float x, float n, float s) { float i = floor(x * n); float f = fract(x * n); return mix(kn(i, s), kn(i + 1.0, s), f * f * (3.0 - 2.0 * f)); }
      void main() {
        float amp = 0.3 * uWide;
        float env = min(1.0, min(vUv.x, 1.0 - vUv.x) * 5.0);
        float off = (bend(vUv.x, 3.0, vArc.x) * 1.2 + bend(vUv.x, 7.0, vArc.x + 0.37) * 0.3) * amp * env;
        float g = (vUv.y - 0.5) * uWide - off;
        float d = abs(g) / max(length(vec2(dFdx(g), dFdy(g))), 1e-5);
        float wv = ARC_PX * (0.8 + 0.4 * h21(vec2(vArc.x * 53.0, 1.0))) * (0.5 + 0.5 * env);
        float core = smoothstep(wv, wv * 0.5, d);
        float halo = exp(-d * d / (2.0 * (wv * 2.2) * (wv * 2.2)));
        float a = max(core, halo * 0.22) * vArc.y;
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(vec3(0.3, 0.55, 1.0) * 1.2, vec3(0.86, 0.95, 1.0) * 1.7, core), a);
      }`
  })
}

function ringStuff(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    uniforms: { uAt: { value: 0 }, uA: { value: 0 }, uSize: { value: QUAKE.ring.to * 1.25 }, uRoom: { value: 1 }, uCold: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uAt; uniform float uA; uniform float uSize; uniform float uRoom; uniform float uCold; varying vec2 vUv;
      ${NOISE}
      void main() {
        vec2 p = (vUv - 0.5) * 2.0 * uSize;
        float r = length(p);
        float w = 16.0 + 0.09 * uAt;
        float band = exp(-(r - uAt) * (r - uAt) / (2.0 * w * w));
        float trail = smoothstep(uAt - 5.0 * w, uAt, r) * step(r, uAt) * 0.35;
        float lumps = 0.45 + 0.55 * vn(vec2(atan(p.y, p.x) * 7.0, r * 0.03));
        float a = (band + trail) * lumps * uA;
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(mix(vec3(0.5, 0.45, 0.4), vec3(0.4, 0.45, 0.52), uCold) * uRoom, mix(vec3(1.0, 0.74, 0.34), vec3(0.6, 0.8, 1.1), uCold), band * 0.5), a);
      }`
  })
}

export interface Quake {
  object: THREE.Object3D
  pose(i: FinishInput, s: FinishState, light?: (e: Emitter) => void): void
  setLevel(level: Level): void
  counts(): { draws: number }
  dispose(): void
}

export function makeQuake(): Quake {
  const object = new THREE.Group()
  object.name = 'finish-quake'
  let n: { rocks: number; grit: number; arcs: number } = MOST
  const segs = cracks().sort((a, b) => a.d0 - b.d0)
  const list = rocks()
  const broke = pieces()
  const brokeFilm = piecesFilm()
  const along = new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0)
  const quad = new THREE.PlaneGeometry(1, 1)
  const stone = chunk(3, 7, 0.8, 0.9)
  const slab = chunk(17, 7, 0.95)
  const craterGeo = craterGeometry(plates())
  const holes = broke.map((r, i) => pit(pieceSeed(i), r.corners ?? 5, 1))
  const shards = broke.map((r, i) => shard(i, r.corners ?? 5))
  const riftGeos = broke.map((r, i) => riftGeometry(i, r))
  const riftEnds = broke.map((r, i) => rifts(i, r).map((l) => l.at[l.at.length - 1]!))

  const { crack, crackMat, crackGeo } = fissureMesh(segs, QUAKE.wide)
  const m4 = new THREE.Matrix4()

  const rockMat = rockStuff()
  const lumps = new THREE.InstancedMesh(stone, rockMat, MOST.rocks - QUAKE.slabs)
  const slabs = new THREE.InstancedMesh(slab, rockMat, QUAKE.slabs)
  const thrown = flung()
  const flown = new THREE.InstancedMesh(stone, rockMat, thrown.length)
  const torn = shards.map((g) => new THREE.InstancedMesh(g, rockMat, 1))
  const pitMat = pitStuff()
  const pits = holes.map((g) => new THREE.InstancedMesh(g, pitMat, 1))
  const splits = riftGeos.map((g) => new THREE.InstancedMesh(g, pitMat, 1))
  const shadeGeo = new THREE.InstancedBufferGeometry().copy(quad as unknown as THREE.InstancedBufferGeometry)
  const shadeData = new THREE.InstancedBufferAttribute(new Float32Array(broke.length * 4), 4).setUsage(THREE.DynamicDrawUsage)
  shadeGeo.setAttribute('aShade', shadeData)
  const shadeMat = shadeStuff()
  const shade = new THREE.Mesh(shadeGeo, shadeMat)
  const crater = new THREE.Mesh(craterGeo, rockMat)
  for (const m of [lumps, slabs, flown, ...pits, ...splits, ...torn]) m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)

  const gritGeo = new THREE.InstancedBufferGeometry().copy(quad as unknown as THREE.InstancedBufferGeometry)
  const gritData = new THREE.InstancedBufferAttribute(new Float32Array(MOST.grit * 4), 4).setUsage(THREE.DynamicDrawUsage)
  const toneData = new THREE.InstancedBufferAttribute(new Float32Array(MOST.grit * 2), 2).setUsage(THREE.DynamicDrawUsage)
  gritGeo.setAttribute('aGrit', gritData)
  gritGeo.setAttribute('aTone', toneData)
  const gritMat = gritStuff()
  const grit = new THREE.Mesh(gritGeo, gritMat)

  const arcGeo = new THREE.InstancedBufferGeometry().copy(quad as unknown as THREE.InstancedBufferGeometry)
  const fromData = new THREE.InstancedBufferAttribute(new Float32Array(MOST.arcs * 3), 3).setUsage(THREE.DynamicDrawUsage)
  const toData = new THREE.InstancedBufferAttribute(new Float32Array(MOST.arcs * 3), 3).setUsage(THREE.DynamicDrawUsage)
  const arcData = new THREE.InstancedBufferAttribute(new Float32Array(MOST.arcs * 2), 2).setUsage(THREE.DynamicDrawUsage)
  arcGeo.setAttribute('aFrom', fromData)
  arcGeo.setAttribute('aTo', toData)
  arcGeo.setAttribute('aArc', arcData)
  const arcMat = arcStuff()
  const arcs = new THREE.Mesh(arcGeo, arcMat)

  const ringMat = ringStuff()
  const ring = new THREE.Mesh(quad, ringMat)
  ring.scale.set(QUAKE.ring.to * 2.5, QUAKE.ring.to * 2.5, 1)

  const all: THREE.Mesh[] = [...pits, ...splits, shade, ...torn, crater, crack, ring, slabs, lumps, flown, grit, arcs]
  all.forEach((m) => {
    m.frustumCulled = false
    m.castShadow = m === slabs || m === lumps || m === flown
    m.receiveShadow = m === slabs || m === lumps || m === flown || m === crater
    m.renderOrder = 7
    m.userData.order = 7
    m.visible = false
    object.add(m)
    if (m === grit || m === arcs) { m.renderOrder = 9; m.userData.order = 9 }
  })
  const P = new THREE.Vector3()
  const Q = new THREE.Quaternion()
  const Y = new THREE.Quaternion()
  const S = new THREE.Vector3()
  const A = new THREE.Vector3()
  const UP = new THREE.Vector3(0, 0, 1)
  const C = new THREE.Color()
  let draws = 0

  return {
    object,
    pose(i: FinishInput, s: FinishState, light?: (e: Emitter) => void): void {
      const q = quakeNow(i, s)
      draws = 0
      const dim = Math.min(1, i.room ?? 1)
      const lit = 1 + (Math.max(1, i.room ?? 1) - 1) * coldOf(s)
      room.light = Math.min(roomOf(q) * dim, roomDimNow()) * lit
      room.env = Math.min(dim, roomDimNow()) * lit
      room.glass = i.glass ?? i.room ?? 1
      if (!q) {
        for (const m of all) m.visible = false
        return
      }
      const fx = q.x - 960
      const fy = 540 - q.y
      const peak = q.beat >= 0 ? Math.exp(-q.beat * 5) : 0
      if (light && !q.echo && q.fired < 0 && q.k > 0.02) light({ x: q.x, y: q.y, z: QUAKE.lamp.z, colour: QUAKE.lamp.colour, power: QUAKE.lamp.power * q.k * (1 + 0.5 * peak), reach: QUAKE.lamp.reach })

      crack.position.set(fx, fy, 0)
      const grow = q.echo ? QUAKE.echoReach * smooth(q.k * 1.4) : QUAKE.reach[1] * (QUAKE.first + (1 - QUAKE.first) * Math.pow(q.k, 0.7)) * (1 + 0.05 * peak)
      const settle = q.fired < 0 ? 0 : smooth((q.fired - QUAKE.crater.settle[0]) / (QUAKE.crater.settle[1] - QUAKE.crater.settle[0]))
      crackMat.uniforms.uReach!.value = grow * (1 - (1 - QUAKE.crater.cracks) * settle)
      const cool = q.fired >= 0 ? Math.exp(-q.fired / QUAKE.cool) : 1
      crackMat.uniforms.uGlow!.value = q.echo ? 0.7 * q.k : (0.55 + 0.6 * q.k + 0.7 * peak) * cool * (q.fired >= 0 ? 0.3 * room.beam : 1)
      crackMat.uniforms.uThin!.value = 1 - cool
      crackMat.uniforms.uOld!.value = settle
      crackMat.uniforms.uCold!.value = q.fired >= 0 ? 1 : 0
      crackMat.uniforms.uTime!.value = q.t
      crackMat.uniforms.uRoom!.value = room.light * room.beam
      crack.visible = grow > 1
      crack.count = segs.length

      const sunk = q.echo ? 0 : smooth((q.k - QUAKE.crater.from) / (QUAKE.crater.full - QUAKE.crater.from))
      crater.visible = sunk * (1 - (1 - QUAKE.crater.rest) * settle) > 0.01
      crater.position.set(fx, fy, 0.3)
      crater.scale.set(1, 1, sunk * (1 + 0.12 * peak) * (1 - (1 - QUAKE.crater.rest) * settle))

      const age = q.fired >= 0 ? q.fired / QUAKE.ring.fire : q.beat
      const on = !q.echo && age >= 0 && age < QUAKE.ring.life
      ring.visible = on
      if (on) {
        const u = age / QUAKE.ring.life
        ring.position.set(fx, fy, 0.5)
        ringMat.uniforms.uAt!.value = QUAKE.ring.from + (QUAKE.ring.to - QUAKE.ring.from) * (1 - (1 - u) ** 3) * (q.fired >= 0 ? 1 : 0.35 + 0.65 * q.k)
        ringMat.uniforms.uA!.value = (1 - u) * (q.fired >= 0 ? 0.4 : 0.25 + 0.4 * q.k)
        ringMat.uniforms.uRoom!.value = room.light * room.beam
        ringMat.uniforms.uCold!.value = q.fired >= 0 ? 1 : 0
      }

      const most = q.echo ? Math.min(n.rocks, QUAKE.slabs + QUAKE.fists + QUAKE.echoRocks) : n.rocks
      let a = 0
      let b = 0
      let c = 0
      const sd = shadeData.array as Float32Array
      const lifted = filmFrameNow() !== null ? brokeFilm : broke
      lifted.forEach((r, i) => {
        const [rock, pit, split] = [torn[i]!, pits[i]!, splits[i]!]
        rock.visible = pit.visible = split.visible = false
        if (!q.echo) return
        const at = rockAt(r, q)
        if (at.scale <= 0 || !pieceClear(r, q)) return
        const near = q.boss ? bossClear(q.x + Math.cos(r.a) * r.r, q.y - Math.sin(r.a) * r.r, Math.max(r.size[0], r.size[1]) * 1.16, q.boss) : 1
        const shut = smooth(at.lift * QUAKE.echoShut)
        const open = near * shut
        at.scale *= near
        const e = QUAKE.echoShade
        Y.setFromAxisAngle(UP, r.turn)
        Q.setFromAxisAngle(A.set(r.axis[0], r.axis[1], r.axis[2]), at.turn).multiply(Y)
        S.set(r.size[0] * at.scale, r.size[1] * at.scale, r.size[2] * at.scale)
        m4.compose(P.set(fx + at.x, fy + at.y, at.z), Q, S)
        rock.setMatrixAt(0, m4)
        rock.setColorAt(0, C.setRGB(1, 1, 1))
        P.set(fx + Math.cos(r.a) * r.r, fy + Math.sin(r.a) * r.r, 0.3)
        S.set(r.size[0] * open, r.size[1] * open, 1)
        pit.setMatrixAt(0, m4.compose(P, Y, S))
        const [hx, hy] = [Math.cos(r.a) * r.r, Math.sin(r.a) * r.r]
        if (riftEnds[i]!.every((end) => clearAt(q.x + hx + end[0], q.y - hy - end[1], 2, q.boss))) {
          split.setMatrixAt(0, m4.compose(P.set(fx + hx, fy + hy, 0.35), Q.identity(), S.set(open, open, 1)))
          split.visible = true
          split.instanceMatrix.needsUpdate = true
        }
        for (const g of [rock, pit]) {
          g.visible = true
          g.instanceMatrix.needsUpdate = true
          if (g.instanceColor) g.instanceColor.needsUpdate = true
        }
        const lift = Math.max(0, at.z + r.size[2])
        sd.set([fx + at.x + e.way[0] * lift, fy + at.y + e.way[1] * lift, (r.size[0] + r.size[1]) * (1.15 + e.wide * at.lift) * open, e.dark * (1 - e.thin * at.lift) * shut], c++ * 4)
      })
      shade.visible = c > 0
      shadeGeo.instanceCount = c
      shadeData.needsUpdate = true
      for (let k = q.echo ? QUAKE.slabs + QUAKE.fists : 0; k < most; k++) {
        const r = list[k]!
        const at = rockAt(r, q)
        if (q.echo && (lifted.some((p) => Math.hypot(Math.cos(p.a) * p.r - at.x, Math.sin(p.a) * p.r - at.y) < Math.max(34, p.size[0] * 1.16 + 8)) || inBox(BAR, q.x + at.x, q.y - at.y, 8) || inBox(SLOT, q.x + at.x, q.y - at.y, 8) || (q.boss && Math.hypot(q.x + at.x - q.boss.x, q.y - at.y - q.boss.y) < SHAPE.guard + SHAPE.thick + 8))) continue
        const eye = at.lift > 0 ? s.fx.lens?.eye : undefined
        if (eye) at.scale *= smooth((Math.hypot(fx + at.x - eye[0], fy + at.y - eye[1], at.z - eye[2]) - QUAKE.near[0]) / (QUAKE.near[1] - QUAKE.near[0]))
        const lit = eye && q.fired >= 0 && filmFrameNow() !== null ? s.fx.beam : null
        const seen = lit && eye ? sightOf([fx + at.x, fy + at.y, at.z], eye, [lit.x - 960, 540 - lit.y, lit.z], lit.aim, headOf(lit), r.size[0]) : 1
        at.scale *= 1 - (1 - seen) * smooth((q.fired - QUAKE.sightIn[0]) / QUAKE.sightIn[1])
        if (at.scale <= 0.01) continue
        const flat = r.kind === 2
        P.set(fx + at.x, fy + at.y, at.z)
        Y.setFromAxisAngle(UP, r.turn)
        Q.setFromAxisAngle(A.set(r.axis[0], r.axis[1], r.axis[2]), at.turn * (flat ? 0.6 : 1)).multiply(Y)
        S.set(r.size[0] * at.scale, r.size[1] * at.scale, r.size[2] * at.scale)
        m4.compose(P, Q, S)
        const to = flat ? slabs : lumps
        const slot = flat ? a++ : b++
        to.setMatrixAt(slot, m4)
        to.setColorAt(slot, r.kind === 0 ? C.setRGB(0.5, 0.48, 0.46) : C.setRGB(1, 1, 1))
      }
      let d = 0
      const beam = QUAKE.blast.on && !q.echo && q.fired >= 0 && filmFrameNow() !== null ? s.fx.beam : null
      if (beam) {
        const [ax, ay] = [Math.cos(q.aim), -Math.sin(q.aim)]
        const hands = (beam.x - q.x) * Math.cos(q.aim) + (beam.y - q.y) * Math.sin(q.aim)
        const eye = s.fx.lens?.eye
        for (const f of thrown) {
          const at = flungAt(f, q.fired, hands, beamHit(beam))
          if (at.scale <= 0) continue
          P.set(fx + ax * at.along - ay * at.side, fy + ay * at.along + ax * at.side, at.z)
          let k = at.scale
          if (eye) k *= smooth((Math.hypot(P.x - eye[0], P.y - eye[1], P.z - eye[2]) - QUAKE.near[0]) / (QUAKE.near[1] - QUAKE.near[0])) * sightOf([P.x, P.y, P.z], eye, [beam.x - 960, 540 - beam.y, beam.z], beam.aim, headOf(beam), f.size[0])
          if (k <= 0.01) continue
          Y.setFromAxisAngle(UP, f.turn)
          Q.setFromAxisAngle(A.set(f.axis[0], f.axis[1], f.axis[2]).normalize(), at.turn).multiply(Y)
          flown.setMatrixAt(d, m4.compose(P, Q, S.set(f.size[0] * k, f.size[1] * k, f.size[2] * k)))
          flown.setColorAt(d++, f.size[0] > 15 ? C.setRGB(1, 1, 1) : C.setRGB(0.5, 0.48, 0.46))
        }
      }
      for (const [g, count] of [[slabs, a], [lumps, b], [flown, d]] as const) {
        g.count = count
        g.visible = count > 0
        g.instanceMatrix.needsUpdate = true
        if (g.instanceColor) g.instanceColor.needsUpdate = true
      }

      const gd = gritData.array as Float32Array
      const td = toneData.array as Float32Array
      let g = 0
      const hush = q.fired >= 0 ? 1 - smooth(q.fired / 0.3) : 1
      let open = 0
      while (open < segs.length && segs[open]!.d0 < grow) open++
      if (hush > 0 && open > 0) for (let k = 0; k < n.grit; k++) {
        if (k / n.grit > (q.echo ? 0.2 * q.k : 0.25 + 0.75 * q.k)) break
        const puff = k % QUAKE.dust === 0
        const life = (puff ? 1.1 : 0.5) + 0.7 * h(k, 71)
        const turn = q.t / life + h(k, 72)
        const c = Math.floor(turn)
        const u = turn - c
        const seg = segs[Math.floor(hash01(QUAKE.seed + k, c, 73) * open)]!
        const w = hash01(QUAKE.seed + k, c, 74)
        const gx = seg.x0 + (seg.x1 - seg.x0) * w
        const gy = seg.y0 + (seg.y1 - seg.y0) * w
        const out = 1 + (puff ? 0.1 : 0.05) * u
        const high = (puff ? 30 + 70 * hash01(QUAKE.seed + k, c, 75) : 30 + 170 * hash01(QUAKE.seed + k, c, 75)) * (q.echo ? 0.35 : 0.35 + 0.8 * q.k) * (puff ? u : 1 - (1 - u) * (1 - u))
        gd.set([fx + gx * out, fy + gy * out, 1 + high, puff ? (9 + 12 * h(k, 76)) * (0.5 + 0.9 * u) : 0.9 + 1.6 * h(k, 76)], g * 4)
        td.set([puff ? 0.5 : h(k, 77) < 0.32 ? 1 : 0, (puff ? 0.34 * Math.sin(Math.PI * u) : Math.pow(Math.sin(Math.PI * u), 0.6) * 0.85) * hush], g * 2)
        g++
      }
      grit.visible = g > 0
      gritGeo.instanceCount = g
      gritMat.uniforms.uRoom!.value = room.light * room.beam
      gritMat.uniforms.uCold!.value = q.fired >= 0 ? 1 : 0
      gritData.needsUpdate = true
      toneData.needsUpdate = true

      const fa = fromData.array as Float32Array
      const ta = toData.array as Float32Array
      const aa = arcData.array as Float32Array
      let e = 0
      const ball = s.fx.ball
      const hot = ball ? [ball.x - 960, 540 - ball.y, ball.z] : [fx, fy, 50]
      if (!q.echo && q.fired < 0 && q.k > QUAKE.arc.from) for (let k = 0; k < n.arcs; k++) {
        const tick = Math.floor(q.t * QUAKE.arc.hz + h(k, 86)) + k * 7
        if (hash01(QUAKE.seed + k, tick, 81) > 0.3 + 0.5 * q.k) continue
        // No arc starts on the figure: each runs in to the cage of the hands from the side the figure is not on. The raised ones are left out when they would lie between the hands and the lens; the ones on the floor stop `out` cages short of the point under the ball.
        const ax = hot[0]! - fx, ay = hot[1]! - fy
        const away = Math.hypot(ax, ay) > 1 ? Math.atan2(ay, ax) : Math.PI
        const ga = away + (hash01(QUAKE.seed + k, tick, 83) - 0.5) * 2 * QUAKE.arc.fan
        const low = k % 2 === 1
        const el = low ? 0 : hash01(QUAKE.seed + k, tick, 84) * 1.2 - 0.2
        const len = QUAKE.arc.reach[0] + (QUAKE.arc.reach[1] - QUAKE.arc.reach[0]) * hash01(QUAKE.seed + k, tick, 82) * (0.5 + 0.5 * q.k)
        const dx = Math.cos(el) * Math.cos(ga), dy = Math.cos(el) * Math.sin(ga), dz = Math.sin(el)
        const eye = s.fx.lens?.eye
        if (eye && !low) {
          const lx = eye[0] - hot[0]!, ly = eye[1] - hot[1]!, lz = eye[2] - hot[2]!
          if ((dx * lx + dy * ly + dz * lz) / Math.max(1, Math.hypot(lx, ly, lz)) > QUAKE.arc.lens) continue
        }
        const oz = low ? QUAKE.arc.floor : hot[2]!
        const near = QUAKE.arc.cage * (low ? QUAKE.arc.out : 1)
        fa.set([hot[0]! + dx * (near + len), hot[1]! + dy * (near + len), Math.max(QUAKE.arc.floor, oz + dz * (near + len))], e * 3)
        ta.set([hot[0]! + dx * near, hot[1]! + dy * near, Math.max(QUAKE.arc.floor, oz + dz * near)], e * 3)
        aa.set([hash01(QUAKE.seed + k, tick, 85), 0.95], e * 2)
        e++
      }
      arcs.visible = e > 0
      arcGeo.instanceCount = e
      fromData.needsUpdate = true
      toData.needsUpdate = true
      arcData.needsUpdate = true
      for (const m of all) if (m.visible) draws++
    },
    setLevel(level: Level): void {
      n = COUNTS[level ?? 'film']
    },
    counts(): { draws: number } {
      return { draws: object.visible ? draws : 0 }
    },
    dispose(): void {
      room.light = 1
      room.env = 1
      room.glass = 1
      for (const g of [along, quad, stone, slab, ...holes, ...shards, ...riftGeos, shadeGeo, craterGeo, crackGeo, gritGeo, arcGeo]) g.dispose()
      for (const m of [crackMat, rockMat, gritMat, arcMat, ringMat, shadeMat, pitMat]) m.dispose()
      crack.dispose()
      lumps.dispose()
      flown.dispose()
      slabs.dispose()
      for (const m of [...pits, ...splits, ...torn]) m.dispose()
    }
  }
}
