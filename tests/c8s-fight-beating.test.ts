import { describe, expect, it } from 'vitest'
import { SWIPE } from '../src/boss/film/act'
import { at } from '../src/scenes/fight/clock'
import { HIT, MEETS, moved, pointOf, standOn, throwsTo, turnedOnto, woundThenSwipe } from '../src/scenes/fight/kit/machine-acts'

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
  it('a point of the hull lies over the place its stand is reckoned from', () => {
    for (const on of [MEETS.slam, MEETS.swipe, { fore: 271, left: 0 }]) for (const heading of [0, 1.2, Math.PI, -2]) {
      const he = { x: 843, y: 593 }, s = standOn(on, he, heading), to = pointOf(s, on.fore, on.left, 0)
      expect(Math.hypot(to.x - he.x, to.y - he.y)).toBeLessThan(1e-9)
    }
  })
  it('the swipe throws to the hull\'s right: from him at the place he is thrown to', () => {
    const he = { x: 843, y: 593 }
    for (const toward of [{ x: 372, y: 550 }, { x: 1500, y: 300 }, { x: 843, y: 1000 }]) {
      const s = standOn(MEETS.swipe, he, throwsTo(he, toward))
      const a = pointOf(s, MEETS.swipe.fore, MEETS.swipe.left, 0), b = pointOf(s, MEETS.swipe.fore, MEETS.swipe.left - 24, 0), far = Math.hypot(toward.x - he.x, toward.y - he.y)
      expect(Math.hypot(a.x - he.x, a.y - he.y)).toBeLessThan(1e-9)
      expect(((b.x - a.x) * (toward.x - he.x) + (b.y - a.y) * (toward.y - he.y)) / (far * 24)).toBeGreaterThan(0.999999)
    }
  })
  it('the stand of the knockdown is the measured one', () => {
    const he = { x: 1025, y: 880 }, s = standOn(MEETS.swipe, he, throwsTo(he, { x: 372, y: 550 }))
    expect(Math.hypot(s.x - 1118, s.y - 621)).toBeLessThan(1.5)
    expect(Math.abs((s.heading * 180) / Math.PI - 116.8)).toBeLessThan(0.3)
  })
  it('the stand of the first slam is the measured one', () => {
    const s = standOn(MEETS.slam, { x: 1000, y: 612 }, (130 * Math.PI) / 180)
    expect(Math.hypot(s.x - 1232, s.y - 575)).toBeLessThan(1)
  })
  it('a hull turned onto a place has its point on the line from its middle to the place', () => {
    const from = { x: 1150, y: 560 }
    for (const on of [MEETS.slam, MEETS.swipe]) for (const he of [{ x: 1000, y: 612 }, { x: 1400, y: 300 }]) {
      const p = pointOf({ ...from, heading: turnedOnto(on, from, he) }, on.fore, on.left, 0), far = Math.hypot(he.x - from.x, he.y - from.y), out = Math.hypot(p.x - from.x, p.y - from.y)
      expect(((p.x - from.x) * (he.x - from.x) + (p.y - from.y) * (he.y - from.y)) / (far * out)).toBeGreaterThan(0.999999)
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
