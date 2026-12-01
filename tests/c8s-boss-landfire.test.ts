import { describe, expect, it } from 'vitest'
import { MARK, flameTall } from '../src/boss/look1/marks'

describe('the fire a landed shell leaves', () => {
  it('bursts tall at the landing and from 30 frames on stands no higher than his knee', () => {
    const F = MARK.rocket.flame
    expect(F.high).toBeLessThanOrEqual(40)
    expect(F.settle).toBeLessThanOrEqual(30)
    let first = 0, later = 0
    for (let i = 0; i < 40; i++) for (let j = 0; j < F.tongues; j++) for (let beat = 0; beat < 40; beat++) {
      first = Math.max(first, flameTall(i, j, 0, beat).tall)
      for (let since = F.settle; since <= F.cool + 10; since += 7) later = Math.max(later, flameTall(i, j, since, beat).tall)
      expect(flameTall(i, j, F.cool, beat).tall).toBe(0)
    }
    expect(first, 'the first burst').toBeGreaterThan(60)
    expect(later, `the tallest tongue from frame ${F.settle} on is ${later.toFixed(1)} px`).toBeLessThanOrEqual(40)
  })

  it('is no flat cut-out: three crossed sheets a tongue, soft at the sides, dark at the foot', () => {
    const F = MARK.rocket.flame
    expect(F.rows.length).toBe(F.wall.length)
    expect(F.wall[0]![0]).toBeLessThan(F.wall[1]![0])
    expect(F.wall[0]![1]).toBeLessThan(0.2)
    expect(F.wall[F.wall.length - 1]![3]).toBe(0)
    expect(F.smoke.puffs).toBeGreaterThan(0)
  })
})
