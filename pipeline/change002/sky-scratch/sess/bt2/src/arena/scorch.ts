// What the finishing blast leaves on the ground: a scorched trench that starts narrow in front of the arrow and widens along the beam, a burn wider than the trench where the boss lay and the button now lies, and beyond it a band that narrows on downrange to the edge of the page. After references/approved-002/finish-button-left.png. It scorches; it breaks no slab through. Pure, no three.js.
import type { BossView } from '../boss/view'
import { FALLEN } from '../boss/plan'
import { fbm, noise } from './breaks'
import { clamp01, rnd } from './change'
import { KEEP as LAST } from './clear'
import { ARENA, PAGE, PANES, PILLARS, SEAMS, paneBox } from './layout'

// ahead: px in front of the arrow's centre at which the trench starts. thin: the half width of the trench there. half: its half width where it runs into the burn. burn: the radius of the burn. long: how many times longer the burn is along the line than across it.
// far: the half width of the band downrange where it leaves the page. net: the size of a plate of the cracked crust, px. words: the box, from the middle of the burn, that the fight keeps clear for the words over the button; no chip lands in it.
// seconds: how long the blast burns when the view does not say (the fight's SHOUT.gone - SHOUT.fire). head: how many px the beam's head would run in the whole blast. dim: the share of their heat the embers keep when the furrow has cooled. cool: the seconds in which they fall a third of the way there. cut: the share of the blast over which a place of the furrow is cut once the head is over it. chips: the bits of ceramic thrown out, at the high level.
// furrow: the bed the blast ploughs along its line and the lip of crust it throws up on either side. lip: how far from the middle of the line the top of a lip lies, px, and what the half width there adds to it. crown: the half width of a lip, px, and what the half width there adds to it.
// crumb: the sizes of the small and of the large crumbs of a lip, px. stray: how far a crumb is pushed out of its row, px. gone: the share of the crumbs that are missing. ash: how much paler than the black the face of a crumb is. wander: how far a lip strays from its line, px.
// shelf: how deep the ground has sunk at the foot of a lip, of 1. deep: how deep the bed is. slope: px outside a lip over which the ground comes back up. pale: how much of its soot the bed has lost. web: the size of a plate of the bed between its cracks, px. hair: the half width of such a crack, px.
// glow: the share of the bed's half width, from the middle line, within which its cracks glow. piece: how strongly a lit crack glows, of 1. knot: the size of the bright knot where lit cracks meet downrange of the burn, px. few: how strongly the few lit pieces outside that glow. core: px from the middle of the burn between which the furrow dies away. relief: how strongly the ground's shader bends its light by all this.
export const SCORCH = { ahead: 70, thin: 13, half: 62, burn: 176, long: 1.7, far: 14, net: 17, seconds: 2.13, head: 14150, cut: 0.012, dim: 0.3, cool: 2.4, chips: 120, smoke: 40, words: { x0: -120, x1: 120, y0: -310, y1: -250 }, furrow: { lip: [8, 0.5], crown: [3.4, 0.11], crumb: [5, 11.5], stray: 13, gone: 0.42, ash: 0.5, wander: 11, shelf: 0.55, deep: 1, slope: 22, pale: 0.16, web: 14, hair: 0.45, glow: 0.36, piece: 0.58, knot: 2.1, vein: { cell: 10, piece: [4.5, 13], turn: [0.35, 1.05], head: 0.75, back: 0.75, stay: 5, wide: [0.4, 1.5], edge: 0.35, gone: 0.06, cut: 0.6, run: 3, gap: [2, 3.4], fork: [0.42, 6, 18], lean: [0.6, 1.25], loose: [24, 0.6, 5, 8], blob: [1.5, 2, 15], level: 0.57, rim: 1.2, dark: 1 }, few: 0.5, core: [84, 124], relief: 0.6 } }

// vein: the glowing crack down the middle of the bed from the hands to the burn. cell: the width of a strip of its lookup, px. piece: the shortest and the longest way from knot to knot, px. turn: the least and the most it turns at a knot, radians. head: the most it leans from the blast's line, radians.
// back: the share of the knots at which it turns to the other side than at the last. stay: how far from the middle line it may stray before it is turned back, px. wide: the half width of a hair and of a piece at a knot, px. edge: px over which a piece's edge fades.
// gone: the share of the pieces that are missing. cut: the share that are broken in two. run: one more than the most whole pieces in a row. gap: the least and the most width of a break, px. fork: the share of the knots with a side branch, and its least and most length, px.
// lean: the least and the most angle of a branch to the line, radians. loose: of the cracks joined to nothing, the strip of the line each may lie in, px, the share of the strips that have one, and the least distance from the middle line and how much more, px.
// blob: the hot blob at a knot where a branch leaves: its least and most radius, px, and how far two of them lie apart at the least, px. level: how strongly a piece glows, of 1. rim: the width of the black a piece lies in, px. dark: how black that is, of 1.
// The line of the finishing blast as the view gives it: the arrow's centre and the place the boss fell.
export interface BlastLine { x0: number; y0: number; x1: number; y1: number }

// The same line made ready: where the trench starts and where it leaves the page, the direction, the lengths.
// (sx, sy) the start of the trench; (ex, ey) where the beam's line leaves the page; (bx, by) the middle of the burn; `at` px from the start to the middle of the burn; `long` px from the start to (ex, ey); `end` px from the start to where the last soot lies, which is `long`.
export interface Scorch { sx: number; sy: number; ex: number; ey: number; bx: number; by: number; ux: number; uy: number; long: number; at: number; end: number; tag: number }

