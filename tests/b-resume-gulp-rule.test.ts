import { describe, expect, it } from 'vitest'
import { stepHz } from '../src/config'
import { CursorBody } from '../src/cursor/body'

// What this work holds: a swallow is shown from its start or not at all, and one that loses its nervous arrow dies away over 4 frames of the film while it goes on down the body.
const HOLD = { swallow: 0.6, frames: 4, fps: 60, biggestStep: 0.26 }

const home = { x: 600, y: 500 }
const quiet = (): void => {}
const per = stepHz / HOLD.fps
const body = (): CursorBody => {
  const b = new CursorBody()
  b.reset(home.x, home.y)
  return b
}
const run = (b: CursorBody, seconds: number, each?: (gulp: number, size: number) => void): void => {
  for (let i = 0; i < Math.round(seconds * stepHz); i++) {
    b.step(home, quiet, false)
    const p = b.pose()
    if (each) each(p.gulp, p.gulp < 0 ? 0 : p.gulpSize ?? 1)
  }
}

describe('a swallow shows only from its start', () => {
  for (const late of [0.05, 0.3, 0.55]) {
    it(`an arrow that turns nervous ${late} s into a swallow's time shows none until the next whole second`, () => {
      const b = body()
      run(b, 1 + late)
      b.act('nervous')
      const seen: number[] = []
      run(b, 1 - late - 2 / stepHz, (g) => seen.push(g))
      expect(seen.every((g) => g === -1)).toBe(true)
      const next: number[] = []
      run(b, 0.2, (g) => next.push(g))
      const first = next.find((g) => g >= 0)
      expect(first).toBeDefined()
      expect(first!).toBeLessThan(0.02)
    })
  }

  it('an arrow nervous from the first step of the second shows it whole, at full size', () => {
    const b = body()
    run(b, 1 - 1 / stepHz)
    b.act('nervous')
    const seen: { gulp: number; size: number }[] = []
    run(b, 0.7, (gulp, size) => seen.push({ gulp, size }))
    const shown = seen.filter((r) => r.gulp >= 0)
    expect(shown.length).toBeGreaterThanOrEqual(Math.round(HOLD.swallow * stepHz) - 2)
    expect(shown.every((r) => r.size === 1)).toBe(true)
    expect(shown.at(-1)!.gulp).toBeGreaterThan(0.95)
  })
})

describe('a swallow whose arrow stops being nervous', () => {
  for (const [to, late] of [['angry', 0], ['confident', 1], ['scared', 2], ['shocked', 3]] as const) {
    it(`dies away over ${HOLD.frames} frames while it goes on down the body, never in one step (${to}, ${late} steps into a frame)`, () => {
      const b = body()
      b.act('nervous')
      run(b, 1.25 + late / stepHz)
      const before = b.pose()
      expect(before.gulp).toBeGreaterThan(0.3)
      expect(before.gulpSize ?? 1).toBe(1)
      b.act(to)
      const frames: { gulp: number; size: number }[] = []
      let n = late
      run(b, 0.2, (gulp, size) => { if (++n % per === 0) frames.push({ gulp, size }) })
      const shown = frames.filter((r) => r.gulp >= 0)
      expect(shown.length).toBe(HOLD.frames)
      let last = { gulp: before.gulp, size: 1 }
      for (const r of shown) {
        expect(r.gulp).toBeGreaterThan(last.gulp)
        expect(r.size).toBeLessThan(last.size)
        expect(last.size - r.size).toBeLessThan(HOLD.biggestStep)
        last = r
      }
      expect(last.size).toBeLessThan(HOLD.biggestStep)
      expect(frames.slice(HOLD.frames).every((r) => r.gulp === -1)).toBe(true)
    })
  }

  it('does not grow again when the arrow turns nervous once more inside the same swallow', () => {
    const b = body()
    b.act('nervous')
    run(b, 1.2)
    b.act('angry')
    run(b, 2 / HOLD.fps)
    b.act('nervous')
    const sizes: number[] = []
    run(b, 0.3, (_, size) => sizes.push(size))
    for (let i = 1; i < sizes.length; i++) expect(sizes[i]!).toBeLessThanOrEqual(sizes[i - 1]!)
    expect(sizes.at(-1)!).toBe(0)
  })
})
