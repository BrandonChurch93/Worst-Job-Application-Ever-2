import { describe, expect, it } from 'vitest'
import { BLOWS } from '../src/cursor/film/blows'
import { blowsLast, handClear } from '../src/boss/film/blows-answer'
import { EYE } from '../src/boss/look1/dread'

describe('the eye gives way to his fist and shoe', () => {
  it('has its red streak out from 6 frames before a punch or kick lands to 3 after, and back within 8', () => {
    const [lead, trail, back] = EYE.blow
    expect(lead).toBeGreaterThanOrEqual(6)
    expect(trail).toBeGreaterThanOrEqual(3)
    expect(EYE.fist).toBeLessThanOrEqual(0.4)
    const hands = BLOWS.filter((b) => b.kind !== 'blast' && b.frame <= blowsLast())
    expect(hands.length).toBeGreaterThan(10)
    for (const b of hands) for (let f = b.frame - lead; f <= b.frame + trail; f++) expect(handClear(f, lead, trail), `frame ${f}`).toBeLessThanOrEqual(0)
    const first = Math.min(...hands.map((b) => b.frame))
    expect(handClear(first - lead - back, lead, trail)).toBe(back)
  })
})
