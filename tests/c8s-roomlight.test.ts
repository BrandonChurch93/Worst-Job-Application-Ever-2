import fs from 'node:fs'
import { afterEach, describe, expect, it } from 'vitest'
import { look, room } from '../src/post/look'
import { ROOM, ROOM_CLEARS, roomDay, roomDayNow, roomDimNow, roomLight, roomLightApply, roomLightNow, roomRim, roomRimNow, roomShaft, roomShaftNow, roomTall, setRoomStroke } from '../src/arena/roomlight'
import { shadowTall } from '../src/post/studio'
import { BREAKS, CUE, SCENE, filmFrameNow, setFilmFrame } from '../src/boss/film/cues'

const C = { ...CUE, BREAKS_END: BREAKS[BREAKS.length - 1]!, END: SCENE.last }

describe('the room light of the film', () => {
  afterEach(() => { setFilmFrame(null); setRoomStroke(0) })

  it('is day until ARRIVAL, through the tick of the box and every frame after it, and starts to fall there', () => {
    for (const f of [0, C.TICK, C.TICK + 100, C.DARK, C.DARK + 30, C.ARRIVAL - 24, C.ARRIVAL]) expect(roomLight(f)).toBe(0)
    for (let f = C.DARK; f <= C.ARRIVAL; f += 0.125) expect(roomLight(f)).toBe(0)
    expect(roomLight(C.ARRIVAL + 30)).toBeGreaterThan(0)
  })

  it('never brightens from DARK to 56 frames after ARRIVAL, from FORMED to ROUND2 nor from 30 frames after ROUND2 to a second after STAGE2, is dark through the power-up, is a quarter of the light 56 frames after ARRIVAL with no step of more than a twentieth on the way, and stays between 0 and 1', () => {
    for (const f of [C.POWERUP + 20, C.POWERUP + 60, C.ROUND2]) expect(1 - ROOM.dark * roomLight(f)).toBeLessThan(0.12)
    expect(roomLight(C.ROUND2 + 30)).toBeLessThan(roomLight(C.STAGE2))
    for (const [from, to] of [[C.DARK, C.ARRIVAL + 56], [C.FORMED, C.ROUND2], [C.ROUND2 + 30, C.STAGE2 + 60]] as const) {
      let was = 0
      for (let f = from; f <= to; f++) {
        const v = roomLight(f)
        expect(v).toBeGreaterThanOrEqual(was)
        was = v
      }
    }
    expect(1 - ROOM.dark * roomLight(C.ARRIVAL + 56)).toBeCloseTo(0.25, 1)
    for (let f = C.ARRIVAL; f < C.ARRIVAL + 56; f++) expect(roomLight(f + 1) - roomLight(f)).toBeLessThan(0.05)
    expect(roomLight(C.FORMED)).toBeLessThan(roomLight(C.ARRIVAL + 56))
    for (let f = C.TICK - 10; f <= C.END + 10; f += 0.5) {
      expect(roomLight(f)).toBeGreaterThanOrEqual(0)
      expect(roomLight(f)).toBeLessThanOrEqual(1)
    }
  })

  it('is deepest from a second after STAGE2 through the fall, the fire and the breaks', () => {
    for (const f of [C.STAGE2 + 60, C.FALL, C.FIRE, C.BREAKS_END]) expect(roomLight(f)).toBe(1)
    expect(roomLight(C.STAGE2)).toBeLessThan(1)
  })

  it('breaks the storm from GONE: up to GONE the curve as it was (easing from the last break toward 0.96 at the WALK), three quarters of the way back to day at the middle of ROOM_CLEARS frames, day at their end and to the scene\'s end, falling all the way; the shaft still opens on the button', () => {
    expect(ROOM_CLEARS).toBeGreaterThanOrEqual(90)
    expect(ROOM_CLEARS).toBeLessThanOrEqual(150)
    const held = 1 - 0.04 * ((t: number): number => t * t * (3 - 2 * t))((C.GONE - C.BREAKS_END) / (C.WALK - C.BREAKS_END))
    expect(roomLight(C.GONE)).toBeCloseTo(held, 9)
    expect(roomLight(C.GONE - 1)).toBeGreaterThan(held)
    expect(roomLight(C.GONE + ROOM_CLEARS / 2)).toBeCloseTo(0.25 * held, 6)
    for (const f of [C.GONE + ROOM_CLEARS, C.PRESS, C.END]) expect(roomLight(f)).toBe(0)
    for (let f = C.GONE; f < C.GONE + ROOM_CLEARS; f++) expect(roomLight(f + 1)).toBeLessThan(roomLight(f))
    expect(roomShaft(C.WALK)).toBe(0)
    expect(roomShaft(C.WALK + ROOM.shaft.frames)).toBe(1)
    expect(roomShaft(C.PRESS)).toBe(1)
    expect(roomShaft(C.FIRE)).toBe(0)
  })

  it('says how far the day is back, 0 to 1, for the other parts: 0 up to GONE, three quarters at the middle of ROOM_CLEARS frames, 1 from their end to the scene\'s end, and 0 when no frame of the real film is being drawn', () => {
    for (const f of [C.TICK, C.FIRE, C.BREAKS_END, C.GONE - 0.01, C.GONE]) expect(roomDay(f)).toBe(0)
    expect(roomDay(C.GONE + ROOM_CLEARS / 2)).toBeCloseTo(0.75, 6)
    for (const f of [C.GONE + ROOM_CLEARS, C.PRESS, C.END]) expect(roomDay(f)).toBe(1)
    for (let f = C.GONE; f < C.GONE + ROOM_CLEARS; f++) expect(roomDay(f + 1)).toBeGreaterThan(roomDay(f))
    expect(filmFrameNow()).toBeNull()
    expect(roomDayNow()).toBe(0)
    setFilmFrame(C.PRESS)
    expect(roomDayNow()).toBe(1)
    setFilmFrame(C.END + 1)
    expect(roomDayNow()).toBe(0)
    setFilmFrame(null)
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

  it('gives a cool rim from the roar at STAGE2 through the run after the change and through the beams, and none outside the film', () => {
    for (const f of [SCENE.first, CUE.FORMED, CUE.STAGE2 - 5, 9205, 9320, CUE.VOLLEY, SCENE.last]) expect(roomRim(f)).toBe(0)
    for (const f of [CUE.STAGE2, 9130, 9150, 9160, 9170, 9180, 9195, 9330, 9354, 9430]) expect(roomRim(f)).toBe(1)
    expect(roomRimNow()).toBe(0)
    expect(ROOM.rim.high).toBeLessThan(0.1)
    expect(ROOM.rim.colour[2]).toBeGreaterThan(ROOM.rim.colour[0])
  })
  it('draws the frame at which the site hands the live page to the film, one after DARK, with what lights the bulbs two frames before it: no longer shadows, the room\'s light within a thousandth; the long shadows wait for ARRIVAL, grow from nothing at the frame after it to the whole by the last frame of that row, 7699, and stay', () => {
    const lit = (f: number): number[] => {
      setFilmFrame(f)
      roomLightApply()
      return [shadowTall.value, room.light, room.env, ...look.key.colour, ...look.dome.colour]
    }
    const before = lit(C.DARK - 1), join = lit(C.DARK + 1)
    expect(join[0]).toBe(0)
    expect(before[0]).toBe(0)
    join.forEach((v, i) => expect(Math.abs(v - before[i]!)).toBeLessThan(0.001))
    for (let f = C.DARK - 2; f <= C.ARRIVAL + ROOM.tallIn[0]; f += 0.125) expect(roomTall(f)).toBe(0)
    expect(ROOM.tallIn[0]).toBeGreaterThanOrEqual(1)
    expect(roomTall(C.ARRIVAL + 1)).toBe(0)
    expect(roomTall(C.ARRIVAL + 24)).toBeLessThan(ROOM.tall * 0.5)
    expect(roomTall(C.ARRIVAL + 54)).toBeLessThan(ROOM.tall)
    expect(roomTall(C.ARRIVAL + 55)).toBe(ROOM.tall)
    let was = 0
    for (let f = C.DARK; f <= C.ARRIVAL + ROOM.tallIn[0] + ROOM.tallIn[1] + 5; f += 0.5) {
      const v = roomTall(f)
      expect(v).toBeGreaterThanOrEqual(was)
      expect(v - was).toBeLessThan(ROOM.tall * 0.05)
      was = v
    }
    for (const f of [C.ARRIVAL + ROOM.tallIn[0] + ROOM.tallIn[1], C.FORMED, C.FIRE, C.END]) expect(roomTall(f)).toBe(ROOM.tall)
    expect(roomTall(C.END + 1)).toBe(0)
    expect(lit(C.FIRE)[0]).toBe(ROOM.tall)
    setFilmFrame(null)
    roomLightApply()
    expect(shadowTall.value).toBe(0)
  })
})
