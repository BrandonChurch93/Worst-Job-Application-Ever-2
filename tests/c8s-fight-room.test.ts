import { afterEach, describe, expect, it } from 'vitest'
import { CUE, SCENE } from '../src/boss/film/cues'
import { FIGHT, fightFxAt, fightFxIn, fightLiftAt, fightLiftIn, fightPlaceAt, fightPlaceIn, fightPoseAt, fightPoseIn, fightRoom } from '../src/boss/fight/choreo'
import { fightEvents, fightEventsIn } from '../src/boss/fight/events'
import { SCORE, fightFrames, setFightClock } from '../src/boss/fight/score'

// The fight's room in the film FILE is CUE.ROUND2 to the frame before CUE.ARMS. The wiring helper found on 2026-12-02 that with no clock set (the fight's length
// off) the long score ran on in the file's count over the finish, the walk, the landing and the press: sparks on 9668 to 9715, a hit on 9954, a big hit on 10068
// to 10071 and a star up right of "Click to submit" on 10411 to 10413. From CUE.ARMS on every reader by the file's frame gives nothing, clock or no clock.
describe('the fight keeps to its room in the film file: nothing of it from the finish on', () => {
  afterEach(() => setFightClock(null))

  const quiet = (f: number, why: string): void => {
    expect(fightPoseAt(f), `pose at ${f}, ${why}`).toBeNull()
    expect(fightPlaceAt(f), `place at ${f}, ${why}`).toBeNull()
    expect(fightLiftAt(f), `lift at ${f}, ${why}`).toEqual([0, 0])
    const fx = fightFxAt(f)
    expect(fx.ghosts.length + fx.blasts.length + fx.hits.length + fx.sparks.length, `fx at ${f}, ${why}`).toBe(0)
  }
  const end = Math.max(SCENE.last, FIGHT.until) + 60

  it('with no clock: the readers by file frame answer to the last frame of the room and give nothing from ARMS to the end of the film', () => {
    expect(CUE.ARMS).toBeGreaterThan(FIGHT.from)
    // The long score does hold things past the room in its own count: the claim below is not an empty one.
    expect(FIGHT.until).toBeGreaterThan(CUE.ARMS)
    let held = 0
    for (let f = CUE.ARMS; f < FIGHT.until; f++) { const fx = fightFxIn(f); held += fx.blasts.length + fx.hits.length + fx.sparks.length }
    expect(held).toBeGreaterThan(100)
    expect(fightPoseIn(CUE.ARMS + 40)).not.toBeNull()
    // Inside the room the two families are one.
    for (const f of [FIGHT.from, FIGHT.from + 171, CUE.ARMS - 200, CUE.ARMS - 1]) {
      expect(fightRoom(f)).toBe(true)
      expect(fightPoseAt(f), `frame ${f}`).not.toBeNull()
      expect(fightPoseAt(f), `frame ${f}`).toEqual(fightPoseIn(f))
      expect(fightPlaceAt(f)).toEqual(fightPlaceIn(f))
      expect(fightLiftAt(f)).toEqual(fightLiftIn(f))
      expect(fightFxAt(f)).toEqual(fightFxIn(f))
    }
    // From the first frame of the finish to past the end of the film: nothing, on every frame and on the half frames the open shutter asks for.
    for (let f = CUE.ARMS; f <= end; f++) { expect(fightRoom(f)).toBe(false); quiet(f, 'no clock') }
    for (const f of [CUE.ARMS + 0.25, CUE.ARMS + 0.5, 10411.5]) quiet(f, 'no clock, between frames')
    // The frames the wiring helper named.
    for (const f of [9668, 9690, 9715, 9954, 10068, 10069, 10070, 10071, 10411, 10412, 10413]) quiet(f, 'named by the wiring helper')
  })

  it('with no clock: stepping through the file gives the events of the room once and no event from ARMS on', () => {
    const got = []
    for (let f = FIGHT.from; f <= end; f++) got.push(...fightEventsIn(f - 1, f))
    expect(got).toEqual(fightEvents().filter((e) => e.frame < CUE.ARMS))
    expect(got.length).toBeGreaterThan(10)
    expect(fightEvents().length).toBeGreaterThan(got.length)
    for (let f = CUE.ARMS; f <= end; f++) expect(fightEventsIn(f - 1, f), `step to ${f}`).toEqual([])
    // A long step from inside the room to far past it gives no event of the score past the room.
    expect(fightEventsIn(CUE.ARMS - 2, end).every((e) => e.frame < CUE.ARMS)).toBe(true)
  })

  it('with a clock that lays the whole score into the room: the whole fight inside it, each event once, and the same nothing from ARMS on', () => {
    const room = CUE.ARMS - SCORE.base
    const toFight = (f: number): number => (f <= SCORE.base ? f : SCORE.base + ((f - SCORE.base) * fightFrames()) / room)
    setFightClock(toFight)
    for (const f of [SCORE.base, SCORE.base + 100, CUE.ARMS - 300.5, CUE.ARMS - 1]) {
      expect(fightPoseAt(f), `frame ${f}`).not.toBeNull()
      expect(fightPoseAt(f), `frame ${f}`).toEqual(fightPoseIn(toFight(f)))
      expect(fightFxAt(f)).toEqual(fightFxIn(toFight(f)))
    }
    for (let f = CUE.ARMS; f <= end; f++) quiet(f, 'with a clock')
    const got = []
    for (let f = SCORE.base; f <= end; f++) got.push(...fightEventsIn(f - 1, f))
    expect(got).toEqual([...fightEvents()])
  })
})
