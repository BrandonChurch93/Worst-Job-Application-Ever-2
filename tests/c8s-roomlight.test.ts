import fs from 'node:fs'
import { afterEach, describe, expect, it } from 'vitest'
import { look, room } from '../src/post/look'
import { ROOM, roomDimNow, roomLight, roomLightApply, roomLightNow, roomPower, roomRim, roomRimNow, roomShaft, roomShaftNow, setRoomLow, setRoomStroke } from '../src/arena/roomlight'
import { BREAKS, CUE, SCENE, filmFrameNow, setFilmFrame } from '../src/boss/film/cues'

const C = { ...CUE, BREAKS_END: BREAKS[BREAKS.length - 1]!, END: SCENE.last }

describe('the room light of the film', () => {
  afterEach(() => { setFilmFrame(null); setRoomStroke(0); setRoomLow(0) })

  it('is day until DARK and starts to fall there', () => {
    for (const f of [0, C.TICK, C.TICK + 100, C.DARK]) expect(roomLight(f)).toBe(0)
    expect(roomLight(C.DARK + 30)).toBeGreaterThan(0)
  })

  it('never brightens from DARK to ARRIVAL, from FORMED to ROUND2 nor from 30 frames after ROUND2 to a second after STAGE2, is dark through the power-up, is a quarter of the light from 24 frames before ARRIVAL, and stays between 0 and 1', () => {
    for (const f of [C.POWERUP + 20, C.POWERUP + 60, C.ROUND2]) expect(1 - ROOM.dark * roomLight(f)).toBeLessThan(0.12)
    expect(roomLight(C.ROUND2 + 30)).toBeLessThan(roomLight(C.STAGE2))
    for (const [from, to] of [[C.DARK, C.ARRIVAL], [C.FORMED, C.ROUND2], [C.ROUND2 + 30, C.STAGE2 + 60]] as const) {
      let was = 0
      for (let f = from; f <= to; f++) {
        const v = roomLight(f)
        expect(v).toBeGreaterThanOrEqual(was)
        was = v
      }
    }
    for (const f of [C.ARRIVAL - 24, C.ARRIVAL]) expect(1 - ROOM.dark * roomLight(f)).toBeCloseTo(0.25, 1)
    expect(roomLight(C.FORMED)).toBeLessThan(roomLight(C.ARRIVAL))
    for (let f = C.TICK - 10; f <= C.END + 10; f += 0.5) {
      expect(roomLight(f)).toBeGreaterThanOrEqual(0)
      expect(roomLight(f)).toBeLessThanOrEqual(1)
    }
  })

  it('is deepest from a second after STAGE2 through the fall, the fire and the breaks', () => {
    for (const f of [C.STAGE2 + 60, C.FALL, C.FIRE, C.BREAKS_END]) expect(roomLight(f)).toBe(1)
    expect(roomLight(C.STAGE2)).toBeLessThan(1)
  })

  it('holds the dusk through the WALK, where the shaft opens on the button', () => {
    for (const f of [C.WALK, C.WALK + 240, C.PRESS, C.END]) expect(roomLight(f)).toBeGreaterThanOrEqual(0.9)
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

  it('leaves the room its whole light by day and in every still, takes most of it at dusk, and a full stroke gives nearly all of it back', () => {
    expect(roomDimNow()).toBe(1)
    setFilmFrame(C.TICK + 10)
    expect(roomDimNow()).toBe(1)
    setFilmFrame(C.FIRE)
    expect(roomDimNow()).toBeCloseTo(1 - ROOM.dark)
    setRoomStroke(1)
    expect(roomDimNow()).toBeCloseTo(1 - ROOM.dark * (1 - ROOM.strike))
    setRoomStroke(0.2)
    expect(roomDimNow()).toBeLessThan(1 - ROOM.dark + 0.05)
    setFilmFrame(null)
    expect(roomDimNow()).toBe(1)
  })

  it('writes that to the room and puts day back when no film frame is drawn', () => {
    setFilmFrame(C.FIRE)
    roomLightApply()
    expect(room.light).toBeCloseTo(1 - ROOM.dark)
    expect(room.env).toBeCloseTo(1 - ROOM.dark)
    for (let i = 0; i < 3; i++) {
      expect(look.key.colour[i]).toBeCloseTo(ROOM.tint.key[i]!)
      expect(look.dome.colour[i]).toBeCloseTo(ROOM.tint.dome[i]!)
    }
    setFilmFrame(null)
    roomLightApply()
    expect([room.light, room.env]).toEqual([1, 1])
    expect(look.key.colour).toEqual([1.0, 0.975, 0.945])
    expect(look.dome.colour).toEqual([1.0, 0.975, 0.945])
  })

  it('keeps no clock and no cue frames of its own, and reads no chance', () => {
    const own = fs.readFileSync('src/arena/roomlight.ts', 'utf8')
    expect(own.match(/^import .*$/gm)).toEqual(["import { BREAKS, CUE, SCENE, filmFrameNow } from '../boss/film/cues'", "import { look, room } from '../post/look'", "import { shadowTall } from '../post/studio'"])
    expect(own).not.toMatch(/setFilmFrame|ROOM_CUES/)
    expect(own).not.toMatch(/Math\.random|Date\.now|performance\.now/)
  })

  it('gives the power-up its own shade under a low lens only: none from above, none outside the power-up, none outside the film', () => {
    for (const f of [SCENE.first, CUE.POWERUP, CUE.ROUND2 + 30, CUE.STAGE2, SCENE.last]) expect(roomPower(f)).toBe(0)
    for (const f of [CUE.POWERUP + 20, CUE.POWERUP + 60, CUE.ROUND2]) expect(roomPower(f)).toBe(1)
    setRoomLow(1)
    expect(roomDimNow()).toBe(1)
    setFilmFrame(CUE.POWERUP + 60)
    expect(roomDimNow()).toBeCloseTo((1 - ROOM.dark * roomLight(CUE.POWERUP + 60)) * (1 - ROOM.power.takes))
    expect(roomDimNow()).toBeLessThan(0.05)
    setRoomLow(0)
    expect(roomDimNow()).toBeCloseTo(1 - ROOM.dark * roomLight(CUE.POWERUP + 60))
    setRoomLow(1)
    setFilmFrame(CUE.STAGE2 + 60)
    expect(roomDimNow()).toBeCloseTo(1 - ROOM.dark)
  })

  it('gives a cool rim from the roar at STAGE2 through the run after the change and through the beams, and none outside the film', () => {
    for (const f of [SCENE.first, CUE.FORMED, CUE.STAGE2 - 5, 9205, 9320, CUE.VOLLEY, SCENE.last]) expect(roomRim(f)).toBe(0)
    for (const f of [CUE.STAGE2, 9130, 9150, 9160, 9170, 9180, 9195, 9330, 9354, 9430]) expect(roomRim(f)).toBe(1)
    expect(roomRimNow()).toBe(0)
    expect(ROOM.rim.high).toBeLessThan(0.1)
    expect(ROOM.rim.colour[2]).toBeGreaterThan(ROOM.rim.colour[0])
  })
})
