import { beforeAll, describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { CUE, setFilmFrame } from '../src/boss/film/cues'
import { pages, preparePages } from '../src/pages'
import { ScriptDriver, Stage, wholeFilmFlow } from '../src/stage/stage'

const per = stepHz / config.film.fps
const DARTS = ['dart-fire', 'dart-hit', 'shield-glance', 'shot-round', 'cover-hit']
const run = (film: boolean): { name: string; frame: number }[] => {
  const stage = new Stage({ mode: 'film', flow: wholeFilmFlow(), pages, driver: new ScriptDriver(), film: { arrive: false, leave: false } })
  for (let f = 0; f <= CUE.ARMS; f++) {
    if (film) setFilmFrame(f)
    stage.advance(per)
  }
  setFilmFrame(null)
  return stage.events.map((e) => ({ name: e.name, frame: Math.floor(e.step / per) }))
}
const first = (ev: { name: string; frame: number }[], name: string): number => ev.find((e) => e.name === name && e.frame >= CUE.ROUND2)?.frame ?? -1

describe('the arrow of round two in the film', () => {
  let filmed: { name: string; frame: number }[] = []
  let plain: { name: string; frame: number }[] = []
  beforeAll(async () => {
    await preparePages()
    filmed = run(true)
    plain = run(false)
  }, 600000)

  it('fires no dart from ROUND2 on in a frame of the real film', () => {
    expect(filmed.filter((e) => e.frame >= CUE.ROUND2 && DARTS.includes(e.name))).toEqual([])
  })
  it('fires as before outside the film', () => {
    expect(plain.filter((e) => e.frame >= CUE.ROUND2 && e.name === 'dart-fire').length).toBe(194)
  })
  it('ends the stages on the same frames without the darts', () => {
    for (const name of ['session-expired', 'power-down', 'boss-fall']) {
      expect(first(filmed, name), name).toBeGreaterThan(0)
      expect(first(filmed, name), name).toBe(first(plain, name))
    }
    expect(CUE.DOWN - first(filmed, 'power-down')).toBeGreaterThanOrEqual(0)
    expect(CUE.DOWN - first(filmed, 'power-down')).toBeLessThanOrEqual(1)
  })
})
