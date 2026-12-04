import { describe, expect, it } from 'vitest'
import plan from '../src/scenes/pinball/take-plan.json'
import plan5 from '../src/scenes/pinball/take-plan-span5-sling.json'
import * as L from '../src/table/layout'
import { ballAt, frameOf, take } from '../src/scenes/pinball/kit/path'
import { makeSim } from '../pipeline/change002/pinball-sim.mjs'
import { span5 } from '../pipeline/change002/pinball-take-span5.mjs'
import { drainWay, TUBE } from '../src/table/real/frame/loader'

// The win by the span's SECOND plan (take-plan-span5-sling.json: the door's sling, the pipe's bend that gives), reckoned here by the span's own
// module from a stand-in click3 on the Street (the true click3 is span 4's); and, once the take holds the sling and the give, the same laws
// read from the take. The first plan's lines stand in b-pinball-span5.test.ts.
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
interface Leg { t: number; k: string; st: string; id?: string; p?: V; v?: V; acc?: V; z?: number; zy?: V[]; s?: { t: number; a: number[] }[]; c?: V; r?: number; th?: { t: number; a: number[] }[] }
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
  const out = span5(H, { t: t0, p: [12, 45.25] }, 'take-plan-span5-sling.json') as unknown as { tEnd: number; pEnd: V; cuts: [string, number, string][]; strike: { t: number; p: V; v: V }; roof: null; glass: null; bend: { t: number; from: number } }
  const when = (n: string): number => names.find((x) => x.name === n)!.t
  return { legs, names, causes, out, when, frame: H.frame }
}

