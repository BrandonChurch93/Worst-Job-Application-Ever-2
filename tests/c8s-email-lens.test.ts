import { describe, expect, it } from 'vitest'
import { filmCamera as resumeCamera } from '../src/pages/step1/resume/script'
import { HIT_LENS, hitLens, soloCamera } from '../src/pages/step1/script'

// The film's trial of step 1 with one Email field: the lens comes in a little on the hit (film frame 1672), is held while he types on, and goes back with the slab (December 2).
// New expectations only; the kept tests of step 1 are not touched by this file.

const at = (frame: number, part = 0): number => (frame - 1140 + part) / 60
const HALF = 540

describe('the lens on the hit', () => {
  it('is as it stood up to and on the frame of the hit, and comes in on the camera helper\'s curve after it', () => {
    for (const f of [1140, 1362, 1600, 1671, 1672]) expect(hitLens(at(f))).toBe(1)
    expect(hitLens(at(1674))).toBeCloseTo(1.025, 3)
    expect(hitLens(at(1676))).toBeCloseTo(1.037, 3)
    expect(hitLens(at(1679))).toBe(1 + HIT_LENS.by)
    let last = 1
    for (let f = 1672; f <= 1679; f++) {
      expect(hitLens(at(f))).toBeGreaterThanOrEqual(last)
      last = hitLens(at(f))
    }
  })

  it('is held while he types, to the frame of the slab, and is back 14 frames after it', () => {
    for (const f of [1679, 1700, 1795, 1872, 1900, 1920]) expect(hitLens(at(f))).toBe(1.04)
    expect(hitLens(at(1924))).toBeCloseTo(1.015, 3)
    expect(hitLens(at(1930))).toBeCloseTo(1.001, 3)
    let last = 1.04
    for (let f = 1920; f <= 1934; f++) {
      expect(hitLens(at(f))).toBeLessThanOrEqual(last)
      last = hitLens(at(f))
    }
    for (const f of [1934, 1980, 2204, 2214, 3263]) expect(hitLens(at(f))).toBe(1)
  })

  it('goes by the whole film frame: every sample of a frame has the frame\'s own lens', () => {
    for (const f of [1672, 1673, 1675, 1678, 1921, 1927, 1933]) {
      for (const part of [0.0625, 0.25, 0.4375, 0.5, 0.9375]) expect(hitLens(at(f, part))).toBe(hitLens(at(f)))
    }
  })

  it('never comes in by more than 4 in 100, and no cue of the film is named by it but the hit and the slab', () => {
    expect(HIT_LENS).toEqual({ on: 1672, in: 7, by: 0.04, out: 1920, over: 14 })
    for (let f = 1140; f <= 3263; f++) expect(hitLens(at(f))).toBeLessThanOrEqual(1.04)
  })
})

describe('the picture under the lens of the hit', () => {
  it('is the lens as it stood wherever the lens is not in', () => {
    for (const f of [1300, 1500, 1668, 1672, 1934, 1980, 2156, 2204]) expect(soloCamera(at(f))).toEqual(resumeCamera(at(f)))
  })

  it('stays straight above the page and keeps the page\'s lower edge where it is, so the deck is never cut', () => {
    for (const f of [1673, 1674, 1676, 1679, 1700, 1872, 1920, 1924, 1930]) {
      const flat = resumeCamera(at(f))
      const pose = soloCamera(at(f))
      const s = hitLens(at(f))
      // (straight above: the eye over its target as it was)
      expect(pose.eye[0] - pose.target[0]).toBeCloseTo(flat.eye[0] - flat.target[0], 9)
      expect(pose.eye[1] - pose.target[1]).toBeCloseTo(flat.eye[1] - flat.target[1], 9)
      // (nearer by the lens's share)
      expect((pose.eye[2] - pose.target[2]) * s).toBeCloseTo(flat.eye[2] - flat.target[2], 6)
      // (the lower edge of what is seen: half the frame's height below the target, as the lens sees it)
      expect(pose.target[1] - HALF / s).toBeCloseTo(flat.target[1] - HALF, 6)
      expect(pose.target[0]).toBe(flat.target[0])
    }
  })

  it('leaves the header whole: the upper edge takes 42 px of the page at the most, and the header begins 64 px under it', () => {
    let most = 0
    for (let f = 1672; f <= 1934; f++) {
      const flat = resumeCamera(at(f))
      const pose = soloCamera(at(f))
      const s = hitLens(at(f))
      const taken = flat.target[1] + HALF - (pose.target[1] + HALF / s)
      most = Math.max(most, taken)
    }
    expect(most).toBeGreaterThan(41)
    expect(most).toBeLessThan(42)
  })
})
