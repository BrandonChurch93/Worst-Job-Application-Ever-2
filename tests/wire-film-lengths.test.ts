import { describe, expect, it, vi } from 'vitest'
await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import raw from '../config/showcase.json'
import order from '../src/film-order.json'
import { SCORE } from '../src/boss/fight/score'
import { config } from '../src/config'
import { FIGHT_EXTRA, FIGHT_ON, FIGHT_ROOM, FIGHT_UNIT, POWER_UP, REST_FRAMES, ROUND_ONE, fightRoomProblem } from '../src/film/fight'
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
})
