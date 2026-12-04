import { describe, expect, it } from 'vitest'
import { ballAt, frameOf, take } from '../src/scenes/pinball/kit/path'

describe('the pinball take, the law of his speed', () => {
  it('never slows him inside the door from the strike to the throw', () => {
    const from = frameOf('doorStrike')
    const to = frameOf('doorThrow')
    for (let n = from; n < to - 1; n++) for (let k = 0; k < 4; k++) expect(ballAt(n + (k + 1) / 4).speed).toBeGreaterThanOrEqual(ballAt(n + k / 4).speed - 1e-6)
  })

  it('throws him from the door no faster than the launch', () => {
    expect(ballAt(frameOf('doorThrow') - 1).speed).toBeLessThanOrEqual(ballAt(frameOf('launch') + 10).speed)
  })

  it('takes no speed from him on the launch rail, the arc included', () => {
    for (let n = frameOf('launch') + 4; n < frameOf('laneOut') - 1; n++) expect(ballAt(n + 1).speed).toBeGreaterThanOrEqual(ballAt(n).speed - 1e-6)
    expect(take.causes.filter((c) => c.n1 > frameOf('launch') && c.n0 < frameOf('laneOut'))).toEqual([])
  })

  it('takes no speed from him between the launch and the door but by the climb', () => {
    const top = ballAt(frameOf('launch') + 10).speed
    for (let n = frameOf('launch') + 4; n < frameOf('doorStrike'); n++) expect(ballAt(n).speed).toBeGreaterThanOrEqual(top - 0.5)
  })

  it('names the spring as the cause of his swing in the cup', () => {
    const c = take.causes.find((x) => x.name === 'cupSpring')!
    expect(c.n0).toBe(frameOf('cupCatch'))
    expect(c.n1).toBe(frameOf('launch'))
  })
})
