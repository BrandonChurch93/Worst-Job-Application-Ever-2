// SCRATCH, UNREAD (pin_take_5), imported by nothing. A trial that would replace tests/b-pinball-span5.test.ts (pin_take_5's; md5 65d6b9f4506c3c7b523a181c1642cfdb).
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
  const out = span5(H, { t: t0, p: [12, 45.25] }) as { tEnd: number; pEnd: V; cuts: [string, number, string][]; strike: { t: number; p: V; v: V } }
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
    for (const gone of ['slingWire', 'wireOn2', 'coilSmash', 'carpetLand', 'corporateLand', 'hqAir', 'shot5.3']) expect(r.names.some((x) => x.name === gone)).toBe(false)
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
    const whole = Math.hypot(r.out.strike.v[0]!, r.out.strike.v[1]!, r.out.strike.v[2]!)
    expect(whole * whole).toBeCloseTo(full * full - 2 * plan5.winPull.v * (r.out.strike.p[2]! - air.z!), 6)
  })

  it('comes down on the revolving door from the air, over the dead flippers, at no less than the ruled speed', () => {
    const door = L.holdOf('corporate.revolving').c
    expect(Math.hypot(r.out.strike.p[0]! - door[0]!, r.out.strike.p[1]! - door[1]!)).toBeCloseTo(plan.doorReach.v, 4)
    expect(r.out.strike.p[2]!).toBeGreaterThanOrEqual(L.floorZ(0))
    expect(Math.hypot(r.out.strike.v[0]!, r.out.strike.v[1]!, r.out.strike.v[2]!)).toBeGreaterThanOrEqual((plan5.strikeLeast.v * full) / 10)
    const tips = Math.max(...L.table.flippers.filter((f) => f.tier === 0).map((f) => f.pivot[1]! + L.FLIP_REACH * L.SIN25))
    const over = air.zy!.filter((k) => Math.abs(k[0]! - tips) <= 0.5)
    expect(Math.min(...over.map((k) => k[1]!)) - L.floorZ(0)).toBeGreaterThan(plan5.overLeast.v)
  })

  it('puts the border on burstStreet and at most one cut, on burstCorporate\'s own frame, at any phase of the clock', () => {
    for (let i = 0; i < 12; i++) {
      const q = reckon(13 + i / (fps * 12))
      const cuts = Object.fromEntries(q.out.cuts.map((c) => [c[0], c[1]]))
      expect(q.out.cuts.map((c) => c[0])).toEqual(plan5.cutOnCorporate.v ? ['s05', 'shot5.4'] : ['s05'])
      expect(cuts.s05).toBe(q.frame(q.when('burstStreet')))
      if (plan5.cutOnCorporate.v) expect(cuts['shot5.4']).toBe(q.frame(q.when('burstCorporate')))
      expect(q.frame(q.when('hqStrike')) - q.frame(q.when('burstCorporate'))).toBeGreaterThanOrEqual(9)
    }
  })

  it('pushes through the revolving door in the door\'s own frames and is never at rest between hqStrike and HQ\'s doors', () => {
    const door = r.legs.find((x) => x.st === 'door')!
    expect(r.when('doorTorn') - r.when('hqStrike')).toBeCloseTo(plan5.doorTurnFrames.v / fps, 9)
    expect(len(door.v!)).toBeGreaterThan(full / 4)
    expect(len(door.v!)).toBeLessThan(len(r.out.strike.v))
    const c = L.holdOf('corporate.revolving').c
    const u = plan5.doorTurnFrames.v / fps
    expect(Math.hypot(door.p![0]! + door.v![0]! * u - c[0]!, door.p![1]! + door.v![1]! * u - c[1]!)).toBeCloseTo(plan.doorReach.v, 6)
    expect(r.causes.find((x) => x.name === 'doorTurn')).toEqual({ name: 'doorTurn', t0: r.when('hqStrike'), t1: r.when('doorTorn') })
    expect(r.when('hqDoorsIn')).toBeGreaterThanOrEqual(r.when('doorTorn'))
    expect(r.when('hqDoorsIn') - r.when('doorTorn')).toBeLessThan(3 / fps)
  })

  it('is carried up HQ floor by floor: six floors evenly, the roof after the sixth, given back within one second', () => {
    const hq = L.table.models.find((m) => m.id === 'corporate.hq')!
    const floors = Array.from({ length: plan5.floors.v }, (_, k) => r.when('window.' + (k + 1)))
    for (let k = 1; k < floors.length; k++) expect(floors[k]! - floors[k - 1]!).toBeCloseTo(plan5.floorFrames.v / fps, 9)
    expect(r.when('windowFirst')).toBe(floors[0])
    expect(r.when('windowsRoof')).toBeGreaterThan(floors.at(-1)!)
    expect(r.when('windowsRoof') - r.when('hqDoorsIn')).toBeLessThanOrEqual(1)
    const lift = r.legs.at(-1)!
    expect(lift.st).toBe('house')
    const [top, foot] = lift.zy!
    expect(foot![1]).toBeCloseTo(L.floorZ(0), 9)
    expect(top![1]! - foot![1]!).toBeCloseTo(hq.h!, 9)
    // inside the house, behind its front glass, all the way up
    expect(foot![0]! + 0.5).toBeLessThan(hq.box[1]! + hq.box[3]!)
    expect(top![0]! - 0.5).toBeGreaterThan(hq.box[1]!)
    const pace = Math.hypot(top![0]! - foot![0]!, top![1]! - foot![1]!) / ((plan5.floors.v * plan5.floorFrames.v) / fps)
    expect(pace).toBeGreaterThanOrEqual(0.2 * full)
    expect(pace).toBeLessThanOrEqual(0.3 * full)
    const held = r.causes.find((x) => x.name === 'houseLift')!
    expect(held.t0).toBe(r.when('hqDoorsIn'))
    expect(held.t1).toBe(r.when('windowsRoof'))
    expect(r.out.tEnd).toBe(r.when('windowsRoof'))
    for (const g of r.legs.filter((x) => x.t >= r.when('hqDoorsIn'))) expect(g.st).toBe('house')
  })

  // read from the take itself as soon as it holds the flight
  const inTake = take.causes.some((c) => c.name === 'rampClimb')
  it.skipIf(!inTake)('holds in the take: in the air from the throw to the door, never under the ruled speed at the door', () => {
    for (let n = frameOf('rampThrow') + 1; n < frameOf('hqStrike'); n++) expect(ballAt(n).st).toBe('air')
    expect(ballAt(frameOf('hqStrike') - 1).speed).toBeGreaterThanOrEqual((plan5.strikeLeast.v * full) / 10)
    for (let n = frameOf('arcTop') + 1; n < frameOf('hqStrike'); n++) expect(ballAt(n).speed).toBeGreaterThanOrEqual(ballAt(n - 1).speed - 1e-6)
    expect(frameOf('s05')).toBe(frameOf('burstStreet'))
    for (let n = frameOf('hqDoorsIn') + 1; n < frameOf('windowsRoof'); n++) expect(ballAt(n).st).toBe('house')
    for (let n = frameOf('hqStrike'); n < frameOf('windowsRoof'); n++) expect(ballAt(n).speed).toBeGreaterThan(0.2 * full)
  })
})
