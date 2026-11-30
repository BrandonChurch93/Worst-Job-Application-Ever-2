// The lava of the film's boss arena: its curves by film frame, read from the cue table, and that nothing of it exists outside a film frame.
import { describe, expect, it } from 'vitest'
import { CUE, SCENE } from '../src/boss/film/cues'
import { LAVA, geyserUp, geysers, lavaAt, makeLava } from '../src/arena/lava'

describe('the lava in the seams, by film frame', () => {
  it('is off before the scene has it and after the scene', () => {
    expect(lavaAt(SCENE.first).on).toBe(false)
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
    expect(cool).toBeCloseTo(LAVA.crustAtEnd, 6)
  })
  it('stands at the brim under the finishing beam and cools only in the walk', () => {
    expect(lavaAt(CUE.FIRE).fill).toBe(1)
    expect(lavaAt(CUE.FIRE).cool).toBe(0)
    expect(lavaAt(CUE.WALK).cool).toBe(0)
    expect(lavaAt(CUE.PRESS).cool).toBeGreaterThan(0.5)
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
