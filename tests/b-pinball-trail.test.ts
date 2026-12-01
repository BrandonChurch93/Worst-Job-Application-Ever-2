import { describe, expect, it } from 'vitest'
import { HOME, type Run, type Stop } from '../src/pages/step3/routes'
import { routeTrail, trailShape } from '../src/pages/step3/show'
import { STRIKE } from '../src/pages/step3/strikes'
import { BALL, GRAVITY } from '../src/table/layout'
import { TRAIL, TRAIL_FILM } from '../src/table/show'

const route: readonly Stop[] = [[2, 6, 'a', 0], [3, 6, 'b', 1], [1, 5, 'c', 1], [2, 4, 'd', 1], [1, 5, 'c', 1]]
const strike = (t: number, x: number, y: number, hard: number): number[] => {
  const one = new Array<number>(STRIKE.each).fill(0)
  one[1] = t
  one[2] = x
  one[3] = y
  one[4] = hard
  return one
}
const points = (v: readonly number[]): number[][] => {
  const out: number[][] = []
  for (let i = 0; i < v.length; i += 3) out.push([v[i]! / BALL, v[i + 1]! / BALL])
  return out
}
const long = (p: number[][]): number => p.slice(1).reduce((sum, q, i) => sum + Math.hypot(q[0]! - p[i]![0]!, q[1]! - p[i]![1]!), 0)

describe("the clear ball's trail in the storm, where it alone marks the ball", () => {
  it('runs from the ball to where it was thrown on, then back through the stops before that, and no longer than a trail is', () => {
    const run: Run = [3, 10, 10.05, 0]
    const since = 0.02
    const got = routeTrail([], run, route, 10, 20, 10 + since, 11.5, 24.6, 30, -20, 7)!
    const p = points(got.v!)
    expect(got.id).toBe('show.trail')
    expect(p[0]![0]).toBeCloseTo(11.5, 9)
    expect(p[0]![1]).toBeCloseTo(24.6, 9)
    expect(p[1]![0]).toBeCloseTo(11.5 - 30 * since, 9)
    expect(p[1]![1]).toBeCloseTo(24.6 + 20 * since + 0.5 * GRAVITY * since * since, 9)
    expect(p[2]![0]).toBeCloseTo(13, 9)
    expect(p[2]![1]).toBeCloseTo(26, 9)
    expect(long(p)).toBeLessThanOrEqual(TRAIL.long + 1e-9)
    expect(p.length).toBe(4)
    expect(p[3]![0]).toBeCloseTo(12, 9)
    expect(p[3]![1]).toBeCloseTo(26, 9)
    const far = points(routeTrail([], [3, 10, 10.2, 0], route, 10, 20, 10.1, 11.5, 24.6, 30, -20, 7)!.v!)
    expect(long(far)).toBeCloseTo(TRAIL.long, 9)
    expect(p.length).toBeLessThanOrEqual(TRAIL.points)
  })

  it('bends at the strike on the steps between a strike and the throw that answers it', () => {
    const run: Run = [3, 10, 10.05, 0]
    const ring = [...strike(9.9, 13, 26, 3), ...strike(10.04, 12, 24.1, 1), ...strike(10.046, 11.9, 24.05, 3)]
    const p = points(routeTrail(ring, run, route, 10, 20, 10.05, 11.95, 24.1, -80, 40, 7)!.v!)
    expect(p[1]).toEqual([11.9, 24.05])
    expect(p[2]![0]).toBeCloseTo(11, 9)
    expect(p[2]![1]).toBeCloseTo(25, 9)
  })

  it('writes its first bend however near the ball, so that two steps blend bend by bend', () => {
    const run: Run = [4, 10, 10.05, 0]
    const p = points(routeTrail([], run, route, 10, 20, 10, 12, 24, 30, -20, 7)!.v!)
    expect(p[1]).toEqual([12, 24])
    expect(p[2]![0]).toBeCloseTo(11, 9)
  })

  it('ends at the last hard strike where the route has no earlier stop, and takes a thrown-again ball back to the stop it left', () => {
    const first: Run = [0, 10, 10.1, 0]
    const ring = [...strike(9.99, 14.6, 24.3, TRAIL_FILM.struck), ...strike(10.03, 10.8, 21.9, 1)]
    const p = points(routeTrail(ring, first, route, 10, 20, 10.05, 13, 24.8, -30, 0, 7)!.v!)
    expect(p.length).toBe(3)
    expect(p[2]![0]).toBeCloseTo(14.6, 9)
    const again: Run = [2, 10, 10.05, 1]
    const q = points(routeTrail([], again, route, 10, 20, 10.01, 12, 25.5, -30, -10, 7)!.v!)
    expect(q[2]![0]).toBeCloseTo(13, 9)
    expect(q[2]![1]).toBeCloseTo(26, 9)
  })

  it('is the trail of a frenzy when the ball is on no route or on its way home', () => {
    const ring = [...strike(9.9, 13, 26, 3), ...strike(9.95, 12, 25, 3)]
    expect(routeTrail(ring, undefined, route, 10, 20, 10, 11.5, 24.6, 30, -20, 7)).toEqual(trailShape(ring, 10, 11.5, 24.6, 7))
    expect(routeTrail(ring, [HOME, 9.96, 10.2, 0], route, 10, 20, 10, 11.5, 24.6, 30, -20, 7)).toEqual(trailShape(ring, 10, 11.5, 24.6, 7))
  })

  it('has a bright middle narrower than itself, near white at the ball', () => {
    expect(TRAIL_FILM.core).toBeGreaterThan(0)
    expect(TRAIL_FILM.core).toBeLessThan(0.5)
    expect(TRAIL_FILM.hot).toBeGreaterThanOrEqual(0.9)
    expect(TRAIL_FILM.hot).toBeLessThanOrEqual(1)
    expect(TRAIL_FILM.fall).toBeGreaterThanOrEqual(1)
  })
})
