import { describe, expect, it } from 'vitest'
import { DAY_SCORCH, WISP_BUTTON, wispOffButton, wispsOf } from '../src/arena/finish'
import { BAND, SCORCHED, bandAt } from '../src/arena/wounds/stuff'
import { WORDS } from '../src/arena/wounds/arrow'
import { FURROW, furrow } from '../src/arena/wounds/furrow'
import { PAGE } from '../src/arena/layout'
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

  it('keeps the band off the words over the button: its widest edge, with its wander, ends short of every corner of their box', () => {
    // (The Builder, 5:41 PM MT: nothing lies across the words Click to submit, dark or pale.) The band's line is the blast's own, as the drawing reads it: from the cut's first step to its last.
    const cut = furrow(), a = cut[0]!, b = cut[cut.length - 1]!
    const ax = a.x + PAGE.w / 2, ay = PAGE.h / 2 - a.y, bx = b.x + PAGE.w / 2, by = PAGE.h / 2 - b.y
    const off = (x: number, y: number): number => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t) }
    const widest = BAND.lip + BAND.more + BAND.ragged
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) expect(off(WORDS.x + sx * WORDS.half[0], WORDS.y + sy * WORDS.half[1]), `corner ${sx} ${sy}`).toBeGreaterThanOrEqual(widest)
    expect(DAY_SCORCH.line[1]).toBeLessThanOrEqual(BAND.lip + BAND.more)
  })

  it('breaks the edge of the band in slabs by day, inside its widest edge, and runs long veins along it', () => {
    // (The Builder, 8:09 PM MT: the edge soft and smooth like an airbrushed stain; wanted ragged, broken by slabs; veins long, 150 to 400 px, running along the band.)
    const wide = BAND.lip + BAND.more
    // The edge steps by whole blocks of the floor, each block tens of px, and no step is softer than a block is deep.
    expect(BAND.step).toBeGreaterThanOrEqual(40)
    expect(Math.min(...BAND.block)).toBeGreaterThanOrEqual(40)
    expect(Math.max(...BAND.block)).toBeLessThanOrEqual(120)
    // The farthest a charred block reaches (its step, the fine wander of 4 px and the 3 px the edge takes to end) stays inside the widest edge the words are measured against.
    expect(BAND.edge * wide + BAND.step / 2 + 4 + 3).toBeLessThanOrEqual(wide + BAND.ragged)
    // The nearest an uncharred block bites in still leaves the band wider than the cut's own soot lip.
    expect(BAND.edge * wide - BAND.step / 2 - 4 - 3).toBeGreaterThan(BAND.lip)
    // The veins: lit in stretches of 150 px or more (the noise that lights them turns once in `long` px and is lit over about half of it, so a stretch and its gap together take two turns).
    expect(BAND.vein.long).toBeGreaterThanOrEqual(150)
    expect(BAND.vein.long).toBeLessThanOrEqual(400)
    expect(BAND.vein.wander).toBeGreaterThan(BAND.vein.jag)
    // Past the edge a spray of soot grains, a few tens of px and no more (it is drawn on the band's own ground only, so it ends where the band's widest edge ends).
    expect(BAND.spray).toBeGreaterThanOrEqual(20)
    expect(BAND.spray).toBeLessThanOrEqual(60)
    // The short streaks in the joints are the lesser mark now.
    expect(BAND.joints).toBeLessThanOrEqual(0.5)
  })

  it('scorches the torn-up slabs of the lips by day farther out than loose pieces, so none lies white beside the cut', () => {
    // (The Builder, 6:45 PM MT: the lips are broken slab edges scorched dark, some tilted, with rubble.) A torn-up slab's raised edge stands FURROW.lift.edge px from the line and its hinge up to
    // its length farther: the scorch of the lips reaches past the middle of the farthest of the first row.
    expect(SCORCHED.lip).toBeGreaterThan(0)
    expect(SCORCHED.far + SCORCHED.lip).toBeGreaterThanOrEqual(FURROW.lift.edge[1] + FURROW.lift.long[1] / 2)
    expect(SCORCHED.dark).toBeGreaterThanOrEqual(0.5)
    expect(SCORCHED.dark).toBeLessThan(1)
  })

  it('leaves every wisp of the live site as it was', () => {
    setFilmFrame(null)
    expect(wispOffButton({ x: 960, y: 650, size: 40 })).toBe(1)
    let strong = 0
    for (const seed of seeds) for (let t = 0; t < 6; t += 0.1) wispsOf(s, seed, t, 1, null, (w) => { if (offButton(w.x, w.y) - w.size * 0.95 - WISP_BUTTON.top <= 0 && w.thick > 0.05) strong++ })
    expect(strong).toBeGreaterThan(0)
  })
})
