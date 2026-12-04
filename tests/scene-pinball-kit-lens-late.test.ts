// The lens of sequences 4 and 5 (kit/lens/late.ts): what the rulings ask of the flight's one view, counted on every frame of it on the take as it
// stands (T22, T28, T29 point 3), and the shots by the take's names.
import { describe, expect, it } from 'vitest'
import { NAMES, take } from '../src/scenes/pinball/kit/lens/take'
import { seen } from '../src/scenes/pinball/kit/lens/math'
import { DOOR, LATE_SHOTS, flight, lateLensAt, lateLensOf, lateShotAt } from '../src/scenes/pinball/kit/lens/late'

const a = take.frameOf(NAMES.flight)
const b = take.frameOf(NAMES.carpet)
const him = (n: number): [number, number, number] => {
  const p = take.ballAt(n)
  return [p.x, p.y, p.z + 0.5]
}

describe('the lens of sequences 4 and 5', () => {
  it('the shots follow one another by the take\'s names from shot4.1 to out, with no hole', () => {
    for (let i = 1; i < LATE_SHOTS.length; i++) expect(LATE_SHOTS[i]!.from).toBe(LATE_SHOTS[i - 1]!.to)
    const from = take.frameOf(NAMES.wire)
    const to = take.frameOf(NAMES.out)
    expect(lateLensAt(from - 1)).toBeNull()
    expect(lateLensAt(to)).toBeNull()
    for (let n = from; n < to; n++) expect(lateShotAt(take, n), `n ${n}`).not.toBeNull()
  })
  it('the flight is one view from shot5.2 to shot5.4', () => {
    for (let n = a; n < b; n++) expect(lateShotAt(take, n)!.view).toBe('16 flight')
  })
  it('on every frame of the flight he is in frame clear of the edge, an eighth to a third of the height, and the door is in frame ahead', () => {
    for (let n = a; n < b; n++) {
      const v = flight(take, n)
      const s = seen(v, him(n))
      const d = seen(v, DOOR)
      const r = s.ball / 2
      expect(s.ahead && d.ahead, `n ${n}`).toBe(true)
      expect(s.ball, `n ${n}`).toBeGreaterThanOrEqual(0.125)
      expect(s.ball, `n ${n}`).toBeLessThanOrEqual(0.34)
      expect(s.x - (r * 9) / 16, `n ${n}`).toBeGreaterThan(0.03)
      expect(s.x + (r * 9) / 16, `n ${n}`).toBeLessThan(0.975)
      expect(s.y - r, `n ${n}`).toBeGreaterThan(0.03)
      expect(s.y + r, `n ${n}`).toBeLessThan(0.97)
      expect(d.x > 0.05 && d.x < 0.95 && d.y > 0.05 && d.y < 0.95, `door n ${n}`).toBe(true)
      // the door is ahead of him on the screen: to his left
      expect(d.x, `n ${n}`).toBeLessThan(s.x)
    }
  })
  it('he crosses one way over at least half the width and goes up the screen', () => {
    const first = seen(flight(take, a), him(a))
    const last = seen(flight(take, b - 1), him(b - 1))
    expect(first.x - last.x).toBeGreaterThanOrEqual(0.4999)
    expect(first.y - last.y).toBeGreaterThan(0.15)
    for (let n = a + 3; n < b; n++) {
      const p = seen(flight(take, n - 3), him(n - 3))
      const q = seen(flight(take, n), him(n))
      expect(q.x, `n ${n}`).toBeLessThan(p.x)
      expect(q.y, `n ${n}`).toBeLessThan(p.y + 0.002)
    }
  })
  it('keeps no memory, and follows the path it is handed', () => {
    const n = (a + b) >> 1
    expect(flight(take, n)).toEqual(flight(take, n))
    const other = { frameOf: take.frameOf, ballAt: (m: number) => { const p = take.ballAt(m); return { ...p, x: p.x + 1, z: p.z + 2 } } }
    const v = lateLensOf(other)(n)!
    const w = lateLensAt(n)!
    expect(v.eye[0] - w.eye[0]).not.toBe(0)
  })
})
