// (The Builder, 3:23 PM MT, December 1: five or more small things lying on the crust by the button, each with a shadow; the sheet critic on sheet 66: none over 40 film px.)
// (The Builder, 4:2x PM MT: the reach of the wreck's ground by day as one export the arena's layer can read.)
import { describe, expect, it } from 'vitest'
import { KEEP, offButton, offWalk } from '../src/arena/clear'
import { offWords } from '../src/arena/wounds/arrow'
import { WRECK_EDGE, wreckGroundAt, wreckGroundReach } from '../src/arena/wounds/reach'
import { BAND, THINGS, THINGS_OFF, thingCorners } from '../src/arena/wounds/stuff'

describe('the small things the blast left by the button', () => {
  it('are five or more, of three kinds, none longer than 20 page px (40 film px from above)', () => {
    expect(THINGS.length).toBeGreaterThanOrEqual(5)
    expect(new Set(THINGS.map((t) => t.kind)).size).toBe(3)
    for (const t of THINGS) expect(t.size).toBeLessThanOrEqual(20)
  })
  it('none lies, with its shadow, within THINGS_OFF px of the Submit button, of the words, of the walk or of the place he kneels', () => {
    for (const t of THINGS) {
      // Its own half size and the reach of its shadow are taken off each distance.
      const half = t.size / 2 + 5
      expect(offButton(t.x, t.y) - half, `${t.kind} at ${t.x}, ${t.y}: the button`).toBeGreaterThanOrEqual(THINGS_OFF)
      expect(offWords(t.x, t.y) - half, `${t.kind} at ${t.x}, ${t.y}: the words`).toBeGreaterThanOrEqual(THINGS_OFF)
      expect(offWalk(t.x, t.y) - half, `${t.kind} at ${t.x}, ${t.y}: the walk`).toBeGreaterThanOrEqual(60)
      expect(Math.hypot(t.x - KEEP.kneel.x, t.y - KEEP.kneel.y) - half, `${t.kind} at ${t.x}, ${t.y}: the kneeling place`).toBeGreaterThanOrEqual(90)
    }
  })
  it('no two lie on one another, and no shard or chip reaches past its own size', () => {
    THINGS.forEach((a, i) => THINGS.forEach((b, j) => { if (j > i) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan((a.size + b.size) / 2 + 6) }))
    THINGS.forEach((t, n) => { for (const [x, y] of thingCorners(t, n)) expect(Math.hypot(x, y)).toBeLessThanOrEqual(t.size / 2 + 1e-9) })
  })
})

describe('the reach of the wreck\'s ground by day, as the arena reads it', () => {
  it('covers whole under the Submit button and for 100 px to each side of the beam\'s line there, and is nothing far from the line', () => {
    expect(wreckGroundAt(KEEP.button.x, KEEP.button.y)).toBe(1)
    expect(wreckGroundAt(KEEP.button.x, KEEP.button.y - 100)).toBe(1)
    expect(wreckGroundAt(KEEP.button.x, KEEP.button.y + 100)).toBe(1)
    expect(wreckGroundAt(KEEP.button.x, KEEP.button.y - 320)).toBe(0)
    expect(wreckGroundAt(KEEP.button.x, KEEP.button.y + 320)).toBe(0)
    expect(wreckGroundAt(100, 100)).toBe(0)
  })
  it('never reaches farther from the line than the band may (lip + more + ragged) and its edge moves by no more than a few px from one px to the next', () => {
    let far = 0, jump = 0
    for (let y = 300; y < 1000; y += 3) for (let x = 300; x < 1700; x += 3) {
      const r = wreckGroundReach(x, y)
      if (r > 0) far = Math.max(far, Math.abs(y - KEEP.button.y))
      jump = Math.max(jump, Math.abs(wreckGroundReach(x + 1, y) - r))
    }
    expect(far).toBeLessThanOrEqual(BAND.lip + BAND.more + BAND.ragged + 60)
    // (MEASURED 8.5 px on this grid: the edge is torn in tongues of BAND.step px with a fine tooth on them, so its steepest side moves 8 to 9 px in one px. A break in it, which is
    // what this guards, would be tens of px. My first guess of 6 was never met.)
    expect(jump).toBeLessThan(10)
    expect(WRECK_EDGE).toBe(34)
  })
})
