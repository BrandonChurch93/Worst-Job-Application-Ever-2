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
  // Up to this far past the middle of the button it is shallow, this share of the beam's depth: there the arrow walks to the button afterwards. Past it the furrow comes down to its full depth.
  past: 96, shallow: 0.3,
  // Over this many px from its start the furrow comes down to its full depth, and its plates come up to their full height.
  ramp: 150,
  // The bed: seconds it cools in once the beam is gone, and the share of its heat it keeps (orange at GONE, dark red by PRESS).
  cool: 2.4, kept: 0.1,
  // The char beyond the cut on each side, as a share of its half width; the molten patches on the lips cool in `lipCool` seconds from the cut.
  char: 1.34, soot: 1.9, lipCool: 9, lipKept: 0.16,
  // The plates peeled up along both lips, like a ploughed furrow: one every `every` px on each side; how high the raised edge stands, px; how far tipped, radians; how wide and thick; the frames after the head passes at which one comes up; the px from the furrow's start over which they come up to their height.
  plate: { every: 46, high: [40, 120], tip: [0.55, 1.05], wide: [44, 96], thick: [9, 15], late: [0, 5], gap: 6, grow: 64 },
  // The bow wave: plates in front of the hands that lift and fly out to both sides with the beam's head over its first `frames` frames: how many, their size, how far out, how high, the seconds in the air.
  bow: { frames: 12, count: 34, size: [46, 104], out: [150, 420], high: [120, 300], air: [0.5, 0.9] },
  // A chunk thrown off every `every` frames while the beam burns: size, how far out from the lip, how high, seconds in the air. near: the share of them thrown from the first `nearBy` px past the beam's root, where the film's low lens looks.
  // sweep: what of the older wreck lies within this share of the furrow's half width is gone when the head passes.
  chunk: { every: [3, 5], size: [16, 46], out: [50, 300], high: [80, 280], air: [0.45, 0.95], near: 0.5, nearBy: 260 },
  // A burst along the furrow at each of the boss's breaks: how many pieces, their size, how far, how high; the dust.
  burst: { pieces: 16, size: [16, 56], out: [70, 340], high: [90, 300], air: [0.5, 0.95], dust: 5, dustSize: [70, 120] },
  // What stays: smoke along it after the beam is gone (one every `smoke` px), glass on the lips (one every `glass` px, its length), slag on the lips (one every `slag` px, its size).
  smoke: 120, smokeSize: [54, 90], smokeHigh: [150, 260], glass: 170, pane: [38, 66], slag: 58, lump: [10, 22],
  // Nothing thrown comes to rest within this many px of the line the arrow walks from its stand to the button.
  lane: 84,
  // The molten shoulder: the cut's lip lies at this share of the beam's half width, so its glowing slope shows on both sides of the beam. wob: how far the lip wanders, as a share. nose: px over which the cut widens from a point at the beam's root.
  shoulder: 1.42, wob: 0.13, nose: 90,
  sweep: 1.6
} as const

const span = (r: readonly number[], u: number): number => r[0]! + (r[1]! - r[0]!) * u
const h = (a: number, b: number): number => hash01(a, b, 520)

// One step of the furrow: how far from the hands it lies (px along the beam as it was when the head passed), its middle and the unit across it (arena frame), its half width, its depth, and the film frame the head passes it.
export interface Rut { d: number; x: number; y: number; nx: number; ny: number; tx: number; ty: number; half: number; deep: number; born: number; k: number }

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
  const from = first.root, deepFrom = first.hit + FURROW.past
  // (The scorch begins half way down the root: there the tube is not in the floor yet, but its heat is.)
  for (let d = Math.min(first.root * 0.5, from); d < 2600; d += FURROW.step) {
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
    const r: Rut = { d, x: lx(px), y: ly(py), tx: ux, ty: -uy, nx: uy, ny: ux, half: half + (hi - lo) / 2, deep, born, k: 1 }
    if (d < from) { scorched.push(r); continue }
    r.k = Math.min(1, (d - from + FURROW.step) / FURROW.ramp) * (FURROW.shallow + (1 - FURROW.shallow) * Math.min(1, Math.max(0, (d - deepFrom) / FURROW.ramp)))
    ruts.push(r)
  }
}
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
// May a thing of this half size rest at this place of the page from `born` on?
export function furrowFree(px: number, py: number, born: number, half: number): boolean {
  if (px < half + 6 || px > PAGE.w - half - 6 || py < half + 6 || py > PAGE.h - half - 6) return false
  if (slabOf(px, py) < 0) return false
  if (nearArrow(px, py, born, half) || byFinish(px, py, half) || onLane(px, py, half)) return false
  return nearKeep(px, py).d >= KEEP.clear + half
}

