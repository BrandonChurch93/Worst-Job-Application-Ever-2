// The ground under the finishing blast (the owner, 10:41 AM MT: "the Kamehameha no longer destroys the ground"; the Builder's order of 10:40 AM MT).
// A furrow as wide as the beam, cut as the beam's head passes: a white-hot bed, plates peeled up along both lips, a bow wave of plates thrown out in front of the hands, chunks thrown off while the beam burns, a burst at each of the boss's five breaks, and what stays after: a cooling bed, black lips, slag, glass and smoke.
// Pure, no three.js. The beam's line, its head and its radius for each frame are the boss helper's (src/boss/film/beam.ts): none of its numbers are copied here.
import { finishBeamAt } from '../../boss/film/beam'
import { BREAKS, CUE } from '../../boss/film/cues'
import { hash01 } from '../../core/random'
import { KEEP, nearKeep } from '../clear'
import { PAGE } from '../layout'
import type { Puff } from './stuff'
import { byFinish, finishPlace, nearArrow } from './arrow'
import { lx, ly, slabOf, type Lump, type Wedge } from './plan'

export const FURROW = {
  // px from one step of the furrow to the next.
  step: 16,
  // The cut begins at the beam's root, where the tube first lies in the floor (the Builder, 10:40 AM MT: after GONE the trench stays, the Submit button at its end).
  // A ramp, not a step (the Builder, 11:26 AM MT): near nothing at the root, this share of the beam's depth at the button (there the arrow walks afterwards), then full depth over `ramp` px past the button, and full to the far wall.
  shallow: 0.3,
  ramp: 200,
  // (The Builder, 11:50 AM MT: a dark, deep channel along the beam's whole line.) The cut begins at this share of the way to the beam's root, the scorch before it at `scorchFrom`; the blast digs `dig` times as deep as the beam's own lower edge.
  start: 0.2, scorchFrom: 0.02, dig: 2.2,
  // Across the cut, as shares of the beam's half width at the floor: the lip at `shoulder`, the wall's foot at `foot`, a break in the wall at `mid`; the bed lies flat between the feet.
  foot: 0.95, mid: 1.12,
  // (The Builder, 12:16 PM MT: inside the arena's kept round of the button the owner's approved picture wins: the arena helper's scorch, nothing deep, nothing of the wreck. Outside it the deep cut; over its last 60 to 80 px the cut grows shallow and ends as the cracks of the scorch, with no step.)
  // No step of the furrow lies in that round; toward it the cut loses its depth over `ramp` px, the last `end` px of them shallow, and its lips close to a point over `nose` px.
  end: 70,
  // The bed: seconds it cools in once the beam is gone, and the share of its heat it keeps (orange at GONE, dark red by PRESS).
  cool: 0.8, kept: 0.08,
  // The char beyond the cut on each side, as a share of its half width; the molten patches on the lips cool in `lipCool` seconds from the cut.
  char: 1.34, soot: 1.9, lipCool: 2.2, lipKept: 0.08,
  // The plates peeled up along both lips, like a ploughed furrow: one every `every` px on each side; how high the raised edge stands, px; how far tipped, radians; how wide and thick; the frames after the head passes at which one comes up; the px from the furrow's start over which they come up to their height.
  plate: { every: 32, high: [40, 120], tip: [0.55, 1.05], wide: [50, 110], thick: [9, 15], late: [0, 5], gap: 6, grow: 64 },
  // The bow wave: plates in front of the hands that lift and fly out to both sides with the beam's head over its first `frames` frames: how many, their size, how far out, how high, the seconds in the air.
  bow: { frames: 12, reach: 280, count: 34, size: [46, 104], out: [150, 420], high: [120, 300], air: [0.5, 0.9] },
  // A chunk thrown off every `every` frames while the beam burns: size, how far out from the lip, how high, seconds in the air. near: the share of them thrown from the first `nearBy` px past the beam's root, where the film's low lens looks.
  // sweep: what of the older wreck lies within this share of the furrow's half width is gone when the head passes.
  chunk: { every: [3, 5], group: 5, size: [18, 60], out: [50, 300], high: [80, 280], air: [0.45, 0.95], near: 0.5, nearBy: 260 },
  // The wake (the Builder, 11:26 AM MT: along both sides slabs lift, tip and are thrown up and outward as the head passes): a slab from each lip at each step, the frame the head passes it or up to `late` frames after; the share of places that throw none.
  wake: { size: [38, 92], out: [50, 250], high: [90, 250], air: [0.5, 1.0], late: 3, skip: 0.2 },
  // Dust thrown out from the lips while the beam burns: one puff every `dustEvery` frames.
  dustEvery: 5, dustSize: [60, 120],
  // A burst along the furrow at each of the boss's breaks: how many pieces, their size, how far, how high; the dust.
  burst: { pieces: 16, size: [16, 56], out: [70, 340], high: [90, 300], air: [0.5, 0.95], dust: 5, dustSize: [70, 120] },
  // What stays: smoke along it after the beam is gone (one every `smoke` px), glass on the lips (one every `glass` px, its length), slag on the lips (one every `slag` px, its size).
  smoke: 130, smokeSize: [22, 40], smokeHigh: [170, 300], glass: 170, pane: [38, 66], slag: 26, lump: [12, 38],
  // Nothing thrown comes to rest within this many px of the line the arrow walks from its stand to the button.
  lane: 84,
  // The molten shoulder: the cut's lip lies at this share of the beam's half width, so its glowing slope shows on both sides of the beam. wob: how far the lip wanders, as a share. nose: px over which the cut widens from a point at the beam's root.
  shoulder: 1.3, wob: 0.13, nose: 90,
  sweep: 2.1
} as const

