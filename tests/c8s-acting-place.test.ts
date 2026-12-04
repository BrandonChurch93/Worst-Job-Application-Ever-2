import { describe, expect, it } from 'vitest'
import { CursorBody } from '../src/cursor/body'
import { CENTRE, directed, filmed, lostPlaceAt } from '../src/cursor/act/pain'
import { arrowAt } from '../src/boss/film/path'
import { CUE, SCENE } from '../src/boss/film/cues'

const emit = (): void => {}

describe('the lost round: the film\'s path and the drawn arrow are one place', () => {
  it('arrowAt is within 2 px of the middle of the body as it is drawn, on every frame from 50 before the slam to the crawl cue and 3 on', () => {
    const c = new CursorBody()
    c.reset(600, 520)
    let worst = 0
    for (let f = CUE.HIT2 - 50; f <= CUE.CRAWL + 3; f++) {
      const t = (f - SCENE.first) / SCENE.fps
      c.direct(t)
      c.step({ x: 600, y: 520 }, emit, false)
      const p = filmed(c.pose(), directed(t), [0, 0])
      const cos = Math.cos(p.spin), sin = Math.sin(p.spin)
      const drawn = [p.x + (CENTRE[0] * cos - CENTRE[1] * sin) * p.scale, p.y + (CENTRE[0] * sin + CENTRE[1] * cos) * p.scale]
      const a = arrowAt(f)!
      const apart = Math.hypot(a.x - drawn[0], a.y - drawn[1])
      worst = Math.max(worst, apart)
      expect(apart, `frame ${f}: drawn ${drawn[0].toFixed(1)}, ${drawn[1].toFixed(1)}; arrowAt ${a.x.toFixed(1)}, ${a.y.toFixed(1)}`).toBeLessThan(2)
      expect(lostPlaceAt(f)).not.toBeNull()
    }
    expect(worst).toBeLessThan(2)
  })
  it('the track is given from the catch to the turn and nowhere else', () => {
    expect(lostPlaceAt(CUE.FORMED)).toBeNull()
    expect(lostPlaceAt(CUE.TURN)).toBeNull()
    expect(lostPlaceAt(CUE.TURN - 1)).not.toBeNull()
    expect(lostPlaceAt(CUE.HIT2)!.z).toBe(0)
  })
})
