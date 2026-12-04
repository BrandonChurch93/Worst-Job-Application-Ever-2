import { describe, expect, it } from 'vitest'
import thrown from '../src/scenes/pinball/take-throw.json'
import alone from '../src/scenes/pinball/take-stops.json'
import joined from '../src/scenes/pinball/take-stops-backhand.json'
import plan from '../src/scenes/pinball/take-plan-stops.json'

// frames between the blows of the firehouse's hammer (ruling T128 a 6)
const APART = 6
// fewest frames between the steel ball's meeting with the slingshot and either click of the flipper (ruling T128 i)
const CLEAR = 3
// seconds within which a frame's moment counts as a blow's own: the take writes its times to a millionth
const WRITTEN = 2e-6

type Take = typeof joined
type Span = { n: number; t: number; r0: number; r1: number; len: number }

const timeAt = (take: Take, n: number): number => {
  let c = take.clock[0] as Span
  for (const x of take.clock as Span[]) if (x.n <= n) c = x
  return c.t + (c.r1 * (n - c.n)) / take.fps
}
const named = (take: Take, name: string) => take.names.find((x) => x.name === name)!
const stops = plan.stops.v as Record<string, number>
const free = plan.stopsFree.v as string[]

describe('the pinball take, the lay of the stops', () => {
  it('keeps every name of the throw lay', () => {
    for (const name of Object.keys(thrown.frames)) expect((alone.frames as Record<string, number>)[name], name).toBeTypeOf('number')
  })

  it('shows the touch of every blow of the plan\'s list on its own frame, on a film picture unless the plan leaves it free', () => {
    for (const name of Object.keys(stops)) {
      const e = named(joined, name)
      expect(Math.abs(timeAt(joined, e.n) - e.t), name).toBeLessThan(WRITTEN)
      if (!free.includes(name)) expect(e.n % 2, name).toBe(0)
    }
  })

  it('stands on each stopped blow for the plan\'s frames and then runs on', () => {
    for (const [name, frames] of Object.entries(stops)) {
      const e = named(joined, name)
      for (let k = 0; k <= frames; k++) expect(Math.abs(timeAt(joined, e.n + k) - e.t), name + ' ' + k).toBeLessThan(WRITTEN)
      const step = (timeAt(joined, e.n + frames + 1) - e.t) * joined.fps
      expect(step, name).toBeGreaterThanOrEqual(plan.touchPace.v - 1e-3)
      expect(step, name).toBeLessThanOrEqual(1 + 1e-3)
    }
  })

  it('never runs its clock under the plan\'s least pace outside a stop, nor over the true pace', () => {
    for (const c of joined.clock as Span[]) {
      expect(c.len).toBe(0)
      if (c.r1 !== 0) expect(c.r1).toBeGreaterThanOrEqual(plan.touchPace.v - 1e-9)
      expect(c.r1).toBeLessThanOrEqual(1)
    }
  })

  it('lands the hammer\'s five blows six frames apart on film pictures', () => {
    const at = joined.frames as Record<string, number>
    const blows = ['houseSlam', ...plan.thumpFrames.v.map((_, i) => 'houseThump.' + (i + 1)), 'houseKick']
    for (const name of blows) expect(at[name]! % 2, name).toBe(0)
    blows.slice(1).forEach((name, i) => expect(at[name]! - at[blows[i]!]!, name).toBe(APART))
  })

  it('keeps the steel ball\'s meeting with the slingshot clear of both clicks', () => {
    const at = joined.frames as Record<string, number>
    expect(Math.abs(at.steelKick! - at.click2!)).toBeGreaterThanOrEqual(CLEAR)
    expect(Math.abs(at.steelKick! - at.click3!)).toBeGreaterThanOrEqual(CLEAR)
    expect(at.click3! % 2).toBe(at.click2! % 2)
    expect(at.hqStrike! % 2).toBe(at.click2! % 2)
  })
})
