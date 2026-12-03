import { describe, expect, it } from 'vitest'
import { stepHz } from '../src/config'
import { sceneOf } from '../src/pages/step3/clock'
import { moveAt } from '../src/pages/step3/moves'
import { builtAt, early, heldAt, rateAt, sceneSlow, slowBy, slowShots, TEMPO } from '../src/pages/step3/tempo'

describe("the film's slow run down the spiral stands behind the film's own value", () => {
  it('is off without the value: no second is added, no stretch is slowed and no step is held', () => {
    expect(slowBy).toBe(0)
    for (let j = 0; j <= TEMPO.most * stepHz; j++) {
      expect(heldAt(j / stepHz)).toBe(false)
      expect(rateAt(j / stepHz)).toBe(1)
    }
  })

  it('off keeps the scene on the clock as built and the one cut as built', () => {
    for (let j = 0; j <= TEMPO.most * stepHz; j += 7) {
      expect(sceneSlow(j / stepHz)).toBe(sceneOf(j / stepHz))
      expect(builtAt(j / stepHz)).toBe(j / stepHz)
      expect(early(j / stepHz)).toBe(true)
    }
    expect(slowShots()).toEqual(TEMPO.plain.map((k) => [k[0], k[1], 0]))
  })

  it('a move counted as begun sooner is where the longer shot is at the same instant, and as it was when counted from its own start', () => {
    const late = TEMPO.slows.reduce((sum, k) => sum + (k[1]! - k[0]!) * (1 / k[2]! - 1), 0)
    const short: [number, string, number][] = [[40, 'spent-near', 0], [47, 'follow', 0]]
    const long: [number, string, number][] = [[40 - late, 'spent-near', 0], [47, 'follow', 0]]
    for (let t = 40; t <= 47; t += 0.25) {
      expect(moveAt(short, 0, t, late)!.k).toBeCloseTo(moveAt(long, 0, t)!.k, 12)
      expect(moveAt(short, 0, t, 0)!.k).toBe(moveAt(short, 0, t)!.k)
    }
    expect(moveAt(short, 0, 40, late)!.k).toBeGreaterThan(0)
  })
})
