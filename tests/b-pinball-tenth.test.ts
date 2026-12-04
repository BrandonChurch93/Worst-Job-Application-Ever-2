import { describe, expect, it } from 'vitest'
import ninth from '../src/scenes/pinball/take-ninth-pipe.json'
import tenth from '../src/scenes/pinball/take-tenth-pipe.json'
import planNinth from '../src/scenes/pinball/take-plan-ninth.json'
import plan from '../src/scenes/pinball/take-plan-tenth.json'

// balls of the lane post's stand under the place he springs back to: the deepest a drive may go
const DEEPEST = 1.54
// part of full pace he must keep at the least on the way back from the sill
const HALF = 0.5
// balls within which a drive's depth read from the legs counts as the plan's
const NEAR = 1e-3

type V = [number, number]
type Leg = { t: number; k: string; st: string; p?: number[]; v?: number[] }
type Name = { name: string; n: number; t: number; kind: string; id?: string }
type Take = { length: number; full: number; legs: Leg[]; names: Name[] }
type Plan = Record<string, { v: unknown; what: string }>
const A = ninth as unknown as Take
const B = tenth as unknown as Take
const named = (take: Take, name: string): Name => take.names.find((x) => x.name === name)!
// the depth of each drive and the pace of each way back, read from the legs between the leaf's blows and the kick
const drives = (take: Take): { deep: number; back: number }[] =>
  [1, 2, 3].map((i) => {
    const sill = named(take, 'sillBounce.' + i).t
    const up = take.legs.find((q) => q.st === 'house' && q.k === 'free' && Math.abs(q.t - sill) < 1e-6)!
    const next = i < 3 ? named(take, 'houseThump.' + (i + 1)).t : named(take, 'houseKick').t
    const v = up.v as V
    return { deep: -v[1] * (next - sill), back: Math.hypot(v[0], v[1]) / take.full }
  })

describe('the pinball take, the tenth lay', () => {
  it('adds three words to the ninth lay\'s plan and changes no other', () => {
    const a = planNinth as unknown as Plan
    const b = plan as unknown as Plan
    expect(Object.keys(b).filter((k) => JSON.stringify(b[k]) !== JSON.stringify(a[k])).sort()).toEqual(['drivesGrow', 'outOnSill', 'rollsWith'])
    expect(a.drivesGrow).toBeUndefined()
    expect(a.outOnSill).toBeUndefined()
    expect(a.rollsWith).toBeUndefined()
  })

  it('drives him deeper with each of the leaf\'s three blows, as the plan says, never under half pace back nor into the lane post', () => {
    const want = (plan as unknown as Plan).drivesGrow!.v as number[]
    const got = drives(B)
    got.forEach((d, i) => {
      expect(Math.abs(d.deep - want[i]!)).toBeLessThan(NEAR)
      expect(d.back).toBeGreaterThanOrEqual(HALF - 1e-9)
      expect(d.deep).toBeLessThan(DEEPEST)
      if (i > 0) expect(d.deep).toBeGreaterThan(got[i - 1]!.deep)
    })
    const before = drives(A)
    expect(got[2]!.deep - got[0]!.deep).toBeGreaterThan(before[2]!.deep - before[0]!.deep)
  })

  it('gives heRolls on his landing on the right Street flipper', () => {
    expect(named(B, 'heRolls').n).toBe(named(B, 'flipperOn').n)
    expect(named(A, 'heRolls').n).toBe(named(A, 'steelHit').n)
  })

  it('gives houseOut on his last touch of the sill, and every contact of the firehouse on an even frame', () => {
    expect(named(B, 'houseOut').n).toBe(named(B, 'sillBounce.3').n)
    expect(named(A, 'houseOut').n).toBe(named(A, 'houseThump.3').n + 1)
    const house = ['houseSlam', 'houseThump.1', 'sillBounce.1', 'houseThump.2', 'sillBounce.2', 'houseThump.3', 'sillBounce.3', 'houseOut', 'houseKick', 'loansBlow']
    for (const name of house) expect(named(B, name).n % 2, name).toBe(0)
  })

  it('keeps him in flight from the leaf\'s first blow to the kick, at rest on no frame between', () => {
    const from = named(B, 'houseThump.1').t
    const to = named(B, 'houseKick').t
    const between = B.legs.filter((q) => q.t >= from - 1e-6 && q.t < to - 1e-6)
    expect(between.length).toBe(6)
    for (const q of between) expect(q.k).toBe('free')
  })

  it('moves no other name of the ninth lay by a frame', () => {
    expect(B.length).toBe(A.length)
    expect(B.names.map((x) => x.name).sort()).toEqual(A.names.map((x) => x.name).sort())
    for (const x of B.names) if (x.name !== 'heRolls' && x.name !== 'houseOut') expect(x.n, x.name).toBe(named(A, x.name).n)
  })
})
