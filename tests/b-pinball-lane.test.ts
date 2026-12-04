import { describe, expect, it } from 'vitest'
import before from '../src/scenes/pinball/take-stops-backhand.json'
import joined from '../src/scenes/pinball/take-lane-backhand.json'
import plan from '../src/scenes/pinball/take-plan-lane.json'

// fewest frames between two knocks of the lane (ruling T129 d)
const APART = 8
// least part of full pace the first knock leaves him, and the last
const FIRST = 0.8
const LAST = 0.6
// most frames after a knock within which he has his pace back
const BACK = 4
// most frames from the cup's catch to the plunger's blow that the plan's numbers give
const SOON = 4
// seconds within which a frame's moment counts as a blow's own: the take writes its times to a millionth
const WRITTEN = 2e-6

type Span = { n: number; t: number; r0: number; r1: number; len: number }
const at = joined.frames as Record<string, number>
const timeAt = (n: number): number => {
  let c = joined.clock[0] as Span
  for (const x of joined.clock as Span[]) if (x.n <= n) c = x
  return c.t + (c.r1 * (n - c.n)) / joined.fps
}
const named = (name: string) => joined.names.find((x) => x.name === name)!
const knocks = plan.laneKnocks.v

describe('the pinball take, the lay of the lane\'s knocks', () => {
  it('keeps every name of the lay of the stops with the same close', () => {
    for (const name of Object.keys(before.frames)) expect(at[name], name).toBeTypeOf('number')
  })

  it('knocks him on lamps of the launch lane in the order he meets them, each touch on a film picture, eight frames apart or more', () => {
    const blows = knocks.map((k, i) => named('laneKnock.' + (i + 1)))
    blows.forEach((e, i) => {
      expect(e.kind).toBe('blow')
      expect((e as { id?: string }).id).toBe(knocks[i]!.on)
      expect(knocks[i]!.on).toMatch(/\.launch\.lamp\./)
      expect(e.n % 2, e.name).toBe(0)
      expect(Math.abs(timeAt(e.n) - e.t), e.name).toBeLessThan(WRITTEN)
      if (i > 0) expect(e.n - blows[i - 1]!.n, e.name).toBeGreaterThanOrEqual(APART)
    })
    expect(blows[0]!.n).toBeGreaterThan(at.plungerBlow!)
    expect(blows[blows.length - 1]!.n).toBeLessThan(at.arc!)
  })

  it('lets the knocks grow and gives him his pace back', () => {
    expect(knocks[0]!.keep).toBeGreaterThanOrEqual(FIRST)
    expect(knocks[knocks.length - 1]!.keep).toBeGreaterThanOrEqual(LAST)
    knocks.slice(1).forEach((k, i) => expect(k.keep).toBeLessThan(knocks[i]!.keep))
    expect(plan.laneBack.v).toBeLessThanOrEqual(BACK)
    const rail = joined.legs.find((l) => l.k === 'rail' && (l as { id?: string }).id === 'launch') as unknown as { s: { t: number; a: number[] }[] }
    knocks.forEach((k, i) => {
      const t = named('laneKnock.' + (i + 1)).t
      const j = rail.s.findIndex((p) => Math.abs(p.t - t) < WRITTEN)
      expect(rail.s[j - 1]!.a[2], 'knock ' + (i + 1)).toBe(0)
      expect(rail.s[j]!.a[1]! / rail.s[j - 1]!.a[1]!, 'knock ' + (i + 1)).toBeCloseTo(k.keep, 3)
    })
  })

  it('sets the touches that lay on odd frames on film pictures, the Student Loans blow on the kick\'s own frame', () => {
    for (const name of ['cupCatch', 'sling1', 'tipTouch', 'officeLand', 'streetLand', 'slingCrack']) {
      const e = named(name)
      expect(e.n % 2, name).toBe(0)
      expect(Math.abs(timeAt(e.n) - e.t), name).toBeLessThan(WRITTEN)
    }
    expect(at.loansBlow).toBe(at.houseKick)
    expect(at.plungerBlow! - at.cupCatch!).toBeLessThanOrEqual(SOON)
  })

  it('never runs its clock under the plan\'s least pace outside a stop, nor faster than the plan lets it', () => {
    for (const c of joined.clock as Span[]) {
      expect(c.len).toBe(0)
      if (c.r1 !== 0) expect(c.r1).toBeGreaterThanOrEqual(plan.touchPace.v - 1e-9)
      expect(c.r1).toBeLessThanOrEqual(1 + plan.touchEarly.v / plan.touchEarlyOver.v + 1e-9)
    }
  })
})
