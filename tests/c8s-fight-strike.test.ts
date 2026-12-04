// The strike test by numbers (src/scenes/fight/kit/fight-strike.ts): the reckoning is right on bodies whose numbers are known, it fails a drift and passes
// a blow, and it prints the seven frames about contact. The frames here are counts from a made-up contact, not frames of the film.
import { describe, expect, it } from 'vitest'
import { gapTo, strikePrint, strikeRows, strikeVerdict, type P3 } from '../src/scenes/fight/kit/fight-strike'

const C = 100
// A body 40 long lying along x; still until contact, then thrown left and up at 30 a frame.
const struck = (f: number): readonly P3[] => { const d = Math.max(0, f - C) * 30; return [[500 - d, 400, 10 + d * 0.2], [520 - d, 400, 10 + d * 0.2], [480 - d, 400, 10 + d * 0.2]] }
// A fist that comes from the right at 40 a frame and is on his head end on the frame of contact, then stops.
const fist = (f: number): P3 => [520 + Math.max(0, C - f) * 40, 400, 10]
// A drift: he moves 10 a frame before and 18 after (1.8 times), and the nearest point stays 140 away.
const drift = (f: number): readonly P3[] => { const x = f <= C ? 500 - (f - C) * -10 : 500 - (f - C) * 18; return [[x, 400, 60]] }

describe('the strike test by numbers', () => {
  it('the gap is the way from the point to the body\'s line, nothing when it touches', () => {
    const line: P3[] = [[0, 0, 0], [10, 0, 0]]
    expect(gapTo([5, 0, 0], line)).toBe(0)
    expect(gapTo([5, 3, 4], line)).toBeCloseTo(5, 9)
    expect(gapTo([13, 0, 4], line)).toBeCloseTo(5, 9)
    expect(gapTo([5, 3, 4], line, 2)).toBeCloseTo(3, 9)
    expect(gapTo([5, 3, 4], line, 9)).toBe(0)
    expect(gapTo([3, 4, 0], [[0, 0, 0]])).toBeCloseTo(5, 9)
  })

  it('a blow holds: contact on the frame, the speed from rest, away from the striker', () => {
    const rows = strikeRows({ contact: C, body: struck, striker: fist })
    expect(rows.map((r) => r.k)).toEqual([-3, -2, -1, 0, 1, 2, 3])
    expect(rows.map((r) => r.frame)).toEqual([97, 98, 99, 100, 101, 102, 103])
    expect(rows[3].gap).toBe(0)
    expect(rows[0].gap).toBeCloseTo(120, 9)
    expect(rows[2].speed).toBe(0)
    expect(rows[4].speed).toBeCloseTo(Math.hypot(30, 6), 9)
    const v = strikeVerdict(rows)
    expect(v).toEqual({ contact: true, times: Infinity, hard: true, away: true, holds: true })
  })

  it('where the body given is the struck point itself, away is read from the way the striking point came in', () => {
    // A point at rest that the fist of the test above lands ON; afterwards it goes on the fist's way (left), or back at the fist (right).
    const goes = (way: number) => (f: number): readonly P3[] => [[520 + way * Math.max(0, f - C) * 12, 400, 10]]
    const on = strikeVerdict(strikeRows({ contact: C, body: goes(-1), striker: fist }))
    expect(on).toMatchObject({ contact: true, hard: true, away: true, holds: true })
    const back = strikeVerdict(strikeRows({ contact: C, body: goes(1), striker: fist }))
    expect(back).toMatchObject({ contact: true, hard: true, away: false, holds: false })
    expect(strikePrint('a point', 'plan53', strikeRows({ contact: C, body: goes(-1), striker: fist }), 'its point')).toContain('frame 100: its point 520 by 400, 10 up')
  })

  it('a drift fails: 140 pixels off on contact and 1.8 times the speed', () => {
    const rows = strikeRows({ contact: C, body: drift, striker: () => [640, 400, 60] })
    const v = strikeVerdict(rows)
    expect(rows[3].gap).toBeCloseTo(140, 9)
    expect(v.contact).toBe(false)
    expect(v.times).toBeCloseTo(1.8, 9)
    expect(v.hard).toBe(false)
    expect(v.holds).toBe(false)
  })

  it('a body thrown toward the striker fails, and without a striking point contact is not judged', () => {
    const toward = (f: number): readonly P3[] => [[500 + Math.max(0, f - C) * 30, 400, 10]]
    expect(strikeVerdict(strikeRows({ contact: C, body: toward, striker: () => [520, 400, 10] })).away).toBe(false)
    const alone = strikeVerdict(strikeRows({ contact: C, body: struck }))
    expect(alone.contact).toBeNull()
    expect(alone.away).toBeNull()
    expect(alone.hard).toBe(true)
  })

  it('the print has a line for each of the seven frames and the verdict in words', () => {
    const text = strikePrint('A MADE-UP BLOW', 'plan53', strikeRows({ contact: C, body: struck, striker: fist }))
    expect(text.split('\n').length).toBe(9)
    expect(strikePrint('A DRIFT', 'cut55', strikeRows({ contact: C, body: drift, striker: () => [640, 400, 60] }))).toContain('CONTACT FAILS; SPEED 1.8 times: FAILS; AWAY FROM THE STRIKER HOLDS')
    expect(text).toContain('contact itself, frame 100: he 500 by 400, 10 up; speed 0.0 a frame; striking point 520 by 400, 10 up; gap 0.0')
    expect(text).toContain('CONTACT HOLDS; SPEED from rest: HOLDS; AWAY FROM THE STRIKER HOLDS')
  })
})
