import { describe, expect, it } from 'vitest'
import plan from '../src/scenes/pinball/take-plan.json'
import plan5 from '../src/scenes/pinball/take-plan-span5-pipe.json'
import planSave from '../src/scenes/pinball/take-plan-span5-save.json'
import * as L from '../src/table/layout'
import { frameOf, take } from '../src/scenes/pinball/kit/path'
import { makeSim } from '../pipeline/change002/pinball-sim.mjs'
import { span5 } from '../pipeline/change002/pinball-take-span5.mjs'

// The pipe (take-plan-span5-pipe.json: the save's plan, the bend's blow three quarters round the bend, the frames more found by the word even; ruling
// T129 u, unit 3), reckoned here by the span's own module from a stand-in click3 on the Street; and, once the take holds it, the same laws read
// from the take.
type V = number[]
const fps = plan.fps.v
const g = plan.slope.v
const full = plan.full.v
const deg = 180 / Math.PI
const sub = (a: V, b: V): V => [a[0]! - b[0]!, a[1]! - b[1]!]
const len = (a: V): number => Math.hypot(a[0]!, a[1]!)
const unit = (a: V): V => [a[0]! / len(a), a[1]! / len(a)]
const dot = (a: V, b: V): number => a[0]! * b[0]! + a[1]! * b[1]!
const root1 = (f: (x: number) => number, lo: number, hi: number): number => {
  let a = f(lo)
  for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; const m = f(mid); if ((a < 0) === (m < 0)) { lo = mid; a = m } else hi = mid }
  return (lo + hi) / 2
}
const roll = (a: V, b: V, speed: number) => {
  const d = sub(b, a)
  let T = len(d) / speed
  for (let i = 0; i < 20; i++) T *= len([d[0]! / T, d[1]! / T - 0.5 * g * T]) / speed
  const v0 = [d[0]! / T, d[1]! / T - 0.5 * g * T]
  return { T, v0, v1: [v0[0]!, v0[1]! + g * T] }
}
interface Piece { t: number; a: number[] }
interface Leg { t: number; k: string; st: string; id?: string; p?: V; v?: V; acc?: V; z?: number; c?: V; r?: number; th?: { t: number; a: number[] }[] }
const S = makeSim(L, g, 0.5, fps, () => L.FLIP.rest)
const reckon = (t0: number, file = 'take-plan-span5-pipe.json') => {
  const legs: Leg[] = []
  const names: { name: string; t: number; kind: string; id?: string }[] = []
  const causes: { name: string; t0: number; t1: number }[] = []
  const stops: [number, number][] = []
  const P = Object.fromEntries(Object.entries(plan).map(([k, v]) => [k, (v as { v: unknown }).v]))
  const H = {
    L, S, P, g, fps, R: 0.5, legs, causes, notes: [] as unknown[],
    name: (n: string, t: number, kind: string, id?: string) => names.push({ name: n, t, kind, ...(id ? { id } : {}) }),
    roll, frame: (t: number) => Math.ceil(t * fps - 1e-6), add: (a: V, b: V, k = 1): V => [a[0]! + b[0]! * k, a[1]! + b[1]! * k], sub, len, unit,
    angle: (a: V, b: V) => Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * deg, root1, f3: (v: number) => Math.round(v * 1000) / 1000,
    stop: (t: number, n: number) => stops.push([t, n]),
  }
  const out = span5(H, { t: t0, p: [12, 45.25] }, file) as unknown as { tEnd: number; slung: { back: { save?: { track: Piece[]; flipper: { id: string; index: number }; end: { tDead: number; near: number } } } } }
  const when = (n: string): number => names.find((x) => x.name === n)!.t
  return { legs, names, causes, stops, out, when }
}

// the drawn points of the last bend, as the span and the page lay them
const bare = L.railOf(plan5.pipeRail.v)!.points as number[][]
const iR = plan5.pipeBend.v
const d3 = (a: number[], b: number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)
const mix3 = (a: number[], b: number[], k: number): number[] => [0, 1, 2].map((i) => a[i]! + (b[i]! - a[i]!) * k)
const pR = [bare[iR]![0]!, bare[iR]![1]!, plan5.tubeFloor.v]
const pB = [bare[iR + 1]![0]!, bare[iR + 1]![1]!, plan5.tubeFloor.v]
const pO = bare[iR + 2]!
const round = Math.min(plan5.tubeBend.v, d3(pR, pB) * 0.45, d3(pB, pO) * 0.45)
const c0 = mix3(pB, pR, round / d3(pR, pB))
const c1 = mix3(pB, pO, round / d3(pB, pO))
const bendPoint = (k: number): V => { const u = k / plan5.tubeChords.v; return [0, 1].map((i) => c0[i]! * (1 - u) * (1 - u) + pB[i]! * 2 * u * (1 - u) + c1[i]! * u * u) }
const frame = (t: number): number => Math.ceil(t * fps - 1e-6)
const pipeLegs = (r: ReturnType<typeof reckon>): Leg[] => r.legs.filter((x) => x.st === 'pipe')
const legAt = (r: ReturnType<typeof reckon>, t: number): Leg => pipeLegs(r).find((x) => Math.abs(x.t - t) < 1e-9)!