const span = (r: readonly number[], u: number): number => r[0]! + (r[1]! - r[0]!) * u
const h = (a: number, b: number): number => hash01(a, b, 520)

// One step of the furrow: how far from the hands it lies (px along the beam as it was when the head passed), its middle and the unit across it (arena frame), its half width, its depth, and the film frame the head passes it.
// k: the share of its depth the cut has here; open: the share of its width.
export interface Rut { d: number; x: number; y: number; nx: number; ny: number; tx: number; ty: number; half: number; deep: number; born: number; k: number; open: number }

let ruts: Rut[] | null = null
let scorched: Rut[] | null = null
// The last frame the beam stands at its full strength: from the frame after it the ground cools.
export const beamEnd = (): number => { let f = CUE.GONE; while (f > CUE.FIRE && !finishBeamAt(f)) f--; return f }

function lay(): void {
  ruts = []
  scorched = []
  const first = finishBeamAt(CUE.FIRE + 12) ?? finishBeamAt(CUE.FIRE)
  if (!first) return
  const end = beamEnd()
  const from = first.root * FURROW.start, hit = first.hit
  // (The scorch begins half way down the root: there the tube is not in the floor yet, but its heat is.)
  for (let d = first.root * FURROW.scorchFrom; d < 2600; d += FURROW.step) {
    // The frame the head's front passes this step.
    let born = -1
    for (let f = CUE.FIRE; f <= end; f++) { const b = finishBeamAt(f); if (b && b.head >= d) { born = f; break } }
    if (born < 0) break
    const b0 = finishBeamAt(born)!
    const ux = Math.cos(b0.aim), uy = Math.sin(b0.aim)
    const px0 = b0.x + ux * d, py0 = b0.y + uy * d
    // The beam turns a little while it burns: the furrow is as wide as all it swept here.
    let lo = 0, hi = 0, half = 0, deep = 0
    for (let f = born; f <= end; f += 6) {
      const b = finishBeamAt(f)
      if (!b) continue
      const o = (b.x + Math.cos(b.aim) * d - px0) * -uy + (b.y + Math.sin(b.aim) * d - py0) * ux
      lo = Math.min(lo, o); hi = Math.max(hi, o); half = Math.max(half, b.half); deep = Math.max(deep, b.under)
    }
    const mid = (lo + hi) / 2
    const px = px0 - uy * mid, py = py0 + ux * mid
    if (px < -40 || px > PAGE.w + 40 || py < -40 || py > PAGE.h + 40) break
    // Arena frame: y up. Along the beam (tx, ty), across it (nx, ny).
    const r: Rut = { d, x: lx(px), y: ly(py), tx: ux, ty: -uy, nx: uy, ny: ux, half: half + (hi - lo) / 2, deep: deep * FURROW.dig, born, k: 1, open: 1 }
    if (d < from) { scorched.push(r); continue }
    // px outside the arena's kept round of the button, along the line.
    const off = Math.abs(d - hit) - KEEP.clear
    if (off <= 0) continue
    const smooth = (t: number): number => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u) }
    if (d < hit) {
      // Before the button, where the arrow walks afterwards: a shallow scoop, a point at both ends.
      const into = d - from + FURROW.step * 0.5
      r.k = FURROW.shallow * smooth(into / FURROW.end) * smooth(off / FURROW.end)
      r.open = Math.sqrt(Math.min(1, into / FURROW.nose)) * Math.sqrt(Math.min(1, off / FURROW.nose))
    } else {
      // Past the button: full depth `ramp` px from the round, and full to the far wall.
      r.k = smooth(off / FURROW.ramp)
      r.open = Math.sqrt(Math.min(1, off / FURROW.nose))
    }
    ruts.push(r)
  }
}
// Do two steps of the furrow follow each other without a gap? (The button's round lies between its two stretches.)
export const joined = (a: Rut, b: Rut): boolean => Math.abs(b.d - a.d) < FURROW.step * 1.5
// The stretch past the button's round: there the cut is deep, and there its bursts, smoke, slag and glass are (none where the arrow walks).
export const furrowFar = (): readonly Rut[] => { const line = furrow(); let i = 1; while (i < line.length && joined(line[i - 1]!, line[i]!)) i++; return i < line.length ? line.slice(i) : line }
// The furrow's steps, from the beam's root through the button to the edge of the page; and the steps before it, under the beam where it has not come down to the floor yet: scorched and not cut.
export const furrow = (): readonly Rut[] => { if (!ruts) lay(); return ruts! }
export const furrowScorch = (): readonly Rut[] => { if (!scorched) lay(); return scorched! }

