import { describe, expect, it } from 'vitest'
import { setFilmFrame } from '../src/boss/film/cues'
import { stepHz, unitStart } from '../src/config'
import { pages } from '../src/pages'
import { FILM_SLOT } from '../src/pages/step1/layout'
import { mouthFor } from '../src/pages/step1/resume/script'
import { PILE as WAS } from '../src/pages/step1/script'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import type { DrawList } from '../src/stage/types'

// Change note 012, items 15 and 16, in the film: the arrow is cut in the machine and its strips lie in the machine's tray, not in a pile on the page.
// Stands in for tests/polish-keys.test.ts, "draws no held key, no thrown light, and its pile where it lay": the held key and the thrown light are held as that test holds them, and the place of the pile is restated.
const FIRST = Math.round(unitStart('step1') * 60)

describe('change note 012: the film of step 1', () => {
  it('draws no held key, no thrown light, and the strips of the arrow in the tray of the machine', () => {
    const PILE = mouthFor(true).PILE
    setFilmFrame(FIRST)
    const s = new Stage({ mode: 'film', flow: filmFlow('step1'), pages, driver: new ScriptDriver(), film: filmOptions('step1') })
    let tray = 0
    let lay = 0
    let struck = 0
    try {
      while (s.time < 32) {
        for (let k = 0; k < stepHz / 60; k++) {
          setFilmFrame(FIRST + (s.step + 1) * 60 / stepHz)
          s.advance(1)
        }
        const list: DrawList = []
        s.page.draw(list)
        for (const x of list) {
          if (x.id.startsWith('key-') && x.kind !== 'text' && x.v) expect(x.v.length).toBe(6)
          if (/^scorch-9000\d$/.test(x.id)) {
            expect(x.v!.length).toBe(3)
            struck++
          }
          if (x.id === 'shredder-shreds') {
            expect(s.page.gag()).toMatch(/^step1\.(tug|shredded)$/)
            expect(x.x).toBeCloseTo(PILE.x, 5)
            expect(x.y).toBeCloseTo(PILE.y, 5)
            lay++
          }
        }
        const c = s.cursor.pose()
        expect(c.damage.includes('shredded')).toBe(false)
        if (c.strips) {
          expect(s.page.gag()).toBe('step1.shredded')
          expect(c.damage).toEqual(['reassembled'])
          expect(c.x).toBeCloseTo(PILE.x, 5)
          expect(c.y).toBeCloseTo(PILE.y, 5)
          tray++
        }
      }
    } finally {
      setFilmFrame(null)
    }
    expect(PILE).toEqual({ x: FILM_SLOT.cx - 20, y: FILM_SLOT.cy + 62 })
    expect(PILE.y - WAS.y).toBeCloseTo(129, 5)
    expect(lay).toBe(55)
    expect(tray).toBe(19)
    expect(struck).toBeGreaterThan(0)
  })
})
