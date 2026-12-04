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
interface Leg { t: number; k: string; st: string; id?: string; p?: V; v?: V; acc?: V; z?: number; zy?: V[]; s?: { t: number; a: number[] }[] }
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
  const out = span5(H, { t: t0, p: [12, 45.25] }) as { tEnd: number; pEnd: V; cuts: [string, number, string][]; strike: { t: number; p: V; v: V }; roof: { t: number; p: V }; glass: { under: number; across: number; frames: number }; bend: { t: number; from: number } }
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

  it('is carried up HQ step by step: the lobby, four floors of glass, the roof\'s slab, evenly; the roof bursts after the sixth; given back within one second', () => {
    const hq = L.table.models.find((m) => m.id === 'corporate.hq')!
    const steps = Array.from({ length: plan5.glassFloors.v + 2 }, (_, k) => r.when('window.' + (k + 1)))
    expect(steps.length).toBe(6)
    for (let k = 1; k < steps.length; k++) expect(steps[k]! - steps[k - 1]!).toBeCloseTo((k === 1 ? plan5.lobbyFrames.v : plan5.floorFrames.v) / fps, 9)
    expect(r.when('windowFirst')).toBe(steps[0])
    expect(r.when('windowsRoof') - steps.at(-1)!).toBeCloseTo(plan5.roofAfter.v / fps, 9)
    expect(r.when('windowsRoof') - r.when('hqDoorsIn')).toBeLessThanOrEqual(1)
    expect((r.when('windowsRoof') - r.when('hqStrike')) * fps).toBeGreaterThan(30)
    expect((r.when('windowsRoof') - r.when('hqStrike')) * fps).toBeLessThan(36)
    const lifts = r.legs.filter((x) => x.st === 'house' && x.zy)
    expect(lifts.length).toBe(2)
    const [lobby, glass] = lifts as [Leg, Leg]
    // his foot's level against the place down the table: from Corporate's floor, to where his top meets the lowest glass, to where it meets the slab
    expect(lobby.zy![0]![1]).toBeCloseTo(L.floorZ(0), 9)
    expect(lobby.zy![1]![1]! + 1).toBeCloseTo(L.floorZ(0) + plan5.lobbyHigh.v, 9)
    expect(glass.zy![0]).toEqual(lobby.zy![1])
    expect(glass.zy![1]![1]! + 1).toBeCloseTo(L.floorZ(0) + hq.h! - plan5.roofSlab.v, 9)
    // each step of glass on its own frame: his top at the foot of glass floor k on window.(k + 1)
    const high = (hq.h! - plan5.roofSlab.v - plan5.lobbyHigh.v) / plan5.glassFloors.v
    for (let k = 1; k <= plan5.glassFloors.v; k++) {
      const u = (r.when('window.' + (k + 1)) - glass.t) / ((plan5.glassFloors.v * plan5.floorFrames.v) / fps)
      expect(glass.zy![0]![1]! + u * (glass.zy![1]![1]! - glass.zy![0]![1]!) + 1 - L.floorZ(0)).toBeCloseTo(plan5.lobbyHigh.v + (k - 1) * high, 9)
    }
    // inside the house, behind its front glass, all the way up
    for (const k of [...lobby.zy!, ...glass.zy!]) { expect(k[0]! + 0.5).toBeLessThan(hq.box[1]! + hq.box[3]!); expect(k[0]! - 0.5).toBeGreaterThan(hq.box[1]!) }
    // through the lobby at about the speed he came in with; no step of the lift under a seventh of full
    const run = r.legs.find((x) => x.st === 'house' && !x.zy)!
    const pace = (x: Leg) => Math.hypot(x.zy![0]![0]! - x.zy![1]![0]!, x.zy![0]![1]! - x.zy![1]![1]!) / ((x === lobby ? plan5.lobbyFrames.v : plan5.glassFloors.v * plan5.floorFrames.v) / fps)
    expect(Math.abs(pace(lobby) - len(run.v!)) / len(run.v!)).toBeLessThan(0.1)
    expect(pace(glass)).toBeGreaterThan(full / 7)
    expect(pace(glass)).toBeLessThan(pace(lobby))
    const held = r.causes.find((x) => x.name === 'houseLift')!
    expect(held.t0).toBe(r.when('hqDoorsIn'))
    expect(held.t1).toBe(r.when('window.6'))
    for (const g of r.legs.filter((x) => x.t >= r.when('hqDoorsIn') && x.t < r.when('window.6'))) expect(g.st).toBe('house')
  })

  it('falls back from the roof\'s slab, is thrown by the roof\'s burst through the top of HQ\'s front, and comes down whole on the carpet in about 8 frames', () => {
    const hq = L.table.models.find((m) => m.id === 'corporate.hq')!
    const carpet = L.table.flats.find((x) => x.id === 'corporate.carpet')!
    const [back, out] = r.legs.filter((x) => x.st === 'air' && x.t >= r.when('window.6')) as [Leg, Leg]
    expect(back.t).toBe(r.when('window.6'))
    expect(out.t).toBe(r.when('windowsRoof'))
    // moving on every frame between the slab and the burst (ruling T76 a)
    expect(back.zy![0]![1]).not.toBe(back.zy!.at(-1)![1])
    // thrown at full, under the pull alone
    expect(out.acc).toEqual([0, 0])
    const vz = (out.zy![1]![1]! - out.zy![0]![1]!) / ((out.zy![1]![0]! - out.zy![0]![0]!) / out.v![1]!)
    expect(Math.hypot(out.v![1]!, vz) / full).toBeCloseTo(1, 1)
    expect(out.v![0]).toBe(0)
    expect(out.v![1]).toBeGreaterThan(0)
    const air = (r.when('winLand') - r.when('windowsRoof')) * fps
    expect(air).toBeGreaterThan(6)
    expect(air).toBeLessThan(10)
    // under the roof where he goes through the glass, and whole on the carpet where he lands
    expect(r.out.glass.under - 0.5).toBeGreaterThanOrEqual(plan5.roofSlab.v)
    expect(hq.h! - r.out.glass.under - 0.5).toBeGreaterThanOrEqual(plan5.lobbyHigh.v)
    expect(r.out.glass.across).toBeCloseTo(hq.box[2]! / 2, 9)
    const land = out.zy!.at(-1)!
    expect(land[1]).toBeCloseTo(L.floorZ(0), 9)
    expect(land[0]).toBeCloseTo(carpet.box[1]! + carpet.box[3]! - plan5.landFoot.v, 6)
    expect(land[0]! - 0.5).toBeGreaterThan(hq.box[1]! + hq.box[3]!)
  })

  it('rolls from the carpet through the gap of the dead flippers into Corporate\'s drain without a turn, and the cut finds him in the pipe at the same speed', () => {
    const rollOut = r.legs.find((x) => x.st === 'roll' && x.t === r.when('winLand'))!
    expect(rollOut.v![0]).toBe(0)
    expect(rollOut.acc).toEqual([0, g])
    const gap = L.table.flippers.filter((f) => f.tier === 0).map((f) => f.pivot[0]!)
    expect(Math.min(...gap)).toBeLessThan(rollOut.p![0]!)
    expect(Math.max(...gap)).toBeGreaterThan(rollOut.p![0]!)
    const chute = r.legs.find((x) => x.k === 'rail' && x.id === plan5.outRail.v)!
    const pipe = r.legs.find((x) => x.k === 'rail' && x.st === 'pipe')!
    expect(chute.t).toBe(r.when('drainIn'))
    expect(pipe.t).toBe(r.when('pipeIn'))
    expect(pipe.id).toBe(plan5.pipeRail.v)
    expect(r.when('winLand')).toBeLessThan(r.when('drainIn'))
    expect(r.when('drainIn')).toBeLessThan(r.when('pipeIn'))
    expect(r.when('pipeIn')).toBeLessThan(r.out.tEnd)
    // no leg after the landing has any speed across the table: no turn on the way out (ruling T66 k)
    const names = r.names.filter((x) => ['winLand', 'drainIn', 'pipeIn'].includes(x.name))
    expect(names.map((x) => x.kind)).toEqual(['blow', 'blow', 'blow'])
    expect(names.map((x) => x.id)).toEqual(['corporate.carpet', 'corporate.gate', plan5.pipeRail.v])
    // found above the bend going down the page, as he went into the drain, and takes the bend the plan's frames later (ruling T80 d)
    const rail = L.railOf(plan5.pipeRail.v).points
    const knee = rail[plan5.pipeBend.v]!
    expect(rail[plan5.pipeBend.v - 1]![0]).toBe(knee[0])
    expect(rail[plan5.pipeBend.v - 1]![1]!).toBeLessThan(knee[1]!)
    expect(knee[0]).toBe(rollOut.p![0])
    expect(r.out.bend.t).toBeGreaterThan(r.when('pipeIn') + 2 / fps)
    expect(r.out.bend.t).toBeLessThan(r.when('pipeIn') + plan5.pipeMore.v / fps)
    expect(r.out.bend.from).toBeGreaterThan(0)
    expect(r.out.bend.from).toBeLessThan(knee[1]! - rail[plan5.pipeBend.v - 1]![1]!)
    // the take ends on the pipe's last stretch, the plan's balls before its end, he still going (ruling T91 C)
    const end = rail.at(-1)!
    const before = rail.at(-2)!
    expect(end[0]).toBe(before[0])
    expect(r.out.pEnd[0]).toBeCloseTo(end[0]!, 9)
    expect(r.out.pEnd[1]).toBeCloseTo(end[1]! - plan5.pipeEndBefore.v, 9)
    expect(r.out.pEnd[2]).toBeCloseTo(end[2]! - (plan5.pipeEndBefore.v * (end[2]! - before[2]!)) / (end[1]! - before[1]!), 9)
    expect(r.out.pEnd[1]!).toBeGreaterThan(before[1]!)
    const s = pipe.s!.at(-1)!
    const u = r.out.tEnd - s.t
    const far = rail.slice(1).reduce((d, q, i) => d + Math.hypot(q[0]! - rail[i]![0]!, q[1]! - rail[i]![1]!), 0)
    expect(s.a[0]! + s.a[1]! * u + s.a[2]! * u * u).toBeCloseTo(far - plan5.pipeEndBefore.v, 6)
    expect(s.a[1]! + 2 * s.a[2]! * u).toBeGreaterThan(full / 2)
    // that place has HIS MIDDLE, half a ball over the rail (the take's height is the floor under him), on the line of the picture where Thursday's
    // film has him on its first played frame, 312 down of 540 (ruling T91 C 2). Thursday's lens as STATED by pin_pose_1: where it stands, what it
    // looks at, 20 degrees high.
    const eye = [3.147, 58.572, 10.684]
    const look = [3.147, 53.764, 0.089]
    const d3 = (a: V, b: V): number => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!
    const x3 = (a: V, b: V): V => [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!]
    const u3 = (a: V): V => a.map((v) => v / Math.hypot(...a))
    const fwd = u3(look.map((v, i) => v - eye[i]!))
    const side = u3(x3(fwd, [0, 0, 1]))
    const upward = x3(side, fwd)
    const mid = [r.out.pEnd[0]!, r.out.pEnd[1]!, r.out.pEnd[2]! + 0.5].map((v, i) => v - eye[i]!)
    const down = 270 - ((270 / Math.tan((10 * Math.PI) / 180)) * d3(mid, upward)) / d3(mid, fwd)
    expect(Math.abs(down - 312)).toBeLessThan(0.5)
  })

  // read from the take itself as soon as it holds the flight
  const inTake = take.causes.some((c) => c.name === 'rampClimb')
  it.skipIf(!inTake)('holds in the take: in the air from the throw to the door, never under the ruled speed at the door', () => {
    for (let n = frameOf('rampThrow') + 1; n < frameOf('hqStrike'); n++) expect(ballAt(n).st).toBe('air')
    expect(ballAt(frameOf('hqStrike') - 1).speed).toBeGreaterThanOrEqual((plan5.strikeLeast.v * full) / 10)
    for (let n = frameOf('arcTop') + 1; n < frameOf('hqStrike'); n++) expect(ballAt(n).speed).toBeGreaterThanOrEqual(ballAt(n - 1).speed - 1e-6)
    expect(frameOf('s05')).toBe(frameOf('burstStreet'))
    for (let n = frameOf('hqDoorsIn') + 1; n < frameOf('window.6'); n++) expect(ballAt(n).st).toBe('house')
    for (let n = frameOf('hqStrike'); n < frameOf('out'); n++) expect(ballAt(n).speed).toBeGreaterThan(full / 7)
  })
})
