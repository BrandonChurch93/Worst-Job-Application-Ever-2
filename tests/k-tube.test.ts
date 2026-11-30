import { describe, expect, it } from 'vitest'
import { BEAM } from '../src/boss/finish/fx'
import { beamHit, headAt, TUBE } from '../src/boss/finish/tube'
import { BREAKS, STRIKE, struck } from '../src/boss/look1/pose'
import { SHOUT } from '../src/boss/tune'

describe('the beam as a tube of light (order of 4:44 PM MT)', () => {
  const far = 410
  it('the head that is seen strikes 43 to 47 frames after the beam leaves and is no further than 60 percent of the way 23 frames after it', () => {
    const land = TUBE.travel[2] * 60
    expect(land).toBeGreaterThanOrEqual(43)
    expect(land).toBeLessThanOrEqual(47)
    expect(headAt(TUBE.travel[2], far)).toBeCloseTo(far, 6)
    expect(headAt(23 / 60, far)).toBeLessThanOrEqual(far * 0.6)
    expect(headAt(0, far)).toBe(0)
  })
  it('the head never goes back and goes on past the boss', () => {
    let last = 0
    for (let f = 0; f <= 240; f++) {
      const at = headAt(f / 60, far)
      expect(at).toBeGreaterThanOrEqual(last)
      last = at
    }
    expect(headAt(TUBE.travel[2] + 0.5, far)).toBeCloseTo(far + 0.5 * TUBE.speed, 6)
    expect(headAt(1, null)).toBeGreaterThan(TUBE.reach)
  })
  it('the stage keeps its own number for the lag of the burn and of the five breaks', () => {
    expect(BEAM.speed).toBe(4200)
  })
  it('the look of the burn waits for the strike and is level with the stage again before the first blow', () => {
    const blast = SHOUT.gone - SHOUT.fire
    for (const lag of [0.08, 0.098, 0.11]) expect(Math.abs((TUBE.travel[2] - lag) / (blast - lag) - STRIKE[0])).toBeLessThan(0.01)
    expect(struck(0)).toBe(0)
    expect(struck(STRIKE[0])).toBe(0)
    expect(struck(STRIKE[1])).toBeCloseTo(STRIKE[1], 9)
    expect(STRIKE[1]).toBeLessThan(BREAKS[0] - 0.1)
    let last = 0
    for (let g = 0; g <= 1.0001; g += 0.005) {
      const at = struck(g)
      expect(at).toBeGreaterThanOrEqual(last)
      if (g >= STRIKE[1]) expect(at).toBeCloseTo(g, 9)
      last = at
    }
  })
  it('the way to the button is measured along the aim', () => {
    expect(beamHit({ x: 100, y: 50, z: 0, aim: 0, open: 1, power: 1, age: 0, keep: { x: 400, y: 90 } })).toBeCloseTo(300, 6)
    expect(beamHit({ x: 100, y: 50, z: 0, aim: 0, open: 1, power: 1, age: 0, keep: null })).toBeNull()
  })
})
