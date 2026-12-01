import { describe, expect, it } from 'vitest'
import { DAY_SCORCH, WISP_BUTTON, wispOffButton, wispsOf } from '../src/arena/finish'
import { BAND, bandAt } from '../src/arena/wounds/stuff'
import { offButton } from '../src/arena/clear'
import { scorchFrom } from '../src/arena/scorch'
import { blastLine } from '../src/arena/lava'
import { CUE, SCENE, setFilmFrame } from '../src/boss/film/cues'

// (The Builder, 2:28 PM MT: grey wisps stood over the fallen Submit button on film frame 10100; the button and the word Submit read clean from the end of the beam to the press.)
describe('the smoke over the finishing blast keeps off the fallen button, in the film only', () => {
  const line = blastLine()!
  const s = scorchFrom({ x0: line.from.x, y0: line.from.y, x1: line.to.x, y1: line.to.y })
  const seeds = [1, 7, 20260, 99991]

  it('draws no wisp whose picture reaches the button\'s box from the end of the beam to the press, and still draws smoke beside it', () => {
    let over = 0, beside = 0
    for (const seed of seeds) {
      for (let f = CUE.GONE; f <= CUE.PRESS; f += 6) {
        setFilmFrame(f)
        try {
          wispsOf(s, seed, f / SCENE.fps, 1, null, (w) => {
            const off = offButton(w.x, w.y) - w.size * 0.95 - WISP_BUTTON.top
            if (off <= 0) { over++; expect(w.thick).toBe(0) }
            else if (w.thick > 0.05) beside++
          })
        } finally { setFilmFrame(null) }
      }
    }
    // (The rule bites: wisps would stand there; and the smoke is not simply gone.)
    expect(over).toBeGreaterThan(0)
    expect(beside).toBeGreaterThan(over)
  })

  it('lays the scorched band of the day widest at the button and to a point at each end along the beam, the soot star by the same reach', () => {
    // (The Builder, 6:45 PM MT.) No width is written here: the band is read from BAND and the ground's own scorch from DAY_SCORCH.
    expect(bandAt(0)).toBe(1)
    expect(bandAt(-BAND.reach[0])).toBe(0)
    expect(bandAt(BAND.reach[1])).toBe(0)
    expect(bandAt(-BAND.reach[0] - 50)).toBe(0)
    expect(bandAt(BAND.reach[1] + 50)).toBe(0)
    for (let a = -BAND.reach[0]; a < 0; a += 20) expect(bandAt(a + 20)).toBeGreaterThan(bandAt(a))
    for (let a = 0; a < BAND.reach[1]; a += 20) expect(bandAt(a + 20)).toBeLessThan(bandAt(a))
    // Longer after the button than before it (the beam goes on), and the star tapers over the same lengths, widest at the button.
    expect(BAND.reach[1]).toBeGreaterThan(BAND.reach[0])
    expect([...DAY_SCORCH.reach]).toEqual([...BAND.reach])
    expect(DAY_SCORCH.line[1]).toBeGreaterThan(DAY_SCORCH.line[0])
    expect(BAND.more).toBeGreaterThan(0)
  })

  it('leaves every wisp of the live site as it was', () => {
    setFilmFrame(null)
    expect(wispOffButton({ x: 960, y: 650, size: 40 })).toBe(1)
    let strong = 0
    for (const seed of seeds) for (let t = 0; t < 6; t += 0.1) wispsOf(s, seed, t, 1, null, (w) => { if (offButton(w.x, w.y) - w.size * 0.95 - WISP_BUTTON.top <= 0 && w.thick > 0.05) strong++ })
    expect(strong).toBeGreaterThan(0)
  })
})
