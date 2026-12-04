import { describe, expect, it } from 'vitest'
import before from '../src/scenes/pinball/take-turns-save.json'
import pipe from '../src/scenes/pinball/take-round-pipe.json'
import save from '../src/scenes/pinball/take-round-save.json'
import planBefore from '../src/scenes/pinball/take-plan-turns.json'
import plan from '../src/scenes/pinball/take-plan-round.json'

// his radius and the steel ball's, in balls
const R = 0.5
// seconds within which a frame's moment counts as a blow's own
const WRITTEN = 2e-6
// balls by which two middles may lie nearer than two radii and still count as touching
const TOUCH = 1e-3
// samples in one frame where he and the steel ball are followed side by side
const SAMPLES = 8
// balls a second under which the steel ball would read as standing
const MOVES = 1

type V = [number, number]
type Fly = { t: number; p: V; v: V; acc: V }
type Leg = { t: number; k: string; st: string; p?: V; v?: V; acc?: V }
type Span = { n: number; t: number; r0: number; r1: number; len: number }
type Name = { name: string; n: number; t: number; kind: string; id?: string }
type Take = { frames: Record<string, number>; fps: number; clock: Span[]; legs: Leg[]; names: Name[]; steel: { id: string; t0: number; t1: number; legs: Fly[] }[] }
const takes: [string, Take][] = [['save', save as unknown as Take], ['pipe', pipe as unknown as Take]]
const round = ['kickBack', 'steelHit', 'kickBack.2', 'steelHit.1.2', 'kickUp', 'topStrike', 'flipperOn']
const evened = ['try3Land', 'bank.1', 'bank.2', ...round, 'click2', 'click3']
const short = ['doorStrike', 'tipTouch', 'slingCrack', 'click1', 'bank.1']
const timeAt = (take: Take, n: number): number => {
  let c = take.clock[0]!
  for (const x of take.clock) if (x.n <= n) c = x
  return c.t + (c.r1 * (n - c.n)) / take.fps
}
const named = (take: Take, name: string) => take.names.find((x) => x.name === name)!
const at = (q: Fly, t: number): V => [q.p[0] + q.v[0] * (t - q.t) + 0.5 * q.acc[0] * (t - q.t) ** 2, q.p[1] + q.v[1] * (t - q.t) + 0.5 * q.acc[1] * (t - q.t) ** 2]
const pace = (q: Fly, t: number): number => Math.hypot(q.v[0] + q.acc[0] * (t - q.t), q.v[1] + q.acc[1] * (t - q.t))
const last = <T extends { t: number }>(list: T[], t: number): T => list.reduce((a, q) => (q.t <= t ? q : a))

