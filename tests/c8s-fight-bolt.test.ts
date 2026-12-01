// Order C8-S9, beat 7: the long barrel fires a second bolt at him as he runs in, and he is seen to escape it: he slides under it.
import { describe, expect, it } from 'vitest'
import { fightPlaceAt, fightPoseAt } from '../src/boss/fight/choreo'
import { STAND, toPage } from '../src/boss/finish/acting'
import { MARK, boltAt } from '../src/boss/look1/marks'
import { OUTLINE, UNIT } from '../src/cursor/contract'

const UP = Math.PI / 2 - 0.698
// The highest point of him at a film frame, px over the page: the body's outline and the gloves.
function topAt(f: number): number {
  const p = fightPoseAt(f)!, c = Math.cos(p.lean), s = Math.sin(p.lean), up = { ...p, rise: 1, tip: UP }
  let top = -Infinity
  for (const o of OUTLINE) {
    const dx = (o[0] - STAND.pivot[0]) * UNIT, dy = (STAND.pivot[1] - o[1]) * UNIT * p.stretch
    top = Math.max(top, toPage(up, p.hip[0] + dx * c - dy * s, p.hip[1] + dx * s + dy * c, 0).z)
  }
  for (const h of p.hands) top = Math.max(top, toPage(up, h[0], h[1], h[2]).z + 9)
  return top
}
const B = MARK.bolt, AGAIN = B.again

describe('C8-S9 beat 7: he slides under the second bolt of the long barrel', () => {
  it('the boss has the bolt where the slide is posed for: it leaves on its frame and is gone after its last', () => {
    expect(boltAt(AGAIN.leave - 1).fly).toBeNull()
    expect(boltAt(AGAIN.leave).fly).not.toBeNull()
    expect(boltAt(AGAIN.until + 1).fly).toBeNull()
  })
  it('he runs upright into its way: three frames before it leaves he is 100 px tall or more, and when it leaves he is east of the muzzle, in front of it', () => {
    expect(topAt(AGAIN.leave - 4)).toBeGreaterThan(100)
    const fly = boltAt(AGAIN.leave).fly!, he = fightPlaceAt(AGAIN.leave)!
    expect(he[0]).toBeGreaterThan(fly.a[0] + 20)
    expect(he[0]).toBeLessThan(fly.b[0])
    expect(Math.abs(he[1] - fly.a[1])).toBeLessThan(B.half * B.sheath + 10)
  })
  it('while the bolt is over him nothing of him is above 70 px, and the lower edge of its glow is 25 px or more over his highest point', () => {
    let over = 0
    for (let f = AGAIN.leave; f <= AGAIN.until; f++) {
      const fly = boltAt(f).fly
      if (!fly) continue
      const he = fightPlaceAt(f)!, [a, b] = fly.a[0] < fly.b[0] ? [fly.a, fly.b] : [fly.b, fly.a]
      if (he[0] < a[0] - 30 || he[0] > b[0] + 30) continue
      over++
      const t = Math.max(0, Math.min(1, (he[0] - a[0]) / (b[0] - a[0]))), high = a[2] + (b[2] - a[2]) * t
      expect(topAt(f), `frame ${f}`).toBeLessThanOrEqual(70)
      expect(high - B.half * B.sheath - topAt(f), `frame ${f}`).toBeGreaterThanOrEqual(25)
    }
    expect(over).toBeGreaterThanOrEqual(2)
  })
  it('he is down before it leaves and comes up as its tail passes him: flat on 9270 to 9274, rising over four frames, not two', () => {
    expect(topAt(AGAIN.leave - 2)).toBeLessThanOrEqual(70)
    expect(topAt(AGAIN.leave + 2)).toBeLessThanOrEqual(70)
    // No frame of the rise turns the body's top by more than 25 px: a quarter turn in two frames was a double image in the film.
    for (let f = AGAIN.leave + 2; f < AGAIN.leave + 8; f++) expect(Math.abs(topAt(f + 1) - topAt(f)), `frame ${f}`).toBeLessThanOrEqual(25)
    expect(topAt(AGAIN.leave + 5)).toBeGreaterThan(85)
    expect(topAt(AGAIN.leave + 8)).toBeGreaterThan(100)
  })
})
