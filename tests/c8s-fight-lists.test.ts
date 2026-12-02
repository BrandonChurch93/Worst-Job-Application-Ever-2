await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
// Order C8-S9 on Change Note 013: the lists of the fight are what the poses give, on the bars of the track.
import { describe, expect, it, vi } from 'vitest'
import { POSES, floorHigh } from '../src/boss/finish/acting'
import { BLASTS, FIGHT, MARK, START, fightContacts, fightFxIn, fightLiftIn, fightPlaceIn, fightPoseIn } from '../src/boss/fight/choreo'
import { PARRIES } from '../src/boss/fight/parries'
import { SCORE, frameAt } from '../src/boss/fight/score'
import { CUE } from '../src/boss/film/cues'
import { BLOWS } from '../src/cursor/film/blows'

describe('the lists of the hand-to-hand fight on the track', () => {
  it('the fight runs the length of bars 42 to 71; its first frame is ROUND2 of the film\'s cue file (if this fails the cue file has moved: generate the score again on the new base)', () => {
    expect([FIGHT.from, FIGHT.until - FIGHT.from]).toEqual([SCORE.base, SCORE.frames])
    expect(FIGHT.from).toBe(CUE.ROUND2)
  })
  it('the list of blows is the list the poses give: every row is where the fist, the shoe or the ball is on its frame (generated, not typed)', () => {
    const made = fightContacts().filter((c) => c.kind !== 'parry')
    expect(BLOWS.length).toBe(made.length)
    BLOWS.forEach((b, n) => {
      const c = made[n]!
      expect([b.frame, b.kind], `row ${n}`).toEqual([c.frame, c.kind])
      expect(Math.hypot(b.x - c.x, b.y - c.y, b.z - c.z), `row ${n} at ${b.frame}`).toBeLessThanOrEqual(1)
      expect(b.force).toBeCloseTo(c.force, 2)
    })
  })
  it('the blows are in frame order, inside the fight, with a unit direction and a force of 0 to 1; the hand blasts come in one run and the last is thrown with both hands', () => {
    BLOWS.forEach((b, n) => {
      if (n) expect(b.frame, `row ${n}`).toBeGreaterThan(BLOWS[n - 1]!.frame)
      expect(b.frame >= FIGHT.from && b.frame < FIGHT.until, `row ${n}`).toBe(true)
      expect(Math.hypot(b.from[0], b.from[1])).toBeCloseTo(1, 1)
      expect(b.force > 0 && b.force <= 1).toBe(true)
      expect(b.z).toBeGreaterThan(0)
    })
    const first = BLOWS.findIndex((b) => b.kind === 'blast')
    expect(BLOWS.slice(first).every((b) => b.kind === 'blast')).toBe(true)
    expect(BLOWS.slice(first).length).toBe(BLASTS.length)
    const last = BLOWS[BLOWS.length - 1]!
    expect([last.kind, last.force, BLASTS[BLASTS.length - 1]!.both]).toEqual(['blast', 1, true])
    // The blasts of the cue sheet: the first on 67.1.
    expect(BLOWS[first]!.frame).toBe(frameAt('67.1'))
  })
  it('the things he strikes aside are the list the poses give, in frame order, and land after they are struck', () => {
    const made = fightContacts().filter((c) => c.kind === 'parry' && c.struck)
    expect(PARRIES.map((p) => p.frame)).toEqual(made.map((c) => c.frame))
    PARRIES.forEach((p, n) => {
      const c = made[n]!
      expect(Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z), `row ${n}`).toBeLessThanOrEqual(1)
      expect([p.what, p.lands]).toEqual([c.struck!.what, c.struck!.lands])
      expect(p.lands).toBeGreaterThanOrEqual(p.frame)
    })
  })
  it('there is a pose on every frame of the fight and none outside; he stays on the slab and his middle over the floor', () => {
    expect(fightPoseIn(FIGHT.from - 1)).toBeNull()
    expect(fightPoseIn(FIGHT.until)).toBeNull()
    for (let f = FIGHT.from; f < FIGHT.until; f++) {
      const p = fightPoseIn(f)!
      expect(p, `frame ${f}`).not.toBeNull()
      for (const v of [p.x, p.y, p.ground, p.lean, ...p.hip, ...p.hands.flat(), ...p.feet.flat()]) expect(Number.isFinite(v), `frame ${f}`).toBe(true)
      expect(p.x > 60 && p.x < 1860 && p.y > 60 && p.y < 1020, `frame ${f} is on the slab: ${p.x}, ${p.y}`).toBe(true)
      // His middle is over the floor as it lies under him (the slabs heave and sink: tests/c8s-fight-floor holds his soles to them).
      expect(fightPlaceIn(f)![2], `frame ${f}`).toBeGreaterThanOrEqual(floorHigh(p.x, p.y, f))
      // No after-image on any frame (the Builder's ruling of December 1).
      expect(fightFxIn(f).ghosts.length, `frame ${f}`).toBe(0)
    }
    expect(fightPoseIn(FIGHT.from + 32.5)).not.toBeNull()
  })
  it('his first frame stands on his start and his last on the finish\'s mark, (567, 742), in the wide stance of 79.1 with his palms together before the hip', () => {
    const at = fightPlaceIn(FIGHT.from)!
    expect([at[0], at[1]]).toEqual([START.x, START.y])
    expect(Math.hypot(MARK.x - 567, MARK.y - 742)).toBeLessThan(0.5)
    const end = FIGHT.until - 1, p = fightPoseIn(end)!
    const up = fightLiftIn(end), mean = (up[0] + up[1]) / 2, k = p.scale ?? 1
    expect([p.x, p.y]).toEqual([MARK.x, MARK.y])
    // The Builder's ruling "(Z)": he does not wait in the ready pose. The charge takes him at ARMS from the held stance, the spark between his palms.
    const stance = fightPoseIn(frameAt('79.1'))!
    expect(p.hip[1]).toBeLessThan(POSES.ready.hip[1] - 10)
    expect(p.feet[1][0] - p.feet[0][0]).toBeGreaterThan(2 * (POSES.ready.feet[1]![0] - POSES.ready.feet[0]![0]))
    p.feet.forEach((t, i) => { expect(t[0]).toBe(stance.feet[i]![0]); expect(t[1] - (up[i]! - mean) / k).toBeCloseTo(0, 6) })
    expect(Math.abs(p.lean)).toBeLessThan(0.1)
    expect(p.hands[1][0] - p.hands[0][0]).toBeLessThan(32)
  })
  it('he has landed on the mark by 71.1 and stands still to the end: no step of his place over 2 px from one frame to the next', () => {
    for (let f = frameAt('71.1') + 12; f < FIGHT.until; f++) {
      const a = fightPlaceIn(f - 1)!, b = fightPlaceIn(f)!
      expect(Math.hypot(b[0] - a[0], b[1] - a[1]), `frame ${f}`).toBeLessThanOrEqual(2)
    }
  })
})