const step = (a: number, b: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function scorchFrom(l: BlastLine): Scorch {
  const d = Math.hypot(l.x1 - l.x0, l.y1 - l.y0) || 1
  const ux = (l.x1 - l.x0) / d, uy = (l.y1 - l.y0) / d
  const sx = l.x0 + ux * SCORCH.ahead, sy = l.y0 + uy * SCORCH.ahead
  // The beam's own line runs on to the edge of the page, and a little past it.
  let far = Infinity
  if (ux > 1e-6) far = Math.min(far, (PAGE.w - sx) / ux)
  if (ux < -1e-6) far = Math.min(far, -sx / ux)
  if (uy > 1e-6) far = Math.min(far, (PAGE.h - sy) / uy)
  if (uy < -1e-6) far = Math.min(far, -sy / uy)
  const at = Math.max(0, d - SCORCH.ahead)
  const long = Math.max(at + SCORCH.burn, far + 40)
  const tag = (Math.round(l.x0) * 7 + Math.round(l.y0) * 13 + Math.round(l.x1) * 17 + Math.round(l.y1) * 19) & 0xffff
  return { sx, sy, ex: sx + ux * long, ey: sy + uy * long, bx: l.x1, by: l.y1, ux, uy, long, at, end: long, tag }
}

export const lineKeyOf = (l: BlastLine): string => `${l.x0.toFixed(1)},${l.y0.toFixed(1)},${l.x1.toFixed(1)},${l.y1.toFixed(1)}`

type Kept = BossView & { scorch?: BlastLine | null }

// The scorch a view shows: its line and how far it is burnt in, 0 to 1. Null while there is none.
// `last` is the line of the blast as it was last seen, for a view that no longer carries it.
export function scorchOf(view: BossView, last: BlastLine | null = null): { line: BlastLine; share: number } | null {
  const kept = (view as Kept).scorch ?? null
  const f = view.finish ?? null
  const gone = view.boss.gone
  if (f) return { line: kept ?? { x0: f.x0, y0: f.y0, x1: f.x1, y1: f.y1 }, share: clamp01(gone !== undefined && gone > 0 ? gone : (view.time - f.firedAt) / SCORCH.seconds) }
  if (kept) return { line: kept, share: clamp01(gone ?? 1) }
  if (gone !== undefined && gone > 0) return { line: last ?? { x0: view.arrow.x, y0: view.arrow.y, x1: FALLEN.x, y1: FALLEN.y }, share: clamp01(gone) }
  return null
}

// The line the blast will take while the arrow charges it: known before it is fired, so that the ground can be painted out of sight.
export function aimOf(view: BossView): BlastLine | null {
  if (view.finish) return null
  if (view.phase !== 'beaten' && (view.arrow.charge ?? 0) <= 0 && (view.arrow.arms ?? 0) <= 0) return null
  return { x0: view.arrow.x, y0: view.arrow.y, x1: FALLEN.x, y1: FALLEN.y }
}

// How far outside the black a place lies, in px: below 0 inside the trench, the burn or the band downrange, above 0 outside them. `inner` is how deep the black is there.
// `pxB` is the same for the burn alone and `pxL` for the trench and the band downrange alone; `off` the distance from the wandering middle of the trench or band, `wide` its half width there, `t` how far along the trench (0 at its start, 1 at the burn), `ba` and `bc` the place along and across the line from the middle of the burn.
export interface Edge { px: number; inner: number; along: number; across: number; r: number; pxB: number; pxL: number; off: number; wide: number; t: number; ba: number; bc: number }

export function edgeAt(s: Scorch, x: number, y: number, seed: number): Edge {
  const rx = x - s.sx, ry = y - s.sy
  const along = rx * s.ux + ry * s.uy, across = -rx * s.uy + ry * s.ux
  const t = clamp01(along / Math.max(1, s.at))
  const ba = along - s.at
  // How far downrange of the burn, 0 at its middle and 1 where the line leaves the page.
  const d = clamp01(ba / Math.max(1, s.long - s.at))
  // The middle wanders: no straight line anywhere.
  const off = across - 30 * Math.sqrt(t) * (noise(along / 150 + s.tag * 1.3, 3.1, seed + 41) - 0.5) - 14 * t * (noise(along / 52 + 8.2, 6.7, seed + 40) - 0.5)
  // Narrow at the hands, wider with every step along the beam up to the burn, and narrowing again from the burn to the edge of the page.
  const wide = ba <= 0 ? SCORCH.thin + (SCORCH.half - SCORCH.thin) * t ** 0.7 : SCORCH.far + (SCORCH.half - SCORCH.far) * (1 - d) ** 1.3
  const big = fbm(x / 62, y / 62, seed + 42), mid = fbm(x / 17, y / 17, seed + 43)
  // Its edge is broken at the size of a hand and of a finger, more so where it is wide.
  const rag = 0.3 + 0.7 * (wide / SCORCH.half)
  const pxL = Math.hypot(Math.min(0, along), off) - wide + rag * (46 * (big - 0.5) + 40 * (mid - 0.5))
  // The burn: wider than the trench, longer along the beam than across it, its rim eaten in and out.
  const bc = across
  const r = Math.hypot(ba / SCORCH.long, bc)
  const edgeB = SCORCH.burn * (0.86 + 0.5 * (fbm(x / 78 + 9.1, y / 78, seed + 44) - 0.5)) + 34 * (mid - 0.5)
  const pxB = r - edgeB
  // The two run into each other without a corner.
  const k = 52
  const h = clamp01(0.5 + (0.5 * (pxB - pxL)) / k)
  const px = pxB + (pxL - pxB) * h - k * h * (1 - h)
  return { px, inner: pxB < pxL ? edgeB : Math.max(6, wide), along, across, r, pxB, pxL, off, wide, t, ba, bc }
}

// Whether a place lies clear of the scorch for certain: further outside the black than `reach` px whatever the noise gives, told from the place alone, so that no noise is asked there. It leans on the numbers of `edgeAt`: the middle wanders 15 and 7 px at the most, the trench's edge 43 px times its rag, the burn's edge reaches 0.86 + 0.25 of `burn` and 17 px, and the two run together within 13 px.
export function clearOf(s: Scorch, x: number, y: number, reach: number): boolean {
  const rx = x - s.sx, ry = y - s.sy
  const along = rx * s.ux + ry * s.uy, across = Math.abs(-rx * s.uy + ry * s.ux)
  const ba = along - s.at
  if (Math.hypot(ba / SCORCH.long, across) - SCORCH.burn * 1.11 - 17 - 13 <= reach + 1) return false
  const t = clamp01(along / Math.max(1, s.at))
  const d = clamp01(ba / Math.max(1, s.long - s.at))
  const wide = ba <= 0 ? SCORCH.thin + (SCORCH.half - SCORCH.thin) * t ** 0.7 : SCORCH.far + (SCORCH.half - SCORCH.far) * (1 - d) ** 1.3
  const off = Math.max(0, across - 15 * Math.sqrt(t) - 7 * t)
  return Math.hypot(Math.min(0, along), off) - wide - 43 * (0.3 + 0.7 * (wide / SCORCH.half)) - 13 > reach + 1
}

// The crust of the black is cracked into plates: how near a place is to the nearest crack between two plates, px, and a number from 0 to 1 that is the plate's own.
export function crust(x: number, y: number, seed: number): { crack: number; plate: number } {
  const size = SCORCH.net
  const cx = Math.floor(x / size), cy = Math.floor(y / size)
  let d1 = 1e9, d2 = 1e9, own = 0
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const gx = cx + i, gy = cy + j
      const tag = (gx * 73856093) ^ (gy * 19349663)
      const d = Math.hypot(x - (gx + 0.15 + 0.7 * rnd(seed, 470, tag)) * size, y - (gy + 0.15 + 0.7 * rnd(seed, 471, tag)) * size)
      if (d < d1) { d2 = d1; d1 = d; own = rnd(seed, 472, tag) } else if (d < d2) d2 = d
    }
  }
  return { crack: (d2 - d1) / 2, plate: own }
}