describe('the pinball take, the pipe: each bend a blow on an even frame, and the take ends before an even frame', () => {
  const r = reckon(13)
  const phases = Array.from({ length: 8 }, (_, j) => reckon(13 + j / (4 * fps)))

  it('is on only in its own plan: with the save\'s plan the bend\'s blow lies on the bend\'s middle, with the pipe\'s plan three quarters round it, on a drawn point of the bend', () => {
    expect((planSave as Record<string, unknown>).pipeBlowChord).toBeUndefined()
    expect(planSave.pipeGiveMore.v).toBeTypeOf('number')
    expect(plan5.pipeGiveMore.v).toBe('even')
    expect(plan5.pipeBlowChord.v).toBe((plan5.tubeChords.v * 3) / 4)
    const { pipeBlowChord: _a, pipeGiveNear: _b, pipeEvenShort: _c, pipeGiveMore: _d, about: _e, ...same } = plan5 as Record<string, unknown>
    const { pipeGiveMore: _f, about: _g, ...old } = planSave as Record<string, unknown>
    expect(same).toEqual(old)
    const s = reckon(13, 'take-plan-span5-save.json')
    const mid = legAt(s, s.when('pipeTurn2')).p!
    const far = legAt(r, r.when('pipeTurn2')).p!
    expect(len(sub(mid, bendPoint(plan5.tubeChords.v / 2)))).toBeLessThan(1e-9)
    expect(len(sub(far, bendPoint(plan5.pipeBlowChord.v)))).toBeLessThan(1e-9)
    // nothing before the pipe moves by the pipe's plan
    for (const n of s.names.filter((x) => !x.name.startsWith('pipeTurn'))) expect(Math.abs(r.when(n.name) - n.t)).toBeLessThan(1e-12)
  }, 120000)

  it('at every phase of the clock both blows of the pipe fall on even frames, eight frames apart or more, the first no sooner than he is found, and the take ends a hundredth of a frame before an even frame', () => {
    for (const q of phases) {
      const end = q.out.tEnd * fps + plan5.pipeEvenShort.v
      expect(Math.abs(end - 2 * Math.round(end / 2))).toBeLessThan(1e-6)
      expect(frame(q.when('pipeTurn1')) % 2).toBe(0)
      expect(frame(q.when('pipeTurn2')) % 2).toBe(0)
      expect(q.when('pipeTurn1')).toBeGreaterThan(q.when('pipeIn'))
      expect(frame(q.when('pipeTurn2')) - frame(q.when('pipeTurn1'))).toBeGreaterThanOrEqual(8)
      // the blows lie the same time before the end within a frame, whatever the phase (found deeper in the riser he reaches its lid a little slower and runs the level tube a little longer)
      expect(Math.abs(q.out.tEnd - q.when('pipeTurn1') - (r.out.tEnd - r.when('pipeTurn1'))) * fps).toBeLessThan(0.8)
      expect(Math.abs(q.out.tEnd - q.when('pipeTurn2') - (r.out.tEnd - r.when('pipeTurn2'))) * fps).toBeLessThan(0.05)
      // each blow sits a twentieth of a frame or more clear of its frame's edges, so no rounding moves it
      for (const n of ['pipeTurn1', 'pipeTurn2']) { const x = q.when(n) * fps; expect(frame(q.when(n)) - x).toBeGreaterThan(0.05); expect(frame(q.when(n)) - x).toBeLessThan(0.95) }
    }
  }, 120000)

  it('he leaves the riser\'s lid at half pace or more and does not slow before the bend\'s blow; the bend\'s wall gives and he comes to the take\'s end at the join\'s pace, under half pace for five frames or fewer', () => {
    const t1 = r.when('pipeTurn1')
    const t2 = r.when('pipeTurn2')
    const run = pipeLegs(r).filter((x) => x.t >= t1 - 1e-9 && x.t < t2 - 1e-9)
    expect(run.length).toBeGreaterThan(1)
    let before = 0
    for (const x of run) {
      const v = len(x.v!)
      expect(v).toBeGreaterThanOrEqual(full / 2)
      expect(v).toBeGreaterThanOrEqual(before - 0.35)
      before = v
    }
    const after = pipeLegs(r).filter((x) => x.t >= t2 - 1e-9)
    expect(len(after[0]!.v!)).toBeLessThan(full / 2)
    expect(len(after[0]!.v!)).toBeLessThan(before)
    expect((r.out.tEnd - t2) * fps).toBeLessThanOrEqual(5)
    expect(plan5.joinPace.v).toBeLessThan(full / 2)
    expect(r.causes.some((c) => c.name === 'pipeGive' && Math.abs(c.t0 - t2) < 1e-9)).toBe(true)
  })

  const has = (n: string): boolean => take.names.some((x) => x.name === n)
  const at2 = has('pipeTurn2') ? (take.legs as unknown as Leg[]).find((x) => x.st === 'pipe' && Math.abs(x.t - take.names.find((y) => y.name === 'pipeTurn2')!.t) < 1e-6) : undefined
  const inTake = at2 !== undefined && len(sub(at2.p!, bendPoint(plan5.pipeBlowChord.v))) < 1e-4
  it.skipIf(!inTake)('holds in the take: pipeTurn1, pipeTurn2 and out on even frames, the first blow no sooner than pipeIn', () => {
    expect(frameOf('pipeTurn1') % 2).toBe(0)
    expect(frameOf('pipeTurn2') % 2).toBe(0)
    expect(frameOf('out') % 2).toBe(0)
    expect(frameOf('pipeTurn1')).toBeGreaterThanOrEqual(frameOf('pipeIn'))
    expect(frameOf('pipeTurn2') - frameOf('pipeTurn1')).toBeGreaterThanOrEqual(8)
  })
})
