import { describe, expect, it } from 'vitest'
import { stormOf } from '../src/arena/beyond'
import { roomLight } from '../src/arena/roomlight'
import { CUE } from '../src/boss/film/cues'
import { at, exact } from '../src/scenes/fight/clock'
import { SKY, skyAt, skyLow, skyShape, viewFor } from '../src/scenes/fight/kit/sky'

describe('the sky of the fight scene: a plain function of the frame', () => {
  it('is day before the storm comes and the old film\'s dusk of round one once it has', () => {
    expect(skyAt(at(SKY.comes[0]) - 1)).toMatchObject({ storm: 0, dark: 0, flash: 0, ring: 0, stroke: -1 })
    const s = skyAt(at(SKY.comes[1]) + 1)
    expect(s.storm).toBe(1)
    expect(s.dark).toBeCloseTo(roomLight(CUE.ROUND1), 3)
  })
  it('never grows lighter from the hush to the last white, is night between them, and ends on the dusk of the first fixed frame', () => {
    let was = 0
    for (let n = at('43.1'); n < at('54.1'); n += 7) { const d = skyAt(n).dark; expect(d).toBeGreaterThanOrEqual(was - 1e-9); was = d }
    expect(skyAt(at('44.1') + 1).dark).toBe(1)
    expect(skyAt(at('54.1') - 1).dark).toBe(1)
    expect(skyAt(at('56.1') - 1).dark).toBeCloseTo(roomLight(CUE.WALK), 6)
  })
  it('is never darker than night nor lighter than day, and has no jump of the dusk from one frame to the next', () => {
    let was = skyAt(at('5.1')).dark
    for (let n = at('5.1'); n < at('56.1'); n++) {
      const d = skyAt(n).dark
      expect(d).toBeGreaterThanOrEqual(0)
      expect(d).toBeLessThanOrEqual(1)
      expect(Math.abs(d - was), `frame ${n}`).toBeLessThan(0.03)
      was = d
    }
  })
  it('strikes on each white at its strength, over its place, and on no frame before the first', () => {
    for (const [i, w] of SKY.whites.entries()) {
      const s = skyAt(at(w.at))
      expect(s.flash).toBeCloseTo(w.strong, 6)
      expect([s.stroke, s.x, s.y]).toEqual([i, w.over[0], w.over[1]])
    }
    expect(skyAt(at(SKY.whites[0]!.at) - 1)).toMatchObject({ flash: 0, stroke: -1 })
    expect(skyAt(at('56.1') - 1).flash).toBeLessThan(0.05)
  })
  it('gives the same answer for a frame whenever it is asked, in any order', () => {
    const a = skyAt(at('24.2')), b = skyAt(at('43.2'))
    expect(skyAt(at('43.2'))).toEqual(b)
    expect(skyAt(at('24.2'))).toEqual(a)
  })
  it('names its places in the order of the clock, so that a dropped bar leaves them in order', () => {
    for (const names of [SKY.dusk.map((k) => k[0]), SKY.whites.map((w) => w.at), [...SKY.comes], [...SKY.ring.opens, ...SKY.ring.closes]])
      for (let i = 1; i < names.length; i++) expect(exact(names[i]!), names[i]).toBeGreaterThanOrEqual(exact(names[i - 1]!))
  })
  it('asks the old sky for the storm it means', () => {
    for (const k of [0, 0.2, 0.5, 0.8, 1]) expect(stormOf(viewFor(k, 0)).amount).toBeCloseTo(k, 3)
  })
  it('lays one shape of its own part, and looks straight down where the camera gives no lens', () => {
    const s = skyShape({ n: at('10.1'), seq: 's0' } as never)
    expect(s.part).toBe('fight-sky')
    expect(s.v).toHaveLength(9)
    expect(skyLow({ n: 0, seq: 's0' } as never)).toBe(0)
  })
})