// A net of cells of one size: how near a place is to the nearest line between two cells, px, how near to the nearest point where three cells meet, px, and a number from 0 to 1 that is the cell's own.
function cells(x: number, y: number, seed: number, size: number): { crack: number; knot: number; plate: number } {
  const cx = Math.floor(x / size), cy = Math.floor(y / size)
  let d1 = 1e9, d2 = 1e9, d3 = 1e9, own = 0
  for (let j = -1; j <= 1; j++) {
    for (let i = -1; i <= 1; i++) {
      const gx = cx + i, gy = cy + j
      const tag = (gx * 73856093) ^ (gy * 19349663)
      const d = Math.hypot(x - (gx + 0.1 + 0.8 * rnd(seed, 473, tag)) * size, y - (gy + 0.1 + 0.8 * rnd(seed, 474, tag)) * size)
      if (d < d1) { d3 = d2; d2 = d1; d1 = d; own = rnd(seed, 475, tag) } else if (d < d2) { d3 = d2; d2 = d } else if (d < d3) d3 = d
    }
  }
  return { crack: (d2 - d1) / 2, knot: (d3 - d1) / 2, plate: own }
}

// A glowing crack is laid in straight pieces: from (a0, o0) to (a1, o1), px along and across the blast's line, half as wide as w0 at its start and as w1 at its end.
export interface Piece { a0: number; o0: number; a1: number; o1: number; w0: number; w1: number }
export interface Knot { a: number; o: number; r: number }
// line: the knots of the crack in their order. kinds: for the piece after each knot, 0 missing, 1 broken in two, 2 whole. forks: the two pieces of each side branch. loose: the cracks joined to nothing.
export interface Vein { pieces: Piece[]; knots: Knot[]; near: Map<number, { pieces: Piece[]; knots: Knot[] }>; line: Array<{ a: number; o: number }>; kinds: number[]; forks: Array<[Piece, Piece]>; loose: Piece[] }

