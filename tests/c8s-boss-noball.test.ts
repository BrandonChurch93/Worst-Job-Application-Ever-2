import { afterEach, describe, expect, it } from 'vitest'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'

const shot = (id: string): boolean => id.startsWith('bullet-')

describe('no bullet of the played stage flies in the film from round two on', () => {
  afterEach(() => { setFilmFrame(null) })

  it('the film draws none from round two to the finish, and round one had none to lose', () => {
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    let seen = 0, before = 0, after = 0
    for (let step = 0; stage.page.id === 'step4'; step++) {
      const fr = SCENE.first + Math.round(stage.time * SCENE.fps)
      if (fr > CUE.ARMS) break
      setFilmFrame(fr)
      stage.advance(1 / SCENE.fps)
      const n = stage.frameAt(stage.time).list.filter((p) => shot(p.id)).length
      if (fr >= CUE.ROUND2) { seen++; after += n } else before += n
    }
    expect(seen).toBeGreaterThan(CUE.ARMS - CUE.ROUND2)
    expect(after).toBe(0)
    expect(before).toBe(0)
  })

  it('off the film the same stage draws its bullets', () => {
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    let drawn = 0
    for (let step = 0; stage.page.id === 'step4' && SCENE.first + stage.time * SCENE.fps <= CUE.ARMS; step++) {
      stage.advance(1 / SCENE.fps)
      drawn += stage.frameAt(stage.time).list.filter((p) => shot(p.id)).length
    }
    expect(drawn).toBeGreaterThan(0)
  })
})
