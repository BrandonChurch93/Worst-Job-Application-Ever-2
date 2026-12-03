import { describe, expect, it, vi } from 'vitest'
await vi.hoisted(async () => {
  vi.doMock('../src/film-order.json', async () => {
    const real = (await vi.importActual<{ default: typeof import('../src/film-order.json') }>('../src/film-order.json')).default
    return { default: { ...real, pinballTempo: { on: true } } }
  })
  vi.resetModules()
  await import('./setup')
})
import raw from '../config/showcase.json'
import { stepHz } from '../src/config'
import { filmOf, sceneOf } from '../src/pages/step3/clock'
import { builtAt, early, heldAt, rateAt, sceneSlow, slowBy, slowShots, TEMPO } from '../src/pages/step3/tempo'

const frame = Math.round(stepHz / raw.film.fps)
const steps = (seconds: number): number => Math.round(seconds * stepHz)
const [from, to, rate] = TEMPO.slows[0]!

describe("the film's slow run down the spiral, turned on", () => {
  it('adds the seconds its stretch takes longer at its rate, in whole film frames', () => {
    expect(slowBy).toBeCloseTo((to! - from!) * (1 / rate! - 1), 9)
    expect(steps(slowBy) % frame).toBe(0)
    expect(rateAt(from!)).toBe(rate)
    expect(rateAt(to!)).toBe(1)
    expect(rateAt(from! - 1 / stepHz)).toBe(1)
  })

  it('holds that many steps and no other, all inside the stretch, and the scene never steps back', () => {
    let held = 0
    for (let j = 1; j <= TEMPO.most * stepHz; j++) {
      const by = steps(sceneSlow(j / stepHz)) - steps(sceneSlow((j - 1) / stepHz))
      expect(by).toBeGreaterThanOrEqual(0)
      if (heldAt(j / stepHz)) {
        held++
        expect(by).toBe(0)
        expect(sceneSlow(j / stepHz)).toBeGreaterThanOrEqual(from! - 0.5 / stepHz)
        expect(sceneSlow(j / stepHz)).toBeLessThan(to!)
      }
    }
    expect(held).toBe(steps(slowBy))
  })

  it('is the clock as built before the stretch, to the last digit, and that clock, later by the added seconds, after it', () => {
    const start = steps(filmOf(from!))
    for (let j = 0; j < start; j += 5) {
      expect(early(j / stepHz)).toBe(true)
      expect(sceneSlow(j / stepHz)).toBe(sceneOf(j / stepHz))
      expect(builtAt(j / stepHz)).toBe(j / stepHz)
    }
    expect(early(start / stepHz)).toBe(true)
    expect(early((start + frame) / stepHz)).toBe(false)
    for (let j = steps(filmOf(to!) + slowBy); j <= TEMPO.most * stepHz; j += 5) {
      expect(sceneSlow(j / stepHz)).toBe(sceneOf((j - steps(slowBy)) / stepHz))
      expect(builtAt(j / stepHz)).toBe((j - steps(slowBy)) / stepHz)
    }
  })

  it("puts every cut of the slowed run on a film frame's first step", () => {
    expect(slowShots()).toEqual(TEMPO.shots.map((k) => [k[0], k[1], 0]))
    for (const k of TEMPO.shots) {
      let j = 0
      while (sceneSlow(j / stepHz) < k[0]) j++
      expect(j % frame).toBe(0)
      expect(sceneSlow(j / stepHz) - k[0]).toBeLessThan(1 / stepHz)
    }
  })
})
