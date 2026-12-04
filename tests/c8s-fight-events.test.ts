import { afterEach, describe, expect, it } from 'vitest'
import { CUE } from '../src/boss/film/cues'
import { BLASTS, FIGHT, fightContacts, fightPlaceIn } from '../src/boss/fight/choreo'
import { HEAVY, fightEscapes, fightEventCounts, fightEvents, fightEventsIn, fightStruck } from '../src/boss/fight/events'
import { CUES, frameAt, setFightClock } from '../src/boss/fight/score'
import { BLOWS } from '../src/cursor/film/blows'

describe('the events of the fight, for the sound to hang on (no sound in here)', () => {
  afterEach(() => setFightClock(null))

  it('counts against the lists: one for each blow, each blast fired, each blast that hits, each strike he escapes, each he takes or blocks, each thing struck aside, and the Breath', () => {
    const n = fightEventCounts()
    const hand = BLOWS.filter((b) => b.kind !== 'blast')
    expect(n['fight-fist-light'] + n['fight-fist-heavy']).toBe(hand.filter((b) => b.kind === 'punch').length)
    expect(n['fight-foot-light'] + n['fight-foot-heavy']).toBe(hand.filter((b) => b.kind === 'kick').length)
    expect(n['fight-fist-heavy'] + n['fight-foot-heavy']).toBe(hand.filter((b) => b.force >= HEAVY).length)
    expect(n['fight-blast-fire']).toBe(BLASTS.length)
    expect(n['fight-blast-hit']).toBe(n['fight-blast-fire'])
    expect(n['fight-parry']).toBe(fightContacts().filter((c) => c.kind === 'parry').length)
    const strikes = CUES.filter((c) => c.strike)
    expect(n['fight-escape']).toBe(strikes.filter((c) => c.taken === 'DODGE').length)
    expect(n['fight-struck']).toBe(strikes.filter((c) => c.taken !== 'DODGE').length)
    expect(n['fight-escape'] + n['fight-struck']).toBe(strikes.length)
    expect(n['fight-breath']).toBe(1)
    expect(fightEvents().length).toBe(Object.values(n).reduce((a, b) => a + b, 0))
  })
  it('each blow that lands has its event on its frame, at its place, with its limb and its strength', () => {
    const all = fightEvents()
    for (const b of BLOWS) {
      const e = all.filter((x) => x.frame === b.frame && x.x === b.x && x.y === b.y && x.force === b.force)
      expect(e.length, `blow at ${b.frame}`).toBe(1)
      if (b.kind === 'blast') expect(e[0]!.name).toBe('fight-blast-hit')
      else { expect(e[0]!.limb).toBe(b.kind === 'kick' ? 'foot' : 'fist'); expect(e[0]!.name).toBe(`fight-${e[0]!.limb}-${b.force >= HEAVY ? 'heavy' : 'light'}`) }
    }
  })
  it('each blast leaves his hands before it hits, from where he is', () => {
    const fire = fightEvents().filter((e) => e.name === 'fight-blast-fire'), hit = fightEvents().filter((e) => e.name === 'fight-blast-hit')
    fire.forEach((f, n) => {
      expect(hit[n]!.frame).toBeGreaterThan(f.frame)
      const p = fightPlaceIn(f.frame)!
      expect([f.x, f.y]).toEqual([Math.round(p[0]), Math.round(p[1])])
    })
  })
  it('each strike of the boss is told on its cue of the track, where he is on that frame, with its name', () => {
    for (const s of [...fightEscapes(), ...fightStruck()]) {
      const c = CUES.find((x) => frameAt(x.at) === s.frame)!
      expect(c.strike, `frame ${s.frame}`).toBe(s.what)
      const p = fightPlaceIn(s.frame)!
      expect([s.x, s.y]).toEqual([Math.round(p[0]), Math.round(p[1])])
    }
  })
  it('the Breath is told on the end of bar 69, where the band stops', () => {
    const e = fightEvents().filter((x) => x.name === 'fight-breath')
    expect(e.map((x) => x.frame)).toEqual([frameAt('70.1')])
    // After it only the three of the ten beats after the join: the stance, the breath in, the spark.
    expect(fightEvents().filter((x) => x.frame > e[0]!.frame).map((x) => `${x.name}@${x.frame}`)).toEqual(['fight-stance@12297', 'fight-breath-in@12411', 'fight-spark@12554'])
  })
  it('all are inside the fight, in the order of the film', () => {
    const all = fightEvents()
    all.forEach((e, n) => {
      expect(e.frame >= FIGHT.from && e.frame < FIGHT.until, `${e.name} at ${e.frame}`).toBe(true)
      if (n) expect(e.frame).toBeGreaterThanOrEqual(all[n - 1]!.frame)
    })
  })
  it('asked step by step, every event is given once; nothing outside the fight or backwards', () => {
    // The steps are the film FILE's, and the file keeps the fight to its room (to the frame before ARMS; tests/c8s-fight-room.test.ts). So the fight's own frames
    // are asked through a clock, as in the film: eight of the fight's frames to one of the file's, which is exact in both directions.
    const file = (own: number): number => FIGHT.from + (own - FIGHT.from) / 8
    setFightClock((f) => FIGHT.from + (f - FIGHT.from) * 8)
    let got = 0
    for (let f = FIGHT.from - 3; f <= FIGHT.until + 3; f += 2) got += fightEventsIn(file(f - 2), file(f)).length
    expect(got).toBe(fightEvents().length)
    expect(fightEventsIn(file(FIGHT.from - 50), file(FIGHT.from - 1))).toEqual([])
    expect(fightEventsIn(file(FIGHT.until), file(FIGHT.until + 50))).toEqual([])
    expect(fightEventsIn(file(FIGHT.from + 300), file(FIGHT.from + 100))).toEqual([])
    setFightClock(null)
    // With no clock the file's frame is the fight's, and the events stop with the room.
    got = 0
    for (let f = FIGHT.from - 3; f <= FIGHT.until + 3; f += 2) got += fightEventsIn(f - 2, f).length
    expect(got).toBe(fightEvents().filter((e) => e.frame < CUE.ARMS).length)
    expect(fightEventsIn(FIGHT.from - 50, FIGHT.from - 1)).toEqual([])
    expect(fightEventsIn(FIGHT.from + 300, FIGHT.from + 100)).toEqual([])
  })
})
