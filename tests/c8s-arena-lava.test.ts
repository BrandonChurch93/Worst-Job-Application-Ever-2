// The lava of the film's boss arena: its curves by film frame, read from the cue table, and that nothing of it exists outside a film frame.
import { describe, expect, it } from 'vitest'
import { CUE, SCENE } from '../src/boss/film/cues'
import { LAVA, geyserUp, geysers, headOf, lavaAt, makeLava } from '../src/arena/lava'

describe('the lava in the seams, by film frame', () => {
  it('is off before the slam cracks the slabs and after the scene, and rises cue by cue', () => {
    expect(lavaAt(SCENE.first).on).toBe(false)
    // Round one: the seams only glow, there is no lava before the slam has cracked the slabs.
    expect(lavaAt(CUE.FORMED).on).toBe(false)
    expect(lavaAt(CUE.SLAM).glow).toBe(1)
    expect(lavaAt(CUE.SLAM).lava).toBe(0)
    expect(lavaAt(CUE.SLAM).fill).toBe(0)
    expect(lavaAt(CUE.HIT2).fill).toBeCloseTo(0.2, 6)
    expect(lavaAt(CUE.ROUND2).fill).toBeCloseTo(0.5, 6)
    expect(lavaAt(CUE.STAGE2).fill).toBe(1)
    expect(lavaAt(CUE.STAGE2).spill).toBe(0)
    expect(lavaAt(CUE.VOLLEY).spill).toBeGreaterThan(0.6)
    expect(lavaAt(SCENE.last + 1).on).toBe(false)
  })
  it('never sinks and never draws back: the fill and the spill only grow to the end of the scene', () => {
    let fill = 0, spill = 0, cool = 0
    for (let f = SCENE.first; f <= SCENE.last; f++) {
      const s = lavaAt(f)
      if (!s.on) continue
      expect(s.fill).toBeGreaterThanOrEqual(fill)
      expect(s.spill).toBeGreaterThanOrEqual(spill - 1e-9)
      expect(s.cool).toBeGreaterThanOrEqual(cool)
      fill = s.fill; spill = s.spill; cool = s.cool
    }
    expect(fill).toBe(1)
    expect(spill).toBeCloseTo(1, 6)
    expect(cool).toBeCloseTo(LAVA.coolAtEnd, 6)
  })
  it('stands at the brim under the finishing beam and cools only in the walk', () => {
    expect(lavaAt(CUE.FIRE).fill).toBe(1)
    expect(lavaAt(CUE.FIRE).cool).toBe(0)
    expect(lavaAt(CUE.WALK).cool).toBe(0)
    expect(lavaAt(CUE.PRESS).cool).toBeGreaterThan(0.4)
    expect(lavaAt(SCENE.last).cool).toBeLessThan(0.7)
    expect(lavaAt(CUE.PRESS).spill).toBeCloseTo(1, 6)
  })
})

describe('the geysers', () => {
  const list = geysers()
  it('break out inside the scene, on the page, from the second stage on', () => {
    expect(list.length).toBeGreaterThanOrEqual(10)
    for (const g of list) {
      expect(g.frame).toBeGreaterThanOrEqual(CUE.STAGE2)
      expect(g.frame).toBeLessThan(CUE.FIRE)
      expect(g.x).toBeGreaterThan(0)
      expect(g.x).toBeLessThan(1920)
      expect(g.y).toBeGreaterThan(0)
      expect(g.y).toBeLessThan(1080)
    }
  })
  it('stand at nothing before their frame, at full height while they jet, and stay as a low fountain to the end of the scene', () => {
    for (const g of list) {
      expect(geyserUp(g, g.frame - 1)).toBe(0)
      expect(geyserUp(g, g.frame + 0.5 * g.jet * SCENE.fps)).toBeGreaterThan(0.9)
      const end = geyserUp(g, SCENE.last)
      expect(end).toBeGreaterThan(0.08)
      expect(end).toBeLessThan(0.3)
    }
  })
})

describe('where the jets lean as the picture from above shows them', () => {
  it('never across the health bar', () => {
    const b = LAVA.bar
    for (const g of geysers()) {
      const h = headOf(g)
      for (let k = 0; k <= 20; k++) {
        const x = g.x + (h.x - g.x) * (k / 20), y = g.y + (h.y - g.y) * (k / 20)
        expect(x > b.x0 - g.width * 2 && x < b.x1 + g.width * 2 && y > b.y0 && y < b.y1, `the jet at (${Math.round(g.x)}, ${Math.round(g.y)})`).toBe(false)
      }
    }
  })
})

// STATED by the camera helper (page px, as its script stood on Nov 30): where the arrow is from each cue on. To be read
// off its arrowAt(frame) once that is on this branch.
const ARROW: readonly (readonly [number, number, number])[] = [
  [CUE.ROUND2, 562, 500], [CUE.SPEAR, 470, 500], [CUE.ROCKETS, 1400, 450], [CUE.HIT3, 440, 660], [CUE.BEAMS3, 1400, 500], [CUE.FALL, 1340, 240]
]
const arrowAt = (frame: number): { x: number; y: number } => {
  let p = ARROW[0]!
  for (const a of ARROW) if (frame >= a[0]) p = a
  return { x: p[1], y: p[2] }
}
const nearest = (g: { x: number; y: number }, h: { x: number; y: number }, x: number, y: number): number => {
  let d = Infinity
  for (let k = 0; k <= 40; k++) d = Math.min(d, Math.hypot(g.x + (h.x - g.x) * (k / 40) - x, g.y + (h.y - g.y) * (k / 40) - y))
  return d
}

describe('where the jets burst', () => {
  it('never on the arrow, never across the middle of the floor where the boss and the word Submit are, never on the slot', () => {
    for (const g of geysers()) {
      const h = headOf(g), a = arrowAt(g.frame), name = `the jet at (${Math.round(g.x)}, ${Math.round(g.y)})`
      expect(nearest(g, h, a.x, a.y), `${name} and the arrow`).toBeGreaterThan(110)
      expect(nearest(g, h, 960, 540), `${name} and the middle`).toBeGreaterThan(240)
      expect(nearest(g, h, 960, 960), `${name} and the slot`).toBeGreaterThan(200)
    }
  })
  it('one of them bursts where the arrow lay a moment before', () => {
    const was = { x: ARROW[3]![1], y: ARROW[3]![2] }
    expect(geysers().some((g) => g.frame >= CUE.BEAMS3 && g.frame < CUE.VOLLEY && Math.hypot(g.x - was.x, g.y - was.y) < 60)).toBe(true)
  })
})

describe('outside a frame of the real film', () => {
  it('shows nothing: posed with no film frame the lava stays out of the picture', () => {
    const lava = makeLava(7)
    expect(lava.object.visible).toBe(false)
    const lit: unknown[] = []
    lava.pose((e) => lit.push(e))
    expect(lava.object.visible).toBe(false)
    expect(lit.length).toBe(0)
    lava.dispose()
  })
})
