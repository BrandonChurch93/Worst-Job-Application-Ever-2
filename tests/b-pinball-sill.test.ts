import { describe, expect, it } from 'vitest'
import before from '../src/scenes/pinball/take-buzz-backhand.json'
import joined from '../src/scenes/pinball/take-sill-backhand.json'
import boutBefore from '../src/scenes/pinball/take-buzz-bout.json'
import bout from '../src/scenes/pinball/take-sill-bout.json'
import planBefore from '../src/scenes/pinball/take-plan-buzz.json'
import plan from '../src/scenes/pinball/take-plan-sill.json'

// frames between the blows of the firehouse's hammer (ruling T128 a 6)
const APART = 6
// seconds within which a frame's moment counts as a blow's own: the take writes its times to a millionth
const WRITTEN = 2e-6
// balls within which two written places count as one
const NEAR = 1e-4

type Leg = { t: number; k: string; st: string; p: number[]; v?: number[] }
type Span = { n: number; t: number; r0: number; r1: number; len: number }
const timeAt = (n: number): number => {
  let c = joined.clock[0] as Span
  for (const x of joined.clock as Span[]) if (x.n <= n) c = x
  return c.t + (c.r1 * (n - c.n)) / joined.fps
}
const at = joined.frames as Record<string, number>
const named = (name: string) => joined.names.find((x) => x.name === name)!
const tSlam = named('houseSlam').t
const tKick = named('houseKick').t
const inside = (l: { t: number }) => l.t > tSlam + WRITTEN && l.t < tKick - WRITTEN
const legs = (joined.legs as unknown as Leg[]).filter(inside)
const pace = (l: Leg) => Math.hypot(l.v![0]!, l.v![1]!) / plan.full.v
const thumps = plan.thumpFrames.v.map((f) => at.houseSlam! + f)

describe('the pinball take, the lay of the hammer\'s bounce', () => {
  it('adds its switch and its two numbers to the lay of the short buzz and changes nothing else', () => {
    const a = planBefore as Record<string, { v: unknown }>
    const b = plan as Record<string, { v: unknown }>
    expect(Object.keys(b).filter((k) => !(k in a))).toEqual(['sillBounce', 'sillDown', 'sillDeep'])
    for (const k of Object.keys(a)) expect(JSON.stringify(b[k]!.v), k).toBe(JSON.stringify(a[k]!.v))
  })

  it('moves no name of the lay of the short buzz and leaves the take outside the hammer as it was', () => {
    for (const [name, n] of Object.entries(before.frames)) expect(at[name], name).toBe(n)
    for (const [name, n] of Object.entries(boutBefore.frames)) expect((bout.frames as Record<string, number>)[name], name).toBe(n)
    expect((joined.legs as unknown as Leg[]).filter((l) => !inside(l))).toEqual((before.legs as unknown as Leg[]).filter((l) => !inside(l)))
    expect(joined.clock).toEqual(before.clock)
  })

  it('names his three touches on the sill as blows of the firehouse, each on a film picture two frames after its blow of the leaf', () => {
    thumps.forEach((n, i) => {
      expect(n % 2).toBe(0)
      if (i > 0) expect(n - thumps[i - 1]!).toBe(APART)
      const e = named('sillBounce.' + (i + 1))
      expect(e.kind).toBe('blow')
      expect((e as { id?: string }).id).toBe('street.firehouse')
      expect(e.n).toBe(n + plan.sillDown.v)
      expect(e.n % 2).toBe(0)
      expect(Math.abs(timeAt(e.n) - e.t)).toBeLessThan(WRITTEN)
    })
    expect(at.houseKick! - thumps[thumps.length - 1]!).toBe(APART)
  })

  it('drives him down the page onto the sill and throws him back into the next blow at half pace or more, no stand between', () => {
    expect(legs.length).toBe(2 * thumps.length)
    legs.forEach((l, i) => {
      expect(l.k).toBe('free')
      expect(l.st).toBe('house')
      expect(Math.abs(l.t - timeAt(i % 2 === 0 ? thumps[i / 2]! : thumps[(i - 1) / 2]! + plan.sillDown.v))).toBeLessThan(WRITTEN)
      expect(Math.sign(l.v![1]!)).toBe(i % 2 === 0 ? 1 : -1)
      expect(pace(l)).toBeGreaterThanOrEqual(0.5 - 1e-9)
      const tEnd = i + 1 < legs.length ? legs[i + 1]!.t : tKick
      const end = [l.p[0]! + l.v![0]! * (tEnd - l.t), l.p[1]! + l.v![1]! * (tEnd - l.t)]
      const next = i + 1 < legs.length ? legs[i + 1]!.p : (joined.legs as unknown as Leg[]).find((x) => Math.abs(x.t - tKick) < WRITTEN)!.p
      expect(Math.hypot(end[0]! - next[0]!, end[1]! - next[1]!)).toBeLessThan(NEAR)
    })
  })

  it('goes deepest on the third blow and meets the kick moving', () => {
    const deep = plan.sillDeep.v
    expect(deep.length).toBe(thumps.length)
    expect(deep[deep.length - 1]!).toBeGreaterThan(Math.max(...deep.slice(0, -1)))
    legs.filter((_, i) => i % 2 === 1).forEach((l, i) => expect(pace(l) * plan.full.v * ((APART - plan.sillDown.v) / joined.fps)).toBeCloseTo(deep[i]!, 4))
    expect(pace(legs[legs.length - 1]!)).toBeGreaterThanOrEqual(0.5 - 1e-9)
  })
})
