import { beforeAll, describe, expect, it } from 'vitest'
import { stepHz } from '../src/config'
import { CursorBody } from '../src/cursor/body'
import { visit } from './polish-tug2-run'
import { film } from './polish-tug3-run'

// What this work holds: a nervous arrow's swallow (0.6 s, at each whole second of its own clock) is shown whole or not at all where the arms come out.
const HOLD = { swallow: 0.6, done: 0.95, before: 36 }

const home = { x: 600, y: 500 }
const quiet = (): void => {}
const nervous = (): CursorBody => {
  const b = new CursorBody()
  b.reset(home.x, home.y)
  b.act('nervous')
  return b
}
const run = (b: CursorBody, seconds: number, each?: (gulp: number, squash: number) => void): void => {
  for (let i = 0; i < Math.round(seconds * stepHz); i++) {
    b.step(home, quiet, false)
    const p = b.pose()
    if (each) each(p.gulp, p.squash)
  }
}

describe('a swallow that is not to begin', () => {
  it('is not shown for the second it would have begun in, comes again the second after, and the body dips as it did', () => {
    const told = nervous()
    const plain = nervous()
    const a: { gulp: number[]; squash: number[] } = { gulp: [], squash: [] }
    const b: { gulp: number[]; squash: number[] } = { gulp: [], squash: [] }
    run(told, 0.9)
    run(plain, 0.9)
    told.dry(0.3)
    for (const [body, into] of [[told, a], [plain, b]] as const) run(body, 2.1, (g, q) => { into.gulp.push(g); into.squash.push(q) })
    const second = (rows: number[], n: number): number[] => rows.slice(Math.round((n + 0.1) * stepHz), Math.round((n + 0.1 + HOLD.swallow) * stepHz) - 1)
    expect(second(b.gulp, 0).every((g) => g >= 0)).toBe(true)
    expect(second(a.gulp, 0).every((g) => g === -1)).toBe(true)
    expect(second(a.gulp, 1)).toEqual(second(b.gulp, 1))
    expect(second(a.gulp, 1).every((g) => g >= 0)).toBe(true)
    expect(a.squash).toEqual(b.squash)
  })

  it('leaves a swallow that is under way to run to its end', () => {
    const b = nervous()
    run(b, 1.2)
    expect(b.pose().gulp).toBeGreaterThan(0.2)
    b.dry(0.3)
    const seen: number[] = []
    run(b, 0.5, (g) => seen.push(g))
    expect(Math.max(...seen)).toBeGreaterThanOrEqual(HOLD.done)
    for (let i = 1; i < seen.length; i++) if (seen[i]! >= 0) expect(seen[i]!).toBeGreaterThan(seen[i - 1]!)
  })
})

interface Row { frame: number; gulp: number; events: string[] }
let live: Row[] = []
let shot: Row[] = []
beforeAll(() => {
  live = visit('visitor').map((r) => ({ frame: r.i, gulp: r.pose.gulp, events: r.events }))
  shot = film().map((r) => ({ frame: r.frame, gulp: r.pose.gulp, events: r.events }))
}, 240000)

for (const who of ['the live site', 'the film'] as const) {
  describe(`the swallow before the arms come out, on ${who}`, () => {
    it('is never cut off by the take: none is on its way on the frame before the arms, and each one seen just before ran to its end', () => {
      const all = who === 'the film' ? shot : live
      const take = all.findIndex((r) => r.events.includes('arms-out'))
      expect(take).toBeGreaterThan(HOLD.before)
      expect(all[take - 1]!.gulp).toBe(-1)
      expect(all[take]!.gulp).toBe(-1)
      for (let n = take - HOLD.before; n < take; n++) {
        if (all[n]!.gulp < 0 && all[n - 1]!.gulp >= 0) expect(all[n - 1]!.gulp).toBeGreaterThanOrEqual(HOLD.done)
        if (all[n]!.gulp >= 0 && all[n - 1]!.gulp < 0) expect(all[n]!.gulp).toBeLessThan(0.05)
      }
    })
  })
}
