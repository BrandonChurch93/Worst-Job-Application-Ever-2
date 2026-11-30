import { describe, expect, it } from 'vitest'
import { LEG_STEPS, fightPlaceAt } from '../src/boss/fight/choreo'
import { STAB, stabAt } from '../src/boss/film/act'
import { legsAt } from '../src/boss/film/top'

type P3 = readonly [number, number, number]
// The distance of a point from the stretch a to b.
function off(p: P3, a: P3, b: P3): number {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [p[0] - a[0], p[1] - a[1], p[2] - a[2]]
  const t = Math.max(0, Math.min(1, (v[0]! * d[0]! + v[1]! * d[1]! + v[2]! * d[2]!) / (d[0]! ** 2 + d[1]! ** 2 + d[2]! ** 2)))
  return Math.hypot(v[0]! - d[0]! * t, v[1]! - d[1]! * t, v[2]! - d[2]! * t)
}

describe('the run up the leg that spears the floor', () => {
  it('each of the three steps is on the leg as the boss draws it on that frame', () => {
    for (const [frame, x, y, up] of LEG_STEPS) {
      expect(frame).toBeGreaterThanOrEqual(STAB.lands)
      expect(frame).toBeLessThanOrEqual(STAB.held)
      const leg = legsAt(frame)[STAB.leg]!
      const least = Math.min(off([x, y, up], leg.foot, leg.knee), off([x, y, up], leg.knee, leg.hip))
      expect(least, `step at ${frame}`).toBeLessThan(6)
    }
  })
  it('the steps go up: shin, thigh, hip', () => {
    const [a, b, c] = LEG_STEPS
    const leg = legsAt(b![0])[STAB.leg]!
    expect(off([a![1], a![2], a![3]], leg.foot, leg.knee)).toBeLessThan(6)
    expect(off([b![1], b![2], b![3]], leg.knee, leg.hip)).toBeLessThan(6)
    expect(Math.hypot(c![1] - leg.hip[0], c![2] - leg.hip[1], c![3] - leg.hip[2])).toBeLessThan(12)
  })
  it('the point lands where he was two to four frames before, and misses him by a hair', () => {
    const point = STAB.point as unknown as P3
    let near = 1e9
    for (let f = STAB.lands - 4; f <= STAB.lands - 2; f++) { const p = fightPlaceAt(f)!; near = Math.min(near, Math.hypot(p[0] - point[0], p[1] - point[1])) }
    expect(near).toBeLessThan(20)
    for (let f = STAB.falls; f <= STAB.lands + 1; f++) {
      const at = stabAt(f)!.at, leg = legsAt(f)[STAB.leg]!, p = fightPlaceAt(f)!
      const gap = Math.min(off(p, at, leg.knee), off(p, leg.knee, leg.hip))
      expect(gap, `frame ${f}`).toBeGreaterThan(28)
      if (f === STAB.lands) expect(gap).toBeLessThan(70)
    }
  })
})
