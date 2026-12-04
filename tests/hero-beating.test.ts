import { describe, expect, it } from 'vitest'
import { BEATING, BEATING_AT, BEATING_PLACE, BLOW1, KNOCKDOWN, heroBeating } from '../src/cursor/fight/beating'
import { heroEntrance } from '../src/cursor/fight/entrance'
import { PLACES } from '../src/cursor/fight/places'
import { HERO, beat, keyAt, plainPose } from '../src/cursor/fight/plain'
import { STAND, toPage } from '../src/cursor/stand/rig'
import { GRID } from '../src/scenes/fight/clock/table'

const FRAMES = GRID.beatSeconds * GRID.fps
const STEP = 1 / FRAMES
const T = BEATING_AT
const SPOT = BEATING_PLACE
const at = (b: number): [number, number, number] => heroBeating(b).at
const gone = (a: number, b: number): number => Math.hypot(at(b)[0] - at(a)[0], at(b)[1] - at(a)[1], at(b)[2] - at(a)[2])
const pace = (b: number): number => gone(b, b + STEP)
const shot = (b: number, n = 0): number => (Math.round(b * FRAMES) + n) / FRAMES
const tip = (b: number): { x: number; y: number; z: number } => toPage(plainPose(keyAt(BEATING, b)), STAND.tip[0], STAND.tip[1], 0)