// The crack down the middle of the bed from the hands to the burn: straight pieces of unlike lengths that turn at every knot, mostly to the other side than the last turn, and never stray far from the middle line;
// a piece is whole, broken in two or missing; from some knots a side branch runs out and ends dead; a few loose cracks lie beside it, joined to nothing.
export function veinOf(s: Scorch, seed: number): Vein {
  const V = SCORCH.furrow.vein
  const middle = (a: number): number => {
    const t = clamp01(a / Math.max(1, s.at))
    return 30 * Math.sqrt(t) * (noise(a / 150 + s.tag * 1.3, 3.1, seed + 41) - 0.5) + 14 * t * (noise(a / 52 + 8.2, 6.7, seed + 40) - 0.5)
  }
  const span = (a: readonly number[], share: number): number => a[0]! + (a[1]! - a[0]!) * share
  const pieces: Piece[] = []
  const knots: Knot[] = []
  const at: Array<{ a: number; o: number; w: number; side: number }> = []
  let a = V.piece[0]! * rnd(seed, 476, 0), o = middle(a), head = (rnd(seed, 477, 0) < 0.5 ? -1 : 1) * 0.5 * span(V.turn, rnd(seed, 478, 0)), way = Math.sign(head)
  at.push({ a, o, w: V.wide[1]! * (0.6 + 0.4 * rnd(seed, 489, 0)), side: -way })
  for (let n = 1; a < s.at + V.piece[1]!; n++) {
    const long = span(V.piece, rnd(seed, 476, n) ** 2)
    a += Math.cos(head) * long
    o += Math.sin(head) * long
    const off = o - middle(a)
    const turn = span(V.turn, rnd(seed, 478, n))
    way = Math.abs(off) > V.stay ? -Math.sign(off) : rnd(seed, 477, n) < V.back ? -way : way
    if (Math.abs(head + way * turn) > V.head) way = Math.abs(head - way * turn) > V.head ? -Math.sign(head) : -way
    const next = Math.abs(head + way * turn) > V.head ? way * V.head : head + way * turn
    at.push({ a, o, w: V.wide[1]! * (0.6 + 0.4 * rnd(seed, 489, n)), side: -Math.sign(next - head) })
    head = next
  }
  const count = at.length - 1
  const hairOf = (n: number): number => V.wide[0]! * (0.75 + 0.5 * rnd(seed, 490, n))
  const whole: boolean[] = []
  const kinds: number[] = []
  const forks: Array<[Piece, Piece]> = []
  const loose: Piece[] = []
  let held = 0
  for (let n = 0; n < count; n++) {
    const p = at[n]!, q = at[n + 1]!
    const kind = rnd(seed, 479, n)
    const hair = hairOf(n)
    whole.push(kind >= V.gone)
    if (kind < V.gone) { held = 0; kinds.push(0); continue }
    const long = Math.hypot(q.a - p.a, q.o - p.o)
    const cut = kind < V.gone + V.cut || held >= V.run - 1
    kinds.push(cut ? 1 : 2)
    const mid = cut ? 0.35 + 0.3 * rnd(seed, 480, n) : 0.5
    const half = cut ? Math.min(0.3, (0.5 * span(V.gap, rnd(seed, 481, n))) / long) : 0
    held = cut ? 0 : held + 1
    const u0 = mid - half, u1 = mid + half
    pieces.push({ a0: p.a, o0: p.o, a1: p.a + (q.a - p.a) * u0, o1: p.o + (q.o - p.o) * u0, w0: p.w, w1: hair })
    pieces.push({ a0: p.a + (q.a - p.a) * u1, o0: p.o + (q.o - p.o) * u1, a1: q.a, o1: q.o, w0: hair, w1: q.w })
  }
  let hot: Knot | null = null
  for (let n = 1; n < count; n++) {
    const p = at[n]!
    if (!whole[n - 1] && !whole[n]) continue
    if (rnd(seed, 483, n) >= V.fork[0]!) continue
    if (!hot || Math.hypot(p.a - hot.a, p.o - hot.o) >= V.blob[2]!) {
      hot = { a: p.a, o: p.o, r: span(V.blob, rnd(seed, 482, n)) }
      knots.push(hot)
    }
    const lean = span(V.lean, rnd(seed, 484, n))
    const way = rnd(seed, 485, n) < 0.5 ? -1 : 1
    const long = V.fork[1]! + (V.fork[2]! - V.fork[1]!) * rnd(seed, 486, n) ** 2
    const bend = long > 0.5 * (V.fork[1]! + V.fork[2]!) ? lean + (rnd(seed, 487, n) < 0.5 ? -1 : 1) * span([0.35, 0.8], rnd(seed, 488, n)) : lean
    const ma = p.a + way * Math.cos(lean) * long * 0.55, mo = p.o + p.side * Math.sin(lean) * long * 0.55
    const fork: [Piece, Piece] = [{ a0: p.a, o0: p.o, a1: ma, o1: mo, w0: 0.8 * p.w, w1: 0.5 * (0.8 * p.w + hairOf(n)) }, { a0: ma, o0: mo, a1: ma + way * Math.cos(bend) * long * 0.45, o1: mo + p.side * Math.sin(bend) * long * 0.45, w0: 0.5 * (0.8 * p.w + hairOf(n)), w1: 0.6 * hairOf(n) }]
    forks.push(fork)
    pieces.push(fork[0], fork[1])
  }
  const stray = V.loose
  for (let m = 0; m * stray[0]! < s.at; m++) {
    if (rnd(seed, 491, m) >= stray[1]!) continue
    const a = (m + rnd(seed, 492, m)) * stray[0]!
    const side = rnd(seed, 493, m) < 0.5 ? -1 : 1
    const o = middle(a) + side * (stray[2]! + stray[3]! * rnd(seed, 494, m))
    const lean = (rnd(seed, 495, m) < 0.5 ? -1 : 1) * span([0.25, 0.9], rnd(seed, 496, m))
    const half = 0.5 * span([4, 8], rnd(seed, 497, m))
    loose.push({ a0: a - Math.cos(lean) * half, o0: o - Math.sin(lean) * half, a1: a + Math.cos(lean) * half, o1: o + Math.sin(lean) * half, w0: 1.4 * V.wide[0]!, w1: 0.7 * V.wide[0]! })
    pieces.push(loose[loose.length - 1]!)
  }
  const near = new Map<number, { pieces: Piece[]; knots: Knot[] }>()
  const cell = (n: number): { pieces: Piece[]; knots: Knot[] } => {
    let c = near.get(n)
    if (!c) near.set(n, c = { pieces: [], knots: [] })
    return c
  }
  const pad = V.wide[1]! + V.rim + V.edge
  for (const p of pieces) for (let n = Math.floor((Math.min(p.a0, p.a1) - pad) / V.cell); n <= Math.floor((Math.max(p.a0, p.a1) + pad) / V.cell); n++) cell(n).pieces.push(p)
  for (const k of knots) for (let n = Math.floor((k.a - k.r) / V.cell); n <= Math.floor((k.a + k.r) / V.cell); n++) cell(n).knots.push(k)
  return { pieces, knots, near, line: at.map((p) => ({ a: p.a, o: p.o })), kinds, forks, loose }
}

