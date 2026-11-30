import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { BossView } from '../src/boss/view'
import { HEALTH } from '../src/boss/plan'
import { BEYOND, flashOf, stormOf } from '../src/arena/beyond'

const view = (time: number, o: { form?: number; health?: number; stage?: 0 | 1 | 2; hitAt?: number | null; flatAt?: number | null; fired?: number | null; breaks?: number[] } = {}): BossView =>
  ({
    time,
    boss: { x: 960, y: 550, form: o.form ?? 1, health: o.health ?? HEALTH, stage: o.stage ?? 0, hitAt: o.hitAt ?? null, big: o.fired == null ? null : { firedAt: o.fired } },
    arrow: { x: 960, y: 900, flat: 0, flatAt: o.flatAt ?? null },
    breaks: (o.breaks ?? []).map((at, id) => ({ id, at, x0: 0, y0: 0, x1: 100, y1: 0, width: 130 })),
    hits: []
  }) as unknown as BossView

describe('the film sky and far ground', () => {
  it('has no lightning before a hit, the first stroke at the hit, and none long after', () => {
    expect(flashOf(view(3)).k).toBe(0)
    expect(flashOf(view(4.99, { breaks: [5] })).k).toBe(0)
    const at = flashOf(view(5, { breaks: [5] }))
    expect(at.k).toBeCloseTo(BEYOND.flash.strokes[0][2])
    expect(at.at).toBe(5)
    expect(flashOf(view(5.12, { breaks: [5] })).k).toBeCloseTo(BEYOND.flash.strokes[1][2], 1)
    expect(flashOf(view(7, { breaks: [5] })).k).toBe(0)
  })

  it('answers the arrow struck flat, the big gun and the boss struck', () => {
    expect(flashOf(view(8, { flatAt: 8 })).k).toBeGreaterThan(0.9)
    expect(flashOf(view(8, { fired: 8 })).k).toBeGreaterThan(0.9)
    expect(flashOf(view(8, { hitAt: 8 })).k).toBeGreaterThan(0.9)
    expect(flashOf(view(8.01, { breaks: [2], hitAt: 8 })).at).toBe(8)
  })

  it('gives the same answer to the same view', () => {
    const v = view(5.03, { breaks: [5, 4.2], hitAt: 4.9 })
    expect(flashOf(v)).toEqual(flashOf(v))
    expect(stormOf(v)).toEqual(stormOf(v))
  })

  it('keeps the storm away until the boss has formed, closes it as the bar empties and turns red in the second stage', () => {
    expect(stormOf(view(1, { form: 0 }))).toEqual({ close: 0, red: 0, amount: 0 })
    const full = stormOf(view(9)), half = stormOf(view(9, { health: HEALTH / 2, stage: 1 })), none = stormOf(view(9, { health: 0, stage: 2 }))
    expect(full.close).toBeGreaterThan(0)
    expect(half.close).toBeGreaterThan(full.close)
    expect(none.close).toBeCloseTo(1)
    expect(full.red).toBe(0)
    expect(half.red).toBeGreaterThan(0)
    expect(none.red).toBeCloseTo(1)
    expect(none.amount).toBeCloseTo(1)
  })

  it('is made by the ground only when the page is not live, and reads no clock and no chance of its own', () => {
    const ground = fs.readFileSync('src/arena/index.ts', 'utf8')
    expect(ground).toMatch(/if \(!liveNow\(\)\) \{\s*if \(!beyond\) root\.add\(\(beyond = makeBeyond\(seed\)\)\.object\)/)
    expect(ground.match(/makeBeyond\(/g)).toHaveLength(1)
    const own = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(own).not.toMatch(/Math\.random|Date\.now|performance\.now/)
  })
})
