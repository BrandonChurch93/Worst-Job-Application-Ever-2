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

describe('the plain arrow in the longer fight, the first and the last of its five knocks', () => {
  it('keys run forward and every named moment is a key', () => {
    for (let i = 1; i < BEATING.length; i++) expect(BEATING[i]!.b).toBeGreaterThan(BEATING[i - 1]!.b)
    for (const b of [T.click, T.flung, T.held, T.struck, T.down, T.flat]) expect(BLOW1.some((k) => k.b === b)).toBe(true)
    for (const b of [T.high, T.sinks, T.batted, T.glass]) expect(KNOCKDOWN.some((k) => Math.abs(k.b - b) < 1e-9)).toBe(true)
  })

  it('is a plain function of the beat and starts as the way in ends', () => {
    const a = heroBeating(21.3)
    heroBeating(60)
    expect(heroBeating(21.3)).toEqual(a)
    expect(heroBeating(beat(9, 1))).toEqual(heroEntrance(beat(9, 1)))
  })

  it('he is the arrow alone at his one size on every frame: no legs, no arms, never under the floor', () => {
    for (let b = beat(9, 1); b <= T.glass; b += STEP) {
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

  it('first knock: the hit falls on a whole beat, he leaves it many times faster than he hung, turns twice on the way and is down within half a beat', () => {
    expect(Number.isInteger(T.struck)).toBe(true)
    expect(pace(T.struck)).toBeGreaterThan(20 * pace(T.struck - 2 * STEP))
    expect(pace(T.struck)).toBeGreaterThan(25)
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

  it('last knock: from the top he only sinks, slowly and ever faster, moving left to where the limb meets him', () => {
    let last = at(T.sinks)[2], was = 0
    for (let b = T.sinks + STEP; b <= T.batted; b += STEP) {
      const h = at(b)[2]
      expect(h).toBeLessThanOrEqual(last + 1e-9)
      last = h
      expect(pace(b - STEP)).toBeLessThan(5)
    }
    for (let b = T.sinks + 0.5; b <= T.batted - 0.5; b += 0.5) {
      const drop = at(b)[2] - at(b + 0.5)[2]
      expect(drop).toBeGreaterThan(was)
      was = drop
    }
    expect(at(T.batted)).toEqual([PLACES.bat[0], PLACES.bat[1], PLACES.bat[2]])
    expect(at(T.sinks)[0]).toBeGreaterThan(at(T.batted)[0] + 250)
  })

  it('last knock: the hit sits on a half beat; after it he crosses to the left pane at an even pace, turning well under one turn, and is on its line exactly when the flight ends', () => {
    expect(Number.isInteger(T.batted * 2)).toBe(true)
    expect(pace(T.batted + STEP)).toBeGreaterThan(1.5 * pace(T.batted - 2 * STEP))
    const first = pace(T.batted + STEP)
    for (let b = T.batted + STEP; b < T.glass - STEP; b += STEP) {
      expect(pace(b)).toBeGreaterThan(0.8 * first)
      expect(pace(b)).toBeLessThan(1.25 * first)
    }
    const turn = keyAt(BEATING, T.glass).point - keyAt(BEATING, T.batted).point
    expect(turn).toBeGreaterThan(180)
    expect(turn).toBeLessThan(360)
    expect(at(T.glass)[0]).toBe(PLACES.pane[0])
    expect(T.glass - T.batted).toBeGreaterThanOrEqual(2)
  })
})