// How much of a place the crack covers (lit), how much its dark rim (rim) and how near the heart of a knot it lies (core), each 0 to 1, left in AT. False where there is none of it.
const AT = { lit: 0, rim: 0, core: 0 }
function veinAt(v: Vein, along: number, across: number): boolean {
  const V = SCORCH.furrow.vein
  const c = v.near.get(Math.floor(along / V.cell))
  if (!c) return false
  let lit = 0, rim = 0, core = 0
  for (const p of c.pieces) {
    const da = p.a1 - p.a0, dz = p.o1 - p.o0
    const u = clamp01(((along - p.a0) * da + (across - p.o0) * dz) / (da * da + dz * dz || 1))
    const d = Math.hypot(along - p.a0 - da * u, across - p.o0 - dz * u)
    const w = p.w0 + (p.w1 - p.w0) * u
    if (d > w + V.rim + V.edge) continue
    lit = Math.max(lit, clamp01((w - d) / V.edge + 0.5))
    rim = Math.max(rim, clamp01((w + V.rim - d) / V.edge + 0.5))
  }
  for (const k of c.knots) core = Math.max(core, Math.sqrt(Math.max(0, 1 - ((along - k.a) ** 2 + (across - k.o) ** 2) / (k.r * k.r))))
  AT.lit = lit
  AT.rim = rim
  AT.core = core
  return rim > 0 || core > 0
}

// The part of the picture the scorch can reach: columns i0 to i1, rows j0 to j1.
export function scorchReach(s: Scorch, W: number, H: number): { i0: number; i1: number; j0: number; j1: number } {
  const fx = PAGE.w / W, fy = PAGE.h / H
  const pad = SCORCH.half + REACH, round = SCORCH.burn * SCORCH.long + REACH
  const tx = s.sx + s.ux * s.end, ty = s.sy + s.uy * s.end
  const x0 = Math.min(s.sx - pad, tx - pad, s.bx - round), x1 = Math.max(s.sx + pad, tx + pad, s.bx + round)
  const y0 = Math.min(s.sy - pad, ty - pad, s.by - round), y1 = Math.max(s.sy + pad, ty + pad, s.by + round)
  return {
    i0: Math.max(0, Math.floor(x0 / fx)), i1: Math.min(W - 1, Math.ceil(x1 / fx)),
    j0: Math.max(0, Math.floor((PAGE.h - y1) / fy)), j1: Math.min(H - 1, Math.ceil((PAGE.h - y0) / fy))
  }
}

// How far outside the black the last soot and the last speck lie, px.
const REACH = 120

