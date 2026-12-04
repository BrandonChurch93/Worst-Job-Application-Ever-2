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

  it('takes speed on the launch rail only in its two named bends', () => {
    const bends = take.causes.filter((c) => c.name.startsWith('arcBend.'))
    expect(bends.length).toBe(2)
    for (let n = frameOf('launch') + 4; n < frameOf('laneOut') - 1; n++) {
      const fell = ballAt(n + 1).speed < ballAt(n).speed - 1e-6
      const inBend = bends.some((c) => n + 1 >= c.n0 && n <= c.n1)
      if (fell) expect(inBend).toBe(true)
    }
  })

  it('names the spring as the cause of his swing in the cup', () => {
    const c = take.causes.find((x) => x.name === 'cupSpring')!
    expect(c.n0).toBe(frameOf('cupCatch'))
    expect(c.n1).toBe(frameOf('launch'))
  })
})
