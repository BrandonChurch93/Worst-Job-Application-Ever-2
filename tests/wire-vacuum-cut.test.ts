import { describe, expect, it } from 'vitest'
import raw from '../config/showcase.json'
import order from '../src/film-order.json'
import { VACUUM_CUT } from '../src/config'
import { vacuumCutProblem } from '../src/film/cut'

describe('the frames the film leaves out of the vacuum', () => {
  it('is entered off, and off no frame is left out and the cut has no problem of it', () => {
    expect(order.vacuumCut.on).toBe(false)
    expect(VACUUM_CUT.on).toBe(false)
    expect(VACUUM_CUT.frames).toBe(0)
    expect(vacuumCutProblem()).toBeNull()
  })

  it('names a unit of the film and frames inside it, counted from its first frame, first before last', () => {
    const unit = raw.film.units.find((u) => u.id === VACUUM_CUT.unit)
    expect(unit).toBeDefined()
    expect([VACUUM_CUT.unit, VACUUM_CUT.first, VACUUM_CUT.last]).toEqual([order.vacuumCut.unit, order.vacuumCut.first, order.vacuumCut.last])
    expect(VACUUM_CUT.first).toBeGreaterThanOrEqual(0)
    expect(VACUUM_CUT.last).toBeGreaterThanOrEqual(VACUUM_CUT.first)
    expect(VACUUM_CUT.last).toBeLessThan(Math.round(unit!.seconds * raw.film.fps))
  })
})