// The line the arrow walks after the blast: from its stand to the button. Nothing thrown rests on it.
function onLane(px: number, py: number, half: number): boolean {
  const b = finishBeamAt(CUE.FIRE + 12)
  if (!b) return false
  const a = finishPlace(), bx = b.x + Math.cos(b.aim) * b.hit, by = b.y + Math.sin(b.aim) * b.hit
  const vx = bx - a.x, vy = by - a.y, t = Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / (vx * vx + vy * vy)))
  return Math.hypot(px - a.x - vx * t, py - a.y - vy * t) < FURROW.lane + half
}
// The frame the beam's head passes over a place (arena frame), if the place lies in its way; else Infinity. What of the older wreck lies there is gone from that frame.
export function sweptAt(x: number, y: number): number {
  let best: Rut | null = null, least = Infinity
  for (const s of [...furrowScorch(), ...furrow()]) { const a = Math.abs((x - s.x) * s.tx + (y - s.y) * s.ty); if (a < least) { least = a; best = s } }
  if (!best || least > FURROW.step) return Infinity
  return Math.abs((x - best.x) * best.nx + (y - best.y) * best.ny) < best.half * FURROW.sweep ? best.born : Infinity
}
// The button's ground (the Builder, 12:02 PM MT: nothing may lie on the button or on its word from DOWN to the press, whoever owns it).
// The film frame from which a thing of this half size resting at (x, y) (arena frame) is gone: the boss's fall, if it lies within the arena's kept round of the button or on the arrow's way to it; else Infinity.
export function clearedAt(x: number, y: number, half: number): number {
  const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
  if (Math.hypot(px - KEEP.button.x, py - KEEP.button.y) < KEEP.clear + half) return CUE.FALL
  return onLane(px, py, half) ? CUE.FALL : Infinity
}
// May a thing of this half size rest at this place of the page from `born` on?
export function furrowFree(px: number, py: number, born: number, half: number): boolean {
  if (px < half + 6 || px > PAGE.w - half - 6 || py < half + 6 || py > PAGE.h - half - 6) return false
  if (slabOf(px, py) < 0) return false
  if (nearArrow(px, py, born, half) || byFinish(px, py, half) || onLane(px, py, half)) return false
  return nearKeep(px, py).d >= KEEP.clear + half
}

