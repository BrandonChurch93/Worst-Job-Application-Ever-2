await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { afterEach, describe, expect, test, vi } from 'vitest'
import { config } from '../src/config'
import { FIGHT_BEFORE, fileFilm, setPlayedFrame } from '../src/film/fight'
import { fightClock, frameAt } from '../src/boss/fight/score'
import { answeredAt, answerSparks, fileOf, startAt, type AnswerCall } from '../src/boss/film/answers'

const GUARD = frameAt('43.3')
const calls: AnswerCall[] = [{ frame: GUARD, kind: 'guard', force: 0.6, from: [670, 590], hit: [783, 608, 93] }]
const begins = startAt(calls[0]!)
const play = (own: number): number => { setPlayedFrame(own + FIGHT_BEFORE, own + FIGHT_BEFORE); return fileFilm(own + FIGHT_BEFORE) }

describe('the answers on the clock of the film file', () => {
  afterEach(() => setPlayedFrame(null))

  test('with the lengths on the fight plays later than the file counts and the file lies under it', () => {
    expect(FIGHT_BEFORE).toBeGreaterThan(0)
    const file = play(GUARD)
    expect(file).toBeLessThan(GUARD)
    expect(fightClock(file)).toBe(GUARD)
  })

  test('the guard of 43.3 meets the fist on the film frame where the fight plays 43.3', () => {
    const file = play(GUARD), an = answeredAt(file, calls), sparks = answerSparks(file, calls)
    expect(an?.kind).toBe('guard')
    expect(an?.age).toBe(GUARD - begins)
    expect(sparks).toHaveLength(1)
    expect(sparks[0]?.frame).toBe(GUARD)
    expect(sparks[0]?.age).toBe(0)
    expect(sparks[0]?.flash).toBeGreaterThan(0)
  })

  test('nothing answers before the guard begins and nothing flashes before the fist lands', () => {
    expect(answeredAt(play(begins - 1), calls)).toBeNull()
    for (let own = begins; own < GUARD; own++) {
      const file = play(own)
      expect(answeredAt(file, calls)?.age).toBe(own - begins)
      expect(answerSparks(file, calls)).toHaveLength(0)
    }
  })

  test('the number of the fight frame read as a frame of the file is not the guard', () => {
    expect(fightClock(GUARD)).toBeGreaterThan(GUARD + calls.length)
    expect(answeredAt(GUARD, calls)?.kind).not.toBe('guard')
    expect(answerSparks(GUARD, calls).filter((s) => s.flash > 0)).toHaveLength(0)
  })

  test('inside an answer the machine is one pose across the open shutter of every frame of the rise', () => {
    const open = config.film.shutterDegrees / 360
    for (let own = begins; own < GUARD; own++) {
      const first = answeredAt(play(own), calls)
      for (const share of [open / 4, open / 2, open]) expect(answeredAt(play(own + share), calls)).toEqual(first)
    }
    expect(answeredAt(play(begins), calls)?.lash).toBeNull()
    expect(answeredAt(play(begins + 2), calls)?.lash?.k).toBeGreaterThan(answeredAt(play(begins + 1), calls)?.lash?.k ?? 1)
  })

  test('the first answer starts from the place of the boss on the frame of the file under it', () => {
    expect(fileOf(begins)).toBeCloseTo(play(begins), 4)
    expect(fileOf(GUARD)).toBeCloseTo(play(GUARD), 4)
  })
})
