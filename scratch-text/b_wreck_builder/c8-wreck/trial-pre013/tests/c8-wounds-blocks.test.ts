// The blocks the slam breaks off the floor behind the arrow where he hides (film frames 8416 to 8683), as the Builder ruled them at 1:02 AM MT on December 1:
// "a piece of that floor: the pale floor surface on top, rough dark broken sides, sizes spread at least three to one, each turned and tipped its own way, some half sunk,
// some leaning on each other"; the orange at their foot "must be light from the trench: strongest on faces that look at the trench, falling off with distance, none on faces turned away".
import { describe, expect, it } from 'vitest'
import { PAGE, SLABS } from '../src/arena/layout'
import { HEAVE, heaveRocks } from '../src/arena/wounds/heave'
import { HOLES, WOUND, slamNear } from '../src/arena/wounds/plan'
import { SEAM, seamLight, seamWay } from '../src/arena/wounds/seam'

const foot = HOLES.findIndex((o) => o.kind === 'slam')

describe('the blocks behind the arrow are pieces of the floor', () => {
  const rocks = heaveRocks(foot)

  it('spreads their sizes at least three to one and makes none a cube: no block thicker than the floor\'s plate breaks, a large one at most half as thick as it is long', () => {
    const sizes = rocks.map((l) => l.size)
    expect(Math.max(...sizes) / Math.min(...sizes)).toBeGreaterThanOrEqual(3)
    for (const l of rocks) {
      expect(l.rest).toBeDefined()
      expect(l.rest!.thick).toBeLessThanOrEqual(HEAVE.plate[1])
      expect(l.rest!.thick).toBeLessThanOrEqual(l.size * 0.75 + 1e-9)
      if (l.size >= 24) expect(l.rest!.thick).toBeLessThanOrEqual(l.size / 2)
      // A wedge: thinner at one end.
      expect(l.rest!.taper).toBeGreaterThanOrEqual(0.15)
      expect(l.rest!.taper).toBeLessThan(0.8)
    }
  })

  it('turns and tips each its own way: no two with the same turn or the same tip, the raised sides toward at least three different quarters', () => {
    const turns = new Set(rocks.map((l) => l.turn.toFixed(2))), tips = new Set(rocks.map((l) => l.rest!.tip.toFixed(3)))
    expect(turns.size).toBe(rocks.length)
    expect(tips.size).toBe(rocks.length)
    const quarters = new Set(rocks.map((l) => Math.floor(((Math.atan2(l.rest!.ay, l.rest!.ax) + Math.PI) / (Math.PI / 2)) % 4)))
    expect(quarters.size).toBeGreaterThanOrEqual(3)
    for (const l of rocks) expect(Math.hypot(l.rest!.ax, l.rest!.ay)).toBeCloseTo(1, 6)
  })

  it('stands some tipped and half sunk in the floor, and leans some on the block before them', () => {
    const sunk = rocks.filter((l) => l.rest!.sink >= 0.35 && l.rest!.tip >= 0.25)
    expect(sunk.length).toBeGreaterThanOrEqual(1)
    for (const l of rocks) expect(l.rest!.sink).toBeLessThanOrEqual(0.5)
    const leaning = rocks.filter((l) => l.rest!.on)
    expect(leaning.length).toBeGreaterThanOrEqual(2)
    for (const l of leaning) {
      expect(l.rest!.tip).toBeGreaterThanOrEqual(0.5)
      // It touches a larger block that does not lean itself, and its raised side is the one toward that block.
      const hold = rocks.filter((o) => o !== l && !o.rest!.on && o.size > l.size && Math.hypot(o.x - l.x, o.y - l.y) < (o.size + l.size) / 2)
      expect(hold.length).toBeGreaterThanOrEqual(1)
      const o = hold[0]!, d = Math.hypot(o.x - l.x, o.y - l.y)
      expect(((o.x - l.x) * l.rest!.ax + (o.y - l.y) * l.rest!.ay) / d).toBeGreaterThan(0.99)
    }
  })

  it('draws the chips round the arrow as small wedges of the floor\'s plate too, none a cube', () => {
    const chips = slamNear(foot)
    for (const l of chips) {
      expect(l.rest).toBeDefined()
      expect(l.rest!.thick).toBeLessThanOrEqual(WOUND.slam.near.plate[1])
      expect(l.rest!.thick).toBeLessThanOrEqual(l.size * 0.75 + 1e-9)
      expect(l.rest!.sink).toBeLessThanOrEqual(0.25)
    }
    const big = chips.filter((l) => l.size >= 15)
    expect(big.length).toBeGreaterThanOrEqual(3)
    for (const l of big) expect(l.rest!.thick).toBeLessThanOrEqual(l.size * 0.67)
  })
})

describe('the lava\'s light on a block of cold floor comes from the nearest seam', () => {
  it('points from a place on a slab to the nearest point of that slab\'s seams, and never to the edge of the page', () => {
    SLABS.forEach((s, i) => {
      const o = s.outline
      for (let k = 0; k < o.length; k++) {
        const a = o[k]!, b = o[(k + 1) % o.length]!
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
        // A place 20 px inside this side: the side's inward normal (the outline runs clockwise on the page, y down).
        const l = Math.hypot(b.x - a.x, b.y - a.y)
        if (l < 80) continue
        const nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l
        const px = mx + nx * 20, py = my + ny * 20
        const w = seamWay(px - PAGE.w / 2, PAGE.h / 2 - py, i)
        if (w.far === Infinity) continue
        expect(Math.hypot(w.x, w.y)).toBeCloseTo(1, 6)
        // (a side on the edge of the page is no seam: from there the nearest seam may be far)
        if (s.open[k]) expect(w.far).toBeLessThanOrEqual(20 + 1e-6)
        // The point it names lies on a seam side of this slab.
        const qx = px + w.x * w.far, qy = py - w.y * w.far
        const on = o.some((c, n) => { if (!s.open[n]) return false; const d = o[(n + 1) % o.length]!; const vx = d.x - c.x, vy = d.y - c.y; const t = Math.max(0, Math.min(1, ((qx - c.x) * vx + (qy - c.y) * vy) / (vx * vx + vy * vy))); return Math.hypot(c.x + vx * t - qx, c.y + vy * t - qy) < 1e-3 })
        expect(on).toBe(true)
        if (s.open[k]) expect(w.far).toBeCloseTo(20, 3)
      }
    })
  })

  it('falls off with the distance and is none past its reach', () => {
    expect(seamLight(0)).toBe(1)
    let last = 1
    for (let d = 10; d <= SEAM.far; d += 10) { const v = seamLight(d); expect(v).toBeLessThan(last); last = v }
    expect(seamLight(SEAM.reach)).toBeLessThan(0.5)
    expect(seamLight(SEAM.far)).toBe(0)
    expect(seamLight(SEAM.far + 50)).toBe(0)
    expect(seamWay(0, 0, 99).far).toBe(Infinity)
  })

  it('gives the blocks near a seam its light and the far ones next to none', () => {
    const lit = heaveRocks(foot).map((l) => seamLight(seamWay(l.x, l.y, l.slab).far))
    expect(Math.max(...lit)).toBeGreaterThan(0.5)
    expect(Math.min(...lit)).toBeLessThan(0.2)
  })
})
