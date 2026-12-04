import { describe, expect, it } from 'vitest'
import plan from '../src/scenes/pinball/take-plan.json'
import plan5 from '../src/scenes/pinball/take-plan-span5.json'
import * as L from '../src/table/layout'
import { ballAt, frameOf, take } from '../src/scenes/pinball/kit/path'
import { makeSim } from '../pipeline/change002/pinball-sim.mjs'
import { span5 } from '../pipeline/change002/pinball-take-span5.mjs'

// The flight of the win, reckoned here by the span's own module from a stand-in click3 on the Street (the true click3 is span 4's);
// and, once the take holds the flight, the same laws read from the take.
type V = number[]
const fps = plan.fps.v
const g = plan.slope.v
const full = plan.full.v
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
interface Leg { t: number; k: string; st: string; id?: string; p?: V; v?: V; acc?: V; z?: number; zy?: V[] }
const reckon = (t0: number) => {
  const legs: Leg[] = []
  const names: { name: string; t: number; kind: string; id?: string }[] = []
  const causes: { name: string; t0: number; t1: number }[] = []
  const P = Object.fromEntries(Object.entries(plan).map(([k, v]) => [k, (v as { v: unknown }).v]))
  const H = {
    L, S: makeSim(L, g, 0.5, fps, () => L.FLIP.rest), P, g, fps, R: 0.5, legs, causes, notes: [] as unknown[],
    name: (n: string, t: number, kind: string, id?: string) => names.push({ name: n, t, kind, ...(id ? { id } : {}) }),
    roll, frame: (t: number) => Math.ceil(t * fps - 1e-6), add: (a: V, b: V, k = 1): V => [a[0]! + b[0]! * k, a[1]! + b[1]! * k], sub, len, unit,
    angle: (a: V, b: V) => Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) * (180 / Math.PI), root1, f3: (v: number) => Math.round(v * 1000) / 1000,
  }
  const out = span5(H, { t: t0, p: [12, 45.25] }) as { tEnd: number; pEnd: V; vEnd: V; cuts: [string, number, string][] }
  const when = (n: string): number => names.find((x) => x.name === n)!.t
  return { legs, names, causes, out, when, frame: H.frame }
}

