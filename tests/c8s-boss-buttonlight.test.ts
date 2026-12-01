import { describe, expect, it } from 'vitest'
import { CUE } from '../src/boss/film/cues'
import { roomLight } from '../src/arena/roomlight'
import { TALL, buttonGlow } from '../src/boss/look1/dread'

describe('the Submit button keeps its own light when the day comes back', () => {
  it('glows by the room until GONE, never less than at GONE after it, and a little more as the day comes back', () => {
    const held = TALL.ember * roomLight(CUE.GONE)
    expect(held).toBeGreaterThan(0.8)
    for (let f = CUE.DOWN; f <= CUE.GONE; f++) expect(buttonGlow(f, roomLight(f))).toBe(TALL.ember * roomLight(f))
    for (let f = CUE.GONE + 1; f <= CUE.PRESS; f++) {
      expect(buttonGlow(f, 0), `frame ${f}, the day wholly back`).toBeCloseTo(held + TALL.ember * TALL.daylit, 9)
      expect(buttonGlow(f, held / TALL.ember), `frame ${f}, the room as dark as at GONE`).toBe(held)
      expect(buttonGlow(f, roomLight(f)), `frame ${f}`).toBeGreaterThanOrEqual(TALL.ember * roomLight(f))
      expect(buttonGlow(f, roomLight(f)), `frame ${f}`).toBeGreaterThanOrEqual(held)
    }
  })
})
