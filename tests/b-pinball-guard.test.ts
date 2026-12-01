import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { pages } from '../src/pages'
import list from '../src/pages/step3/film-events.json'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'

const frameOf = (kind: string): number => list.events.find((e) => e.kind === kind)!.frame

describe('the white star over the arrow at the flipper: the guard round the ball with the arrow holds while the bat throws the ball', () => {
  it('hands the film the ball with the arrow, at its middle, on every frame from the firehouse to the last shot', () => {
    const film = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    const from = frameOf('firehouse-kick') + 1
    const to = frameOf('last-shot')
    const without: number[] = []
    for (let f = from; f <= to; f++) {
      const got = film.frameAt((f - list.first + 0.5) / config.film.fps)
      const ball = got.list.find((s) => s.id === 'ball.clear')
      const hero = got.list.find((s) => s.id === 'fx.hero')
      if (!ball) continue
      if (!hero) {
        without.push(f)
        continue
      }
      expect(Math.abs(hero.x - (ball.x + ball.w / 2)) + Math.abs(hero.y - (ball.y + ball.h / 2)), `frame ${f}`).toBeLessThan(1e-6)
    }
    expect(without).toEqual([])
  })
})
