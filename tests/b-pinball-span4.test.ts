import { describe, expect, it } from 'vitest'
import plan from '../src/scenes/pinball/take-plan.json'
import { railOf } from '../src/table/layout'
import { ballAt, frameOf, take } from '../src/scenes/pinball/kit/path'

describe('the pinball take, from the first click to the coil\'s foot', () => {
  it('names the way in its order', () => {
    const order = ['click1', 'wireOn', 'coilIn', 'coilOut'].map(frameOf)
    for (let i = 1; i < order.length; i++) expect(order[i]!).toBeGreaterThan(order[i - 1]!)
    if (plan.wireBank.v) {
      expect(frameOf('slingWire')).toBeGreaterThan(frameOf('click1'))
      expect(frameOf('slingWire')).toBeLessThanOrEqual(frameOf('wireOn'))
    } else expect(take.frames.slingWire).toBeUndefined()
    expect(frameOf('shot4.2')).toBe(frameOf('coilIn'))
    expect(frameOf('shot4.3')).toBe(frameOf('coilOut'))
  })

  it('rides the wire from its foot and the coil to its foot, and is on a rail on every frame between', () => {
    const foot = railOf('highway').points[0]!
    const on = ballAt(frameOf('wireOn'))
    expect(Math.hypot(on.x - foot[0]!, on.y - foot[1]!)).toBeLessThan(take.full / take.fps)
    for (let n = frameOf('wireOn'); n < frameOf('coilOut'); n++) expect(ballAt(n).st).toBe('rail')
    const end = railOf('spiral').points.at(-1)!
    const out = ballAt(frameOf('coilOut'))
    expect(Math.hypot(out.x - end[0]!, out.y - end[1]!)).toBeLessThan(take.full / take.fps)
  })

  it('loses speed on the climb only and never falls under the plan\'s part of full speed', () => {
    const least = take.full * plan.wireTop.v
    for (let n = frameOf('click1'); n <= frameOf('coilOut'); n++) expect(ballAt(n).speed).toBeGreaterThan(least - 0.2)
    for (let n = frameOf('coilIn') + 1; n < frameOf('coilOut'); n++) expect(ballAt(n).speed).toBeGreaterThanOrEqual(ballAt(n - 1).speed - 1e-6)
    expect(ballAt(frameOf('coilOut')).speed).toBeGreaterThan(take.full * plan.coilFoot.v - 0.5)
    const climb = take.causes.find((c) => c.name === 'wireClimb')!
    expect(climb.n0).toBe(frameOf('wireOn'))
    expect(climb.n1).toBeLessThan(frameOf('coilIn') + 1)
  })
})
