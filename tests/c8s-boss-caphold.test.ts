import { describe, expect, it } from 'vitest'
import { CUE, SCENE } from '../src/boss/film/cues'
import { roomLight } from '../src/arena/roomlight'
import { CAP_HOLD, capHeld } from '../src/boss/film/cap'

describe('the Submit cap keeps its orange while the room darkens', () => {
  it('is the cap as it was until the lens of the crack, holds its own light and no mirror until the hold eases back, and is the cap as it was from then on', () => {
    const from = CUE.ARRIVAL + CAP_HOLD.from, to = CUE.ARRIVAL + CAP_HOLD.to
    for (let f = CUE.ARRIVAL + CAP_HOLD.after; f <= from; f++) {
      const c = capHeld(f, roomLight(f), 0.2)
      expect(c.mirror, `frame ${f}`).toBe(0)
      expect(c.own, `frame ${f}`).toBeCloseTo(CAP_HOLD.day + CAP_HOLD.rise * Math.pow(roomLight(f), CAP_HOLD.bend), 9)
      expect(c.own, `frame ${f}`).toBeGreaterThanOrEqual(CAP_HOLD.day)
    }
    let was = 0
    for (let f = from; f <= to; f++) {
      const c = capHeld(f, roomLight(f), 0.2)
      expect(c.mirror, `frame ${f}`).toBeGreaterThanOrEqual(was)
      was = c.mirror
    }
    for (const f of [SCENE.first, CUE.DARK, CUE.ARRIVAL, CUE.ARRIVAL + CAP_HOLD.after - 0.5, to, to + 1, CUE.ROUND1, CUE.FALL, CUE.DOWN + 600]) for (const own of [0, 0.37, 1.4]) expect(capHeld(f, roomLight(f), own)).toEqual({ own, mirror: 1 })
  })
  it('never takes a step in its own light between two frames in a row', () => {
    for (let f = CUE.ARRIVAL + CAP_HOLD.after; f < CUE.ARRIVAL + CAP_HOLD.to; f++) {
      const own = (n: number): number => capHeld(n, roomLight(n), roomLight(n)).own
      expect(Math.abs(own(f + 1) - own(f)), `frame ${f}`).toBeLessThan(0.08)
    }
  })
})