describe('his plain-arrow keys for the longer fight, the first and the last of its five knocks', () => {
  it('keys run forward and the named moments are in order', () => {
    for (let i = 1; i < BEATING.length; i++) expect(BEATING[i]!.b).toBeGreaterThan(BEATING[i - 1]!.b)
    const order = [T.click, T.flung, T.held, T.struck, T.flat, T.high, T.sinks, T.batted, T.glass, T.lands]
    for (let i = 1; i < order.length; i++) expect(order[i]!).toBeGreaterThan(order[i - 1]!)
    expect(BLOW1[BLOW1.length - 1]!.b).toBe(T.flat)
    expect(KNOCKDOWN[0]!.b).toBe(T.high)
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

  it('every hit and landing is named on a half beat of the bar', () => {
    for (const b of [T.click, T.struck, T.batted, T.lands]) expect(Number.isInteger(b * 2)).toBe(true)
  })

  it('first knock: he is lowest over the button exactly at the press, and still for a moment after it', () => {
    const low = at(T.click)[2]
    for (let b = beat(9, 2); b <= T.flung; b += STEP) expect(at(b)[2]).toBeGreaterThanOrEqual(low - 1e-9)
    expect(at(T.click - 0.12)[2] - low).toBeGreaterThan(8)
    expect(gone(T.click + 0.18, T.flung)).toBe(0)
  })

  it('first knock: thrown up and over, he comes to wait low, his tip never above where the foot will meet it, for more than a beat and a half', () => {
    expect(T.struck - T.held).toBeGreaterThan(1.5)
    let top = 0
    for (let b = T.flung; b <= T.held; b += STEP) top = Math.max(top, at(b)[2])
    expect(top - at(T.flung)[2]).toBeGreaterThan(80)
    for (let b = T.held; b <= shot(T.struck); b += STEP) {
      expect(tip(b).z).toBeLessThanOrEqual(SPOT.slam.h + 1e-6)
      expect(gone(T.held, b)).toBeLessThan(6)
      expect(pace(b - STEP)).toBeLessThan(1)
    }
  })

  it('first knock: in the picture of the hit his tip is on the spot; one picture on he lies flat beneath it, having gone straight down', () => {
    const hit = shot(T.struck), a = tip(hit)
    expect(Math.hypot(a.x - SPOT.slam.x, a.y - SPOT.slam.y, a.z - SPOT.slam.h)).toBeLessThan(0.01)
    expect(gone(hit - STEP, hit)).toBeLessThan(0.05)
    const k = keyAt(BEATING, hit + STEP)
    expect([k.h, k.up]).toEqual([HERO.flat, 0])
    expect(Math.hypot(at(hit + STEP)[0] - at(hit)[0], at(hit + STEP)[1] - at(hit)[1])).toBeLessThan(0.001)
    expect(gone(hit, hit + STEP)).toBeGreaterThan(25)
  })

  it('first knock: once down he lies wholly still for a beat or more', () => {
    const down = shot(T.struck, 1)
    expect(T.flat - down).toBeGreaterThanOrEqual(1)
    const a = heroBeating(down)
    for (let b = down; b <= T.flat; b += STEP) expect(heroBeating(b).state).toEqual(a.state)
  })

  it('last knock: from the top he only sinks, at one slow pace, and has stopped where the limb meets him', () => {
    let last = at(T.sinks)[2]
    for (let b = T.sinks + STEP; b <= shot(T.batted); b += STEP) {
      const h = at(b)[2]
      expect(h).toBeLessThanOrEqual(last + 1e-9)
      last = h
      expect(pace(b - STEP)).toBeLessThan(3.5)
    }
    expect(pace(T.sinks + 2)).toBeGreaterThan(1.5)
    expect(at(T.sinks)[2] - at(T.batted)[2]).toBeGreaterThan(300)
    const hit = shot(T.batted)
    expect(gone(hit - STEP, hit)).toBeLessThan(0.05)
    expect(at(hit)[2]).toBeCloseTo(SPOT.swipe.h, 6)
    const lead = Math.hypot(at(hit)[0] - SPOT.swipe.x, at(hit)[1] - SPOT.swipe.y)
    expect(lead).toBeGreaterThan(10)
    expect(lead).toBeLessThan(30)
    expect(at(hit)[0]).toBeLessThan(SPOT.swipe.x)
  })

  it('last knock: his first picture after the hit is his longest step, over two dozen across the floor; the steps shorten for eight pictures and then keep one pace of nine or more', () => {
    const hit = shot(T.batted)
    const flat = (n: number): number => Math.hypot(at(hit + n * STEP)[0] - at(hit + (n - 1) * STEP)[0], at(hit + n * STEP)[1] - at(hit + (n - 1) * STEP)[1])
    expect(flat(1)).toBeGreaterThan(24)
    for (let n = 2; n <= 9; n++) expect(flat(n)).toBeLessThan(flat(n - 1))
    const last = Math.round((T.lands - T.batted) * FRAMES)
    for (let n = 11; n < last; n++) {
      expect(flat(n)).toBeCloseTo(flat(10), 6)
      expect(flat(n)).toBeGreaterThanOrEqual(9)
    }
  })

  it('last knock: one arc on one straight line over the floor, with well under one turn; his middle is on the left pane a few pictures, over three and under six, ahead of the landing', () => {
    const hit = shot(T.batted), end = shot(T.lands)
    let top = false
    for (let b = hit + STEP; b <= end + 1e-9; b += STEP) {
      const p = at(b)
      expect(p[0]).toBeLessThan(at(b - STEP)[0])
      expect((p[0] - SPOT.lands.x) * (at(hit)[1] - SPOT.lands.y) - (p[1] - SPOT.lands.y) * (at(hit)[0] - SPOT.lands.x)).toBeCloseTo(0, 5)
      if (p[2] < at(b - STEP)[2]) top = true
      else expect(top).toBe(false)
    }
    expect(top).toBe(true)
    const turn = keyAt(BEATING, T.lands).point - keyAt(BEATING, T.batted).point
    expect(turn).toBeGreaterThan(180)
    expect(turn).toBeLessThan(360)
    expect(at(T.glass)[0]).toBeCloseTo(PLACES.pane[0], 6)
    expect(at(T.glass)[1]).toBeGreaterThan(PLACES.pane[1])
    expect(at(T.glass)[1]).toBeLessThan(PLACES.pane[2])
    expect((end - T.glass) * FRAMES).toBeGreaterThan(3)
    expect((end - T.glass) * FRAMES).toBeLessThan(6)
  })

  it('last knock: he comes down hard on one spot, flat with his tip turned rightward, and rests', () => {
    const end = shot(T.lands), k = keyAt(BEATING, end)
    expect([k.x, k.y, k.h, k.up]).toEqual([SPOT.lands.x, SPOT.lands.y, HERO.flat, 0])
    expect(k.point % 360).toBe(0)
    const drop = at(end - STEP)[2] - at(end)[2]
    expect(drop).toBeGreaterThan(10)
    expect(drop).toBeLessThan(13.5)
    expect(heroBeating(end + 3)).toEqual({ ...heroBeating(end) })
  })
})
