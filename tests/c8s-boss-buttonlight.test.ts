import { describe, expect, it } from 'vitest'
import { CUE } from '../src/boss/film/cues'
import { roomLight } from '../src/arena/roomlight'
import { TALL, buttonDay, buttonGlow } from '../src/boss/look1/dread'

describe('the Submit button keeps its own light when the day comes back', () => {
  it('glows by the room until GONE, never less than at GONE after it, more as the day comes back and most in the half light between', () => {
    const held = TALL.ember * roomLight(CUE.GONE)
    expect(held).toBeGreaterThan(0.8)
    for (let f = CUE.DOWN; f <= CUE.GONE; f++) expect(buttonGlow(f, roomLight(f))).toBe(TALL.ember * roomLight(f))
    for (let f = CUE.GONE + 1; f <= CUE.PRESS; f++) {
      expect(buttonGlow(f, 0), `frame ${f}, the day wholly back`).toBeCloseTo(held + TALL.ember * TALL.daylit, 9)
      expect(buttonGlow(f, held / TALL.ember), `frame ${f}, the room as dark as at GONE`).toBe(held)
      for (let k = 0; k <= 20; k++) {
        const light = roomLight(CUE.GONE) * (k / 20)
        expect(buttonGlow(f, light), `frame ${f}, light ${light}`).toBeGreaterThanOrEqual(held)
        expect(buttonDay(f, light)).toBeCloseTo(1 - k / 20, 9)
      }
      expect(buttonGlow(f, roomLight(f)), `frame ${f}`).toBeGreaterThanOrEqual(Math.max(held, TALL.ember * roomLight(f)))
    }
    expect(buttonDay(CUE.GONE, 0)).toBe(0)
    expect(buttonGlow(CUE.GONE + 1, roomLight(CUE.GONE) / 2)).toBeCloseTo(held + TALL.ember * (TALL.daylit / 2 + TALL.dusk), 9)
  })
})
