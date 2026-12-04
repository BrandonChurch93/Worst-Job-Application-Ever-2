import { describe, expect, it } from 'vitest'
import { PART } from '../src/scenes/fight/kit/beams'
import { BAND, CANNON, FLAT, LAID, PIN, PIN_BARS, PIN_ID, beamsOfPin, parts, type Clock } from '../src/scenes/fight/kit/pin13'

// A clock that says what the 53-bar clock says of these places (the clock keeper's table); the cell that calls the function hands in the true one.
const PLACES: Record<string, number> = { '13.1': 914, '13.1e': 922, '13.1+': 929, '13.2+': 957, '13.4': 1000, '14.1': 1029, '14.2+': 1071, '14.4': 1114 }
const clock: Clock = { at: (place) => PLACES[place] ?? -1, fps: 60 }
// Where the numbers lie in the shape's list (the kit's own layout).
const ITS = 9, MID = 18, WHITE_AT = 30, SPARKS = 48, SHEATH = 57, LAMPS = 62, SHEATH_ITS = 73, LENGTH = 78
const v = (n: number, who = {}): number[] => (beamsOfPin(n, clock, who, true) as { v: number[] }).v
const long = (n: number, who = {}): number => { const l = v(n, who); return Math.hypot(l[ITS + 4]! - l[ITS + 1]!, l[ITS + 5]! - l[ITS + 2]!) }