// Rows `from` up to `to` of the scorch, written into `data` (W by H texels over the page, RGBA, row 0 at the bottom of the page):
// red the soot, green how deep the surface is burnt away, blue the embers, alpha when the place burns: 1/255 at once, 255 as the blast ends. 0 where the ground is clean.
// The work can be done a few rows at a time before the blast, and gives the same picture as done at once.
export function paintScorch(data: Uint8Array, W: number, H: number, s: Scorch, seed: number, from: number, to: number): void {
  const fx = PAGE.w / W, fy = PAGE.h / H
  const { i0, i1 } = scorchReach(s, W, H)
  const veins = veinOf(s, seed)
  for (let j = from; j < to; j++) {
    const y = PAGE.h - (j + 0.5) * fy
    data.fill(0, (j * W + i0) * 4, (j * W + i1 + 1) * 4)
    for (let i = i0; i <= i1; i++) {
      const x = (i + 0.5) * fx
      if (clearOf(s, x, y, REACH)) continue
      const e = edgeAt(s, x, y, seed)
      if (e.px > REACH) continue
      const fine = fbm(x / 5, y / 5, seed + 45)
      const mid = fbm(x / 24, y / 24, seed + 46)
      const blot = fbm(x / 10, y / 10, seed + 47)
      // Soft and broken: the black gives way to brown soot over the width of a hand, and blots are eaten out of its rim.
      // Where the trench is narrow its edge is tighter, so that it reads from the hands on.
      const soft = e.pxB < e.px + 40 ? 1 : 0.35 + 0.65 * Math.min(1, e.wide / 45)
      const px = e.px + 22 * soft * (blot - 0.5)
      let soot = step(30 * soft, -26 * soft, px)
      // Darkest in the middle.
      soot *= 0.92 + 0.08 * step(0, -Math.max(6, e.inner * 0.45), e.px)
      soot *= 1 - 0.6 * soft * step(-30, 6, e.px) * step(0.54, 0.4, blot)
      // Soot round it and beyond it, fading to the clean ground: a hand's width at the hands, wide round the burn.
      const out = 46 + 64 * (e.pxB < e.px + 40 ? 1 : e.wide / SCORCH.half)
      const haze = 0.62 * step(out, -14, e.px) ** 1.4 * (0.3 + 0.7 * mid) * (0.7 + 0.3 * blot)
      soot = Math.max(soot, haze)
      // Specks thrown wide of it.
      if (e.px < out * 0.8 && e.px > -10 && mid > 0.5) {
        const speck = fbm(x / 4.2, y / 4.2, seed + 48)
        if (speck > 0.71) soot = Math.max(soot, 0.8 * step(out * 0.8, 10, e.px) * step(0.71, 0.79, speck))
      }
      // The crust is cracked into a fine net of plates, inside the black only: the cracks black and cut in, each plate a little paler than the next.
      let depth = 0.028 * step(0, -30, e.px) * mid
      let split = 0
      if (e.px < -4) {
        const c = crust(x + 16 * (fbm(x / 28, y / 28, seed + 49) - 0.5), y + 16 * (fbm(x / 28 + 5.3, y / 28, seed + 49) - 0.5), seed)
        const within = step(-4, -18, e.px)
        // Hairlines, and not every one of them: a crack shows where the crust is brittle.
        const line = step(1.0, 0.35, c.crack) * within * step(0.3, 0.5, fbm(x / 34 + 2.2, y / 34 + 8.1, seed + 54) + 0.25 * c.plate)
        soot = Math.max(soot * (1 - within * 0.05 * c.plate), line)
        depth = Math.max(depth, 0.044 * line)
        split = step(0.7, 0.2, c.crack) * within
      }
      // The furrow: the blast ploughs a bed along its line and throws the crust up into a lip on either side. The lips wander and die away under the middle of the burn.
      const F = SCORCH.furrow
      const open = step(F.core[0]!, F.core[1]!, Math.hypot(e.ba, e.bc))
      const q = Math.hypot(Math.min(0, e.along), e.off) + F.wander * (mid - 0.5 + 0.6 * (blot - 0.5))
      const top = F.lip[0]! + F.lip[1]! * e.wide
      const crown = F.crown[0]! + F.crown[1]! * e.wide
      const ridge = open * (0.45 + 0.55 * step(0.36, 0.54, fbm(x / 9 + 3.3, y / 9, seed + 55))) * Math.exp(-(((q - top) / crown) ** 2))
      const heap = Math.min(1, 1.5 * ridge)
      // A lip is a heap of separate crumbs, small ones and large ones, pushed out of any row: each a mound with its own height and a dark foot, and many are missing.
      let lip = 0, foot = 0
      if (heap > 0.004) {
        const wx = x + F.stray * (mid - 0.5) + 5 * (blot - 0.5), wy = y + F.stray * (fbm(x / 24 + 4.1, y / 24, seed + 58) - 0.5) + 5 * (fine - 0.5)
        const large = step(0.45, 0.55, fbm(x / 15 + 1.9, y / 15, seed + 57))
        for (let n = 0; n < 2; n++) {
          const share = n === 0 ? 1 - large : large
          if (share <= 0) continue
          const size = F.crumb[n]!
          const c = cells(wx + 40 * n, wy, seed + 7 + n, size)
          if (c.plate < F.gone) continue
          const up = step(0, size * 0.3, c.crack)
          lip += share * heap * up * (0.5 + 0.5 * (c.plate - F.gone) / (1 - F.gone))
          foot += share * heap * (1 - up)
        }
      }
      const bed = open * step(top - crown * 0.6, top - crown * 2, q)
      const sunk = open * F.shelf * step(top + crown + F.slope, top + crown, q) * (1 - lip)
      depth = Math.min(1, depth + sunk + (F.deep * (0.85 + 0.15 * mid) - sunk) * bed)
      // The bed is cracked into a net of its own: fine dark lines, of which those near the middle line glow.
      let hair = 0, knot = 0
      if (bed > 0.004) {
        const net = cells(x + 14 * (mid - 0.5) + 31.7, y + 14 * (blot - 0.5), seed + 9, F.web)
        hair = bed * step(F.hair, F.hair * 0.3, net.crack)
        knot = bed * step(F.knot, F.knot * 0.4, net.knot)
        depth = Math.min(1, depth + 0.05 * hair)
      }
      let vein = 0, core = 0, rim = 0
      if (bed > 0.004 && e.ba < 0) {
        const on = bed * step(0.02, 0.1, e.t)
        if (on > 0 && veinAt(veins, e.along, e.across)) { vein = on * AT.lit; core = on * AT.core; rim = on * AT.rim }
      }
      soot = Math.max(soot * (1 - F.pale * bed * (0.6 + 0.4 * blot)), 0.96 * foot, 0.9 * hair, F.vein.dark * rim) * (1 - F.ash * lip)
      // Embers: at the rim of the burn, down the middle of the trench, and a few strays in the black. Small and orange: coals in soot, not the light of a broken slab.
      let ember = 0
      if (e.px < 4) {
        const rim = Math.exp(-(((e.pxB + 20) / 16) ** 2))
        const patch = step(0.36, 0.6, noise(x / 64 + s.tag * 3.7, y / 64 + 5.5, seed + 50))
        const where = Math.max(rim * (0.3 + 0.7 * patch), 0.12 * step(-10, -40, e.px) * patch)
        const blob = fbm(x / 6 + 50, y / 6, seed + 51)
        ember = 0.62 * step(0.57, 0.68, blob) * (0.3 + 0.7 * step(0.4, 0.6, fine)) * where
        // Outside the middle of the bed only a crack piece here and there glows, short and dim: near the two edges of the trench, near the rim of the burn, and in the bed toward its lips.
        const few = F.few * step(0.6, 0.68, fbm(x / 8 + 2.2, y / 8, seed + 59))
        const edges = e.pxB > 6 ? Math.exp(-(((e.pxL + 8) / 5) ** 2)) * step(0.02, 0.1, e.t) : 0
        ember = Math.max(ember, few * split * Math.max(edges, step(0.42, 0.58, blot) * Math.max(rim, 0.12 * patch) * step(2, -14, e.px)), few * hair)
        const near = step(F.glow * 1.3, F.glow * 0.7, q / Math.max(4, top - crown)) * step(0.02, 0.1, e.t + Math.max(0, e.ba))
        const some = fbm(x / 13 + 7.7, y / 13, seed + 56)
        if (e.ba >= 0) {
          // Downrange of the burn the cracks of the bed glow near the middle line, not every one of them, with a bright knot where they meet.
          ember = Math.max(ember, near * step(0.4, 0.48, some) * Math.max(F.piece * hair, knot))
        } else {
          // From the hands to the burn a glowing crack runs down the middle of the bed: short straight pieces, broken, forking, yellow only in the blob where a branch leaves. A few cracks of the bed beside it glow as well.
          ember = Math.max(ember, near * step(0.56, 0.64, some) * F.piece * hair, F.vein.level * vein, core)
        }
      }
      if (soot < 0.012 && ember < 0.012) continue
      // When it burns: the furrow is cut as the beam's head passes over it, and the black of the burn spreads from the middle to the rim for the rest of the blast.
      const cut = headAt(e.along) + 0.03 * clamp01((e.pxL + e.inner) / (e.inner + 100)) + 0.008 * fine
      const when = e.pxL < 24 ? cut : Math.max(cut, 0.2 * clamp01(e.along / s.end) + 0.6 * clamp01((e.px + e.inner) / (e.inner + 100)) + 0.12 * fine)
      const at = (j * W + i) * 4
      data[at] = Math.round(255 * Math.min(1, soot))
      data[at + 1] = Math.round(255 * Math.min(1, depth))
      data[at + 2] = Math.round(255 * Math.min(1, ember))
      data[at + 3] = Math.max(1, Math.min(255, Math.round(255 * when)))
    }
  }
}

