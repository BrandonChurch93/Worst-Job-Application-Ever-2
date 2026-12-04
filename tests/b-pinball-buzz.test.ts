import { describe, expect, it } from 'vitest'
import before from '../src/scenes/pinball/take-lane-backhand.json'
import joined from '../src/scenes/pinball/take-buzz-backhand.json'
import boutBefore from '../src/scenes/pinball/take-lane-bout.json'
import bout from '../src/scenes/pinball/take-buzz-bout.json'
import planBefore from '../src/scenes/pinball/take-plan-lane.json'
import plan from '../src/scenes/pinball/take-plan-buzz.json'

// most blows of the rattle between the two cups (ruling T129 i)
const BUZZ = 10
// seconds within which a frame's moment counts as a blow's own: the take writes its times to a millionth
const WRITTEN = 2e-6

type Take = typeof joined
type Span = { n: number; t: number; r0: number; r1: number; len: number }
const timeAt = (take: Take, n: number): number => {
  let c = take.clock[0] as Span
  for (const x of take.clock as Span[]) if (x.n <= n) c = x
  return c.t + (c.r1 * (n - c.n)) / take.fps
}
const at = (take: Take, name: string): number => (take.frames as Record<string, number>)[name]!
const rattle = (take: Take) => take.names.filter((x) => x.name.startsWith('cupHit.') && x.n >= at(take, 'stormStart') && x.n <= at(take, 'gapBatted'))
const cut = at(before as unknown as Take, 'gapBatted') - at(joined, 'gapBatted')

describe('the pinball take, the lay of the short buzz at the cups', () => {
  it('changes one number of the lay of the lane and nothing else', () => {
    const a = planBefore as Record<string, { v: unknown }>
    const b = plan as Record<string, { v: unknown }>
    expect(Object.keys(b)).toEqual(Object.keys(a))
    expect(Object.keys(b).filter((k) => JSON.stringify(a[k]!.v) !== JSON.stringify(b[k]!.v))).toEqual(['stormBlows'])
    expect(plan.stormBlows.v).toBeLessThanOrEqual(BUZZ)
  })

  it('rattles him between the same two cups, the last blow batting him out, in fewer frames', () => {
    const blows = rattle(joined)
    expect(blows.length).toBe(plan.stormBlows.v + 1)
    expect(new Set(blows.map((x) => (x as { id?: string }).id)).size).toBe(2)
    expect(blows.length).toBeLessThan(rattle(before as unknown as Take).length)
    expect(cut).toBeGreaterThan(0)
    expect(cut % 2).toBe(0)
    expect(at(joined, 'stormStart')).toBe(at(before as unknown as Take, 'stormStart'))
  })

  it('leaves the take before the rattle as it was, and after it every name the same frames sooner', () => {
    const start = at(joined, 'stormStart')
    const old = (before.names as { name: string; n: number }[]).filter((x) => !x.name.startsWith('cupHit.'))
    for (const x of old) expect(at(joined, x.name), x.name).toBe(x.n <= start ? x.n : x.n - cut)
    for (const x of (boutBefore.names as { name: string; n: number }[]).filter((y) => !y.name.startsWith('cupHit.'))) expect(at(bout as unknown as Take, x.name), x.name).toBe(x.n <= start ? x.n : x.n - cut)
    expect(at(joined, 'out') % 2).toBe(0)
    expect(at(bout as unknown as Take, 'out') % 2).toBe(0)
  })

  it('keeps every touch that carries a stop on a film picture, its moment the frame\'s own', () => {
    for (const name of Object.keys(plan.stops.v)) {
      if ((plan.stopsFree.v as string[]).includes(name)) continue
      const e = joined.names.find((x) => x.name === name)!
      expect(e.n % 2, name).toBe(0)
      expect(Math.abs(timeAt(joined, e.n) - e.t), name).toBeLessThan(WRITTEN)
    }
  })

  it('never runs its clock under the plan\'s least pace outside a stop, nor faster than the plan lets it', () => {
    for (const c of joined.clock as Span[]) {
      if (c.r1 !== 0) expect(c.r1).toBeGreaterThanOrEqual(plan.touchPace.v - 1e-9)
      expect(c.r1).toBeLessThanOrEqual(1 + plan.touchEarly.v / plan.touchEarlyOver.v + 1e-9)
    }
  })
})