// How far out the lip lies at step n on one side, as a share of the shoulder: a point at the root, wandering after it.
export const lipAt = (n: number, side: number): number => Math.min(1, Math.sqrt(((n + 0.5) * FURROW.step) / FURROW.nose)) * (1 + FURROW.wob * Math.sin(n * 0.83 + side * 1.7) * Math.sin(n * 0.29 + side) + 0.45 * FURROW.wob * Math.sin(n * 2.1 + side * 3))
// The plates peeled up along both lips: each hinged on the floor outside the lip, its raised edge over the lip.
export function furrowPlates(): Wedge[] {
  const P = FURROW.plate, out: Wedge[] = []
  const line = furrow()
  const each = Math.max(1, Math.round(P.every / FURROW.step))
  line.forEach((s, i) => {
    for (const side of [-1, 1]) {
      if ((i + (side > 0 ? each >> 1 : 0)) % each !== 0) continue
      const id = i * 2 + (side > 0 ? 1 : 0)
      if (h(id, 1) < 0.14) continue
      const tip = span(P.tip, h(id, 2)), high = span(P.high, h(id, 3)) * Math.min(1, (s.d - line[0]!.d + FURROW.step) / P.grow)
      const long = Math.max(24, high / Math.sin(tip)), wide = span(P.wide, h(id, 4)), thick = span(P.thick, h(id, 5))
      const ox = side * s.nx, oy = side * s.ny
      const lip = s.half * FURROW.shoulder * lipAt(i, side) + P.gap
      const far = lip + long * Math.cos(tip)
      const x = s.x + ox * far + s.tx * 10 * (h(id, 6) - 0.5), y = s.y + oy * far + s.ty * 10 * (h(id, 6) - 0.5)
      const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
      // The raised edge must find free ground under the whole plate.
      if (!furrowFree(px, py, s.born, 8) || !furrowFree(s.x + ox * lip + PAGE.w / 2, PAGE.h / 2 - (s.y + oy * lip), s.born, 8)) continue
      const slab = slabOf(px, py)
      out.push({ hole: -1, x, y, out: Math.atan2(oy, ox), long, wide, thick, tip, turn: 0.5 * (h(id, 7) - 0.5), shade: 0.7 + 0.3 * h(id, 8), slab, from: s.born + Math.round(span(P.late, h(id, 9))), life: [s.born, FURROW.lipCool, 1, FURROW.lipKept], seed: 900 + id })
    }
  })
  return out
}

function thrown(seed: number, from: { x: number; y: number }, s: Rut, side: number, born: number, size: number, far: number, high: number, air: number, flat: number, pale: number): Lump | null {
  for (let k = 0; k < 6; k++) {
    const along = (h(seed, 20 + k) - 0.3) * 120
    const x = s.x + side * s.nx * (s.half + far * (1 + 0.3 * k)) + s.tx * along, y = s.y + side * s.ny * (s.half + far * (1 + 0.3 * k)) + s.ty * along
    const px = x + PAGE.w / 2, py = PAGE.h / 2 - y
    if (!furrowFree(px, py, born, size / 2)) { side = -side; continue }
    return { hole: -1, born, x0: from.x, y0: from.y, x, y, size, flat, air, high, spin: 3 + 9 * h(seed, 31), turn: 6.283 * h(seed, 32), pale, slab: slabOf(px, py) }
  }
  return null
}

