import { describe, expect, it } from 'vitest'
import plan from '../src/scenes/pinball/take-plan.json'
import plan5 from '../src/scenes/pinball/take-plan-span5-backhand.json'
import * as L from '../src/table/layout'
import { ballAt, frameOf, rateAt, take } from '../src/scenes/pinball/kit/path'
import { makeSim } from '../pipeline/change002/pinball-sim.mjs'
import { span5 } from '../pipeline/change002/pinball-take-span5.mjs'


// The win by the span's THIRD plan (take-plan-span5-backhand.json: the sling with the backhand before it, rulings T128 a and c), reckoned here by the
// span's own module from a stand-in click3 on the Street; and, once the take holds the backhand, the same laws read from the take.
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
interface Leg { t: number; k: string; st: string; id?: string; p?: V; v?: V; acc?: V; z?: number; c?: V; r?: number; th?: { t: number; a: number[] }[] }
const S = makeSim(L, g, 0.5, fps, () => L.FLIP.rest)
const reckon = (t0: number, file = 'take-plan-span5-backhand.json') => {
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
  const out = span5(H, { t: t0, p: [12, 45.25] }, file) as unknown as { tEnd: number; strike: { t: number; p: V; v: V } }
  const when = (n: string): number => names.find((x) => x.name === n)!.t
  return { legs, names, causes, stops, out, when }
}

