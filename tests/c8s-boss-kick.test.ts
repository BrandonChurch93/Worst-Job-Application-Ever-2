import { describe, expect, it } from 'vitest'
import { FILM_BREAKS } from '../src/boss/film/breaks'
import { arrowAt } from '../src/boss/film/path'
import { PARRIES } from '../src/boss/fight/parries'
import { MARK, fallWay, struckBy } from '../src/boss/look1/marks'

const R = MARK.rocket
const struck = PARRIES.filter((p) => p.what !== 'shot')
const breakOf = (lands: number, to: readonly [number, number]) => FILM_BREAKS.find((r) => r.frame === lands && Math.hypot(r.x - to[0], r.y - to[1]) < R.same)

describe('what he kicks or bats is where his shoe or hand is, then where it lands', () => {
  it('every rocket or shell he strikes is one of the breaks, struck before it lands', () => {
    expect(struck.length).toBeGreaterThan(0)
    for (const p of struck) {
      const b = breakOf(p.lands, p.to)
      expect(b, `landing ${p.lands}`).toBeDefined()
      expect(struckBy(b!)).toBe(p)
      expect(p.lands).toBeGreaterThan(p.frame)
    }
  })

  it('it comes down to him from the side away from his body, meets him on the frame of the strike and lands on its break', () => {
    for (const p of struck) {
      const b = breakOf(p.lands, p.to)!
      const him = arrowAt(p.frame)!
      const sent = p.lands - p.frame
      const gx = b.x - 960, gy = 540 - b.y
      for (const sway of [-R.lean, 0, R.lean]) {
        expect(fallWay(b, sent + R.fall + 1, sway)).toBeNull()
        expect(fallWay(b, 0, sway)).toBeNull()
        let high = Infinity
        for (let left = sent + R.fall; left > sent; left--) {
          const w = fallWay(b, left, sway)!
          const off = Math.hypot(w.head[0] + 960 - him.x, 540 - w.head[1] - him.y)
          expect(off, `frame ${b.frame - left}: farther from his middle than the point he strikes`).toBeGreaterThan(Math.hypot(p.x - him.x, p.y - him.y))
          expect(w.head[2]).toBeLessThan(high)
          expect(w.tail[2]).toBeGreaterThanOrEqual(w.head[2])
          high = w.head[2]
        }
        const met = fallWay(b, sent, sway)!
        expect(met.head[0]).toBeCloseTo(p.x - 960, 6)
        expect(met.head[1]).toBeCloseTo(540 - p.y, 6)
        expect(met.head[2]).toBeCloseTo(p.z, 6)
        let far = Infinity
        for (let left = sent; left >= 1; left--) {
          const w = fallWay(b, left, sway)!
          const d = Math.hypot(w.head[0] - gx, w.head[1] - gy)
          expect(d, `frame ${b.frame - left}`).toBeLessThan(far)
          far = d
        }
        const last = fallWay(b, 1e-6, sway)!
        expect(Math.hypot(last.head[0] - gx, last.head[1] - gy)).toBeLessThan(1)
        expect(last.head[2]).toBeLessThan(11)
      }
    }
  })

  it('a rocket nobody strikes falls as it did', () => {
    const b = FILM_BREAKS.find((r) => r.cue === 'ROCKETS' && !struckBy(r))!
    expect(fallWay(b, R.fall + 1, 100)).toBeNull()
    const w = fallWay(b, R.fall / 2, 100)!
    expect(w.head).toEqual([b.x - 960 + 50, 540 - b.y + 20, 10 + R.high / 2])
    expect(w.tail).toEqual([b.x - 960 + 85, 540 - b.y + 34, 10 + R.high * 0.85])
  })
})