describe('the pinball take, the lay of round one', () => {
  it('adds the round\'s words to the lay of the door\'s turns and changes only what the round and the evened touches ask', () => {
    const a = planBefore as Record<string, { v: unknown }>
    const b = plan as Record<string, { v: unknown }>
    expect(Object.keys(a).filter((k) => !(k in b))).toEqual([])
    expect(Object.keys(b).filter((k) => !(k in a)).sort()).toEqual(['blowsApart', 'glanceAgain', 'kickAgain', 'kickUpAim', 'kickUpSpeed', 'paceLeast', 'roundOne', 'steelOnto', 'steelView'])
    expect(Object.keys(a).filter((k) => JSON.stringify(a[k]!.v) !== JSON.stringify(b[k]!.v)).sort()).toEqual(['kickBackSpeed', 'steelAim', 'steelLate', 'steelSpeed', 'stops', 'stopsFree', 'touchPace'])
    const was = planBefore.stops.v as Record<string, number>
    const now = plan.stops.v as Record<string, number>
    expect(Object.keys(now).filter((k) => !(k in was)).sort()).toEqual(['bank.1', 'bank.2', 'kickBack.2', 'kickUp', 'steelHit.1.2', 'topStrike', 'try3Land'])
    for (const k of Object.keys(was)) expect(now[k], k).toBe(was[k])
    expect(plan.stopsFree.v).toEqual([])
  })

  it('plays the round in its order, every blow of it on a film picture and on its own moment, no two nearer than the plan lets them', () => {
    for (const [label, take] of takes) {
      for (const k of evened) {
        const e = named(take, k)
        expect(e.n % 2, label + ' ' + k).toBe(0)
        expect(Math.abs(timeAt(take, e.n) - e.t), label + ' ' + k).toBeLessThan(WRITTEN)
      }
      round.slice(1).forEach((k, i) => {
        expect((named(take, k).t - named(take, round[i]!).t) * take.fps, label + ' ' + k).toBeGreaterThanOrEqual(plan.blowsApart.v)
        expect(named(take, k).n - named(take, round[i]!).n, label + ' ' + k).toBeGreaterThanOrEqual(plan.blowsApart.v)
      })
      expect(named(take, 'kickBack.2').id).toBe(named(take, 'kickBack').id)
      expect(named(take, 'kickUp').id).toBe(plan.bank1On.v)
      expect(named(take, 'topStrike').id).toBe(plan.lipOn.v)
      expect(take.names.some((x) => x.name === 'steelKick' || x.name === 'steelHome')).toBe(false)
    }
  })

  it('shows the steel ball long before it lands, never lets it stand, and takes it under the apron on its own name', () => {
    for (const [label, take] of takes) {
      expect(take.steel.length).toBe(1)
      const ball = take.steel[0]!
      expect(ball.t0).toBeCloseTo(named(take, 'steelOut').t, 5)
      expect(ball.t1).toBeCloseTo(named(take, 'steelGone.1').t, 5)
      expect((named(take, 'steelHit').t - ball.t0) * take.fps, label).toBeGreaterThanOrEqual(plan.steelView.v)
      expect(ball.legs.map((q) => q.t.toFixed(5))).toEqual([ball.t0, named(take, 'steelHit').t, named(take, 'steelHit.1.2').t].map((t) => t.toFixed(5)))
      for (let t = ball.t0; t < ball.t1; t += 1 / (take.fps * SAMPLES)) expect(pace(last(ball.legs, t), t), label).toBeGreaterThan(MOVES)
      expect(named(take, 'steelGone.1').t).toBeLessThan(named(take, 'flipperOn').t)
    }
  })

  it('throws him off both blows of the steel ball at half his full pace or more, and never lays him in the ball', () => {
    for (const [label, take] of takes) {
      const ball = take.steel[0]!
      for (const k of ['steelHit', 'steelHit.1.2']) {
        const leg = take.legs.find((q) => Math.abs(q.t - named(take, k).t) < WRITTEN && q.k === 'free')!
        expect(Math.hypot(leg.v![0], leg.v![1]), label + ' ' + k).toBeGreaterThanOrEqual(plan.full.v * plan.paceLeast.v)
      }
      const from = named(take, 'kickBack').t
      const to = Math.min(named(take, 'flipperOn').t, ball.t1)
      for (let t = from; t < to; t += 1 / (take.fps * SAMPLES)) {
        const he = last(take.legs.filter((q) => q.t >= from - WRITTEN), t)
        expect(he.k).toBe('free')
        const a = at(he as Fly, t)
        const b = at(last(ball.legs, t), t)
        expect(Math.hypot(a[0] - b[0], a[1] - b[1]), label + ' ' + t.toFixed(4)).toBeGreaterThan(2 * R - TOUCH)
      }
    }
  })

  it('runs its clock outside the stands at the plan\'s pace or more, but for the touches that lie too near the stop before them', () => {
    for (const [label, take] of takes) {
      const blows = take.names.filter((x) => x.kind === 'blow')
      const slow = take.clock.filter((c) => c.r1 > 0 && c.r1 < plan.touchPace.v - 1e-9).map((c) => blows.find((x) => x.n > c.n)!.name)
      expect(slow, label).toEqual(short)
    }
  })

  it('is longer than the lay before it and leaves that lay\'s names up to the sign as they were, but for the touches now evened', () => {
    const now = (save as unknown as Take).frames
    expect(now.out!).toBeGreaterThan(before.frames.out)
    expect((pipe as unknown as Take).frames.out! % 2).toBe(0)
    const moved = before.names.filter((x) => x.n <= before.frames.signHit && now[x.name] !== x.n).map((x) => [x.name, now[x.name]! - x.n])
    expect(moved).toEqual([['cupHit.16', 1], ['gapBatted', 1], ['try2Pass', 1], ['edge2', 1], ['shot2.5', 1], ['try3Land', -1], ['shot3.3', -1], ['bank.1', 1], ['bank.2', 1]])
  })
})