// How far out the lip lies at step n on one side, as a share of the shoulder: a point where the cut begins and where it meets the button's round, wandering between.
export const lipAt = (n: number, side: number): number => (furrow()[n]?.open ?? 0) * (1 + FURROW.wob * Math.sin(n * 0.83 + side * 1.7) * Math.sin(n * 0.29 + side) + 0.3 * FURROW.wob * Math.sin(n * 1.27 + side * 3))
// The plates peeled up along both lips: each hinged on the floor outside the lip, its raised edge over the lip.
export function furrowPlates(): Wedge[] {
  const P = FURROW.plate, out: Wedge[] = []
  const line = furrow()
  const each = Math.max(1, Math.round(P.every / FURROW.step))
  line.forEach((s, i) => {
    for (const side of [-1, 1]) {
      if ((i + (side > 0 ? each >> 1 : 0)) % each !== 0) continue
      const id = i * 2 + (side > 0 ? 1 : 0)
      if (h(id, 1) < 0.06 || s.open < 0.85) continue
      const tip = span(P.tip, h(id, 2)), high = span(P.high, h(id, 3)) * Math.min(1, s.open * s.open * (0.3 + 0.7 * s.k))
      const long = Math.max(24, high / Math.sin(tip)), wide = span(P.wide, h(id, 4)), thick = span(P.thick, h(id, 5))
      const ox = side * s.nx, oy = side * s.ny
      const lip = s.half * FURROW.shoulder * lipAt(i, side) + P.gap
      const far = lip + long * Math.cos(tip)
      const x = s.x + ox * far + s.tx * 10 * (h(id, 6) - 0.5), y = s.y + oy * far + s.ty * 10 * (h(id, 6) - 0.5)
      const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
      // The raised edge must find free ground under the whole plate.
      if (!furrowFree(px, py, s.born, 8) || !furrowFree(s.x + ox * lip + PAGE.w / 2, PAGE.h / 2 - (s.y + oy * lip), s.born, 8)) continue
      const slab = slabOf(px, py)
      out.push({ hole: -1, x, y, out: Math.atan2(oy, ox), long, wide, thick, tip, turn: 0.5 * (h(id, 7) - 0.5), shade: 0.7 + 0.3 * h(id, 8), slab, from: s.born + Math.round(span(P.late, h(id, 9))), life: [s.born, (beamEnd() - s.born) / 60 + FURROW.lipCool, 1, FURROW.lipKept], seed: 900 + id })
    }
  })
  return out
}

function thrown(seed: number, from: { x: number; y: number }, s: Rut, side: number, born: number, size: number, far: number, high: number, air: number, flat: number, pale: number, swap = true): Lump | null {
  for (let k = 0; k < 6; k++) {
    const along = (h(seed, 20 + k) - 0.3) * 120
    const x = s.x + side * s.nx * (s.half + far * (1 + 0.3 * k)) + s.tx * along, y = s.y + side * s.ny * (s.half + far * (1 + 0.3 * k)) + s.ty * along
    const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
    if (!furrowFree(px, py, born, size / 2)) { if (swap) side = -side; continue }
    return { hole: -1, born, x0: from.x, y0: from.y, x, y, size, flat, air, high, spin: 3 + 9 * h(seed, 31), turn: 6.283 * h(seed, 32), pale, slab: slabOf(px, py) }
  }
  return null
}

// The bow wave: plates in front of the hands lift and fly out to both sides, each as the head reaches it.
export function furrowBow(): Lump[] {
  const B = FURROW.bow, out: Lump[] = []
  // (Nothing is thrown before the button: there the arrow stands, and the film's low lens looks at it. The bow wave breaks out where the cut opens past the button's round.)
  const far = furrowFar()
  const all = far.filter((s) => s.born <= far[0]!.born + B.frames && s.d < far[0]!.d + B.reach && s.open > 0.5)
  if (!all.length) return out
  for (let j = 0; j < B.count; j++) {
    const s = all[Math.min(all.length - 1, Math.floor((j / B.count) * all.length))]!
    const side = j % 2 ? 1 : -1
    const l = thrown(1000 + j, { x: s.x + side * s.nx * s.half * 0.6, y: s.y + side * s.ny * s.half * 0.6 }, s, side, s.born, span(B.size, h(j, 40)), span(B.out, h(j, 41)), span(B.high, h(j, 42)), span(B.air, h(j, 43)), 0.22 + 0.16 * h(j, 44), 0.55 + 0.45 * h(j, 45))
    if (l) out.push(l)
  }
  return out
}

