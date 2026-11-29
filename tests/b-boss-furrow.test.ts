import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { SCORCH, paintScorch, scorchFrom, scorchReach, veinOf, type Piece } from '../src/arena/scorch'

// The glowing crack down the bed of the furrow (the Builder's rulings of 19:57Z, 02:13Z and 02:42Z): straight pieces that turn at every knot, broken, forking, never a cord.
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
// The film at 49.3 s shows the scorch picture at 2 film px to a texel (measured: the blobs' places by the code against the frame). The bars below are the Builder's, in film px.
const FILM = 2
const W = 1920, H = 1080
// A blob's yellow part and its whole bright patch: the strengths over which the film showed them (green over 170 and over 150). HALF: the strength from which a place counts as ember.
const YELLOW = 0.75, BRIGHT = 0.65, HALF = 0.5
// The stretches along the line that the film's two boxes show (columns 900 to 1090 and 960 to 1040 at 49.3 s), px along; BED and BOX: px each side of the line.
const LIT = [112, 207], SHARE = [142, 182], BED = 19, BOX = 50
const painted = (s: ReturnType<typeof scorchFrom>, seed: number): ((i: number, j: number) => number) => {
  const d = new Uint8Array(W * H * 4)
  const r = scorchReach(s, W, H)
  paintScorch(d, W, H, s, seed, r.j0, r.j1 + 1)
  return (i, j) => d[(j * W + i) * 4 + 2]! / 255
}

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

  it('has loose cracks beside it that touch no knot', () => {
    each((v) => {
      expect(v.loose.length).toBeGreaterThan(0)
      for (const p of v.loose) for (const k of v.line) {
        expect(Math.hypot(p.a0 - k.a, p.o0 - k.o)).toBeGreaterThan(EPS)
        expect(Math.hypot(p.a1 - k.a, p.o1 - k.o)).toBeGreaterThan(EPS)
      }
    })
  })

  it('has a hot blob only where a branch leaves, within its radius, and no two blobs nearer than 30 film px', () => {
    expect(2 * V.blob[1] * FILM).toBeLessThanOrEqual(8)
    each((v) => {
      expect(v.knots.length).toBeGreaterThan(0)
      expect(v.knots.length).toBeLessThanOrEqual(v.forks.length)
      for (const k of v.knots) {
        expect(v.forks.some((f) => f[0].a0 === k.a && f[0].o0 === k.o)).toBe(true)
        expect(k.r).toBeGreaterThanOrEqual(V.blob[0])
        expect(k.r).toBeLessThanOrEqual(V.blob[1])
      }
      for (let i = 0; i < v.knots.length; i++) for (let j = 0; j < i; j++) expect(Math.hypot(v.knots[i]!.a - v.knots[j]!.a, v.knots[i]!.o - v.knots[j]!.o) * FILM).toBeGreaterThanOrEqual(30)
    })
  })

  it('paints a blob hot at its centre, its yellow part at most 6 film px wide, its whole bright patch at most 8 by 6', () => {
    for (const seed of SEEDS) {
      const s = scorchFrom(LINES[0]!)
      const v = veinOf(s, seed)
      const ember = painted(s, seed)
      const wide = (k: { a: number; o: number; r: number }, level: number): number[] => {
        const x = s.sx + s.ux * k.a - s.uy * k.o, y = s.sy + s.uy * k.a + s.ux * k.o
        let x0 = W, x1 = -1, y0 = H, y1 = -1
        for (let j = Math.floor(H - y - k.r - 2); j <= Math.ceil(H - y + k.r + 2); j++) for (let i = Math.floor(x - k.r - 2); i <= Math.ceil(x + k.r + 2); i++) {
          if (ember(i, j) < level) continue
          x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j)
        }
        return x1 < 0 ? [0, 0] : [(x1 - x0 + 1) * FILM, (y1 - y0 + 1) * FILM].sort((p, q) => q - p)
      }
      let hot = 0
      for (const k of v.knots) {
        const yellow = wide(k, YELLOW), bright = wide(k, BRIGHT)
        if (yellow[0]! > 0) hot++
        expect(yellow[0]).toBeLessThanOrEqual(6)
        expect(bright[0]).toBeLessThanOrEqual(8)
        expect(bright[1]).toBeLessThanOrEqual(6)
      }
      expect(hot).toBeGreaterThanOrEqual(3)
      const first = v.knots.find((k) => k.a > 0.1 * s.at && k.a < 0.5 * s.at)!
      expect(ember(Math.floor(s.sx + s.ux * first.a - s.uy * first.o), Math.floor(H - (s.sy + s.uy * first.a + s.ux * first.o)))).toBeGreaterThan(0.85)
    }
  })

  it('keeps the share of ember at 1.6 to 2.2 percent and the lit columns at 65 to 85 percent in the stretch the film measures', () => {
    const s = scorchFrom(LINES[0]!)
    const ember = painted(s, config.seed)
    const across = (i: number, j: number): number => -(i + 0.5 - s.sx) * s.uy + (H - j - 0.5 - s.sy) * s.ux
    const rows = (i: number, half: number, run: (j: number) => void): void => {
      for (let j = 0; j < H; j++) if (Math.abs(across(i, j)) <= half) run(j)
    }
    let lit = 0, columns = 0, glow = 0, all = 0
    for (let i = Math.round(s.sx + s.ux * LIT[0]!); i < Math.round(s.sx + s.ux * LIT[1]!); i++) {
      let any = false
      rows(i, BED, (j) => { any ||= ember(i, j) >= HALF })
      columns++
      if (any) lit++
    }
    for (let i = Math.round(s.sx + s.ux * SHARE[0]!); i < Math.round(s.sx + s.ux * SHARE[1]!); i++) rows(i, BOX, (j) => {
      all++
      if (ember(i, j) >= HALF) glow++
    })
    expect(lit / columns).toBeGreaterThanOrEqual(0.65)
    expect(lit / columns).toBeLessThanOrEqual(0.85)
    expect(glow / all).toBeGreaterThanOrEqual(0.016)
    expect(glow / all).toBeLessThanOrEqual(0.022)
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
