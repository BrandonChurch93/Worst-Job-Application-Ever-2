import { describe, expect, it } from 'vitest'
import { SHOCK, shockAt, slamFrontAt, slamTouch } from '../src/boss/film/act'
import { SLAM } from '../src/boss/film/breaks'
import { CUE } from '../src/boss/film/cues'

describe('the front of the slam is told by one function', () => {
  it('starts at the print of the foreleg that strikes, on the frame the foot is down', () => {
    const c = slamTouch()
    expect(Math.abs(c.x - 773)).toBeLessThan(1)
    expect(Math.abs(c.y - 460)).toBeLessThan(1)
    expect(slamFrontAt(c.x, c.y)).toBe(CUE.SLAM + SLAM.rear)
  })

  it('runs outward by the law of the shock: where the ring stands on a frame, the front is told on that frame', () => {
    const c = slamTouch()
    for (let f = CUE.SLAM + SLAM.rear; f < CUE.SLAM + SLAM.rear + SHOCK.slam.long; f++) {
      const r = shockAt(f, 'slam')!.r
      expect(slamFrontAt(c.x + r, c.y)!).toBeCloseTo(f, 6)
      expect(slamFrontAt(c.x, c.y - r)!).toBeCloseTo(f, 6)
    }
    expect(slamFrontAt(c.x + SHOCK.slam.far + 1, c.y)).toBeNull()
  })
})
