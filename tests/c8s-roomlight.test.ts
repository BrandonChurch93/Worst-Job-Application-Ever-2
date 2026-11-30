import fs from 'node:fs'
import { afterEach, describe, expect, it } from 'vitest'
import { filmFrameNow, ROOM, ROOM_CUES, roomLight, roomLightNow, roomShaft, roomShaftNow, setFilmFrame } from '../src/arena/roomlight'

const C = ROOM_CUES

describe('the room light of the film', () => {
  afterEach(() => setFilmFrame(null))

  it('is day until DARK and starts to fall there', () => {
    for (const f of [0, C.TICK, C.TICK + 100, C.DARK]) expect(roomLight(f)).toBe(0)
    expect(roomLight(C.DARK + 30)).toBeGreaterThan(0)
  })

  it('never brightens from DARK to a second after STAGE2, and stays between 0 and 1', () => {
    let was = 0
    for (let f = C.DARK; f <= C.STAGE2 + 60; f++) {
      const v = roomLight(f)
      expect(v).toBeGreaterThanOrEqual(was)
      was = v
    }
    for (let f = C.TICK - 10; f <= C.END + 10; f += 0.5) {
      expect(roomLight(f)).toBeGreaterThanOrEqual(0)
      expect(roomLight(f)).toBeLessThanOrEqual(1)
    }
  })

  it('is deepest from a second after STAGE2 through the fall, the fire and the breaks', () => {
    for (const f of [C.STAGE2 + 60, C.FALL, C.FIRE, C.BREAKS_END]) expect(roomLight(f)).toBe(1)
    expect(roomLight(C.STAGE2)).toBeLessThan(1)
  })

  it('opens in the WALK, with the shaft on the button', () => {
    expect(roomLight(C.WALK + 240)).toBeLessThan(0.7)
    expect(roomLight(C.PRESS)).toBeLessThan(roomLight(C.WALK))
    expect(roomShaft(C.WALK)).toBe(0)
    expect(roomShaft(C.WALK + ROOM.shaft.frames)).toBe(1)
    expect(roomShaft(C.PRESS)).toBe(1)
    expect(roomShaft(C.FIRE)).toBe(0)
  })

  it('takes fractions of a frame without a step', () => {
    expect(Math.abs(roomLight(C.ARRIVAL - 0.5) - roomLight(C.ARRIVAL))).toBeLessThan(0.01)
    expect(Math.abs(roomLight(C.STAGE2 + 30.5) - roomLight(C.STAGE2 + 30))).toBeLessThan(0.02)
  })

  it('is day with no shaft when no frame of the real film is being drawn, and outside this scene', () => {
    expect(filmFrameNow()).toBeNull()
    expect(roomLightNow()).toBe(0)
    expect(roomShaftNow()).toBe(0)
    setFilmFrame(C.FIRE)
    expect(roomLightNow()).toBe(1)
    setFilmFrame(C.PRESS)
    expect(roomShaftNow()).toBe(1)
    setFilmFrame(C.TICK - 1)
    expect(roomLightNow()).toBe(0)
    setFilmFrame(C.END + 1)
    expect(roomLightNow()).toBe(0)
    setFilmFrame(null)
    expect(roomLightNow()).toBe(0)
  })

  it('imports nothing and reads no clock and no chance', () => {
    const own = fs.readFileSync('src/arena/roomlight.ts', 'utf8')
    expect(own).not.toMatch(/\bimport\b/)
    expect(own).not.toMatch(/Math\.random|Date\.now|performance\.now/)
  })
})
