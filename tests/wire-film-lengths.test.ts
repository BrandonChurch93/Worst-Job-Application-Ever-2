import { describe, expect, it, vi } from 'vitest'
await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import raw from '../config/showcase.json'
import order from '../src/film-order.json'
import { SCORE } from '../src/boss/fight/score'
import { config } from '../src/config'
import { FIGHT_BEFORE, FIGHT_EXTRA, FIGHT_ON, FIGHT_ROOM, FIGHT_UNIT, POWER_UP, REST_FRAMES, ROUND_ONE, fightOwn, fightPairs, fightRoomProblem, setPlayedFrame } from '../src/film/fight'
import { FILM_LENGTHS } from './lib/film-lengths'

describe('a test of the fight sets the film-only lengths on for itself', () => {
  it('has the three lengths on in this file while the entry in the repo keeps them off', async () => {
    expect([...FILM_LENGTHS]).toEqual(['fightLong', 'verifyRest', 'powerUp', 'vacuumCut'])
    expect([FIGHT_ON, REST_FRAMES > 0, POWER_UP.on, ROUND_ONE.on]).toEqual([true, true, true, false])
    expect(FILM_LENGTHS.map((k) => order[k].on)).toEqual([true, true, true, true])
    const real = (await vi.importActual<{ default: typeof order }>('../src/film-order.json')).default
    expect(FILM_LENGTHS.map((k) => real[k].on)).toEqual([false, false, false, false])
    expect({ ...order, ...Object.fromEntries(FILM_LENGTHS.map((k) => [k, real[k]])) }).toEqual(real)
  })

  it('plays the boss\'s unit that much longer and the fight whole, with film.units as the file has it', () => {
    const unit = (units: { id: string; seconds: number }[]): number => units.find((u) => u.id === FIGHT_UNIT)!.seconds
    expect(Math.round((unit(config.film.units) - unit(raw.film.units)) * raw.film.fps)).toBe(FIGHT_EXTRA)
    expect(FIGHT_EXTRA).toBeGreaterThanOrEqual(SCORE.frames - FIGHT_ROOM)
    expect(fightRoomProblem()).toBeNull()
  })

  it('pairs every played frame of the whole fight with the frame of the file on the screen then, the held frames once for each frame they are held', () => {
    const pairs = fightPairs()
    expect(pairs.length).toBe(SCORE.frames)
    expect(pairs.map((p) => p[0])).toEqual(Array.from({ length: SCORE.frames }, (_, i) => SCORE.base + i))
    expect(pairs[0]![1]).toBe(order.fightLong.from)
    expect(pairs[pairs.length - 1]![1]).toBe(order.fightLong.until - 1)
    const last = new Map<number, number>()
    let held = 0
    for (let i = 0; i < pairs.length; i++) {
      const [own, file] = pairs[i]!
      expect(Number.isInteger(file), `${own}`).toBe(true)
      if (i > 0) { const step = file - pairs[i - 1]![1]; expect(step === 0 || step === 1, `${own}`).toBe(true); if (step === 0) held++ }
      last.set(file, own)
    }
    expect(last.size).toBe(FIGHT_ROOM)
    expect(held).toBe(SCORE.frames - FIGHT_ROOM)
    try {
      for (const [own, file] of pairs) {
        setPlayedFrame(0, own + FIGHT_BEFORE)
        expect(fightOwn(file), `${own}`).toBe(own)
      }
    } finally {
      setPlayedFrame(null)
    }
    for (const [file, own] of last) expect(fightOwn(file), `${file}`).toBe(own)
  })
})