describe('the pinball take, span 5 by its third plan: the backhand between the door and the left Corporate slingshot, then the sling', () => {
  const r = reckon(13)
  const post = L.holdOf('corporate.revolving').c as V
  const sl = L.table.slings.find((s) => s.id === plan5.backOn.v)!
  const tS = r.when('hqStrike')
  const tA = r.when('doorFling')
  const tB = r.when('slingBack')
  const tC = r.when('doorCatch')
  const tD = r.when('doorSling')
  const after = r.legs.filter((x) => x.t >= tS - 1e-12 && x.t < r.when('drainIn') - 1e-12)
  const [first, flung, kicked, last, slung] = after as [Leg, Leg, Leg, Leg, Leg]
  const turn = (c: Leg, u: number): number => { const [a, w, h] = c.th![0]!.a as [number, number, number]; return a + w * u + h * u * u }
  const pace = (c: Leg, u: number): number => { const [, w, h] = c.th![0]!.a as [number, number, number]; return (w + 2 * h * u) * c.r! }
  const on = (c: Leg, u: number): V => [post[0]! + c.r! * Math.cos(turn(c, u)), post[1]! + c.r! * Math.sin(turn(c, u))]

  it('is on only in its own plan, with the sling on, and names its four contacts in their order', () => {
    expect(plan5.hqSling.v).toBe(true)
    expect(plan5.hqBackhand.v).toBe(true)
    expect(after.map((x) => x.k + ' ' + x.st)).toEqual(['carry door', 'free roll', 'free roll', 'carry door', 'free roll'])
    const order = ['hqStrike', 'doorFling', 'slingBack', 'doorCatch', 'doorSling', 'drainIn', 'pipeIn']
    for (let i = 1; i < order.length; i++) expect(r.when(order[i]!)).toBeGreaterThan(r.when(order[i - 1]!))
    for (const n of ['doorFling', 'doorCatch', 'doorSling']) expect(r.names.filter((x) => x.name === n)).toEqual([{ name: n, t: r.when(n), kind: 'blow', id: 'corporate.revolving' }])
    expect(r.names.filter((x) => x.name === 'slingBack')).toEqual([{ name: 'slingBack', t: tB, kind: 'blow', id: plan5.backOn.v }])
    // by the second plan none of it is there
    const sling = reckon(13, 'take-plan-span5-sling.json')
    for (const n of ['doorFling', 'slingBack', 'doorCatch']) expect(sling.names.some((x) => x.name === n)).toBe(false)
    expect(sling.stops).toEqual([])
  })

  it('is taken round by the wing that bats him and let go along its circle at full, his pace rising from the strike', () => {
    expect(first.t).toBe(tS)
    expect(first.c).toEqual(post)
    expect(on(first, 0)[0]).toBeCloseTo(r.out.strike.p[0]!, 9)
    expect(on(first, 0)[1]).toBeCloseTo(r.out.strike.p[1]!, 9)
    expect(pace(first, 0)).toBeCloseTo(plan5.slingIn.v * full, 9)
    expect(pace(first, tA - tS)).toBeCloseTo(plan5.backOut.v * full, 9)
    expect(plan5.backOut.v).toBe(1)
    // no whole turn before he is let go
    expect(turn(first, tA - tS) - turn(first, 0)).toBeGreaterThan(0)
    expect(turn(first, tA - tS) - turn(first, 0)).toBeLessThan(Math.PI / 2)
    expect(flung.t).toBe(tA)
    expect(flung.p![0]).toBeCloseTo(on(first, tA - tS)[0]!, 9)
    expect(flung.p![1]).toBeCloseTo(on(first, tA - tS)[1]!, 9)
    const th = turn(first, tA - tS)
    expect(flung.v![0]).toBeCloseTo(-Math.sin(th) * full, 9)
    expect(flung.v![1]).toBeCloseTo(Math.cos(th) * full, 9)
    expect(flung.acc).toEqual([0, g])
    expect(r.causes.find((x) => x.name === 'doorFling')).toEqual({ name: 'doorFling', t0: tS, t1: tA })
  })

  it('strikes the slingshot\'s own face, nothing before it, the plan\'s frames after the strike', () => {
    const h = S.fly(flung.p!, flung.v!, 0, tA, 1, S.thing(0, 'corporate.revolving') ?? null)!
    expect(h.th.id).toBe(plan5.backOn.v)
    expect(tA + h.T).toBeCloseTo(tB, 9)
    expect((tB - tS) * fps).toBeCloseTo(plan5.backSlingFrames.v, 6)
    expect(kicked.p![0]).toBeCloseTo(h.p[0]!, 9)
    expect(kicked.p![1]).toBeCloseTo(h.p[1]!, 9)
    // on the face between its posts, a ball's half width clear of either end
    const along = dot(sub(h.p, sl.a), unit(sub(sl.c, sl.a)))
    expect(along).toBeGreaterThan(0.5)
    expect(along).toBeLessThan(len(sub(sl.c, sl.a)) - 0.5)
    // he comes onto it at full pace less only what the rise takes
    expect(len(h.v)).toBeGreaterThan(0.99 * full)
  })

  it('is kicked back inside the slingshot\'s cone at nearly full and meets the door\'s circle head on, nothing in between', () => {
    const h = S.fly(flung.p!, flung.v!, 0, tA, 1, S.thing(0, 'corporate.revolving') ?? null)!
    const off = Math.acos(dot(unit(kicked.v!), h.n)) * deg
    expect(off).toBeCloseTo(plan5.backOff.v, 6)
    expect(off).toBeLessThanOrEqual(plan.kickCone.v)
    expect(len(kicked.v!)).toBeGreaterThanOrEqual(0.95 * full)
    expect(len(kicked.v!)).toBeLessThanOrEqual(full)
    expect((tC - tB) * fps).toBeCloseTo(plan5.backCatchFrames.v, 6)
    expect(S.fly(kicked.p!, kicked.v!, 0, tB, tC - tB - 1 / (fps * 8), S.thing(0, plan5.backOn.v) ?? null)).toBe(null)
    const u = tC - tB
    const at = [kicked.p![0]! + kicked.v![0]! * u, kicked.p![1]! + kicked.v![1]! * u + 0.5 * g * u * u]
    expect(len(sub(at, post))).toBeCloseTo(last.r!, 6)
    expect(on(last, 0)[0]).toBeCloseTo(at[0]!, 6)
    expect(on(last, 0)[1]).toBeCloseTo(at[1]!, 6)
    // head on: most of his way lies against the wing's turning
    const th = turn(last, 0)
    const against = -dot(unit([kicked.v![0]!, kicked.v![1]! + g * u]), [-Math.sin(th), Math.cos(th)])
    expect(against).toBeGreaterThanOrEqual(plan5.backHeadOn.v)
    expect(against).toBeGreaterThan(0.85)
  })

  it('is taken round by the catching wing no further than aims him down the carpet, quickening to full, and thrown as in the sling', () => {
    expect(last.t).toBe(tC)
    expect((tD - tC) * fps).toBeCloseTo(plan5.backFrames.v, 6)
    expect(pace(last, 0)).toBeGreaterThanOrEqual(full / 2)
    expect(pace(last, tD - tC)).toBeCloseTo(plan5.slingOut.v * full, 9)
    for (let i = 1; i <= 50; i++) expect(pace(last, ((tD - tC) * i) / 50)).toBeGreaterThan(pace(last, ((tD - tC) * (i - 1)) / 50))
    expect(turn(last, tD - tC) - turn(last, 0)).toBeLessThan(2 * Math.PI)
    expect(slung.t).toBe(tD)
    expect(slung.p![0]).toBeCloseTo(on(last, tD - tC)[0]!, 9)
    expect(slung.v![1]).toBeGreaterThan(0)
    expect(Math.abs(Math.atan2(slung.v![0]!, slung.v![1]!)) * deg).toBeLessThan(5)
    expect(len(slung.v!)).toBeCloseTo(full, 9)
    expect(r.causes.find((x) => x.name === 'doorSling')).toEqual({ name: 'doorSling', t0: tC, t1: tD })
    // he never goes into HQ
    expect(r.legs.some((x) => x.st === 'house')).toBe(false)
  })

  it('leaves every blow at half pace or more, and hands the two stands to the take\'s clock in the order of time', () => {
    for (const v of [pace(first, 0), len(flung.v!), len(kicked.v!), pace(last, 0), len(slung.v!)]) expect(v).toBeGreaterThanOrEqual(full / 2)
    expect(r.stops).toEqual([[tS, plan5.backStrikeStop.v], [tC, plan5.backCatchStop.v]])
    for (const [, n] of r.stops) { expect(n).toBeGreaterThanOrEqual(2); expect(n).toBeLessThanOrEqual(4) }
    // an odd stand on the strike puts the slingshot's blow, the catch and the last throw on even frames
    const film = (t: number): number => Math.ceil(tS * fps - 1e-6) + plan5.backStrikeStop.v + (t - tS) * fps + (t > tC + 1e-9 ? plan5.backCatchStop.v : 0)
    if (Math.ceil(tS * fps - 1e-6) % 2 === 1) for (const t of [tB, tC, tD]) { expect(film(t)).toBeCloseTo(Math.round(film(t)), 5); expect(Math.round(film(t)) % 2).toBe(0) }
  })

  it('pays out the tower from the catch, the roof before the cut to the pipe, at any phase of the clock', () => {
    for (let i = 0; i < 12; i++) {
      const q = reckon(13 + i / (fps * 12))
      expect(plan5.payFromCatch.v).toBe(true)
      expect(q.when('window.1') - q.when('doorCatch')).toBeCloseTo(plan5.payAfter.v / fps, 9)
      expect(q.when('windowFirst')).toBe(q.when('window.1'))
      expect(q.when('windowsRoof')).toBeLessThan(q.when('pipeIn'))
      expect(q.stops.length).toBe(2)
    }
  })

  // read from the take itself as soon as it holds the backhand
  const inTake = take.names.some((x) => x.name === 'doorCatch')
  it.skipIf(!inTake)('holds in the take: the blows on even frames, the take standing only on the strike and the catch, his speed falling only on a blow', () => {
    for (const n of ['slingBack', 'doorCatch', 'doorSling', 'out']) expect(frameOf(n) % 2).toBe(0)
    const a = frameOf('hqStrike')
    const c = frameOf('doorCatch')
    const still: number[] = []
    for (let n = a; n < frameOf('out'); n++) if (rateAt(n) === 0) still.push(n)
    expect(still).toEqual([...Array.from({ length: plan5.backStrikeStop.v }, (_, i) => a + i), ...Array.from({ length: plan5.backCatchStop.v }, (_, i) => c + i)])
    const moved = (n: number): number => Math.hypot(ballAt(n).x - ballAt(n - 1).x, ballAt(n).y - ballAt(n - 1).y)
    for (let n = a + plan5.backStrikeStop.v + 1; n <= frameOf('drainIn') - 1; n++) if (!still.includes(n - 1)) expect(moved(n)).toBeGreaterThan((0.5 * full) / fps)
    const blows = [a, a + plan5.backStrikeStop.v, frameOf('doorFling'), frameOf('slingBack'), frameOf('slingBack') + 1, c, c + plan5.backCatchStop.v, c + plan5.backCatchStop.v + 1]
    for (let n = a; n < frameOf('drainIn'); n++) if (ballAt(n).speed < ballAt(n - 1).speed - 0.2) expect(blows).toContain(n)
    expect(frameOf('windowsRoof')).toBeLessThan(frameOf('shot5.6'))
  })
})