describe('the pinball take, span 5 by its second plan: the flight to HQ\'s door, the door\'s sling, the pipe\'s bend that gives', () => {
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

  it('puts the border on burstStreet, at most one cut before the roof, on burstCorporate\'s own frame, and the cut into the pipe on pipeIn, at any phase of the clock', () => {
    for (let i = 0; i < 12; i++) {
      const q = reckon(13 + i / (fps * 12))
      const cuts = Object.fromEntries(q.out.cuts.map((c) => [c[0], c[1]]))
      expect(q.out.cuts.map((c) => c[0])).toEqual(plan5.cutOnCorporate.v ? ['s05', 'shot5.4', 'shot5.6', 'out'] : ['s05', 'shot5.6', 'out'])
      expect(cuts['shot5.6']).toBe(q.frame(q.when('pipeIn')))
      expect(cuts.out).toBe(q.frame(q.out.tEnd))
      expect(cuts.s05).toBe(q.frame(q.when('burstStreet')))
      if (plan5.cutOnCorporate.v) expect(cuts['shot5.4']).toBe(q.frame(q.when('burstCorporate')))
      expect(q.frame(q.when('hqStrike')) - q.frame(q.when('burstCorporate'))).toBeGreaterThanOrEqual(9)
    }
  })

  // THE SLING. The revolving door does not let him through: its wing takes him round the post, against his own way along its circle, and throws him
  // back down the carpet onto the drain's head, faster than he came. He never goes into HQ.
  const post = L.holdOf('corporate.revolving').c
  const carry = r.legs.find((x) => x.st === 'door')!
  const slung = r.legs.find((x) => x.st === 'roll' && x.t === r.when('doorSling'))!
  const turnT = r.when('doorSling') - r.when('hqStrike')
  it('is taken round the post by the door\'s wing from the strike, against his own way, his pace rising on every frame of the turn', () => {
    expect(plan5.hqSling.v).toBe(true)
    expect(carry.k).toBe('carry')
    expect(carry.t).toBe(r.when('hqStrike'))
    expect(carry.c).toEqual(post)
    expect(carry.r!).toBeCloseTo(plan.doorReach.v, 4)
    expect(carry.th!.length).toBe(1)
    const [th0, w0, half] = carry.th![0]!.a as [number, number, number]
    // he is taken where he strikes, at the height he strikes at
    expect(post[0]! + carry.r! * Math.cos(th0)).toBeCloseTo(r.out.strike.p[0]!, 9)
    expect(post[1]! + carry.r! * Math.sin(th0)).toBeCloseTo(r.out.strike.p[1]!, 9)
    expect(carry.z).toBe(r.out.strike.p[2])
    // the door's sense of his first visit, which is against what he himself has along the circle
    expect(w0).toBeGreaterThan(0)
    expect(dot([r.out.strike.v[0]!, r.out.strike.v[1]!], [-Math.sin(th0), Math.cos(th0)])).toBeLessThan(0)
    // from the plan's part of full at the strike, evenly up to the throw's speed
    expect(w0 * carry.r!).toBeCloseTo(plan5.slingIn.v * full, 9)
    expect(half).toBeGreaterThan(0)
    expect((w0 + 2 * half * turnT) * carry.r!).toBeCloseTo(plan5.slingOut.v * full, 9)
    expect(plan5.slingIn.v).toBeGreaterThanOrEqual(0.75)
    // more than three quarters of a turn and less than a whole one, in 6 to 9 frames
    const round = w0 * turnT + half * turnT * turnT
    expect(round).toBeGreaterThan(1.5 * Math.PI)
    expect(round).toBeLessThan(2 * Math.PI)
    expect(turnT * fps).toBeGreaterThan(6)
    expect(turnT * fps).toBeLessThan(9)
    expect(r.causes.find((x) => x.name === 'doorSling')).toEqual({ name: 'doorSling', t0: r.when('hqStrike'), t1: r.when('doorSling') })
    expect(r.names.find((x) => x.name === 'doorSling')).toMatchObject({ kind: 'blow', id: 'corporate.revolving' })
  })

  it('is thrown along the wing\'s circle at full, faster than he came, and never goes into HQ', () => {
    const [th0, w0, half] = carry.th![0]!.a as [number, number, number]
    const th1 = th0 + w0 * turnT + half * turnT * turnT
    expect(slung.p![0]).toBeCloseTo(post[0]! + carry.r! * Math.cos(th1), 9)
    expect(slung.p![1]).toBeCloseTo(post[1]! + carry.r! * Math.sin(th1), 9)
    expect(slung.v![0]).toBeCloseTo(-Math.sin(th1) * plan5.slingOut.v * full, 9)
    expect(slung.v![1]).toBeCloseTo(Math.cos(th1) * plan5.slingOut.v * full, 9)
    expect(slung.acc).toEqual([0, g])
    expect(slung.z).toBe(L.floorZ(0))
    expect(len(slung.v!)).toBeGreaterThan(Math.hypot(r.out.strike.v[0]!, r.out.strike.v[1]!, r.out.strike.v[2]!))
    // down the carpet, within five degrees of straight down the table
    expect(slung.v![1]).toBeGreaterThan(0)
    expect(Math.abs(Math.atan2(slung.v![0]!, slung.v![1]!)) * (180 / Math.PI)).toBeLessThan(5)
    // nothing of the way through the house is left
    for (const gone of ['doorTorn', 'hqDoorsIn', 'winLand']) expect(r.names.some((x) => x.name === gone)).toBe(false)
    for (const gone of ['doorTurn', 'houseLift']) expect(r.causes.some((x) => x.name === gone)).toBe(false)
    expect(r.legs.some((x) => x.st === 'house')).toBe(false)
    expect(r.legs.some((x) => x.st === 'air' && x.t >= r.when('hqStrike'))).toBe(false)
    expect(r.out.roof).toBe(null)
    const hq = L.table.models.find((m) => m.id === 'corporate.hq')!
    for (let i = 0; i <= 200; i++) {
      const u = (turnT * i) / 200
      const th = th0 + w0 * u + half * u * u
      expect(post[1]! + carry.r! * Math.sin(th) - 0.5).toBeGreaterThan(hq.box[1]! + hq.box[3]!)
    }
  })

  it('pays out behind him: the tower\'s six steps and the roof\'s burst are cues on HQ with no ball in them, begun on the strike, done before the cut to the pipe, at any phase of the clock', () => {
    for (let i = 0; i < 12; i++) {
      const q = reckon(13 + i / (fps * 12))
      const steps = Array.from({ length: plan5.glassFloors.v + 2 }, (_, k) => q.when('window.' + (k + 1)))
      expect(steps.length).toBe(6)
      expect(steps[0]! - q.when('hqStrike')).toBeCloseTo(plan5.payAfter.v / fps, 9)
      for (let k = 1; k < steps.length; k++) expect(steps[k]! - steps[k - 1]!).toBeCloseTo(plan5.payEvery.v / fps, 9)
      expect(q.when('windowFirst')).toBe(steps[0])
      expect(q.when('windowsRoof') - steps.at(-1)!).toBeCloseTo(plan5.payRoofAfter.v / fps, 9)
      for (const x of q.names.filter((n) => n.name.startsWith('window'))) expect(x).toMatchObject({ kind: 'cue', id: 'corporate.hq' })
      expect(q.frame(q.when('windowsRoof'))).toBeLessThan(q.frame(q.when('pipeIn')))
    }
  })

  it('rolls from the throw through the gap of the dead flippers onto the head of Corporate\'s drain, and the cut finds him in the pipe\'s riser, the lid\'s knock at least one picture after the cut', () => {
    const rollOut = slung
    const head = L.railOf(plan5.outRail.v).points[0]!
    const uGate = r.when('drainIn') - rollOut.t
    expect(rollOut.p![0]! + rollOut.v![0]! * uGate).toBeCloseTo(head[0]!, 6)
    expect(rollOut.p![1]! + rollOut.v![1]! * uGate + 0.5 * g * uGate * uGate).toBeCloseTo(head[1]!, 6)
    const gap = L.table.flippers.filter((f) => f.tier === 0).map((f) => f.pivot[0]!)
    expect(Math.min(...gap)).toBeLessThan(head[0]!)
    expect(Math.max(...gap)).toBeGreaterThan(head[0]!)
    const chute = r.legs.find((x) => x.k === 'rail' && x.id === plan5.outRail.v)!
    const pipes = r.legs.filter((x) => x.st === 'pipe')
    expect(chute.t).toBe(r.when('drainIn'))
    expect(pipes[0]!.t).toBe(r.when('pipeIn'))
    expect(r.when('doorSling')).toBeLessThan(r.when('drainIn'))
    expect(r.when('drainIn')).toBeLessThan(r.when('pipeIn'))
    expect(r.when('pipeIn')).toBeLessThan(r.out.tEnd)
    const names = r.names.filter((x) => ['drainIn', 'pipeIn'].includes(x.name))
    expect(names.map((x) => x.kind)).toEqual(['blow', 'blow'])
    expect(names.map((x) => x.id)).toEqual(['corporate.gate', plan5.pipeRail.v])
    // found in the riser going down the page, as he went into the drain, under its top (ruling T80 d)
    const rail = L.railOf(plan5.pipeRail.v).points
    const knee = rail[plan5.pipeBend.v]!
    expect(rail[plan5.pipeBend.v - 1]![0]).toBe(knee[0])
    expect(rail[plan5.pipeBend.v - 1]![1]!).toBeLessThan(knee[1]!)
    expect(knee[0]).toBe(head[0])
    // a whole frame and more from pipeIn to the lid: whatever the clock's phase, one picture at least shows him in the riser before the knock
    expect(r.out.bend.t).toBeGreaterThanOrEqual(r.when('pipeIn') + 1 / fps)
    expect(r.out.bend.t).toBeLessThan(r.when('pipeIn') + plan5.pipeGiveMore.v / fps)
    for (let i = 0; i < 12; i++) { const q = reckon(13 + i / (fps * 12)); expect(q.frame(q.when('pipeTurn1'))).toBeGreaterThan(q.frame(q.when('pipeIn'))) }
    expect(r.out.bend.from).toBeGreaterThan(0)
    expect(r.out.bend.from).toBeLessThan(knee[1]! - rail[plan5.pipeBend.v - 1]![1]!)
  })

  // THE PIPE (ruling T106). His place and his speed in it, read from the legs as the take's reader reads them (kit/path.ts: a free leg, its height by
  // the knots of zy against the page's y).
  const pipes = r.legs.filter((x) => x.st === 'pipe')
  const inPipe = (t: number): { at: number[]; speed: number } => {
    let leg = pipes[0]!
    for (const x of pipes) if (x.t <= t + 1e-12) leg = x
    const u = t - leg.t
    const a = leg.acc ?? [0, 0]
    const y = leg.p![1]! + leg.v![1]! * u + 0.5 * a[1]! * u * u
    const vx = leg.v![0]! + a[0]! * u
    const vy = leg.v![1]! + a[1]! * u
    const [k0, k1] = [leg.zy![0]!, leg.zy![1]!]
    const slope = (k1[1]! - k0[1]!) / (k1[0]! - k0[0]!)
    const z = y <= k0[0]! ? k0[1]! : y >= k1[0]! ? k1[1]! : k0[1]! + slope * (y - k0[0]!)
    return { at: [leg.p![0]! + leg.v![0]! * u + 0.5 * a[0]! * u * u, y, z], speed: Math.hypot(vx, vy, slope * vy) }
  }
  const step3 = (a: number[], b: number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)
  // THURSDAY'S FILM on its first three played frames (5334, 5335, 5336), from the old film's own pose (MEASURED by pin_take_5, December 4, with the
  // scene laid and Thursday's list): his place in page pixels on 5334, and what he goes a frame down the page and sinks. 96 page pixels a ball; his
  // middle is drawn 49 pixels over the pose's height, the take's height is the floor under him, half a ball under his middle.
  const THURSDAY = { x: 293, y: 5194.481471493955, z: -21.815, down: 20.0155, sinks: 2.885 }
  const pace = Math.hypot(THURSDAY.down, THURSDAY.sinks) / L.BALL

  it('rides the drawn tube from the riser to the take\'s end: legs of the pipe, two blows on its turns, by name', () => {
    expect(pipes.length).toBeGreaterThan(3)
    for (const x of pipes) {
      expect(x.k).toBe('free')
      expect(x.zy!.length).toBe(2)
    }
    expect(r.legs.some((x) => x.k === 'rail' && x.id === plan5.pipeRail.v)).toBe(false)
    const turns = ['pipeTurn1', 'pipeTurn2'].map((n) => r.names.find((x) => x.name === n)!)
    expect(turns.map((x) => x.kind)).toEqual(['blow', 'blow'])
    expect(turns.map((x) => x.id)).toEqual([plan5.pipeRail.v, plan5.pipeRail.v])
    expect(r.when('pipeIn')).toBeLessThan(turns[0]!.t)
    expect(turns[0]!.t).toBeLessThan(turns[1]!.t)
    expect(turns[1]!.t).toBeLessThan(r.out.tEnd)
    expect(turns[0]!.t).toBe(r.out.bend.t)
    expect(r.names.filter((x) => x.name.startsWith('pipeTurn')).length).toBe(2)
    const climb = r.causes.find((c) => c.name === 'pipeClimb')!
    expect(climb.t0).toBe(r.when('pipeIn'))
    expect(climb.t1).toBeCloseTo(r.out.tEnd, 9)
  })

  it('lies on the middle line of the tube as the page draws it, from the riser\'s top to the end (ruling T106 a)', () => {
    expect(plan5.tubeBend.v * L.BALL).toBeCloseTo(TUBE.bend, 9)
    expect(plan5.tubeChords.v % 2).toBe(0)
    const way: number[][] = []
    for (let i = 0; i <= 4000; i++) { const w = drainWay(i / 4000); way.push([w.x, w.y, w.z]) }
    const off = (q: number[]): number => {
      let best = Infinity
      for (let i = 1; i < way.length; i++) {
        const a = way[i - 1]!
        const b = way[i]!
        const d = [b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!]
        const dd = d[0]! * d[0]! + d[1]! * d[1]! + d[2]! * d[2]!
        const k = dd > 0 ? Math.max(0, Math.min(1, ((q[0]! - a[0]!) * d[0]! + (q[1]! - a[1]!) * d[1]! + (q[2]! - a[2]!) * d[2]!) / dd)) : 0
        best = Math.min(best, step3(q, [a[0]! + d[0]! * k, a[1]! + d[1]! * k, a[2]! + d[2]! * k]))
      }
      return best
    }
    const t0 = r.when('pipeTurn1')
    let worst = 0
    for (let i = 0; i <= 600; i++) {
      const q = inPipe(t0 + ((r.out.tEnd - t0) * i) / 600).at
      worst = Math.max(worst, off([q[0]! * L.BALL, q[1]! * L.BALL, (q[2]! + 0.5) * L.BALL]))
    }
    expect(worst / L.BALL).toBeLessThan(2e-3)
    // under the riser's top he comes up the rail's own riser, under the page, never off its line across the table
    const rail = L.railOf(plan5.pipeRail.v).points
    for (let i = 0; i <= 20; i++) {
      const q = inPipe(r.when('pipeIn') + ((t0 - r.when('pipeIn')) * i) / 20).at
      expect(q[0]).toBeCloseTo(rail[plan5.pipeBend.v]![0]!, 9)
      expect(q[1]!).toBeLessThanOrEqual(rail[plan5.pipeBend.v]![1]! + 1e-9)
      expect(q[2]!).toBeLessThanOrEqual(plan5.tubeFloor.v + 1e-9)
    }
  })

  it('goes in at the drain\'s pace and loses speed only at the two turns, each a named blow; between the turns he does not slow (ruling T106 b, g)', () => {
    const eps = 1e-7
    const [t1, t2] = [r.when('pipeTurn1'), r.when('pipeTurn2')]
    const rail = L.railOf(plan5.pipeRail.v).points
    const [foot, top, corner, mouth] = [rail[plan5.pipeBend.v - 1]!, [rail[plan5.pipeBend.v]![0]!, rail[plan5.pipeBend.v]![1]!, plan5.tubeFloor.v], [rail[plan5.pipeBend.v + 1]![0]!, rail[plan5.pipeBend.v + 1]![1]!, plan5.tubeFloor.v], rail[plan5.pipeBend.v + 2]!]
    // the first frames in the pipe have the speed the drain left him, less only what the riser's rise takes
    const chute = r.legs.find((x) => x.k === 'rail' && x.id === plan5.outRail.v)!
    const s = chute.s!.at(-1)!
    const u = r.when('pipeIn') - s.t
    const drop = L.railOf(plan5.outRail.v).points.slice(-2)
    const steep = step3(drop[1]!, drop[0]!) / Math.hypot(drop[1]![0]! - drop[0]![0]!, drop[1]![1]! - drop[0]![1]!)
    expect(inPipe(r.when('pipeIn')).speed).toBeCloseTo((s.a[1]! + 2 * s.a[2]! * u) * steep, 6)
    expect(inPipe(r.when('pipeIn')).speed).toBeGreaterThan(full / 2)
    expect(inPipe(t1 - eps).speed).toBeGreaterThan(0.9 * inPipe(r.when('pipeIn')).speed)
    // WAY D. At the riser's top the tube's round wall stands at half the turn: a dead blow, he keeps what he has along it
    expect(plan5.pipeGive.v).toBe(true)
    expect(plan5.pipeTurnBounce.v).toBe(0)
    const r0 = [top[0]! - foot[0]!, top[1]! - foot[1]!, top[2]! - foot[2]!].map((v) => v / step3(top, foot))
    const r1 = [corner[0]! - top[0]!, corner[1]! - top[1]!, corner[2]! - top[2]!].map((v) => v / step3(corner, top))
    const turnLid = Math.acos(r0[0]! * r1[0]! + r0[1]! * r1[1]! + r0[2]! * r1[2]!)
    expect(inPipe(t1 + eps).speed / inPipe(t1 - eps).speed).toBeCloseTo(Math.cos(turnLid / 2), 4)
    // the last bend's wall GIVES under his blow: it leaves him less than a dead wall at half the turn would, and just what brings him to the take's
    // end at the join's pace; the give is a named cause on the blow's own moment
    const e0 = [corner[0]! - top[0]!, corner[1]! - top[1]!, corner[2]! - top[2]!].map((v) => v / step3(corner, top))
    const e1 = [mouth[0]! - corner[0]!, mouth[1]! - corner[1]!, mouth[2]! - corner[2]!].map((v) => v / step3(mouth, corner))
    const turn = Math.acos(e0[0]! * e1[0]! + e0[1]! * e1[1]! + e0[2]! * e1[2]!)
    const kept = inPipe(t2 + eps).speed / inPipe(t2 - eps).speed
    expect(kept).toBeLessThan(Math.cos(turn / 2))
    expect(kept).toBeGreaterThan(plan5.giveLeast.v)
    expect(inPipe(r.out.tEnd).speed).toBeCloseTo(plan5.joinPace.v, 6)
    expect(r.causes.find((x) => x.name === 'pipeGive')).toEqual({ name: 'pipeGive', t0: t2, t1: t2 })
    // between the blows he goes faster than two thirds of full: the level tube is not slow
    expect(inPipe(t1 + eps).speed).toBeGreaterThan((2 * full) / 3)
    // each blow takes more than a fifth: a fall a viewer sees, at a named cause
    expect(inPipe(t1 + eps).speed).toBeLessThan(0.8 * inPipe(t1 - eps).speed)
    expect(inPipe(t2 + eps).speed).toBeLessThan(0.8 * inPipe(t2 - eps).speed)
    // from the first blow on he never slows but at the second: level on the level run, faster down the bend and the outlet
    let before = inPipe(t1 + eps).speed
    const level0 = before
    for (let i = 1; i <= 2000; i++) {
      const t = t1 + eps + ((r.out.tEnd - t1 - eps) * i) / 2000
      const now = inPipe(t).speed
      if (!(t - (r.out.tEnd - t1) / 2000 <= t2 && t > t2)) expect(now).toBeGreaterThanOrEqual(before - 1e-9)
      if (inPipe(t).at[1]! < corner[1]! - plan5.tubeBend.v && t < t2) expect(now).toBeCloseTo(level0, 9)
      before = now
    }
  })

  it('ends at Thursday\'s own place of its first played frame, at Thursday\'s pace within a tenth (rulings T106 a, b, l)', () => {
    // the place: the pose of 5334 in the page's own count
    expect(r.out.pEnd[0]).toBeCloseTo(THURSDAY.x / L.BALL, 3)
    expect(r.out.pEnd[1]).toBeCloseTo(THURSDAY.y / L.BALL, 5)
    expect(Math.abs(r.out.pEnd[2]! - ((THURSDAY.z + 49) / L.BALL - 0.5))).toBeLessThan(0.002)
    const here = inPipe(r.out.tEnd)
    expect(step3(here.at, r.out.pEnd)).toBeLessThan(1e-6)
    const rail = L.railOf(plan5.pipeRail.v).points
    expect(rail.at(-1)![1]! - r.out.pEnd[1]!).toBeCloseTo(plan5.pipeEndBefore.v, 9)
    expect(r.out.pEnd[1]!).toBeGreaterThan(rail.at(-2)![1]! + plan5.tubeBend.v)
    // the pace: his speed at the end and each of his last three steps, against what Thursday goes a frame on 5334 to 5336
    expect(Math.abs(here.speed / fps / pace - 1)).toBeLessThan(0.1)
    expect(plan5.joinPace.v).toBeCloseTo(pace * fps, 4)
    for (let k = 0; k < 3; k++) {
      const step = step3(inPipe(r.out.tEnd - k / fps).at, inPipe(r.out.tEnd - (k + 1) / fps).at)
      expect(Math.abs(step / pace - 1)).toBeLessThan(0.1)
    }
    // and he goes the way Thursday goes: straight down the page, sinking as Thursday sinks
    const back = inPipe(r.out.tEnd - 1 / fps).at
    expect(here.at[0]! - back[0]!).toBeCloseTo(0, 9)
    expect((back[2]! - here.at[2]!) / (here.at[1]! - back[1]!)).toBeCloseTo(THURSDAY.sinks / THURSDAY.down, 3)
  })

  // read from the take itself as soon as it holds the flight
  const inTake = take.causes.some((c) => c.name === 'doorSling') && !take.names.some((x) => x.name === 'doorCatch')
  it.skipIf(!inTake)('holds in the take: in the air from the throw to the door, never under the ruled speed at the door', () => {
    for (let n = frameOf('rampThrow') + 1; n < frameOf('hqStrike'); n++) expect(ballAt(n).st).toBe('air')
    expect(ballAt(frameOf('hqStrike') - 1).speed).toBeGreaterThanOrEqual((plan5.strikeLeast.v * full) / 10)
    for (let n = frameOf('arcTop') + 1; n < frameOf('hqStrike'); n++) expect(ballAt(n).speed).toBeGreaterThanOrEqual(ballAt(n - 1).speed - 1e-6)
    expect(frameOf('s05')).toBe(frameOf('burstStreet'))
    for (let n = frameOf('hqStrike'); n < frameOf('doorSling'); n++) expect(ballAt(n).st).toBe('door')
    for (let n = frameOf('doorSling'); n < frameOf('drainIn'); n++) expect(ballAt(n).st).toBe('roll')
    expect(frameOf('windowsRoof')).toBeLessThan(frameOf('shot5.6'))
    // THE TEST OF THE SCENE on this span: from the strike to the take's end his speed on a frame is lower than on the frame before only where a
    // blow lands on him (the strike, the pipe's two knocks) or across the cut into the riser, where the climb takes it under its own named cause
    const blows = [frameOf('hqStrike'), frameOf('pipeTurn1'), frameOf('pipeTurn2')]
    for (let n = frameOf('hqStrike'); n < frameOf('out'); n++) {
      const fell = ballAt(n).speed < ballAt(n - 1).speed - 1e-6
      const climbing = n >= frameOf('shot5.6') && n <= frameOf('pipeTurn1')
      if (fell) expect(blows.includes(n) || climbing).toBe(true)
    }
    // never near half pace before the last blow; after it, the join's pace
    for (let n = frameOf('hqStrike'); n < frameOf('pipeTurn2'); n++) expect(ballAt(n).speed).toBeGreaterThan((2 * full) / 3)
    for (let n = frameOf('pipeTurn2'); n < frameOf('out'); n++) expect(ballAt(n).speed).toBeGreaterThan(0.9 * plan5.joinPace.v)
  })
  // read from the take as soon as it holds the pipe's two blows (the 694 clock, ruling T106 f)
  const turned = take.causes.some((c) => c.name === 'pipeGive')
  it.skipIf(!turned)('holds in the take: both blows of the pipe before the end, the end on an even frame at Thursday\'s place and pace', () => {
    expect(frameOf('pipeIn')).toBeLessThan(frameOf('pipeTurn1'))
    expect(frameOf('pipeTurn1')).toBeLessThan(frameOf('pipeTurn2'))
    expect(frameOf('pipeTurn2')).toBeLessThan(frameOf('out') - 3)
    expect(frameOf('out') % 2).toBe(0)
    const end = ballAt(frameOf('out'))
    expect(end.y).toBeCloseTo(THURSDAY.y / L.BALL, 2)
    expect(Math.abs(end.z - ((THURSDAY.z + 49) / L.BALL - 0.5))).toBeLessThan(0.003)
    for (let n = frameOf('out') - 2; n <= frameOf('out'); n++) {
      const a = ballAt(n - 1)
      const b = ballAt(n)
      expect(Math.abs(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / pace - 1)).toBeLessThan(0.1)
    }
    for (let n = frameOf('pipeTurn1') + 1; n < frameOf('pipeTurn2'); n++) expect(ballAt(n).speed).toBeGreaterThanOrEqual(ballAt(n - 1).speed - 1e-6)
  })
})
