import { describe, expect, it } from 'vitest'
import { BAND, BLAST, beamsOfBlast, MOST, THICK, WAYS, WHITE, type Clock } from '../src/scenes/fight/kit/blast53'

// A clock of the test's own, shaped as the clock of 53 bars is: bar 46 begins on scene frame 4686, a beat is 28.575 frames, 60 a second.
// The cell that calls the function hands in the true clock; here only the order and the spacing of the places matter.
const at = (place: string): number => {
  const m = /^(\d+)\.(\d)(\+?)$/.exec(place)!
  return Math.round(4686 + ((Number(m[1]) - 46) * 4 + (Number(m[2]) - 1) + (m[3] ? 0.5 : 0)) * 28.575)
}
const clock: Clock = { at, fps: 60 }
const HIS = 0, ITS = 9, MID = 18, WHITE_AT = 30, SPARKS = 48, SHEATH = 57, LAMPS = 62, SHEATH_ITS = 73, LENGTH = 78
const v = (n: number, who = {}, white = WHITE, times = THICK.times): number[] => (beamsOfBlast(n, clock, who, true, white, times) as { v: number[] }).v
const far = (a: number[], i: number, b: number[], j: number): number => Math.hypot(a[i + 1]! - b[j + 1]!, a[i + 2]! - b[j + 2]!, a[i + 3]! - b[j + 3]!)

