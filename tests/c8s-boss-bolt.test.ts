import { describe, expect, it } from 'vitest'
import { MARK, boltAt } from '../src/boss/look1/marks'
import { bossTurnAt } from '../src/boss/film/act'
import { fightPlaceAt } from '../src/boss/fight/choreo'

const T = MARK.bolt

function apart(p: readonly number[], a: readonly number[], b: readonly number[]): number {
  const d = [b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!]
  const len = d[0]! * d[0]! + d[1]! * d[1]! + d[2]! * d[2]!
  const t = Math.min(1, Math.max(0, ((p[0]! - a[0]!) * d[0]! + (p[1]! - a[1]!) * d[1]! + (p[2]! - a[2]!) * d[2]!) / len))
  return Math.hypot(p[0]! - a[0]! - d[0]! * t, p[1]! - a[1]! - d[1]! * t, p[2]! - a[2]! - d[2]! * t)
}

describe('the long barrel fires one bolt in round two', () => {
  it('glows first, flies for six frames and is the same on every asking', () => {
    for (let f = T.glow - T.tell - 3; f <= T.until + 6; f++) {
      const now = boltAt(f)
      expect(!!now.fly, `flying at ${f}`).toBe(f >= T.leave && f <= T.until)
      expect(!!now.glow, `glow at ${f}`).toBe(f >= T.glow - T.tell && f < T.leave + T.flare[1])
      expect(boltAt(f)).toEqual(now)
    }
    expect(boltAt(T.glow).glow!.light).toBe(1)
    expect(boltAt(T.glow + 1).glow!.size).toBeGreaterThan(boltAt(T.glow).glow!.size)
  })

  it('leaves along the nose, east, and falls on its way', () => {
    expect(Math.abs(bossTurnAt(T.leave))).toBeLessThan(0.001)
    let reach = 0
    for (let f = T.leave; f <= T.until; f++) {
      const { a, b } = boltAt(f).fly!
      expect(b[0]).toBeGreaterThan(a[0])
      expect(b[0]).toBeGreaterThan(reach)
      reach = b[0]
      for (const p of [a, b]) expect(Math.abs(p[1] - boltAt(T.leave).fly!.a[1])).toBeLessThan(1)
      expect(b[2]).toBeLessThan(a[2])
      expect(b[2]).toBeGreaterThan(0)
    }
    expect(reach).toBeGreaterThan(1700)
  })

  it('never has the arrow in it', () => {
    for (let f = T.leave; f <= T.until; f++) {
      const { a, b } = boltAt(f).fly!
      const he = fightPlaceAt(f)!
      expect(apart(he, a, b), `at ${f}`).toBeGreaterThan(100)
    }
  })
})
