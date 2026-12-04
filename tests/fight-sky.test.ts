import { describe, expect, it } from 'vitest'
import { stormOf } from '../src/arena/beyond'
import { at, exact } from '../src/scenes/fight/clock'
import { SKY, skyAt, skyShape, viewFor } from '../src/scenes/fight/kit/sky'

describe('the sky of the fight scene: a plain function of the frame', () => {
  it('is day before the storm comes and the full storm once it has', () => {
    expect(skyAt(at(SKY.comes[0]) - 1)).toMatchObject({ storm: 0, dark: 0, flash: 0, ring: 0 })
    const s = skyAt(at('10.1'))
    expect(s.storm).toBe(1)
    expect(s.dark).toBeCloseTo(SKY.dusk, 6)
  })
  it('never grows lighter between the storm and the last frame, and is dark from the hush on', () => {
    let was = 0
    for (let n = at(SKY.comes[0]); n <= at('56.1'); n += 7) { const d = skyAt(n).dark; expect(d).toBeGreaterThanOrEqual(was - 1e-9); was = d }
    expect(skyAt(at('44.1')).dark).toBe(1)
    expect(skyAt(at('56.1') - 1)).toMatchObject({ dark: 1, flash: 0 })
  })
  it('strikes on each stroke of the waking and on the white, and on no frame before them', () => {
    for (const p of SKY.strokes) expect(skyAt(at(p)).flash).toBe(1)
    expect(skyAt(at(SKY.strokes[0]) - 1).flash).toBe(0)
    expect(skyAt(at(SKY.white.at)).flash).toBeCloseTo(SKY.white.strong, 6)
    expect(skyAt(at(SKY.white.at) - 1).flash).toBeLessThan(0.001)
  })
  it('gives the same answer for a frame whenever it is asked, in any order', () => {
    const a = skyAt(at('24.2')), b = skyAt(at('43.2'))
    expect(skyAt(at('43.2'))).toEqual(b)
    expect(skyAt(at('24.2'))).toEqual(a)
  })
  it('holds under the drop of a bar: every place it names is a place of the clock, in order', () => {
    const names = [...SKY.comes, ...SKY.strokes, ...SKY.ring.closes, SKY.white.at, ...SKY.hush]
    for (let i = 1; i < names.length; i++) expect(exact(names[i])).toBeGreaterThanOrEqual(exact(names[i - 1]))
  })
  it('asks the old sky for the storm it means', () => {
    for (const k of [0, 0.2, 0.5, 0.8, 1]) expect(stormOf(viewFor(k, 0)).amount).toBeCloseTo(k, 3)
  })
  it('lays one shape of its own part', () => {
    const s = skyShape({ n: at('10.1') } as never)
    expect(s.part).toBe('fight-sky')
    expect(s.v).toHaveLength(5)
  })
})
