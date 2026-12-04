import { describe, expect, it } from 'vitest'
import { BEATING, BEATING_AT, BLOW1, KNOCKDOWN, heroBeating } from '../src/cursor/fight/beating'
import { heroEntrance } from '../src/cursor/fight/entrance'
import { PLACES } from '../src/cursor/fight/places'
import { HERO, beat, keyAt } from '../src/cursor/fight/plain'

const STEP = 1 / 28.57494
const T = BEATING_AT
const at = (b: number): [number, number, number] => heroBeating(b).at
const gone = (a: number, b: number): number => Math.hypot(at(b)[0] - at(a)[0], at(b)[1] - at(a)[1], at(b)[2] - at(a)[2])
const pace = (b: number): number => gone(b, b + STEP)

describe('his plain-arrow keys for the longer fight, the first and the last of its five knocks', () => {
  it('keys run forward and every named moment is a key', () => {
    for (let i = 1; i < BEATING.length; i++) expect(BEATING[i]!.b).toBeGreaterThan(BEATING[i - 1]!.b)
    for (const b of [T.click, T.flung, T.held, T.struck, T.down, T.flat]) expect(BLOW1.some((k) => k.b === b)).toBe(true)
    for (const b of [T.high, T.sinks, T.batted, T.glass, T.lands]) expect(KNOCKDOWN.some((k) => Math.abs(k.b - b) < 1e-9)).toBe(true)
  })

  it('is a plain function of the beat and starts as the way in ends', () => {
    const a = heroBeating(21.3)
    heroBeating(60)
    expect(heroBeating(21.3)).toEqual(a)
    expect(heroBeating(beat(9, 1))).toEqual(heroEntrance(beat(9, 1)))
  })

  it('he is the arrow alone at his one size on every frame: no legs, no arms, never under the floor', () => {
    for (let b = beat(9, 1); b <= T.lands; b += STEP) {
      const s = heroBeating(b)
      expect(s.state.pose.legs).toBe(0)
      expect(s.state.pose.arms).toBe(0)
      expect(s.state.pose.scale).toBe(HERO.scale)
      expect(s.state.pose.stretch).toBe(1)
      expect(s.at[2]).toBeGreaterThanOrEqual(HERO.flat - 1e-9)
    }
  })

  it('first knock: he is lowest over the button exactly at the press, and still for a moment after it', () => {
    const low = at(T.click)[2]
    for (let b = beat(9, 2); b <= T.flung; b += STEP) expect(at(b)[2]).toBeGreaterThanOrEqual(low - 1e-9)
    expect(at(T.click - 0.12)[2] - low).toBeGreaterThan(8)
    expect(gone(T.click + 0.18, T.flung)).toBe(0)
  })

  it('first knock: thrown up, he stays near one spot for more than a beat and a half before he is hit', () => {
    expect(T.struck - T.held).toBeGreaterThan(1.5)
    expect(at(T.held)[2] - at(T.flung)[2]).toBeGreaterThan(150)
    for (let b = T.held; b <= T.struck - STEP; b += STEP) {
      expect(gone(T.held, b)).toBeLessThan(20)
      expect(pace(b)).toBeLessThan(1.5)
    }
    expect(gone(T.held, T.struck)).toBeLessThan(20)
  })

  it('first knock: the hit and the landing fall on half beats, he leaves the hit many times faster than he hung, turns twice on the way and is down within half a beat', () => {
    for (const b of [T.click, T.struck, T.down]) expect(Number.isInteger(b * 2)).toBe(true)
    expect(pace(T.struck)).toBeGreaterThan(20 * pace(T.struck - 2 * STEP))
    expect(pace(T.struck)).toBeGreaterThan(25)
    expect(at(T.struck + STEP)[0]).toBeLessThan(at(T.struck)[0])
    expect(at(T.struck + STEP)[2]).toBeLessThan(at(T.struck)[2])
    expect(keyAt(BEATING, T.down).point - keyAt(BEATING, T.struck).point).toBeGreaterThan(720)
    expect(T.down - T.struck).toBeLessThanOrEqual(0.5)
    expect(at(T.down)[2]).toBe(HERO.flat)
    expect(keyAt(BEATING, T.down).up).toBe(0)
  })

  it('first knock: once down he lies wholly still for a beat or more', () => {
    expect(T.flat - T.down).toBeGreaterThanOrEqual(1)
    const a = heroBeating(T.down)
    for (let b = T.down; b <= T.flat; b += STEP) expect(heroBeating(b).state).toEqual(a.state)
  })

  it('last knock: from the top he only sinks, at one slow pace, moving left, and has all but stopped where the limb meets him', () => {
    let last = at(T.sinks)[2]
    for (let b = T.sinks + STEP; b <= T.batted; b += STEP) {
      const h = at(b)[2]
      expect(h).toBeLessThanOrEqual(last + 1e-9)
      last = h
      expect(pace(b - STEP)).toBeLessThan(3.5)
    }
    expect(pace(T.sinks + 2)).toBeGreaterThan(1.5)
    expect(pace(T.batted - 2 * STEP)).toBeLessThan(0.2)
    expect(at(T.batted)).toEqual([PLACES.bat[0], PLACES.bat[1], PLACES.bat[2]])
    expect(at(T.sinks)[0]).toBeGreaterThan(at(T.batted)[0] + 250)
  })

  it('either knock: wherever in the half frame before the hit a picture falls, he is on the spot in it and moves over three times as far by the next as he did since the last; the last one sends him up and to the left', () => {
    for (const b of [T.batted, T.lands]) expect(Number.isInteger(b * 2)).toBe(true)
    for (const blow of [T.struck, T.batted]) for (const early of [0, 0.15, 0.3, 0.45]) {
      const f = blow - early * STEP
      expect(gone(f, f + STEP)).toBeGreaterThan(3 * gone(f - STEP, f))
      expect(gone(blow, f)).toBeLessThan(1)
    }
    expect(at(T.batted + STEP)[0]).toBeLessThan(at(T.batted)[0])
    expect(at(T.batted + STEP)[2]).toBeGreaterThan(at(T.batted)[2])
    expect(T.lands - T.batted).toBeGreaterThanOrEqual(2)
  })

  it('last knock: one arc at one sideways pace, with well under one turn; his middle is on the left pane a few frames, over three and under six, ahead of the landing', () => {
    let top = false
    const side = at(T.batted)[0] - at(T.batted + STEP)[0]
    expect(side).toBeGreaterThan(0)
    for (let b = T.batted + STEP; b <= T.lands; b += STEP) {
      expect(at(b - STEP)[0] - at(b)[0]).toBeCloseTo(side, 6)
      if (at(b)[2] < at(b - STEP)[2]) top = true
      else expect(top).toBe(false)
    }
    expect(top).toBe(true)
    const turn = keyAt(BEATING, T.lands).point - keyAt(BEATING, T.batted).point
    expect(turn).toBeGreaterThan(180)
    expect(turn).toBeLessThan(360)
    expect(at(T.glass)[0]).toBeCloseTo(PLACES.pane[0], 9)
    expect((T.lands - T.glass) / STEP).toBeGreaterThan(3)
    expect((T.lands - T.glass) / STEP).toBeLessThan(6)
    expect(at(T.glass)[2]).toBeGreaterThan(at(T.lands)[2])
    expect(at(T.glass)[2]).toBeLessThan(at(T.batted)[2])
  })

  it('last knock: he comes down hard on one spot, flat with his tip turned rightward, and rests', () => {
    const k = keyAt(BEATING, T.lands)
    expect([k.x, k.y, k.h, k.up]).toEqual([330, 522, HERO.flat, 0])
    expect(k.point % 360).toBe(0)
    const drop = at(T.lands - STEP)[2] - at(T.lands)[2]
    expect(drop).toBeGreaterThan(10)
    expect(drop).toBeLessThan(13)
    expect(heroBeating(T.lands + 3)).toEqual({ ...heroBeating(T.lands) })
  })
})