// The bow wave: plates in front of the hands lift and fly out to both sides, each as the head reaches it.
export function furrowBow(): Lump[] {
  const B = FURROW.bow, out: Lump[] = []
  const all = [...furrowScorch(), ...furrow()].filter((s) => s.born <= CUE.FIRE + B.frames)
  if (!all.length) return out
  for (let j = 0; j < B.count; j++) {
    const s = all[Math.min(all.length - 1, Math.floor((j / B.count) * all.length))]!
    const side = j % 2 ? 1 : -1
    const l = thrown(1000 + j, { x: s.x + side * s.nx * s.half * 0.6, y: s.y + side * s.ny * s.half * 0.6 }, s, side, s.born, span(B.size, h(j, 40)), span(B.out, h(j, 41)), span(B.high, h(j, 42)), span(B.air, h(j, 43)), 0.22 + 0.16 * h(j, 44), 0.55 + 0.45 * h(j, 45))
    if (l) out.push(l)
  }
  return out
}

// The chunks thrown off while the beam burns, one every few frames, from a step the head has passed.
export function furrowChunks(): Lump[] {
  const C = FURROW.chunk, out: Lump[] = []
  const line = furrow()
  if (!line.length) return out
  const end = beamEnd()
  let f = CUE.FIRE + FURROW.bow.frames, j = 0
  while (f <= end) {
    const all = h(j, 59) < C.near ? [...furrowScorch(), ...line].filter((s) => s.born <= f && s.d < furrowScorch()[0]!.d * 2 + C.nearBy) : line.filter((s) => s.born <= f)
    const cut = all.length ? all : line.filter((s) => s.born <= f)
    if (cut.length) {
      const s = cut[Math.floor(h(j, 50) * cut.length)]!
      const side = h(j, 51) < 0.5 ? -1 : 1
      const l = thrown(2000 + j, { x: s.x + side * s.nx * s.half, y: s.y + side * s.ny * s.half }, s, side, f, span(C.size, h(j, 52) ** 1.4), span(C.out, h(j, 53)), span(C.high, h(j, 54)), span(C.air, h(j, 55)), 0.45 + 0.5 * h(j, 56), 0.2 + 0.8 * h(j, 57))
      if (l) out.push(l)
    }
    f += Math.round(span(C.every, h(j, 58)))
    j++
  }
  return out
}

// Where along the furrow each of the boss's breaks bursts: spread from its start outward.
export function furrowBursts(): { frame: number; at: Rut }[] {
  const line = furrow()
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
  const each = Math.max(1, Math.round(FURROW.smoke / FURROW.step))
  line.forEach((s, i) => {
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
    if (i % each !== 1) return
    const side = h(i, 81) < 0.5 ? -1 : 1, size = span(FURROW.lump, h(i, 82))
    const far = s.half * (FURROW.shoulder + 0.04 + 0.24 * h(i, 83))
    const x = s.x + side * s.nx * far, y = s.y + side * s.ny * far
    if (!furrowFree(x + PAGE.w / 2, PAGE.h / 2 - y, s.born, size / 2)) return
    out.push({ hole: -1, born: s.born + 2, x0: s.x, y0: s.y, x, y, size, flat: 0.6 + 0.35 * h(i, 84), air: 0.2, high: 20, spin: 3, turn: 6.283 * h(i, 85), pale: 0, slab: slabOf(x + PAGE.w / 2, PAGE.h / 2 - y) })
  })
  return out
}
export function furrowGlass(): Lump[] {
  const out: Lump[] = []
  const line = furrow()
  const each = Math.max(1, Math.round(FURROW.glass / FURROW.step))
  line.forEach((s, i) => {
    if (i % each !== each >> 1) return
    const side = h(i, 86) < 0.5 ? -1 : 1, size = span(FURROW.pane, h(i, 87))
    const far = s.half * (FURROW.shoulder + 0.2 + 0.5 * h(i, 88)) + size / 2
    const x = s.x + side * s.nx * far, y = s.y + side * s.ny * far
    if (!furrowFree(x + PAGE.w / 2, PAGE.h / 2 - y, s.born, size / 2)) return
    out.push({ hole: -1, born: beamEnd(), x0: s.x, y0: s.y, x, y, size, flat: 0.62 + 0.3 * h(i, 89), air: 0, high: 0, spin: 0, turn: 6.283 * h(i, 90), pale: 1, slab: slabOf(x + PAGE.w / 2, PAGE.h / 2 - y), glass: true })
  })
  return out
}
