import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { CLOCK } from '../src/pages/step3/clock'
import { FILM_PORT, FILM_SPARE } from '../src/pages/step3/vacuum'

// Change note 012, item 20: the film's fight with the port is about half as long, and the frames it leaves over are cut out of the film. The streaks of the port are drawn that many frames ahead, so the length this code reads and the cut the film's order holds must be one number.
describe('the cut after the film\'s shorter fight with the port', () => {
  const unit = config.film.units.findIndex((u) => u.id === 'pinball')
  const start = Math.round(config.film.units.slice(0, unit).reduce((sum, u) => sum + u.seconds, 0) * config.film.fps)

  it('leaves over the frames from the arrow in the cup to the seal', () => {
    expect(FILM_SPARE.first).toBe(Math.round(FILM_PORT.gone * config.film.fps) + 1)
    expect(FILM_SPARE.last).toBe(Math.round(CLOCK.gone * config.film.fps))
    expect([FILM_SPARE.first, FILM_SPARE.last]).toEqual([217, 414])
    expect([start + FILM_SPARE.first, start + FILM_SPARE.last]).toEqual([4975, 5172])
  })

  it('is the cut the film\'s order holds, when it holds one', () => {
    const file = 'src/film-order.json'
    const order = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as { vacuumCut?: { unit: string; first: number; last: number } }) : {}
    if (!order.vacuumCut) return
    expect(order.vacuumCut.unit).toBe('pinball')
    expect([order.vacuumCut.first, order.vacuumCut.last]).toEqual([FILM_SPARE.first, FILM_SPARE.last])
  })
})
