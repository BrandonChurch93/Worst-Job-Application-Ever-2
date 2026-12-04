import { describe, expect, it } from 'vitest'
import { BLOWS, LIGHT, STRIKE, lightOfBlows, seenBy, strikesOf, type Blow, type Strike } from '../src/scenes/fight/kit/beams'

// Where the numbers of the white and of the sparks lie in the shape's list (the kit's own order: two beams of 9, the ball, the dome, the white).
const WHITE = 30, SPARKS = 48, HITS = 63
const numbers = (shape: unknown): number[] => (shape as { v: number[] }).v
const blow: Strike = { frame: 1000, x: 700, y: 600, z: 40, from: { x: 900, y: 600 } }

describe('the light of a blow', () => {
  it('shows nothing before the strike and nothing where no strike is named', () => {
    expect(strikesOf(999, 60, [blow])).toBeNull()
    expect(strikesOf(1000, 60, [])).toBeNull()
  })
  it('is white at the place of contact on the frame of the strike and the next, and on no other', () => {
    for (const [n, alpha] of [[1000, STRIKE.flash.alpha[0]], [1001, STRIKE.flash.alpha[1]]] as const) {
      const v = numbers(strikesOf(n, 60, [blow]))
      expect(v.slice(WHITE, WHITE + 4)).toEqual([1, blow.x, blow.y, blow.z])
      expect(v[WHITE + 5]).toBe(alpha)
    }
    expect(numbers(strikesOf(1002, 60, [blow]))[WHITE]).toBe(0)
  })
  it('throws its sparks at once from the contact, away from the striker, and they are gone when their life is over', () => {
    const v = numbers(strikesOf(1000, 60, [blow]))
    expect(v.slice(SPARKS, SPARKS + 4)).toEqual([1, blow.x, blow.y, blow.z])
    expect(v[SPARKS + 4]).toBe(0)
    // The striker stands to the right of the contact: the blow's line runs on to the left.
    expect(Math.cos(v[SPARKS + 6]!)).toBeCloseTo(-1, 6)
    expect(v[HITS]).toBe(1)
    expect(numbers(strikesOf(1000 + STRIKE.sparks.frames - 1, 60, [blow]))[SPARKS]).toBe(1)
    expect(strikesOf(1000 + STRIKE.sparks.frames, 60, [blow])).toBeNull()
  })
  it('shows the last blow that has landed, and the flash keeps its size in the picture under a nearer lens', () => {
    const second: Strike = { ...blow, frame: 1010, x: 500 }
    expect(numbers(strikesOf(1010, 60, [blow, second]))[WHITE + 1]).toBe(500)
    expect(numbers(strikesOf(1009, 60, [blow, second]))[SPARKS + 1]).toBe(blow.x)
    const far = numbers(strikesOf(1000, 60, [blow], () => 1))[WHITE + 4]!, near = numbers(strikesOf(1000, 60, [blow], () => 2))[WHITE + 4]!
    expect(near * 2).toBeCloseTo(far, 6)
    expect(seenBy(null, blow)).toBe(1)
  })
  it('is a plain function of the frame', () => {
    expect(strikesOf(1003, 60, [blow])).toEqual(strikesOf(1003, 60, [blow]))
  })
  it('is off and names no blow as it stands, so the thin cell that calls it draws nothing on any frame', () => {
    const clock = { at: (): number => 1000, fps: 60 }
    expect(LIGHT.on).toBe(false)
    expect(BLOWS.length).toBe(0)
    for (let n = 0; n <= 5828; n++) expect(lightOfBlows(n, clock)).toBeNull()
  })
  it('switched on with a blow named by its place in the music, it stands on the frame the clock gives for that place', () => {
    const named: Blow = { on: '10.2', x: blow.x, y: blow.y, z: blow.z, from: blow.from }
    const clock = { at: (place: string): number => (place === '10.2' ? 1000 : -1), fps: 60 }
    expect(lightOfBlows(999, clock, null, [named], true)).toBeNull()
    expect(lightOfBlows(1000, clock, null, [named], true)).toEqual(strikesOf(1000, 60, [blow], () => 1))
    expect(lightOfBlows(1000, clock, null, [named], false)).toBeNull()
  })
})