// The wake: a slab thrown up and out from each lip as the head passes.
export function furrowWake(): Lump[] {
  const W = FURROW.wake, out: Lump[] = []
  furrow().forEach((s, i) => {
    for (const side of [-1, 1]) {
      const id = 5000 + i * 2 + (side > 0 ? 1 : 0)
      if (h(id, 90) < W.skip || s.d < furrowFar()[0]!.d || s.open < 0.6) continue
      const lip = s.half * FURROW.shoulder * lipAt(i, side)
      const l = thrown(id, { x: s.x + side * s.nx * lip, y: s.y + side * s.ny * lip }, s, side, s.born + Math.round(W.late * h(id, 91)), span(W.size, h(id, 92)), s.half * (FURROW.shoulder - 1) + span(W.out, h(id, 93) ** 1.5), span(W.high, h(id, 94)), span(W.air, h(id, 95)), 0.2 + 0.18 * h(id, 96), 0.45 + 0.55 * h(id, 97), false)
      if (l) out.push(l)
    }
  })
  return out
}

// The chunks thrown off while the beam burns, a few every few frames, from steps the head has passed.
export function furrowChunks(): Lump[] {
  const C = FURROW.chunk, out: Lump[] = []
  const line = furrow()
  if (!line.length) return out
  const end = beamEnd()
  let f = CUE.FIRE + FURROW.bow.frames, j = 0
  while (f <= end) {
    const far = furrowFar().filter((s) => s.born <= f && s.open > 0.6)
    const all = h(j, 59) < C.near ? far.filter((s) => s.d < furrowFar()[0]!.d + C.nearBy) : far
    const cut = all.length ? all : far
    for (let g = 0; g < (cut.length ? C.group : 0); g++) {
      const s = cut[Math.floor(h(j * 7 + g, 50) * cut.length)]!
      const side = h(j * 7 + g, 51) < 0.5 ? -1 : 1
      const l = thrown(2000 + j * 7 + g, { x: s.x + side * s.nx * s.half, y: s.y + side * s.ny * s.half }, s, side, f, span(C.size, h(j, 52) ** 1.4), span(C.out, h(j, 53)), span(C.high, h(j, 54)), span(C.air, h(j, 55)), 0.45 + 0.5 * h(j, 56), 0.2 + 0.8 * h(j, 57))
      if (l) out.push(l)
    }
    f += Math.round(span(C.every, h(j, 58)))
    j++
  }
  return out
}

// Where along the furrow each of the boss's breaks bursts: spread from its start outward.
export function furrowBursts(): { frame: number; at: Rut }[] {
  const line = furrowFar()
  if (!line.length) return []
  return BREAKS.map((frame, i) => ({ frame, at: line[Math.min(line.length - 1, Math.floor(((i + 0.5 + 0.5 * (h(i, 60) - 0.5)) / BREAKS.length) * line.length * 0.8))]! }))
}
export function furrowBurstLumps(): Lump[] {
  const B = FURROW.burst, out: Lump[] = []
  furrowBursts().forEach((b, i) => {
    for (let j = 0; j < B.pieces; j++) {
      const id = 3000 + i * 40 + j, side = j % 2 ? 1 : -1
      const l = thrown(id, { x: b.at.x, y: b.at.y }, b.at, side, b.frame, span(B.size, h(id, 61) ** 1.3), span(B.out, h(id, 62)), span(B.high, h(id, 63)), span(B.air, h(id, 64)), 0.4 + 0.5 * h(id, 65), 0.2 + 0.8 * h(id, 66))
      if (l) out.push(l)
    }
  })
  return out
}

