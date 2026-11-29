import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { filmLinePage } from '../src/audio/cues'
import { pages } from '../src/pages'
import { boxOf, walk } from '../src/shell/layout'
import { Stage, type Driver, type DriverView, type Pointer } from '../src/stage/stage'
import { CAPTION, captionLow, KEYS_PLACE } from '../src/ui/said'

// The least air the panel keeps to the hint line above it and to the note line below it, in page px: 8 px of the screen at 960 wide.
const AIR = 16
const layout = pages.step1!().layout
const low = captionLow(KEYS_PLACE)
const hint = boxOf(layout, 'name-helper')
const note = boxOf(layout, 'keyboard-note')
const oneRow = 2 * CAPTION.padY + CAPTION.fontPx * CAPTION.lineHigh

describe('the caption on step 1 while the keyboard is up', () => {
  it('lies between the field\'s hint line and the keyboard\'s note line, one row and two rows alike, and over no key', () => {
    expect(low).not.toBe(CAPTION.low)
    for (const high of [oneRow, CAPTION.high]) {
      expect(low - high, `${high}`).toBeGreaterThanOrEqual(hint.y + hint.h + AIR)
      expect(low, `${high}`).toBeLessThanOrEqual(note.y - AIR)
    }
    const left = 960 - CAPTION.wide / 2
    const over: string[] = []
    walk(layout, (n) => {
      if (n.kind !== 'keycap' && n.kind !== 'keyboardDeck' && n.id !== 'name-pocket' && n.id !== 'email-pocket' && n.id !== 'email-slab') return
      const [x, y, w, h] = n.box as [number, number, number, number]
      if (x < left + CAPTION.wide && x + w > left && y < low && y + h > low - CAPTION.high) over.push(n.id)
    })
    expect(over).toEqual([])
  })

  it('is the same share of the picture at 960 wide and wider: the type is not held at its least size there', () => {
    expect(CAPTION.fontPx * (960 / 1920)).toBeGreaterThanOrEqual(CAPTION.minFontPx)
  })

  it('is named by the page on the live site only while the keyboard is up, and the header stays', () => {
    const press: Driver = { name: 'bot', input: (v: DriverView): Pointer => ({ x: 960, y: 446, down: v.step >= 20 && v.step < 26 }) }
    const s = new Stage({ mode: 'live', flow: [{ page: 'step1' }], pages, driver: press, seed: config.seed })
    s.advance(10)
    expect(s.page.states!()).not.toContain('keyboard')
    expect(s.page.chrome!()).toBeNull()
    s.advance(200)
    expect(s.page.states!()).toContain('keyboard')
    expect(s.page.chrome!()).toEqual({ header: 1, caption: low })
  })

  it('is the place the film gives the line said while the keyboard is up, and no other line of step 1', () => {
    expect(filmLinePage('step1.firstName.0', 'step1')).toBe(KEYS_PLACE)
    expect(captionLow(filmLinePage('step1.firstName.0', 'step1'))).toBe(low)
    expect(filmLinePage('step1.shredded.0', 'step1')).toBe('step1')
    expect(captionLow(filmLinePage('step1.shredded.0', 'step1'))).toBe(CAPTION.low)
  })
})
