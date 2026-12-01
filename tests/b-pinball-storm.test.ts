import { describe, expect, it } from 'vitest'
import { CUPS, cupHop, cupLid, cupRock, cupsOn, faceIn, STORM, stormRun } from '../src/pages/step3/storm'
import { STRIKE } from '../src/pages/step3/strikes'
import { STAND, standShare } from '../src/table/burst'
import type { Shape } from '../src/stage/types'

const angle = (a: readonly number[], b: readonly number[]): number => {
  const la = Math.hypot(a[0]!, a[1]!, a[2]!)
  const lb = Math.hypot(b[0]!, b[1]!, b[2]!)
  return (Math.acos(Math.max(-1, Math.min(1, (a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!) / (la * lb)))) * 180) / Math.PI
}
const strike = (t: number, x: number, y: number): number[] => {
  const one = new Array<number>(STRIKE.each).fill(0)
  one[1] = t
  one[2] = x
  one[3] = y
  return one
}
const cup = (id: string): Shape => ({ id: `bumper.${id}`, part: 'table-layout', kind: 'well', x: 0, y: 0, w: 1, h: 1, z0: 0, z1: 1 }) as Shape
const whole = CUPS.up + CUPS.down
const frame = 1 / 60

describe('the arrow in the storm', () => {
  it('turns no further from the lens than the storm allows, and keeps the press', () => {
    const lens = [0.1, -0.78, 0.16]
    for (const hit of [[1, 0], [-1, 0], [0.7, 0.7], [0, 1]]) {
      const full = [lens[0]! - hit[0]! * 0.6, lens[1]! - hit[1]! * 0.6, lens[2]!, 20]
      const got = faceIn(lens, full)
      expect(angle(lens, got)).toBeLessThanOrEqual(STORM.face + 1e-6)
      expect(Math.hypot(got[0]!, got[1]!, got[2]!)).toBeCloseTo(Math.hypot(full[0]!, full[1]!, full[2]!), 9)
      expect(got[3]).toBe(20)
      if (angle(lens, full) > STORM.face) expect(angle(got, full)).toBeCloseTo(angle(lens, full) - STORM.face, 6)
    }
  })

  it('leaves a face alone that is turned less than that', () => {
    const lens = [0, -0.8, 0.16]
    const near = [0.1, -0.8, 0.16, 20]
    expect(faceIn(lens, near)).toEqual(near)
  })
})

describe("a cup's answer to a strike in the storm", () => {
  it('hops on the strike, rocks out and back, throws its lid, and is still again inside 10 to 14 frames', () => {
    expect(whole / frame).toBeGreaterThanOrEqual(10)
    expect(whole / frame).toBeLessThanOrEqual(14)
    expect(cupHop(CUPS.up)).toBeCloseTo(CUPS.hop, 9)
    expect(cupHop(frame)).toBeGreaterThan(CUPS.hop / 3)
    expect(cupRock(whole / 4)).toBeGreaterThan(0)
    expect(cupRock((3 * whole) / 4)).toBeLessThan(0)
    expect(cupLid(whole / 2)).toBeCloseTo(CUPS.lid, 9)
    for (const f of [cupHop, cupRock, cupLid]) {
      expect(f(-frame)).toBe(0)
      expect(Math.abs(f(whole))).toBe(0)
      expect(Math.abs(f(whole - 1e-4))).toBeLessThan(0.05)
    }
  })

  it('writes six numbers on every cup on every frame, still or struck, so that the stage can place a cup between two steps', () => {
    const cups = [{ id: 'a', c: [0, 0] }, { id: 'b', c: [10, 0] }]
    const shapes = cups.map((c) => cup(c.id))
    cupsOn(shapes, strike(1, 0.5, 0), 1 + CUPS.up, cups)
    expect(shapes[0]!.v).toHaveLength(6)
    expect(shapes[1]!.v).toHaveLength(6)
    expect(shapes[0]!.v![1]).toBeCloseTo(CUPS.hop, 9)
    expect(shapes[0]!.v![5]).toBeGreaterThan(0)
    expect(shapes[1]!.v!.slice(1)).toEqual([0, 0, 0, 0, 0])
  })

  it('goes on from where it is when it is struck again in the air', () => {
    const cups = [{ id: 'a', c: [0, 0] }]
    const one = [cup('a')]
    const two = [cup('a')]
    const t = 1 + CUPS.up + CUPS.down / 2
    cupsOn(one, strike(1, 0.5, 0), t, cups)
    cupsOn(two, [...strike(1, 0.5, 0), ...strike(t - frame, 0.5, 0)], t, cups)
    expect(two[0]!.v![1]).toBeGreaterThanOrEqual(one[0]!.v![1]!)
    expect(two[0]!.v![2]).toBeLessThanOrEqual(CUPS.rock)
  })
})

describe('the windows beside the clear ball at the save', () => {
  it('keep all their light with the stand lamp off or out of reach, and the stand share within reach while the machine stands', () => {
    expect(standShare(0, 1)).toBe(1)
    expect(standShare(1, STAND.reach + 0.01)).toBe(1)
    expect(standShare(1, 1)).toBeCloseTo(STAND.glass, 9)
    expect(standShare(1, STAND.reach)).toBeCloseTo(STAND.glass, 9)
    expect(standShare(0.5, 1)).toBeCloseTo((1 + STAND.glass) / 2, 9)
    expect(standShare(2, 1)).toBeCloseTo(STAND.glass, 9)
    expect(STAND.glass).toBeLessThan(1)
    expect(STAND.reach).toBe(3)
  })
})

describe('the first steel ball in the storm', () => {
  it('goes off the right slingshot and the left one, across the front of the low cup, before it rattles in the left pocket', () => {
    const run = stormRun(1)
    const names = run.map((p) => p[2])
    const right = names.indexOf('office.sling.right')
    const leftAt = names.indexOf('office.sling.left')
    const pocket = names.indexOf('office.bumper.3')
    expect(right).toBeGreaterThan(0)
    expect(leftAt).toBe(right + 1)
    expect(pocket).toBeGreaterThan(leftAt)
    expect(run[right]![0]).toBeCloseTo(-run[leftAt]![0], 9)
    expect(run[right]![1]).toBe(run[leftAt]![1])
    expect(run[right]![1]).toBeGreaterThan(STORM.front)
    expect(run[right]![1]).toBeLessThan(STORM.keep)
    expect(stormRun(4)).toBe(run)
    expect(stormRun(2)).not.toBe(run)
  })
})