// How much of a place's scorch shows at a share of the blast: the same law the ground's shader uses.
export function shownAt(when: number, share: number): number {
  return share <= 0 ? 0 : step(when - SCORCH.cut, when + SCORCH.cut, share * 1.12)
}

// The share of the blast, as the ground counts it, at which the beam's head is `along` px down the line.
export const headAt = (along: number): number => SCORCH.cut + (1.12 * Math.max(0, along)) / SCORCH.head

const KEEP = [
  ...PILLARS.map((p) => ({ x0: p.x - ARENA.pillar.foot / 2, y0: p.y - ARENA.pillar.foot / 2, x1: p.x + ARENA.pillar.foot / 2, y1: p.y + ARENA.pillar.foot / 2 })),
  ...PANES.map((p) => paneBox(p)),
  { x0: ARENA.slot.x - ARENA.slot.w / 2, y0: ARENA.slot.y - ARENA.slot.h / 2, x1: ARENA.slot.x + ARENA.slot.w / 2, y1: ARENA.slot.y + ARENA.slot.h / 2 }
]

function free(x: number, y: number): boolean {
  if (x < 6 || y < 6 || x > PAGE.w - 6 || y > PAGE.h - 6) return false
  for (const k of KEEP) if (x > k.x0 - 14 && x < k.x1 + 14 && y > k.y0 - 14 && y < k.y1 + 14) return false
  for (const seam of SEAMS) {
    const p = seam.points
    for (let i = 0; i < p.length - 1; i++) {
      const ax = p[i]!.x, ay = p[i]!.y, ex = p[i + 1]!.x - ax, ey = p[i + 1]!.y - ay
      const u = clamp01(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))
      if (Math.hypot(x - ax - ex * u, y - ay - ey * u) < ARENA.seamHalf + ARENA.chamfer + 9) return false
    }
  }
  return true
}

export interface Chip { x: number; y: number; fx: number; fy: number; size: number; turn: number; when: number }

