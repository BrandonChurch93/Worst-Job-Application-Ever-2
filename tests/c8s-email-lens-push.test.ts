import { describe, expect, it } from 'vitest'
import { HIT_LENS, hitLens } from '../src/pages/step1/script'

// The film's trial of step 1 with one Email field: the push of the lens on the hit, as a draft (the Builder's yes of December 2, 4:46 PM MT, on the critic's reading of every frame).
// The whole push is done in the two frames after the hit, so the page jumps once, with him thrown, and is still at once. It stood as an eased push over seven frames.
// New expectations only; the kept tests of step 1 are not touched by this file.

const at = (frame: number, part = 0): number => (frame - 1140 + part) / 60

describe('the push of the lens on the hit', () => {
  it('is done in two frames: 7 parts in 10 of it on the frame after the hit, the whole of it on the next', () => {
    expect(HIT_LENS.push).toEqual([0.7, 1])
    expect(hitLens(at(1672))).toBe(1)
    expect(hitLens(at(1673))).toBeCloseTo(1.028, 9)
    expect(hitLens(at(1674))).toBe(1.04)
  })

  it('stands still from the second frame to the slab: no overshoot, no bounce', () => {
    for (let f = 1674; f <= 1920; f++) expect(hitLens(at(f))).toBe(1.04)
  })

  it('never passes 4 in 100: at 1.040 the light lip of the header discs lies 9 px from the frame edge at 960 wide, and the critic binds it at 8', () => {
    for (let f = 1140; f <= 3263; f++) expect(hitLens(at(f))).toBeLessThanOrEqual(1.04)
    expect(HIT_LENS.by).toBe(0.04)
  })

  it('is no softer than the critic allows: at least half of the push on the first frame and nine tenths by the second', () => {
    expect(HIT_LENS.push[0]!).toBeGreaterThanOrEqual(0.5)
    expect(HIT_LENS.push[1]!).toBeGreaterThanOrEqual(0.9)
    expect(HIT_LENS.push[HIT_LENS.push.length - 1]).toBe(1)
  })

  it('moves no cue: the hit, the hold and the way back with the slab are where they were', () => {
    expect(HIT_LENS.on).toBe(1672)
    expect(HIT_LENS.out).toBe(1920)
    expect(HIT_LENS.over).toBe(14)
    expect(hitLens(at(1924))).toBeCloseTo(1.015, 3)
    expect(hitLens(at(1934))).toBe(1)
  })
})
