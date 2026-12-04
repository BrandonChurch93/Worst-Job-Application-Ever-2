import { describe, expect, it } from 'vitest'
import { SWIPE } from '../src/boss/film/act'
import { at } from '../src/scenes/fight/clock'
import { HIT, LANDS, moved, pointOf, standOn, throwsTo, woundThenSwipe } from '../src/scenes/fight/kit/machine-acts'

describe('the beating: the kit of the held swipe and of the stand that throws', () => {
  it('the swipe is wound in ten frames, held at its wound frame and cut on its beat', () => {
    const up = at('15.3'), cut = at('16.1')
    expect(woundThenSwipe(up - 1, '15.3', '16.1')).toBeNull()
    expect(woundThenSwipe(up, '15.3', '16.1')).toBe(SWIPE.from)
    expect(woundThenSwipe(up + 10, '15.3', '16.1')).toBe(SWIPE.wound)
    let last = SWIPE.from, held = 0
    for (let n = up; n <= cut + 16; n++) {
      const f = woundThenSwipe(n, '15.3', '16.1')!
      expect(f).toBeGreaterThanOrEqual(last)
      expect(f - last).toBeLessThanOrEqual(1.0001)
      if (f === SWIPE.wound) held++
      last = f
    }
    expect(held).toBeGreaterThanOrEqual(cut - up - 10 - 6)
    expect(woundThenSwipe(cut, '15.3', '16.1')).toBe(HIT.swipe(cut, '16.1'))
    expect(woundThenSwipe(cut + 17, '15.3', '16.1')).toBeNull()
  })
  it('a blow lands on the place its stand is reckoned from', () => {
    for (const kind of ['slam', 'swipe', 'spear'] as const) for (const heading of [0, 1.2, Math.PI, -2]) {
      const he = { x: 843, y: 593 }, s = standOn(kind, he, heading), to = pointOf(s, LANDS[kind].fore, LANDS[kind].left, 0)
      expect(Math.hypot(to.x - he.x, to.y - he.y)).toBeLessThan(1e-9)
    }
  })
  it('the cut of the swipe points from him at the place he is thrown to', () => {
    const he = { x: 843, y: 593 }
    for (const toward of [{ x: 372, y: 550 }, { x: 1500, y: 300 }, { x: 843, y: 1000 }]) {
      const s = standOn('swipe', he, throwsTo(he, toward))
      const a = pointOf(s, 271, 66, 0), b = pointOf(s, 261, -4, 0), far = Math.hypot(toward.x - he.x, toward.y - he.y), long = Math.hypot(b.x - a.x, b.y - a.y)
      expect(((b.x - a.x) * (toward.x - he.x) + (b.y - a.y) * (toward.y - he.y)) / (far * long)).toBeGreaterThan(0.999)
    }
  })
  it('a stance moved a share of the way walks that share of it', () => {
    const p = { x: 1040, y: 565, heading: Math.PI, walked: 100 }, to = { x: 800, y: 330, heading: 1.5 }
    expect(moved(p, to, 0)).toBe(p)
    const all = moved(p, to, 1), half = moved(p, to, 0.5)
    expect(all.x).toBeCloseTo(800); expect(all.y).toBeCloseTo(330); expect(all.heading).toBeCloseTo(1.5)
    expect(all.walked).toBeCloseTo(100 + Math.hypot(240, 235))
    expect(half.heading).toBeCloseTo((Math.PI + 1.5) / 2)
    expect(half.walked).toBeCloseTo(100 + Math.hypot(240, 235) / 2)
  })
})
