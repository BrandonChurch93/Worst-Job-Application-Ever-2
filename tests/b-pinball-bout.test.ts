import { describe, expect, it } from 'vitest'
import plan from '../src/scenes/pinball/take-plan.json'
import plan5 from '../src/scenes/pinball/take-plan-span5-bout.json'
import * as L from '../src/table/layout'
import { ballAt, frameOf, rateAt, take } from '../src/scenes/pinball/kit/path'
import { makeSim } from '../pipeline/change002/pinball-sim.mjs'
import { span5 } from '../pipeline/change002/pinball-take-span5.mjs'
import { boutName } from '../pipeline/change002/pinball-take-bout.mjs'


// The door's bout (take-plan-span5-bout.json: the backhand's plan with its switch hqBout on, ruling T129 c part a), reckoned here by the span's own
// module from a stand-in click3 on the Street; and, once the take holds the bout, the same laws read from the take.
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
const reckon = (t0: number, file = 'take-plan-span5-bout.json') => {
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


describe('the pinball take, the door\'s bout: round after round between the revolving door and the two Corporate slingshots', () => {
  const r = reckon(13)
  const post = L.holdOf('corporate.revolving').c as V
  const rounds = plan5.boutRounds.v
  const K = rounds.map((_, i) => i + 2)
  const tC1 = r.when('doorCatch')
  const tD = r.when('doorSling')
  const legs = r.legs.filter((x) => x.t >= tC1 - 1e-12 && x.t < r.when('drainIn') - 1e-12)
  const turn = (c: Leg, u: number): number => { const [a, w, h] = c.th![0]!.a as [number, number, number]; return a + w * u + h * u * u }
  const pace = (c: Leg, u: number): number => { const [, w, h] = c.th![0]!.a as [number, number, number]; return (w + 2 * h * u) * c.r! }
  const on = (c: Leg, u: number): V => [post[0]! + c.r! * Math.cos(turn(c, u)), post[1]! + c.r! * Math.sin(turn(c, u))]
  const round = (i: number) => {
    const k = K[i]!
    const [carry, flung, kicked] = legs.slice(3 * i, 3 * i + 3) as [Leg, Leg, Leg]
    return { k, q: rounds[i]!, carry, flung, kicked, next: legs[3 * i + 3]!, t0: i === 0 ? tC1 : r.when(boutName('doorCatch', k - 1)), tA: r.when(boutName('doorFling', k)), tB: r.when(boutName('slingBack', k)), tC: r.when(boutName('doorCatch', k)) }
  }

  it('builds every name in one place: the first of a kind bare, the later ones with their number', () => {
    expect(boutName('doorCatch', 1)).toBe('doorCatch')
    expect(boutName('doorCatch', 2)).toBe('doorCatch.2')
    expect(boutName('slingBack', 5)).toBe('slingBack.5')
  })

  it('is on only in its own plan, behind the backhand, and names each round\'s three contacts in their order', () => {
    expect(plan5.hqSling.v).toBe(true)
    expect(plan5.hqBackhand.v).toBe(true)
    expect(plan5.hqBout.v).toBe(true)
    expect(rounds.length).toBeGreaterThanOrEqual(2)
    expect(legs.map((x) => x.k + ' ' + x.st)).toEqual([...rounds.flatMap(() => ['carry door', 'free roll', 'free roll']), 'carry door', 'free roll'])
    const order = ['hqStrike', 'doorFling', 'slingBack', 'doorCatch', ...K.flatMap((k) => ['doorFling', 'slingBack', 'doorCatch'].map((n) => boutName(n, k))), 'doorSling', 'drainIn', 'pipeIn']
    for (let i = 1; i < order.length; i++) expect(r.when(order[i]!)).toBeGreaterThan(r.when(order[i - 1]!))
    rounds.forEach((q, i) => {
      // the wing's letting go is a cue (nothing strikes him there); the catch is a blow
      for (const [n, kind] of [['doorFling', 'cue'], ['doorCatch', 'blow']] as const) expect(r.names.filter((x) => x.name === boutName(n, K[i]!))).toEqual([{ name: boutName(n, K[i]!), t: r.when(boutName(n, K[i]!)), kind, id: 'corporate.revolving' }])
      expect(r.names.filter((x) => x.name === boutName('slingBack', K[i]!))).toEqual([{ name: boutName('slingBack', K[i]!), t: r.when(boutName('slingBack', K[i]!)), kind: 'blow', id: q.on }])
    })
    // by the backhand's own plan none of it is there, and that plan's span is what it was
    const back = reckon(13, 'take-plan-span5-backhand.json')
    expect(back.names.some((x) => /\.\d+$/.test(x.name) && /^(doorFling|slingBack|doorCatch)\./.test(x.name))).toBe(false)
    expect(back.stops.length).toBe(2)
    expect(back.when('doorCatch')).toBe(tC1)
    expect(back.legs.filter((x) => x.t < tC1 - 1e-12)).toEqual(r.legs.filter((x) => x.t < tC1 - 1e-12))
  })

  it('goes to the right slingshot and the left one in turn: a figure of eight through the post', () => {
    const sides = rounds.map((q) => L.table.slings.find((s) => s.id === q.on)!.side)
    for (let i = 1; i < sides.length; i++) expect(sides[i]).not.toBe(sides[i - 1])
    expect(sides[0]).toBe('right')
    for (let i = 0; i < rounds.length; i++) {
      const x = round(i)
      // he crosses the post's line on the way out and on the way back
      expect(Math.sign(x.kicked.p![0]! - post[0]!)).toBe(sides[i] === 'right' ? 1 : -1)
    }
  })

  it('each round: the catching wing takes him round, his pace rising from half or more, and lets him go along its circle', () => {
    for (let i = 0; i < rounds.length; i++) {
      const x = round(i)
      expect(x.carry.t).toBe(x.t0)
      expect(x.carry.c).toEqual(post)
      expect(pace(x.carry, 0)).toBeCloseTo(x.q.in * full, 9)
      expect(pace(x.carry, 0)).toBeGreaterThanOrEqual(full / 2)
      expect(pace(x.carry, x.tA - x.t0)).toBeCloseTo(x.q.out * full, 9)
      expect(x.q.out).toBeLessThanOrEqual(1)
      for (let j = 1; j <= 20; j++) expect(pace(x.carry, ((x.tA - x.t0) * j) / 20)).toBeGreaterThan(pace(x.carry, ((x.tA - x.t0) * (j - 1)) / 20))
      expect(turn(x.carry, x.tA - x.t0) - turn(x.carry, 0)).toBeGreaterThan(0)
      expect(turn(x.carry, x.tA - x.t0) - turn(x.carry, 0)).toBeLessThan(2 * Math.PI)
      const th = turn(x.carry, x.tA - x.t0)
      expect(x.flung.t).toBe(x.tA)
      expect(x.flung.p![0]).toBeCloseTo(on(x.carry, x.tA - x.t0)[0]!, 9)
      expect(x.flung.p![1]).toBeCloseTo(on(x.carry, x.tA - x.t0)[1]!, 9)
      expect(x.flung.v![0]).toBeCloseTo(-Math.sin(th) * x.q.out * full, 9)
      expect(x.flung.v![1]).toBeCloseTo(Math.cos(th) * x.q.out * full, 9)
      expect(x.flung.acc).toEqual([0, g])
      expect(r.causes.find((c) => c.name === boutName('doorFling', x.k))).toEqual({ name: boutName('doorFling', x.k), t0: x.t0, t1: x.tA })
    }
  })

  it('each round: he strikes the slingshot\'s own face, nothing before it, on the plan\'s frame, and is kicked back inside its cone at half pace or more', () => {
    for (let i = 0; i < rounds.length; i++) {
      const x = round(i)
      const sl = L.table.slings.find((s) => s.id === x.q.on)!
      const h = S.fly(x.flung.p!, x.flung.v!, 0, x.tA, 1, S.thing(0, 'corporate.revolving') ?? null)!
      expect(h.th.id).toBe(x.q.on)
      expect(x.tA + h.T).toBeCloseTo(x.tB, 9)
      expect((x.tB - x.t0) * fps).toBeCloseTo(x.q.slingFrames, 6)
      expect(x.kicked.p![0]).toBeCloseTo(h.p[0]!, 9)
      expect(x.kicked.p![1]).toBeCloseTo(h.p[1]!, 9)
      const along = dot(sub(h.p, sl.a), unit(sub(sl.c, sl.a)))
      expect(along).toBeGreaterThan(0.25)
      expect(along).toBeLessThan(len(sub(sl.c, sl.a)) - 0.25)
      const off = Math.acos(dot(unit(x.kicked.v!), h.n)) * deg
      expect(off).toBeCloseTo(Math.abs(x.q.off), 6)
      expect(off).toBeLessThanOrEqual(plan.kickCone.v)
      expect(len(x.kicked.v!)).toBeGreaterThanOrEqual(full / 2)
      expect(len(x.kicked.v!)).toBeLessThanOrEqual(full)
    }
  })

  it('each round: kicked back he meets the door\'s circle on the plan\'s frame, nothing in between, most of his way against the wing\'s turning', () => {
    for (let i = 0; i < rounds.length; i++) {
      const x = round(i)
      const u = x.tC - x.tB
      expect(u * fps).toBeCloseTo(x.q.catchFrames, 6)
      expect(S.fly(x.kicked.p!, x.kicked.v!, 0, x.tB, u - 1 / (fps * 8), S.thing(0, x.q.on) ?? null)).toBe(null)
      const at = [x.kicked.p![0]! + x.kicked.v![0]! * u, x.kicked.p![1]! + x.kicked.v![1]! * u + 0.5 * g * u * u]
      expect(x.next.t).toBe(x.tC)
      expect(len(sub(at, post))).toBeCloseTo(x.next.r!, 6)
      expect(on(x.next, 0)[0]).toBeCloseTo(at[0]!, 6)
      expect(on(x.next, 0)[1]).toBeCloseTo(at[1]!, 6)
      const th = turn(x.next, 0)
      const against = -dot(unit([x.kicked.v![0]!, x.kicked.v![1]! + g * u]), [-Math.sin(th), Math.cos(th)])
      expect(against).toBeGreaterThanOrEqual(x.q.headOn)
      expect(against).toBeGreaterThan(0.7)
      expect(against).toBeLessThan(0.95)
    }
  })

  it('closes: every round shorter than the one before, the hard blows six frames apart or more and on even frames, the door quicker at each letting go but the first', () => {
    const film = rounds.map((q) => q.stop + q.slingFrames + q.catchFrames)
    for (let i = 1; i < film.length; i++) expect(film[i]!).toBeLessThan(film[i - 1]!)
    for (const q of rounds) {
      expect(q.stop).toBe(2)
      expect((q.stop + q.slingFrames) % 2).toBe(0)
      expect(q.catchFrames % 2).toBe(0)
      expect(q.stop + q.slingFrames).toBeGreaterThanOrEqual(6)
      expect(q.catchFrames).toBeGreaterThanOrEqual(6)
    }
    expect(Math.max(...film)).toBeLessThanOrEqual(80)
    expect(rounds[rounds.length - 1]!.out).toBe(1)
    for (let i = 2; i < rounds.length; i++) expect(rounds[i]!.out).toBeGreaterThan(rounds[i - 1]!.out)
  })

  it('hands every stand to the take\'s clock in the order of time: the strike, the backhand\'s catch, then each round\'s catch', () => {
    expect(r.stops).toEqual([[r.when('hqStrike'), plan5.backStrikeStop.v], [tC1, plan5.backCatchStop.v], ...rounds.map((q, i) => [r.when(boutName('doorCatch', K[i]!)), q.stop])])
    for (let i = 1; i < r.stops.length; i++) expect(r.stops[i]![0]!).toBeGreaterThan(r.stops[i - 1]![0]!)
  })

  it('ends as the backhand ends: the last catch\'s wing throws him down the carpet, the tower pays from that catch, at any phase of the clock', () => {
    for (let i = 1; i < 3; i++) {
      const q = reckon(13 + i / (fps * 3))
      const tL = q.when(boutName('doorCatch', K[K.length - 1]!))
      expect((q.when('doorSling') - tL) * fps).toBeCloseTo(plan5.backFrames.v, 6)
      expect(q.causes.find((x) => x.name === 'doorSling')).toEqual({ name: 'doorSling', t0: tL, t1: q.when('doorSling') })
      expect(q.when('window.1') - tL).toBeCloseTo(plan5.payAfter.v / fps, 9)
      expect(q.when('windowsRoof')).toBeLessThan(q.when('pipeIn'))
      expect(q.legs.some((x) => x.st === 'house')).toBe(false)
    }
    const last = legs[legs.length - 2]!
    const slung = legs[legs.length - 1]!
    expect(pace(last, 0)).toBeGreaterThanOrEqual(full / 2)
    expect(len(slung.v!)).toBeCloseTo(full, 9)
    expect(Math.abs(Math.atan2(slung.v![0]!, slung.v![1]!)) * deg).toBeLessThan(5)
    expect(slung.t).toBe(tD)
  }, 120000)

  // read from the take itself as soon as it holds the bout
  const inTake = take.names.some((x) => x.name === boutName('doorCatch', 2))
  it.skipIf(!inTake)('holds in the take: the hard blows on even frames, the take standing only on its named stands, he never under half pace between them', () => {
    const hard = ['doorCatch', ...K.flatMap((k) => [boutName('slingBack', k), boutName('doorCatch', k)])]
    for (const n of hard) expect(frameOf(n) % 2).toBe(0)
    for (let i = 1; i < hard.length; i++) expect(frameOf(hard[i]!) - frameOf(hard[i - 1]!)).toBeGreaterThanOrEqual(6)
    const a = frameOf('doorCatch')
    // to the end of the last round's stand: what follows it is the last throw, or the save where the take holds one
    const z = frameOf(boutName('doorCatch', K[K.length - 1]!)) + 2
    const stands = ['doorCatch', ...K.map((k) => boutName('doorCatch', k))].flatMap((n) => [frameOf(n), frameOf(n) + 1])
    const still: number[] = []
    for (let n = a; n < z; n++) if (rateAt(n) === 0) still.push(n)
    expect(still).toEqual(stands)
    const moved = (n: number): number => Math.hypot(ballAt(n).x - ballAt(n - 1).x, ballAt(n).y - ballAt(n - 1).y)
    for (let n = a + 3; n <= z; n++) if (!still.includes(n - 1) && rateAt(n - 1) >= 1) expect(moved(n)).toBeGreaterThan((0.45 * full) / fps)
  })
})
