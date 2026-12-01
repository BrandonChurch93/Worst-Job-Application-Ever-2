import { describe, expect, it } from 'vitest'
import { POSES, powerFoot } from '../src/boss/finish/acting'
import { FIGHT, MARK, START, fightFxAt, fightLiftAt, fightPlaceAt, fightPoseAt } from '../src/boss/fight/choreo'
import { PARRIES } from '../src/boss/fight/parries'
import { CUE } from '../src/boss/film/cues'
import { BLOWS } from '../src/cursor/film/blows'

describe('the lists of the hand-to-hand fight of round two', () => {
  it('the blows are in frame order, inside round two, with a unit direction and a force of 0 to 1; the last is the two-handed blast at or before 9552', () => {
    expect(BLOWS.length).toBe(46)
    BLOWS.forEach((b, n) => {
      if (n) expect(b.frame, `row ${n}`).toBeGreaterThan(BLOWS[n - 1]!.frame)
      expect(b.frame).toBeGreaterThanOrEqual(CUE.ROUND2)
      expect(b.frame).toBeLessThan(CUE.FALL)
      expect(Math.hypot(b.from[0], b.from[1])).toBeCloseTo(1, 1)
      expect(b.force).toBeGreaterThan(0)
      expect(b.force).toBeLessThanOrEqual(1)
      expect(b.z).toBeGreaterThan(0)
      if (b.down !== undefined) expect(b.down >= 0 && b.down <= 1).toBe(true)
    })
    const last = BLOWS[BLOWS.length - 1]!
    expect([last.kind, last.force, last.frame <= 9552]).toEqual(['blast', 1, true])
    const first = BLOWS.findIndex((b) => b.kind === 'blast')
    expect(BLOWS.slice(first).every((b) => b.kind === 'blast')).toBe(true)
  })
  it('his first frame stands where the power-up left him', () => {
    const foot = powerFoot(), at = fightPlaceAt(CUE.ROUND2)!
    expect(Math.hypot(START.x - foot.x, START.y - foot.y)).toBeLessThan(1)
    expect([at[0], at[1]]).toEqual([START.x, START.y])
  })
  it('the parries are in frame order and land after they are struck', () => {
    PARRIES.forEach((p, n) => {
      if (n) expect(p.frame).toBeGreaterThan(PARRIES[n - 1]!.frame)
      expect(p.lands).toBeGreaterThanOrEqual(p.frame)
    })
  })
  it('there is a pose on every frame from ROUND2 to ARMS and none outside; the fx lists are lists', () => {
    expect([FIGHT.from, FIGHT.until]).toEqual([CUE.ROUND2, CUE.ARMS])
    expect(fightPoseAt(CUE.ROUND2 - 1)).toBeNull()
    expect(fightPoseAt(CUE.ARMS)).toBeNull()
    for (let f = CUE.ROUND2; f < CUE.ARMS; f++) {
      const p = fightPoseAt(f)!
      expect(p, `frame ${f}`).not.toBeNull()
      for (const v of [p.x, p.y, p.ground, p.lean, ...p.hip, ...p.hands.flat(), ...p.feet.flat()]) expect(Number.isFinite(v), `frame ${f}`).toBe(true)
      expect(p.x > 60 && p.x < 1860 && p.y > 60 && p.y < 1020, `frame ${f} is on the slab`).toBe(true)
      expect(fightPlaceAt(f)![2], `frame ${f}`).toBeGreaterThanOrEqual(0)
      const fx = fightFxAt(f)
      expect(fx.ghosts.length).toBeLessThanOrEqual(4)
    }
    expect(fightPoseAt(8900.5)).not.toBeNull()
  })
  it('he ends round two standing at his mark in the ready pose', () => {
    const p = fightPoseAt(CUE.ARMS - 1)!
    // He stands on the floor as it lies there (tests/c8s-fight-floor): the pose is the ready pose but for what the floor lifts each foot.
    const up = fightLiftAt(CUE.ARMS - 1), mean = (up[0] + up[1]) / 2, k = p.scale ?? 1
    expect([p.x, p.y]).toEqual([MARK.x, MARK.y])
    expect(p.ground).toBeCloseTo(mean, 6)
    expect(p.hip).toEqual(POSES.ready.hip)
    p.feet.forEach((t, i) => { expect(t[0]).toBe(POSES.ready.feet[i]![0]); expect(t[1] - (up[i]! - mean) / k).toBeCloseTo(POSES.ready.feet[i]![1], 6) })
    expect(p.lean).toBeCloseTo(POSES.ready.lean, 9)
  })
})