describe('the pinball take, span 5: the flight from the third click to HQ\'s door', () => {
  const r = reckon(13)
  const ramp = L.railOf(plan5.rampRail.v).points
  const lip = ramp[0]!
  const air = r.legs.find((x) => x.st === 'air')!
  const lift = Math.atan2(lip[2]! - ramp[1]![2]!, Math.hypot(lip[0]! - ramp[1]![0]!, lip[1]! - ramp[1]![1]!))

  it('names the way in its order, and neither the wire nor the coil', () => {
    const order = ['burstStreet', 'rampOn', 'rampThrow', 'arcTop', 'burstCorporate', 'hqStrike'].map(r.when)
    for (let i = 1; i < order.length; i++) expect(order[i]!).toBeGreaterThan(order[i - 1]!)
    expect(r.when('burstOffice')).toBe(r.when('rampThrow'))
    for (const gone of ['slingWire', 'wireOn2', 'coilSmash', 'carpetLand', 'corporateLand']) expect(r.names.some((x) => x.name === gone)).toBe(false)
    expect(r.names.find((x) => x.name === 'rampThrow')!.kind).toBe('blow')
    expect(r.names.find((x) => x.name === 'hqStrike')!.id).toBe('corporate.revolving')
  })

  it('loses speed up the road and up the ramp by rising only, under a named cause', () => {
    const [road, rail] = r.legs
    expect(road!.st).toBe('roll')
    expect(road!.acc).toEqual([0, g])
    expect(len(road!.v!)).toBeCloseTo(full, 1)
    expect(rail!.k).toBe('rail')
    expect(rail!.id).toBe(plan5.rampRail.v)
    const climb = r.causes.find((c) => c.name === 'rampClimb')!
    expect(climb.t0).toBe(r.when('rampOn'))
    expect(climb.t1).toBe(r.when('rampThrow'))
  })

  it('is thrown from the ramp\'s lip at full speed along the ramp\'s own line', () => {
    expect(air.p![0]).toBeCloseTo(lip[0]!, 6)
    expect(air.p![1]).toBeCloseTo(lip[1]!, 6)
    expect(air.z).toBeCloseTo(lip[2]!, 6)
    expect(len(air.v!)).toBeCloseTo(full * Math.cos(lift), 6)
    expect(air.v![0]).toBeCloseTo(0, 6)
    expect(air.v![1]).toBeLessThan(0)
  })

  it('has nothing but the plan\'s pull act on him in the air', () => {
    expect(plan5.winPull.v).toBe(73.5)
    expect(air.acc).toEqual([0, 0])
    const vz = full * Math.sin(lift)
    for (const [y, z] of air.zy!) {
      const u = (y! - air.p![1]!) / air.v![1]!
      expect(z!).toBeCloseTo(air.z! + vz * u - 0.5 * plan5.winPull.v * u * u, 6)
    }
    const top = Math.max(...air.zy!.map((k) => k[1]!))
    expect(top - air.z!).toBeCloseTo((vz * vz) / (2 * plan5.winPull.v), 2)
    // what the rise took the fall gives back
    const whole = Math.hypot(r.out.vEnd[0]!, r.out.vEnd[1]!, r.out.vEnd[2]!)
    expect(whole * whole).toBeCloseTo(full * full - 2 * plan5.winPull.v * (r.out.pEnd[2]! - air.z!), 6)
  })

  it('comes down on the revolving door from the air, over the dead flippers, at no less than the ruled speed', () => {
    const door = L.holdOf('corporate.revolving').c
    expect(Math.hypot(r.out.pEnd[0]! - door[0]!, r.out.pEnd[1]! - door[1]!)).toBeCloseTo(plan.doorReach.v, 4)
    expect(r.out.pEnd[2]!).toBeGreaterThanOrEqual(L.floorZ(0))
    expect(Math.hypot(r.out.vEnd[0]!, r.out.vEnd[1]!, r.out.vEnd[2]!)).toBeGreaterThanOrEqual((plan5.strikeLeast.v * full) / 10)
    const tips = Math.max(...L.table.flippers.filter((f) => f.tier === 0).map((f) => f.pivot[1]! + L.FLIP_REACH * L.SIN25))
    const over = air.zy!.filter((k) => Math.abs(k[0]! - tips) <= 0.5)
    expect(Math.min(...over.map((k) => k[1]!)) - L.floorZ(0)).toBeGreaterThan(plan5.overLeast.v)
    expect(r.legs.length).toBe(3)
  })

  it('puts the border on burstStreet and the one cut on an even frame between burstCorporate and hqStrike, at any phase of the clock', () => {
    for (let i = 0; i < 12; i++) {
      const q = reckon(13 + i / (fps * 12))
      const cuts = Object.fromEntries(q.out.cuts.map((c) => [c[0], c[1]]))
      expect(q.out.cuts.map((c) => c[0])).toEqual(['s05', 'shot5.4'])
      expect(cuts.s05).toBe(q.frame(q.when('burstStreet')))
      expect(cuts['shot5.4']! % 2).toBe(0)
      expect(cuts['shot5.4']! - q.frame(q.when('burstCorporate'))).toBeGreaterThanOrEqual(plan5.cutLeast.v)
      expect(q.frame(q.when('hqStrike')) - cuts['shot5.4']!).toBeGreaterThanOrEqual(plan5.cutLeast.v)
    }
  })

  // read from the take itself as soon as it holds the flight
  const inTake = take.causes.some((c) => c.name === 'rampClimb')
  it.skipIf(!inTake)('holds in the take: in the air from the throw to the door, never under the ruled speed at the door', () => {
    for (let n = frameOf('rampThrow') + 1; n < frameOf('hqStrike'); n++) expect(ballAt(n).st).toBe('air')
    expect(ballAt(frameOf('hqStrike') - 1).speed).toBeGreaterThanOrEqual((plan5.strikeLeast.v * full) / 10)
    for (let n = frameOf('arcTop') + 1; n < frameOf('hqStrike'); n++) expect(ballAt(n).speed).toBeGreaterThanOrEqual(ballAt(n - 1).speed - 1e-6)
    expect(frameOf('s05')).toBe(frameOf('burstStreet'))
  })
})