// The bits of ceramic the blast throws out of the trench: where each comes to lie, where it flew from, and when in the blast it goes. Never on a seam, a foot or the socket.
export function chipsOf(s: Scorch, seed: number, count = SCORCH.chips): Chip[] {
  const out: Chip[] = []
  for (let n = 0; n < count; n++) {
    for (let tryNo = 0; tryNo < 5; tryNo++) {
      const k = n * 8 + tryNo
      const round = rnd(seed, 440 + s.tag, k) < 0.42
      let x: number, y: number, fx: number, fy: number, when: number
      const out2 = rnd(seed, 441 + s.tag, k)
      if (round) {
        const a = rnd(seed, 442 + s.tag, k) * Math.PI * 2
        const r = SCORCH.burn * (1.15 + 1.5 * out2 * out2)
        x = s.bx + Math.cos(a) * r * (1 + (SCORCH.long - 1) * Math.abs(Math.cos(a)))
        y = s.by + Math.sin(a) * r
        fx = s.bx + Math.cos(a) * SCORCH.burn * 0.5
        fy = s.by + Math.sin(a) * SCORCH.burn * 0.5
        when = 0.2 * clamp01(s.at / s.end) + 0.1
      } else {
        const along = (s.at + SCORCH.burn * 0.4) * rnd(seed, 443 + s.tag, k)
        const side = rnd(seed, 444 + s.tag, k) < 0.5 ? -1 : 1
        const across = side * (SCORCH.thin + (SCORCH.half - SCORCH.thin) * clamp01(along / Math.max(1, s.at)) + 26 + 170 * out2 * out2)
        const drift = 60 * (rnd(seed, 445 + s.tag, k) - 0.3)
        x = s.sx + s.ux * (along + drift) - s.uy * across
        y = s.sy + s.uy * (along + drift) + s.ux * across
        fx = s.sx + s.ux * along
        fy = s.sy + s.uy * along
        when = headAt(along)
      }
      if (!free(x, y)) continue
      if (x - s.bx > SCORCH.words.x0 - 12 && x - s.bx < SCORCH.words.x1 + 12 && y - s.by > SCORCH.words.y0 - 12 && y - s.by < SCORCH.words.y1 + 12) continue
      // Nor onto the place the arrow stands or kneels.
      if (Math.hypot(x - LAST.stand.x, y - LAST.stand.y) < 64 || Math.hypot(x - LAST.kneel.x, y - LAST.kneel.y) < 64) continue
      if (edgeAt(s, x, y, seed).px < 6) continue
      const big = rnd(seed, 446 + s.tag, k)
      out.push({ x, y, fx, fy, size: 3.5 + 9 * big * big * big + 3 * big, turn: rnd(seed, 447 + s.tag, k) * Math.PI, when })
      break
    }
  }
  return out
}

// A cold beam over the arena, for as long as it burns: its line in page px and how strong its light is, 0 to 1.
// The ground answers it with cold light that falls off from the line, and every pillar and pane that stands throws a long sharp shadow away from it.
export interface BeamLight { x0: number; y0: number; x1: number; y1: number; strength: number }

// The beam the view shows when nobody drives it: the finishing blast from in front of the arrow to where it leaves the page, up in a twentieth of a second and down over the last fifth of the blast.
export function beamOf(view: BossView): BeamLight | null {
  const f = view.finish
  if (!f) return null
  const s = scorchFrom(f)
  const share = scorchOf(view)?.share ?? 0
  const up = clamp01((view.time - f.firedAt) / 0.05)
  const strength = up * (1 - step(0.8, 1, share)) * (0.6 + 0.4 * clamp01(f.power))
  return strength > 0 ? { x0: s.sx, y0: s.sy, x1: s.ex, y1: s.ey, strength } : null
}

export interface BeamShadow { x: number[]; y: number[]; dark: number; glass: boolean }

// The shadow a standing thing throws away from the beam, as a four-cornered patch on the ground: the two corners at the thing first, then the two far ones. Null for a thing the beam runs through.
export function beamShadow(b: BeamLight, ends: [{ x: number; y: number }, { x: number; y: number }], high: number, glass: boolean): BeamShadow | null {
  const ex = b.x1 - b.x0, ey = b.y1 - b.y0, l2 = ex * ex + ey * ey || 1
  const away = (p: { x: number; y: number }): { dx: number; dy: number; d: number; side: number } => {
    const u = clamp01(((p.x - b.x0) * ex + (p.y - b.y0) * ey) / l2)
    const dx = p.x - b.x0 - ex * u, dy = p.y - b.y0 - ey * u
    const d = Math.hypot(dx, dy)
    return { dx: dx / (d || 1), dy: dy / (d || 1), d, side: Math.sign(-(p.x - b.x0) * ey + (p.y - b.y0) * ex) }
  }
  const a0 = away(ends[0]), a1 = away(ends[1])
  if (a0.d < 34 || a1.d < 34 || a0.side !== a1.side) return null
  // The beam lies low: what stands higher than it throws its shadow far.
  const long = Math.min(1300, high * 5.2)
  return {
    x: [ends[0].x, ends[1].x, ends[1].x + a1.dx * long, ends[0].x + a0.dx * long],
    y: [ends[0].y, ends[1].y, ends[1].y + a1.dy * long, ends[0].y + a0.dy * long],
    dark: (glass ? 0.32 : 0.64) * clamp01(b.strength), glass
  }
}
