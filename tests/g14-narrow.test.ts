import { describe, expect, it } from 'vitest'
import { CAPTION, captionWide } from '../src/ui/said'
import { barWordsWrap } from '../src/ui/interface'

const typeAt = (u: number): number => Math.max(CAPTION.minFontPx, CAPTION.fontPx * u)

describe('the narrow window (G14)', () => {
  it('leaves the caption panel as wide as before wherever the type is not held at its least size', () => {
    for (const w of [960, 1280, 1366, 1920, 2560]) {
      const u = w / 1920
      expect(typeAt(u), String(w)).toBe(CAPTION.fontPx * u)
      expect(captionWide(u, typeAt(u), CAPTION.fontPx * u, w), String(w)).toBe(Math.min(w - CAPTION.windowEdge, CAPTION.wide * u))
    }
    expect(captionWide(1, CAPTION.fontPx, CAPTION.fontPx, 1920)).toBe(CAPTION.wide)
  })

  it('gives the panel as many ems of its type on a narrow picture as on the full page, inside the window less its edge', () => {
    for (const w of [360, 390, 414]) {
      const u = w / 1920
      expect(typeAt(u), String(w)).toBe(CAPTION.minFontPx)
      const wide = captionWide(u, typeAt(u), CAPTION.fontPx * u, w)
      expect(wide, String(w)).toBe(w - CAPTION.windowEdge)
      expect(wide, String(w)).toBeGreaterThan(CAPTION.wide * u)
    }
    const u = 800 / 1920
    expect(captionWide(u, typeAt(u), CAPTION.fontPx * u, 800) / typeAt(u)).toBeCloseTo(CAPTION.wide / CAPTION.fontPx, 9)
  })

  it('wraps the words of the sound bar only where they do not stand beside the button', () => {
    expect(barWordsWrap(414.5, 358, 14, 80.8)).toBe(true)
    expect(barWordsWrap(414.5, 328, 14, 80.8)).toBe(true)
    expect(barWordsWrap(510.2, 1226.6, 21.3, 103.1)).toBe(false)
    expect(barWordsWrap(765.3, 1840, 32, 154.7)).toBe(false)
    expect(barWordsWrap(100, 120, 10, 10)).toBe(false)
    expect(barWordsWrap(100.5, 120, 10, 10)).toBe(true)
  })
})
