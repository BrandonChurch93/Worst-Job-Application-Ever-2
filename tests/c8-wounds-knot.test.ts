// A crack bent round a row of rests breaks off where the bending has knotted it.
// (The sheet critic on sheet 79s, 4:37 AM MT, December 2: "name the glowing lump at the lower right; if it is yours, make it a lit break, not a ball". MEASURED 5:45 AM MT on the
// slam tree: the slam's glowing crack 24, whose places the rests of his crawl had pushed into two knots with one step of 250 px between them. UNKNOT in plan.ts.)
import { describe, expect, it } from 'vitest'
import { PAGE } from '../src/arena/layout'
import { CUE } from '../src/boss/film/cues'
import { ARROW, inBoxes, restsAsJoin, withRests, type Halt } from '../src/arena/wounds/arrow'
import { UNKNOT, slamCracks, unknot, type Crack } from '../src/arena/wounds/plan'

// a crawl: rests in a row, each less than half a gap on, across the slam's rays west of the feet
const row: Halt[] = Array.from({ length: 12 }, (_, i) => ({ x: 300 + 24 * i, y: 560 + 4 * i, from: CUE.SLAM + 30 + 10 * i, to: CUE.SLAM + 45 + 10 * i, gap: ARROW.gap }))
const page = (p: { x: number; y: number }): { x: number; y: number } => ({ x: p.x + PAGE.w / 2, y: PAGE.h / 2 - p.y })
const free = (c: Crack): boolean => !c.pts.some((p) => { const q = page(p); return inBoxes(q.x, q.y, p.w / 2) })
const steps = (c: Crack): { x: number; y: number; d: number }[] => c.pts.slice(1).map((p, i) => ({ x: p.x - c.pts[i]!.x, y: p.y - c.pts[i]!.y, d: Math.hypot(p.x - c.pts[i]!.x, p.y - c.pts[i]!.y) }))

const key = (c: Crack): string => c.pts.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')
const long = (c: Crack): number => steps(c).reduce((d, k) => d + k.d, 0)

describe('a crack bent round a row of rests', () => {
  // (as the film has them, bent round its own rests; and under the row: the glowing ones that the row has changed and that lie outside the picture of the two boxes, where the
  // ground is laid as on the join whatever its shape)
  const laid = slamCracks().filter((c) => c.hot > 0)
  const as = new Set(laid.map(key))
  const bent = withRests(row, () => { expect(restsAsJoin()).toBe(false); return slamCracks() }).filter((c) => c.hot > 0 && free(c) && !as.has(key(c)))
  // (the step a glowing crack is laid with: nine in ten of all its steps are no longer)
  const all = laid.flatMap((c) => steps(c).map((s) => s.d)).sort((p, q) => p - q), longest = all[Math.floor(all.length * 0.9)]!
  it('has no step pulled out longer than a bend can make it, and none folded back on the one before', () => {
    expect(bent.length).toBeGreaterThan(3)
    expect(longest).toBeLessThan(40)
    for (const c of bent) {
      const s = steps(c)
      for (const k of s) expect(k.d).toBeLessThanOrEqual(UNKNOT.long * longest + 2)
      for (let i = 1; i < s.length; i++) if (s[i]!.d > 1 && s[i - 1]!.d > 1) expect((s[i]!.x * s[i - 1]!.x + s[i]!.y * s[i - 1]!.y) / (s[i]!.d * s[i - 1]!.d)).toBeGreaterThan(-0.5)
    }
  })
  it('still lies under none of the rests', () => {
    for (const c of bent) for (const p of c.pts) { const q = page(p); for (const a of row) if (a.to >= c.born) expect(Math.hypot(q.x - a.x, q.y - a.y), `(${q.x.toFixed(0)},${q.y.toFixed(0)}) by the rest at (${a.x},${a.y})`).toBeGreaterThanOrEqual(a.gap) }
  })
})

describe('the breaking off itself', () => {
  const life = { born: 100, hot: 1, cool: 1, kept: 0.3, glow: 8 }
  const laid: Crack = { ...life, pts: Array.from({ length: 30 }, (_, i) => ({ x: 8 * i, y: 0, w: 8 })) }
  it('leaves a crack that was only bent as it is, whole', () => {
    const now: Crack = { ...laid, pts: laid.pts.map((p, i) => ({ ...p, y: 50 * Math.exp(-(((i - 15) / 6) ** 2)) })) }
    expect(unknot(laid, now)).toEqual([now])
  })
  it('cuts out two knots and the bar between them, draws no stub and thins the broken ends', () => {
    // (as MEASURED on the slam's crack 24: places 1 to 15 squeezed into one spot, 16 to 19 into another 250 px on, the rest swept aside in a bow)
    const now: Crack = { ...laid, pts: laid.pts.map((p, i) => (i === 0 ? p : i < 16 ? { ...p, x: 6 + (i % 3), y: 4 + (i % 2) * 3 } : i < 20 ? { ...p, x: 250, y: -20 - 5 * (i - 16) } : i < 24 ? { ...p, y: -12 * (24 - i) } : p)) }
    const out = unknot(laid, now)
    expect(out.length).toBe(1)
    const k = out[0]!, s = steps(k)
    expect(k.pts.length).toBeGreaterThanOrEqual(UNKNOT.least)
    expect(long(k)).toBeGreaterThanOrEqual(UNKNOT.span)
    for (const q of s) expect(q.d).toBeLessThanOrEqual(UNKNOT.long * 8 + 2)
    for (const p of k.pts) expect(p.x).toBeGreaterThan(150)
    // its broken end thin, its own end as laid
    expect(k.pts[0]!.w).toBeCloseTo(8 / 3, 6)
    expect(k.pts[k.pts.length - 1]!.w).toBe(8)
    expect(k.hot).toBe(1)
  })
})
