import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { pages } from '../src/pages'
import list from '../src/pages/step3/film-events.json'
import { APRON, apronShade } from '../src/pages/step3/launch'
import { filmFlow, filmOptions, ScriptDriver, Stage, type Driver } from '../src/stage/stage'
import type { Pointer } from '../src/stage/types'

const RIDE = [5532, 5612]
const LIVE_STEPS = 600

describe('ruling on the launch view: the pale slab in front of the lens is no brighter than the lane', () => {
  it('gives the apron a share of the room\'s light between none and all, as one number', () => {
    expect(APRON.light).toBeGreaterThanOrEqual(0)
    expect(APRON.light).toBeLessThanOrEqual(1)
    expect(apronShade().v).toEqual([APRON.light])
  })
  it('hands it to the film on every frame of the ride view and on no frame beside it', () => {
    const film = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    const at = (f: number): ReturnType<Stage['frameAt']> => film.frameAt((f - list.first + 0.5) / config.film.fps)
    for (let f = RIDE[0]! - 12; f <= RIDE[1]! + 12; f++) {
      const got = at(f).list.filter((s) => s.id === 'show.apron')
      const inside = f >= RIDE[0]! && f <= RIDE[1]!
      expect(got.length, `frame ${f}`).toBe(inside ? 1 : 0)
      if (inside) expect(got[0]!.v, `frame ${f}`).toEqual([APRON.light])
    }
  })
  it('never hands it to the live site', () => {
    const driver: Driver = { name: 'bot', input: () => ({ x: 300, y: 900, down: false }) as Pointer }
    const live = new Stage({ mode: 'live', flow: [{ page: 'step3' }, { page: 'step4' }], pages, driver, seed: 1 })
    for (let n = 0; n < LIVE_STEPS && live.entryIndex === 0; n += 20) {
      live.advance(20)
      expect(live.frameAt(live.time).list.some((s) => s.id === 'show.apron'), `step ${n}`).toBe(false)
    }
  })
})