describe('the beams of bars 46 to 49 under the clock of 53 bars (the finish helper)', () => {
  it('is off as it stands, so the thin cell that calls it draws nothing', () => {
    expect(BLAST.on).toBe(false)
    expect(WHITE.giant).toBe(false)
    for (let n = 4600; n <= 5200; n++) expect(beamsOfBlast(n, clock)).toBeNull()
  })
  it('switched on, gives one whole list of plain numbers on every frame of the four bars, and nothing outside them', () => {
    expect(beamsOfBlast(at('46.1') - 1, clock, {}, true)).toBeNull()
    expect(beamsOfBlast(at('50.1'), clock, {}, true)).toBeNull()
    for (let n = at('46.1'); n < at('50.1'); n++) {
      const list = v(n)
      expect(list.length === LENGTH || list.length === LENGTH + 1).toBe(true)
      for (const x of list) expect(Number.isFinite(x)).toBe(true)
      expect(v(n)).toEqual(list)
    }
  })
  it('bears the ball halfway, lets it gain on him evenly to 46.3+, slams it on to his fists on 46.4, holds it there to 48.1 and lays it on the hull from 48.3 to the hit', () => {
    // It is born halfway but for the jolt of the hit it is born on: on a hit's own frame the ball stands half the hit's kick nearer his
    // hands, so the machine's beam, ending in it, is longer than his by the kick's share of the two together, to six places. The kick
    // itself is held: no more than a twentieth of the way between them.
    const born = v(at('46.1')), mine = far(born, MID, born, HIS), theirs = far(born, MID, born, ITS)
    expect(theirs - mine).toBeCloseTo(BAND.kick * (theirs + mine), 6)
    expect(BAND.kick).toBeLessThanOrEqual(0.05)
    // Between the hits it comes nearer his hands by the same length each frame, and on 46.3+ it stands the lunge's 70 off them.
    const off = (n: number): number => far(v(n), MID, v(n), HIS)
    // (Even with his hands held still: his own step back before 46.3 is acting's and is not this layer's.)
    const still = { palms: { x: 411, y: 526, z: 110 }, bores: { x: 740, y: 540, z: 110 } }
    const held = (n: number): number => far(v(n, still), MID, v(n, still), HIS)
    const a = at('46.2') + 8, step = held(a) - held(a + 1)
    expect(step).toBeGreaterThan(0)
    for (let n = a; n < a + 20; n++) expect(held(n) - held(n + 1)).toBeCloseTo(step, 6)
    expect(off(at('46.3+') - 1)).toBeLessThan(off(at('46.1') + 20))
    expect(off(at('46.3+') - 1)).toBeGreaterThan(70)
    expect(off(at('46.3+') - 1)).toBeLessThan(70 + 2 * step + 1)
    expect(v(at('46.1'))[MID]).toBe(1)
    for (const n of [at('46.4'), at('47.1'), at('47.3+'), at('48.1')]) {
      const list = v(n)
      expect(far(list, MID, list, HIS)).toBeLessThanOrEqual(list[MID + 4]! + 1e-6)
    }
    for (const n of [at('48.3'), at('48.4+'), at('49.1'), at('49.2') - 1]) {
      const list = v(n), hands = far(list, MID, list, HIS)
      expect(list[ITS]).toBe(0)
      expect(hands).toBeGreaterThan(list[MID + 4]!)
      // His beam ends in the ball, and the ball lies its own radius from the hull: further from his hands than on any earlier beat.
      expect(hands).toBeGreaterThan(far(v(at('48.1')), MID, v(at('48.1')), HIS))
    }
    // Driven through the hull on the hit: four frames after it no ball stands where it was pressed.
    expect(v(at('49.2') + 4)[MID + 5]).toBe(0)
  })
  it('makes the machine\'s one band twice as thick from 46.3+, and his twice as thick from 49.1+', () => {
    expect(v(at('46.4') + 20)[SHEATH_ITS + 4]! / v(at('46.3') + 10)[SHEATH_ITS + 4]!).toBeGreaterThanOrEqual(2)
    expect(v(at('49.1+') + 3)[SHEATH + 4]! / v(at('49.1'))[SHEATH + 4]!).toBeCloseTo(2, 5)
  })
  it('lights the three contacts: on his fists with no lamp, on the hull with the lamp', () => {
    for (const place of ['46.4', '46.4+']) {
      const list = v(at(place))
      expect(list[WHITE_AT]).toBe(1)
      expect(list.length).toBe(LENGTH + 1)
      expect(list[SPARKS]).toBe(1)
      // The sparks of a touch on his fists live 12 frames: a gap shows before the next touch.
      expect(v(at(place) + 11)[SPARKS]).toBe(1)
      expect(v(at(place) + 12)[SPARKS]).toBe(0)
    }
    const hull = v(at('48.3'))
    expect(hull[WHITE_AT]).toBe(1)
    expect(hull.length).toBe(LENGTH)
    expect(v(at('48.3') + 2)[WHITE_AT]).toBe(0)
  })
  it('on each of the two lurches of bar 47 throws sparks at his heels, low over the floor, with a gap before the next, and flares the ball on his fists', () => {
    const r = (n: number): number => v(n)[MID + 4]!
    for (const jolt of ['47.1', '47.3+']) {
      const a = at(jolt)
      for (let n = a; n < a + 14; n++) { const list = v(n); expect(list[SPARKS]).toBe(1); expect(list[SPARKS + 3]).toBeLessThan(10) }
      // The gap: none for as long again after them.
      for (let n = a + 14; n < a + 28; n++) expect(v(n)[SPARKS]).toBe(0)
      // The ball is larger two frames after the jolt than on the frame before it, and is back by the next.
      expect(r(a + 2)).toBeGreaterThan(r(a - 1) * 1.2)
      expect(r(a + 20)).toBeLessThan(r(a + 2))
    }
    // The strained hold between the two: no sparks, and the ball no larger than before the first.
    for (const place of ['47.2', '47.3']) { expect(v(at(place))[SPARKS]).toBe(0); expect(r(at(place) + 2)).toBeLessThan(r(at('47.1') + 2)) }
    // Heels that are off the floor throw none.
    expect(v(at('47.1') + 5, { heels: { x: 500, y: 650, z: 40 } })[SPARKS]).toBe(0)
  })
  it('shows the hit for four frames before any white, then the small white for three; the giant white only behind its own switch', () => {
    for (let t = 0; t < 4; t++) { const list = v(at('49.2') + t); expect(list[WHITE_AT]).toBe(0); expect(list[SPARKS]).toBe(1) }
    for (let t = 4; t < 7; t++) expect(v(at('49.2') + t)[WHITE_AT]).toBe(1)
    expect(v(at('49.2') + 7)[WHITE_AT]).toBe(0)
    const giant = { giant: true, wide: 2, pictures: 14, late: 4 }
    for (let t = 4; t < 18; t++) expect(v(at('49.2') + t, {}, giant)[WHITE_AT]).toBe(1)
    expect(v(at('49.2') + 18, {}, giant)[WHITE_AT]).toBe(0)
    expect(v(at('49.2') + 10, {}, giant)[WHITE_AT + 4]!).toBeGreaterThan(5 * v(at('49.2') + 5)[WHITE_AT + 4]!)
  })
  it('swells his beam on the hit to the number it is given, ends it in the machine, and brings it to the carried band by the bar line', () => {
    const four = v(at('49.3')), five = v(at('49.3'), {}, WHITE, 5)
    expect(four[SHEATH + 4]).toBeCloseTo(26 * 4, 5)
    expect(five[SHEATH + 4]).toBeCloseTo(26 * 5, 5)
    expect(five[SHEATH + 1]).toBeCloseTo(110 * 5, 5)
    const last = v(at('50.1') - 1)
    expect(last[SHEATH + 1]!).toBeGreaterThan(110 * 1.35 - 1)
    expect(last[SHEATH + 1]!).toBeLessThan(110 * 1.35 + 20)
    // He is in the air on the hit and the beam comes down on the machine.
    const hit = v(at('49.2'))
    expect(hit[HIS + 3]!).toBeGreaterThan(hit[HIS + 8]! + 300)
  })
  it('takes the places the owners\' cells hand in, and holds the lamps down while the ball lies on his fists', () => {
    const palms = { x: 700, y: 600, z: 90 }, bores = { x: 1000, y: 560, z: 120 }
    const list = v(at('47.1'), { palms, bores })
    expect([list[HIS + 1], list[HIS + 2], list[HIS + 3]]).toEqual([700, 600, 90])
    expect([list[ITS + 1], list[ITS + 2], list[ITS + 3]]).toEqual([1000, 560, 120])
    expect(list[LAMPS]).toBeCloseTo(0.25, 6)
    expect(v(at('49.1'), { palms, bores })[LAMPS]).toBe(1)
  })
  it('keeps the giant white inside its bounds: never more than fourteen pictures, at the hit only, and nothing from bar 50 to past the walk', () => {
    expect(MOST).toBe(14)
    const giant = { giant: true, wide: 2, pictures: 40, late: 4 }
    let white = 0
    for (let n = at('46.1'); n < at('50.1'); n++) {
      const big = v(n, {}, giant)[WHITE_AT + 4]!, small = v(n)[WHITE_AT + 4]!
      // Before the hit and after its pictures the two lists are one and the same.
      if (n < at('49.2') + 4 || n >= at('49.2') + 4 + MOST) expect(v(n, {}, giant)).toEqual(v(n))
      else { white++; expect(big).toBeGreaterThan(small) }
    }
    expect(white).toBe(MOST)
    // The two ways of the strip differ in the white's size alone, on the same pictures.
    for (let n = at('49.2') + 4; n < at('49.2') + 4 + MOST; n++) {
      const g = v(n, {}, WAYS.giant), w = v(n, {}, WAYS.smaller)
      expect(w[WHITE_AT + 4]!).toBeLessThan(g[WHITE_AT + 4]!)
      expect(w[WHITE_AT + 5]).toBe(g[WHITE_AT + 5])
      expect(w.filter((x, i) => i !== WHITE_AT + 4)).toEqual(g.filter((x, i) => i !== WHITE_AT + 4))
    }
    // From the bar line of 50 on (the carried bars, the button on the ground, the walk) the function gives nothing, switch on or off.
    for (let n = at('50.1'); n <= at('50.1') + 2400; n++) {
      expect(beamsOfBlast(n, clock, {}, true, giant)).toBeNull()
      expect(beamsOfBlast(n, clock, {}, true)).toBeNull()
    }
  })
})
