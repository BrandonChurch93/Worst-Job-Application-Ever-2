import { describe, expect, it } from 'vitest'
import { stepHz } from '../src/config'
import { between, keep, type Seen } from '../src/pages/step3/lens'
import type { CameraPose } from '../src/stage/types'

const pose = (x: number): CameraPose => ({ eye: [x, 0, 0], target: [x, 1, 0], fov: 40 })
const step = 1 / stepHz

describe('the film view between two steps of the machine', () => {
  it('lies between the view of the step before and the view of this step, by the share of the step that has passed', () => {
    const seen: Seen = []
    keep(seen, 4 * step, 'a', pose(10))
    keep(seen, 5 * step, 'a', pose(20))
    const places = [1, 2, 3, 4, 5, 6, 7].map((k) => between(seen, 5 * step, 'a', pose(20), (4 + k / 8) * step)!.eye[0])
    places.forEach((x, k) => expect(x).toBeCloseTo(10 + (10 * (k + 1)) / 8, 9))
    places.slice(1).forEach((x, k) => expect(x - places[k]!).toBeCloseTo(10 / 8, 9))
  })

  it('is the step itself across a cut, at the step, and where the step before was not drawn', () => {
    const seen: Seen = []
    keep(seen, 4 * step, 'a', pose(10))
    keep(seen, 5 * step, 'b', pose(20))
    expect(between(seen, 5 * step, 'b', pose(20), 4.5 * step)).toBeNull()
    keep(seen, 6 * step, 'b', pose(30))
    expect(between(seen, 6 * step, 'b', pose(30), 6 * step)).toBeNull()
    expect(between(seen, 8 * step, 'b', pose(50), 7.5 * step)).toBeNull()
  })

  it('keeps one view a step when a step is drawn again, and two steps in all', () => {
    const seen: Seen = []
    keep(seen, 4 * step, 'a', pose(10))
    keep(seen, 5 * step, 'a', pose(20))
    keep(seen, 5 * step, 'a', pose(22))
    keep(seen, 6 * step, 'a', pose(30))
    expect(seen.map((k) => k.pose.eye[0])).toEqual([22, 30])
  })
})