describe('the pin: the cannon\'s beam of bars 13 and 14', () => {
  it('is off as it stands and gives nothing on any frame', () => {
    expect(PIN.on).toBe(false)
    for (let n = 0; n <= 5600; n++) expect(beamsOfPin(n, clock)).toBeNull()
  })
  it('switched on, draws from the shot to just past the pillar\'s giving and on no other frame', () => {
    for (let n = 0; n <= 5600; n++) {
      const s = beamsOfPin(n, clock, {}, true)
      if (n >= 914 && n < 1114 + BAND.out) expect(s).not.toBeNull()
      if (n < 914 || n >= 1114 + BAND.out) expect(s).toBeNull()
    }
  })
  it('is a shape of its own name drawn by the beams part: the machine\'s band alone, in the cannon\'s colour, with no lamp', () => {
    const s = beamsOfPin(950, clock, {}, true)!
    expect(s.id).toBe(PIN_ID)
    expect(s.id).not.toBe(PART)
    expect(s.part).toBe(PART)
    const l = v(950)
    expect(l[0]).toBe(0)
    expect(l[ITS]).toBe(1)
    expect(l[MID]).toBe(0)
    expect(l[WHITE_AT]).toBe(0)
    expect(l[SPARKS]).toBe(0)
    expect(l[SHEATH]).toBe(0)
    expect(l[SHEATH_ITS]).toBe(1)
    expect(l[LAMPS]).toBe(0)
    expect(l.length).toBe(LENGTH + 4)
    expect(l[LENGTH]).toBe(0)
    expect(l.slice(LENGTH + 1)).toEqual([...CANNON])
  })
  it('buds at the mouth on the shot and swells there; the head leaves late, never slower than its least speed, and is on him a sixteenth after the shot', () => {
    const core = (n: number): number => v(n)[SHEATH_ITS + 4]!
    expect(long(914)).toBeCloseTo(BAND.bud, 6)
    // The bud swells while it waits (the kick's own flare is over by its third frame, so from there the growth is the bud's).
    let left = 922
    while (long(left - 1) > BAND.bud + 1e-6) left--
    expect(left).toBeGreaterThanOrEqual(918)
    for (let n = 914; n < left - 1; n++) expect(long(n)).toBeCloseTo(BAND.bud, 6)
    expect(core(left - 1)).toBeGreaterThan(core(914))
    // Once it leaves, every frame takes it at least the least speed further, to the frame he is taken.
    for (let n = left; n <= 922; n++) expect(long(n) - long(n - 1)).toBeGreaterThanOrEqual(BAND.least)
    expect(long(923) - long(922)).toBeGreaterThan(0)
    const l = v(922)
    // On the frame it takes him its head lies just past his middle at the mark, at the mouth's height.
    expect(Math.hypot(l[ITS + 4]! - 715, l[ITS + 5]! - 399)).toBeCloseTo(BAND.past, 3)
    expect(l[ITS + 4]!).toBeLessThan(715)
    expect(l[ITS + 8]).toBe(l[ITS + 3])
    // The stand-in mouth rides the recoil: 118 up six frames after the shot, 122 up twelve after.
    expect(l[ITS + 8]!).toBeGreaterThan(118)
    expect(l[ITS + 8]!).toBeLessThan(122)
  })
  it('follows him to the pillar and holds him there to 14.4', () => {
    expect(long(929)).toBeGreaterThan(long(922) + 60)
    // The mouth is home from its recoil 26 frames after the shot: from there the beam does not move, and before it by less than a pixel.
    const a = v(941), b = v(1113), early = v(930)
    expect(a.slice(ITS, ITS + 9)).toEqual(b.slice(ITS, ITS + 9))
    expect(Math.hypot(early[ITS + 4]! - a[ITS + 4]!, early[ITS + 5]! - a[ITS + 5]!)).toBeLessThan(1)
    expect(Math.hypot(a[ITS + 4]! - 628, a[ITS + 5]! - 384)).toBeCloseTo(BAND.past, 3)
    expect([a[ITS + 1], a[ITS + 2], a[ITS + 3]]).toEqual([769, 417, 128])
  })
  it('takes his place and the muzzle\'s from the owners\' cells when they are handed in', () => {
    const who = { muzzle: { x: 1100, y: 500, z: 120 }, he: { x: 700, y: 400, z: 15 } }
    const l = v(940, who)
    expect([l[ITS + 1], l[ITS + 2], l[ITS + 3]]).toEqual([1100, 500, 120])
    expect(l[ITS + 8]).toBe(120)
    expect(Math.hypot(l[ITS + 4]! - 700, l[ITS + 5]! - 400)).toBeCloseTo(BAND.past, 3)
  })
  it('flares on the kicks, swells from 14.2+ and thins to nothing from 14.4', () => {
    const core = (n: number): number => v(n)[SHEATH_ITS + 4]!
    expect(core(952)).toBeCloseTo(BAND.core, 6)
    for (const kick of [957, 1000, 1029]) { expect(core(kick + BAND.up)).toBeCloseTo(BAND.core * (1 + BAND.wide), 6); expect(core(kick + BAND.up + BAND.down)).toBeCloseTo(BAND.core, 6) }
    expect(core(1100)).toBeCloseTo(BAND.core * BAND.swell, 6)
    let last = core(1113)
    for (let n = 1114; n < 1114 + BAND.out; n++) { expect(core(n)).toBeLessThanOrEqual(last); last = core(n) }
    expect(v(1114 + BAND.out - 1)[SHEATH_ITS + 2]!).toBeLessThan(BAND.k * 0.2)
  })
  it('as flat bars (off as it stands): the same line, height and times as the band, in the film\'s three colours and shares, only narrower', () => {
    expect(PIN.bars).toBe(false)
    expect(LAID.on).toBe(false)
    expect(Object.keys(parts)).toEqual([PIN_BARS])
    expect(FLAT.bars.map((b) => b[0])).toEqual([2.3, 1.25, 0.8])
    expect(FLAT.bars[0]![1]).toEqual([...CANNON])
    expect(FLAT.across).toBeLessThan(130)
    for (let n = 0; n <= 5600; n += 7) {
      const band = beamsOfPin(n, clock, {}, true), flat = beamsOfPin(n, clock, {}, true, true)
      expect(flat === null).toBe(band === null)
      if (!band || !flat) continue
      expect(flat.id).toBe(PIN_ID)
      expect(flat.part).toBe(PIN_BARS)
      const l = band.v!, b = flat.v!
      expect(b.length).toBe(7)
      expect([b[0], b[1], b[2], b[3], b[4]]).toEqual([l[ITS + 1], l[ITS + 2], l[ITS + 4], l[ITS + 5], l[ITS + 3]])
      expect(b[5]! / FLAT.across).toBeCloseTo(l[SHEATH_ITS + 4]! / BAND.core, 6)
      expect(b[6]! * BAND.k).toBeCloseTo(l[SHEATH_ITS + 2]!, 6)
    }
  })
  it('is plain: the same frame gives the same list, asked twice or after any other frame', () => {
    const first = v(1000)
    v(930)
    expect(v(1000)).toEqual(first)
  })
})
