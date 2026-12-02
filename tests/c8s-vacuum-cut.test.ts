import { describe, expect, it } from 'vitest'
import { config, VACUUM_CUT } from '../src/config'
import { CLOCK } from '../src/pages/step3/clock'
import { FILM_PORT, FILM_SPARE } from '../src/pages/step3/vacuum'
import { filmLengthsOn } from './lib/film-lengths'

// Change note 012, item 20: the film's fight with the port is about half as long, and the frames it leaves over are cut out of the film. The streaks of the port are drawn that many frames ahead, so the length this code reads is the cut the film's order holds, and the frames this scene leaves over must be that cut.
describe('the cut after the film\'s shorter fight with the port', () => {
  const unit = config.film.units.findIndex((u) => u.id === 'pinball')
  const start = Math.round(config.film.units.slice(0, unit).reduce((sum, u) => sum + u.seconds, 0) * config.film.fps)

  it('leaves over the frames from the arrow in the cup to the seal', () => {
    expect(FILM_SPARE.first).toBe(Math.round(FILM_PORT.gone * config.film.fps) + 1)
    expect(FILM_SPARE.last).toBe(Math.round(CLOCK.gone * config.film.fps))
    expect([FILM_SPARE.first, FILM_SPARE.last]).toEqual([217, 414])
    expect([start + FILM_SPARE.first, start + FILM_SPARE.last]).toEqual([4975, 5172])
  })

  it('is the cut the film\'s order holds', () => {
    expect(VACUUM_CUT.unit).toBe('pinball')
    expect([VACUUM_CUT.first, VACUUM_CUT.last]).toEqual([FILM_SPARE.first, FILM_SPARE.last])
    expect(VACUUM_CUT.frames).toBe(VACUUM_CUT.on ? FILM_SPARE.last - FILM_SPARE.first + 1 : 0)
  })

  it('draws the port that many frames ahead once the film is cut', async () => {
    await filmLengthsOn()
    const cut = (await import('../src/config')).VACUUM_CUT
    const spare = (await import('../src/pages/step3/vacuum')).FILM_SPARE
    expect(cut.on).toBe(true)
    expect(cut.frames).toBe(spare.last - spare.first + 1)
    expect(cut.frames).toBe(198)
  })
})
