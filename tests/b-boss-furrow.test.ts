import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { SCORCH, scorchFrom, veinOf, type Piece } from '../src/arena/scorch'

// The glowing crack down the bed of the furrow (the Builder's rulings of 19:57Z and 02:13Z): straight pieces that turn at every knot, broken, forking, never a cord.
const V = SCORCH.furrow.vein
const LINES = [{ x0: 568, y0: 682, x1: 960, y1: 650 }, { x0: 420, y0: 640, x1: 960, y1: 650 }, { x0: 1500, y0: 900, x1: 960, y1: 650 }]
const SEEDS = [config.seed, 1, 77, 20260101]
const each = (run: (v: ReturnType<typeof veinOf>, at: number) => void): void => {
  for (const line of LINES) for (const seed of SEEDS) {
    const s = scorchFrom(line)
    run(veinOf(s, seed), s.at)
  }
}
const long = (p: Piece): number => Math.hypot(p.a1 - p.a0, p.o1 - p.o0)
const EPS = 1e-9

describe('the crack in the furrow', () => {
  it('is laid in straight pieces between the least and the most length, from before the hands to past the burn', () => {
    each((v, at) => {
      expect(v.line.length).toBeGreaterThan(at / V.piece[1])
      expect(v.line[0]!.a).toBeLessThan(V.piece[0])
      expect(v.line[v.line.length - 1]!.a).toBeGreaterThan(at)
      for (let n = 1; n < v.line.length; n++) {
        const d = Math.hypot(v.line[n]!.a - v.line[n - 1]!.a, v.line[n]!.o - v.line[n - 1]!.o)
        expect(d).toBeGreaterThanOrEqual(V.piece[0] - EPS)
        expect(d).toBeLessThanOrEqual(V.piece[1] + EPS)
      }
    })
  })

  it('turns at every knot by no less than the least and no more than the most turn, and never leans further from the line than it may', () => {
    each((v) => {
      const heads: number[] = []
      for (let n = 1; n < v.line.length; n++) heads.push(Math.atan2(v.line[n]!.o - v.line[n - 1]!.o, v.line[n]!.a - v.line[n - 1]!.a))
      for (const h of heads) expect(Math.abs(h)).toBeLessThanOrEqual(V.head + EPS)
      for (let n = 1; n < heads.length; n++) {
        const turn = Math.abs(heads[n]! - heads[n - 1]!)
        expect(turn).toBeGreaterThanOrEqual(V.turn[0] - 1e-6)
        expect(turn).toBeLessThanOrEqual(V.turn[1] + 1e-6)
      }
    })
  })

  it('never has three whole pieces in a row, has missing ones and broken ones, and a break is a gap between two parts of one piece', () => {
    let gone = 0, cut = 0, whole = 0
    each((v) => {
      expect(v.kinds.length).toBe(v.line.length - 1)
      let held = 0
      for (const k of v.kinds) {
        held = k === 2 ? held + 1 : 0
        expect(held).toBeLessThan(V.run)
        if (k === 0) gone++
        else if (k === 1) cut++
        else whole++
      }
      let i = 0
      for (let n = 0; n < v.kinds.length; n++) {
        if (v.kinds[n] === 0) continue
        const a = v.pieces[i++]!, b = v.pieces[i++]!
        const p = v.line[n]!, q = v.line[n + 1]!
        expect([a.a0, a.o0]).toEqual([p.a, p.o])
        expect([b.a1, b.o1]).toEqual([q.a, q.o])
        const gap = Math.hypot(b.a0 - a.a1, b.o0 - a.o1)
        if (v.kinds[n] === 2) expect(gap).toBeLessThan(EPS)
        else {
          expect(gap).toBeGreaterThan(0.5)
          expect(gap).toBeLessThanOrEqual(V.gap[1] + EPS)
          expect(long(a)).toBeGreaterThan(0)
          expect(long(b)).toBeGreaterThan(0)
        }
      }
    })
    const all = gone + cut + whole
    expect(gone).toBeGreaterThan(0)
    expect(gone / all).toBeLessThan(2.5 * V.gone)
    expect(cut).toBeGreaterThan(whole)
  })

  it('forks at some knots and not at all, each branch leaving a knot in two pieces and ending dead', () => {
    each((v) => {
      expect(v.forks.length).toBeGreaterThan(0.5 * V.fork[0] * v.line.length)
      expect(v.forks.length).toBeLessThan(1.5 * V.fork[0] * v.line.length)
      for (const [a, b] of v.forks) {
        expect(v.line.some((k) => k.a === a.a0 && k.o === a.o0)).toBe(true)
        expect([b.a0, b.o0]).toEqual([a.a1, a.o1])
        const whole = long(a) + long(b)
        expect(whole).toBeGreaterThanOrEqual(V.fork[1] - EPS)
        expect(whole).toBeLessThanOrEqual(V.fork[2] + EPS)
        for (const p of v.pieces) {
          if (p === b) continue
          expect(Math.hypot(p.a0 - b.a1, p.o0 - b.o1)).toBeGreaterThan(EPS)
          expect(Math.hypot(p.a1 - b.a1, p.o1 - b.o1)).toBeGreaterThan(EPS)
        }
        expect(b.w1).toBeLessThan(a.w0)
      }
    })
  })

  it('has loose cracks beside it that touch no knot, and hot hearts at some knots only, never at two knots in a row', () => {
    each((v) => {
      expect(v.loose.length).toBeGreaterThan(0)
      for (const p of v.loose) for (const k of v.line) {
        expect(Math.hypot(p.a0 - k.a, p.o0 - k.o)).toBeGreaterThan(EPS)
        expect(Math.hypot(p.a1 - k.a, p.o1 - k.o)).toBeGreaterThan(EPS)
      }
      expect(v.knots.length).toBeGreaterThan(0)
      expect(v.knots.length).toBeLessThan(v.line.length / 2)
      const at = v.knots.map((k) => v.line.findIndex((p) => p.a === k.a && p.o === k.o))
      for (let i = 0; i < at.length; i++) {
        expect(at[i]).toBeGreaterThan(0)
        if (i > 0) expect(at[i]! - at[i - 1]!).toBeGreaterThan(1)
        expect(v.knots[i]!.r).toBeGreaterThanOrEqual(V.core[1])
        expect(v.knots[i]!.r).toBeLessThanOrEqual(V.core[2])
      }
    })
  })

  it('is the same crack for the same seed and line, and another for another seed', () => {
    const s = scorchFrom(LINES[0]!)
    const a = veinOf(s, config.seed), b = veinOf(s, config.seed), c = veinOf(s, config.seed + 1)
    expect(b.pieces).toEqual(a.pieces)
    expect(b.knots).toEqual(a.knots)
    expect(b.line).toEqual(a.line)
    expect(c.line).not.toEqual(a.line)
  })

  it('no piece is wider than the widest at a knot, and a hair is thinner than that', () => {
    each((v) => {
      for (const p of v.pieces) {
        expect(Math.max(p.w0, p.w1)).toBeLessThanOrEqual(V.wide[1] + EPS)
        expect(Math.min(p.w0, p.w1)).toBeGreaterThan(0)
      }
      expect(V.wide[0]).toBeLessThan(V.wide[1])
    })
  })
})