// Dust at each burst, and the smoke that stands along the furrow once the beam is gone.
export function furrowPuffs(): { slab: number; puff: Puff }[] {
  const out: { slab: number; puff: Puff }[] = []
  const B = FURROW.burst
  const add = (p: Puff): void => { const slab = slabOf(p.x + PAGE.w / 2, PAGE.h / 2 - p.y); if (slab >= 0) out.push({ slab, puff: p }) }
  furrowBursts().forEach((b, i) => {
    for (let j = 0; j < B.dust; j++) {
      const a = 6.283 * ((j + h(i * 9 + j, 70)) / B.dust)
      add({ x: b.at.x, y: b.at.y, z: 10, size: span(B.dustSize, h(i * 9 + j, 71)), born: b.frame, smoke: false, seed: h(i * 9 + j, 72), far: 80 + 90 * h(i * 9 + j, 73), wx: Math.cos(a), wy: Math.sin(a) })
    }
  })
  const end = beamEnd()
  const line = furrow()
  // Dust from the lips while the beam burns.
  for (let f = CUE.FIRE + 4, j = 0; f <= end; f += FURROW.dustEvery, j++) {
    const cut = furrowFar().filter((s) => s.born <= f && s.open > 0.6)
    if (!cut.length) continue
    const s = cut[Math.floor(h(j, 110) * cut.length)]!, side = j % 2 ? 1 : -1
    add({ x: s.x + side * s.nx * s.half * FURROW.shoulder, y: s.y + side * s.ny * s.half * FURROW.shoulder, z: 8, size: span(FURROW.dustSize, h(j, 111)), born: f, smoke: false, seed: h(j, 112), far: 70 + 110 * h(j, 113), wx: side * s.nx, wy: side * s.ny })
  }
  const each = Math.max(1, Math.round(FURROW.smoke / FURROW.step))
  furrowFar().forEach((s, i) => {
    if (s.k < 1) return
    if (i % each !== each >> 1) return
    const side = h(i, 74) - 0.5
    add({ x: s.x + s.nx * s.half * side, y: s.y + s.ny * s.half * side, z: -s.deep * 0.3, size: span(FURROW.smokeSize, h(i, 75)), born: end + 4 + Math.round(30 * h(i, 76)), smoke: true, seed: h(i, 77), far: span(FURROW.smokeHigh, h(i, 78)), wx: 24 * (h(i, 79) - 0.5), wy: 24 * (h(i, 80) - 0.5) })
  })
  return out
}

// What stays on the lips: lumps of slag, and large pieces of glass.
export function furrowSlag(): Lump[] {
  const out: Lump[] = []
  const line = furrow()
  const each = Math.max(1, Math.round(FURROW.slag / FURROW.step))
  line.forEach((s, i) => {
    if (i % each !== 1 || s.open < 0.9 || s.k <= FURROW.shallow) return
    const side = h(i, 81) < 0.5 ? -1 : 1, size = span(FURROW.lump, h(i, 82) ** 1.6)
    const far = s.half * (FURROW.shoulder * lipAt(i, side) + 0.04 + 0.34 * h(i, 83))
    const x = s.x + side * s.nx * far, y = s.y + side * s.ny * far
    if (!furrowFree(x + PAGE.w / 2, PAGE.h / 2 - y, s.born, size / 2)) return
    out.push({ hole: -1, born: s.born + 2, x0: s.x, y0: s.y, x, y, size, flat: 0.45 + 0.5 * h(i, 84), air: 0.2, high: 20, spin: 3, turn: 6.283 * h(i, 85), pale: h(i, 186) < 0.45 ? 0 : 0.3 + 0.7 * h(i, 187), slab: slabOf(x + PAGE.w / 2, PAGE.h / 2 - y) })
  })
  return out
}
export function furrowGlass(): Lump[] {
  const out: Lump[] = []
  const line = furrow()
  const each = Math.max(1, Math.round(FURROW.glass / FURROW.step))
  line.forEach((s, i) => {
    if (i % each !== each >> 1 || s.open < 0.9 || s.k <= FURROW.shallow) return
    const side = h(i, 86) < 0.5 ? -1 : 1, size = span(FURROW.pane, h(i, 87))
    const far = s.half * (FURROW.shoulder * lipAt(i, side) + 0.2 + 0.5 * h(i, 88)) + size / 2
    const x = s.x + side * s.nx * far, y = s.y + side * s.ny * far
    if (!furrowFree(x + PAGE.w / 2, PAGE.h / 2 - y, s.born, size / 2)) return
    out.push({ hole: -1, born: beamEnd(), x0: s.x, y0: s.y, x, y, size, flat: 0.62 + 0.3 * h(i, 89), air: 0, high: 0, spin: 0, turn: 6.283 * h(i, 90), pale: 1, slab: slabOf(x + PAGE.w / 2, PAGE.h / 2 - y), glass: true })
  })
  return out
}
