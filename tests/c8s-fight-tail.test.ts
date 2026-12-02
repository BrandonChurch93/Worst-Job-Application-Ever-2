await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { describe, expect, it, vi } from 'vitest'
import { BLASTS, FIGHT, MARK, fightFxIn, fightPlaceIn, fightPoseIn, fightTail } from '../src/boss/fight/choreo'
import { fightEventCounts, fightEvents } from '../src/boss/fight/events'
import { frameAt } from '../src/boss/fight/score'

// The Builder's ruling "(Z)" (9:58 PM MT, December 1): the film joins the track again at bar 79 on the frame bar 72 beat 1 had. Ten beats are the fight's:
// the stance on 79.1 with dust at both shoes, the breath in on 80.1, the hold from 80.3 to 81.2, the spark on 81.2. ARMS is 81.3.
const Z = { stance: frameAt('79.1'), sets: frameAt('79.3'), breath: frameAt('80.1'), hold: frameAt('80.3'), spark: frameAt('81.2'), arms: frameAt('81.3') }
const wide = (f: number): number => { const p = fightPoseIn(f)!; return p.feet[1][0] - p.feet[0][0] }

describe('the ten beats after the join: the stance, the breath in, the hold, the spark', () => {
  it('nothing before the join has moved, and the fight ends on ARMS', () => {
    expect([frameAt('71.1'), frameAt('71.4'), Z.stance, Z.arms]).toEqual([12183, 12268, 12297, 12583])
    expect(FIGHT.until).toBe(Z.arms)
    expect(fightPoseIn(Z.arms - 1)).not.toBeNull()
    expect(fightPoseIn(Z.arms)).toBeNull()
    expect(fightTail()).toEqual({ stance: Z.stance, breathIn: Z.breath, hold: Z.hold, spark: Z.spark, at: [MARK.x, MARK.y] })
  })

  it('79.1: he is off both feet before it and drops into a stance more than twice as wide, low; dust from both shoes and not one spark', () => {
    const before = fightPoseIn(Z.stance - 7)!, on = fightPoseIn(Z.stance)!
    expect(Math.min(before.feet[0][1], before.feet[1][1])).toBeGreaterThan(4)
    expect([on.feet[0][1], on.feet[1][1]]).toEqual([0, 0])
    expect(wide(Z.stance)).toBeGreaterThan(2 * wide(Z.stance - 7))
    expect(wide(Z.stance)).toBeGreaterThanOrEqual(90)
    expect(on.hip[1]).toBeLessThan(before.hip[1] - 15)
    // The knees give after the landing and come back.
    expect(fightPoseIn(Z.stance + 5)!.hip[1]).toBeLessThan(on.hip[1] - 2)
    expect(fightPoseIn(Z.stance + 18)!.hip[1]).toBeGreaterThan(on.hip[1])
    // No dust before he lands; on the landing and for 25 frames after, puffs on both sides of each shoe; then none. Dust only.
    expect(fightFxIn(Z.stance - 1).sparks).toEqual([])
    for (const f of [Z.stance, Z.stance + 6, Z.stance + 25]) {
      const fx = fightFxIn(f)
      expect(fx.sparks.length, `frame ${f}`).toBe(8)
      expect(fx.sparks.every((s) => s.dust === true), `frame ${f}`).toBe(true)
    }
    const spread = fightFxIn(Z.stance + 12).sparks.map((s) => s.x - MARK.x)
    expect(spread.filter((x) => x < -60).length).toBeGreaterThanOrEqual(1)
    expect(spread.filter((x) => x > 60).length).toBeGreaterThanOrEqual(1)
    expect(Math.max(...fightFxIn(Z.stance + 20).sparks.map((s) => s.r))).toBeGreaterThan(Math.max(...fightFxIn(Z.stance + 2).sparks.map((s) => s.r)))
    expect(fightFxIn(Z.stance + 26).sparks).toEqual([])
  })

  it('80.1: the breath in begins on the beat and fills by 80.3: the chest out, the head back, the hands open', () => {
    const a = fightPoseIn(Z.breath)!, b = fightPoseIn(Z.hold)!
    expect(a.puff).toBeLessThan(0.15)
    expect(a.grip[0]).toBeGreaterThan(0.8)
    expect(b.puff).toBeGreaterThanOrEqual(0.99)
    expect(b.grip).toEqual([0, 0])
    expect(b.lean - a.lean).toBeGreaterThan(0.3)
    expect(b.stretch).toBeGreaterThan(a.stretch + 0.08)
    // It only fills: frame by frame the chest never goes back before 80.3.
    for (let f = Z.breath; f < Z.hold; f++) expect(fightPoseIn(f + 1)!.puff, `frame ${f}`).toBeGreaterThanOrEqual(fightPoseIn(f)!.puff - 1e-9)
  })

  it('80.3 to 81.2: he holds it and is never still; he shakes harder, the hands close and come together before the hip; his feet do not move', () => {
    for (let f = frameAt('71.1'); f < Z.arms - 1; f++) expect(JSON.stringify(fightPoseIn(f + 1)) === JSON.stringify(fightPoseIn(f)), `frames ${f} and ${f + 1} are one pose`).toBe(false)
    const a = fightPoseIn(Z.hold)!, b = fightPoseIn(Z.spark)!
    expect(b.tremble).toBeGreaterThanOrEqual(0.99)
    expect(b.tremble - a.tremble).toBeGreaterThan(0.5)
    expect(a.hands[1][0] - a.hands[0][0]).toBeGreaterThan(90)
    expect(b.hands[1][0] - b.hands[0][0]).toBeLessThan(32)
    for (let f = Z.hold; f <= Z.spark; f++) {
      const p = fightPoseIn(f)!
      expect(p.puff, `frame ${f}`).toBe(1)
      expect(p.feet, `frame ${f}`).toEqual(fightPoseIn(Z.stance)!.feet)
      expect([p.x, p.y], `frame ${f}`).toEqual([MARK.x, MARK.y])
    }
  })

  it('81.2: the spark. Nothing is lit between the last blast and the pickup; from the pickup to ARMS one small ball between his palms, growing', () => {
    const last = Math.max(...BLASTS.map((b) => b.land))
    for (let f = last + 40; f < Z.spark; f++) expect(fightFxIn(f).blasts, `frame ${f}`).toEqual([])
    let was = 0
    for (let f = Z.spark; f < Z.arms; f++) {
      const fx = fightFxIn(f), p = fightPoseIn(f)!, here = fightPlaceIn(f)!
      expect(fx.blasts.length, `frame ${f}`).toBe(1)
      const b = fx.blasts[0]!
      expect(b.from).toEqual(b.to)
      expect(b.r, `frame ${f}`).toBeGreaterThan(1.9)
      expect(b.r, `frame ${f}`).toBeLessThan(7.3)
      // Between the palms: within 30 px of where he stands on the page, above the floor and below his head.
      expect(Math.hypot(b.to[0] - here[0], b.to[1] - here[1]), `frame ${f}`).toBeLessThan(30)
      expect(p.hands[1][0] - p.hands[0][0], `frame ${f}`).toBeLessThan(32)
      if (f === Z.spark) was = b.r
    }
    expect(fightFxIn(Z.arms - 1).blasts[0]!.r).toBeGreaterThan(was * 1.8)
    expect(fightFxIn(Z.arms).blasts).toEqual([])
  })

  it('three events for the sound to hang on, each once, where he stands', () => {
    const n = fightEventCounts()
    expect([n['fight-stance'], n['fight-breath-in'], n['fight-spark']]).toEqual([1, 1, 1])
    const e = fightEvents().filter((x) => x.frame >= Z.stance)
    expect(e.map((x) => [x.name, x.frame])).toEqual([['fight-stance', Z.stance], ['fight-breath-in', Z.breath], ['fight-spark', Z.spark]])
    for (const x of e) expect([x.x, x.y]).toEqual([Math.round(MARK.x), Math.round(MARK.y)])
  })
})
