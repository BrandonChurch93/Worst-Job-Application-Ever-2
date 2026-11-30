import fs from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { BossView } from '../src/boss/view'
import { HEALTH } from '../src/boss/plan'
import { BEYOND, boltOf, flashOf, stormOf } from '../src/arena/beyond'
import { CUE } from '../src/boss/film/cues'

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

  it('answers the arrow struck flat and the big gun with all three strokes, and the boss struck with one weaker stroke', () => {
    expect(flashOf(view(8, { flatAt: 8 })).k).toBeGreaterThan(0.9)
    expect(flashOf(view(8, { fired: 8 })).k).toBeGreaterThan(0.9)
    expect(flashOf(view(8.13, { fired: 8 })).k).toBeGreaterThan(0.5)
    expect(flashOf(view(8, { hitAt: 8 })).k).toBeCloseTo(0.5)
    expect(flashOf(view(8.13, { hitAt: 8 })).k).toBeLessThan(0.05)
    expect(flashOf(view(8.01, { breaks: [2], hitAt: 8 })).at).toBe(8)
  })

  it('gives the same answer to the same view', () => {
    const v = view(5.03, { breaks: [5, 4.2], hitAt: 4.9 })
    expect(flashOf(v)).toEqual(flashOf(v))
    expect(stormOf(v)).toEqual(stormOf(v))
  })

  it('has no ash and no embers until the boss has formed, then more as the bar empties', () => {
    expect(stormOf(view(1, { form: 0 }))).toEqual({ amount: 0 })
    const full = stormOf(view(9)), half = stormOf(view(9, { health: HEALTH / 2, stage: 1 })), none = stormOf(view(9, { health: 0, stage: 2 }))
    expect(full.amount).toBeGreaterThan(0)
    expect(half.amount).toBeGreaterThan(full.amount)
    expect(none.amount).toBeCloseTo(1)
  })

  it('says where on the page the hit it answers was', () => {
    const f = flashOf(view(5, { breaks: [5] }))
    expect([f.x, f.y]).toEqual([50, 0])
    const g = flashOf(view(8, { hitAt: 8 }))
    expect([g.x, g.y]).toEqual([960, 550])
  })

  it('calls a stroke at the film cues of its list and none outside the film, and lands it beside the arrow, never on it and never off the floor', () => {
    const arrow = { x: 960, y: 900 }
    expect(boltOf(null, 7, arrow).k).toBe(0)
    expect(boltOf(CUE.SLAM, 7, arrow).k).toBe(0)
    BEYOND.bolt.at.forEach(([name, after], n) => {
      for (const at of [arrow, { x: 30, y: 30 }, { x: 1900, y: 1060 }]) {
        const b = boltOf(CUE[name] + after, 7, at)
        expect(b.k).toBeCloseTo(BEYOND.flash.strokes[0][2])
        expect(b.n).toBe(n)
        expect(Math.hypot(b.x - at.x, b.y - at.y)).toBeGreaterThanOrEqual(BEYOND.bolt.clear - 1e-6)
        expect(b.x).toBeGreaterThan(0)
        expect(b.x).toBeLessThan(1920)
        expect(b.y).toBeGreaterThan(0)
        expect(b.y).toBeLessThan(1080)
      }
    })
    expect(boltOf(CUE.SLAM + 13, 7, arrow)).toEqual(boltOf(CUE.SLAM + 13, 7, arrow))
    for (const after of BEYOND.charge.at) {
      expect(CUE.ARMS + after).toBeLessThan(CUE.FIRE)
      expect(boltOf(CUE.ARMS + after, 7, arrow).k).toBeCloseTo(BEYOND.charge.strong)
    }
    expect(boltOf(CUE.FIRE, 7, arrow).k).toBe(0)
    expect(boltOf(CUE.SLAM + 13 + 6, 7, arrow).since).toBeCloseTo(0.1)
  })

  it('is made by the ground only in a frame of the real film, beside the ground and not under it, and reads no clock and no chance of its own', () => {
    const ground = fs.readFileSync('src/arena/index.ts', 'utf8')
    expect(ground).toMatch(/if \(filmFrameNow\(\) !== null && root\.parent\) \{\s*if \(!beyond\) beyond = makeBeyond\(seed\)\s*if \(beyond\.object\.parent !== root\.parent\) root\.parent\.add\(beyond\.object\)/)
    expect(ground.match(/makeBeyond\(/g)).toHaveLength(1)
    expect(ground).not.toMatch(/root\.add\(\(?beyond/)
    const own = fs.readFileSync('src/arena/beyond.ts', 'utf8')
    expect(own).not.toMatch(/Math\.random|Date\.now|performance\.now/)
  })
})
