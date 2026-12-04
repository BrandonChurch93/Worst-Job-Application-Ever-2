import { describe, expect, it } from 'vitest'
import { BEATING, BEATING_AT, BEATING_PLACE, BLOW1, KNOCKDOWN, ROCKETS, heroBeating, wearBeating } from '../src/cursor/fight/beating'
import { heroEntrance } from '../src/cursor/fight/entrance'
import { PLACES } from '../src/cursor/fight/places'
import { HERO, beat, keyAt, plainPose } from '../src/cursor/fight/plain'
import { POSES, STAND, toPage } from '../src/cursor/stand/rig'
import { GRID } from '../src/scenes/fight/clock/table'

const FRAMES = GRID.beatSeconds * GRID.fps
const STEP = 1 / FRAMES
const T = BEATING_AT
const SPOT = BEATING_PLACE
const at = (b: number): [number, number, number] => heroBeating(b).at
const gone = (a: number, b: number): number => Math.hypot(at(b)[0] - at(a)[0], at(b)[1] - at(a)[1], at(b)[2] - at(a)[2])
const pace = (b: number): number => gone(b, b + STEP)
const shot = (b: number, n = 0): number => (Math.round(b * FRAMES) + n) / FRAMES
const tip = (b: number): { x: number; y: number; z: number } => {
  const p = plainPose(keyAt(BEATING, b)), hip = POSES.lying.hip
  const dx = STAND.tip[0] - hip[0], dy = STAND.tip[1] - hip[1], c = Math.cos(p.lean), n = Math.sin(p.lean)
  return toPage(p, hip[0] + dx * c - dy * n, hip[1] + dx * n + dy * c, 0)
}

const TALL = Math.hypot(HERO.scale * (STAND.tip[0] - POSES.lying.hip[0]), HERO.scale * (STAND.tip[1] - POSES.lying.hip[1]))
const crown = (b: number): number => at(b)[2] + TALL * Math.sin((keyAt(BEATING, b).up * Math.PI) / 2)
const across = (b: number, x: number, y: number): number => Math.hypot(at(b)[0] - x, at(b)[1] - y)

describe('his plain-arrow keys for the longer fight: the first two knocks and the last of its five', () => {
  it('keys run forward and the named moments are in order', () => {
    for (let i = 1; i < BEATING.length; i++) expect(BEATING[i]!.b).toBeGreaterThan(BEATING[i - 1]!.b)
    const order = [T.click, T.flung, T.under, T.struck, T.rises, T.stops, T.one, T.two, T.three, T.stirs, T.lifts, T.beam, T.falls, T.batted, T.glass, T.lands]
    for (let i = 1; i < order.length; i++) expect(order[i]!).toBeGreaterThan(order[i - 1]!)
    expect(BLOW1[BLOW1.length - 1]!.b).toBe(T.rises)
    expect(ROCKETS[ROCKETS.length - 1]!.b).toBe(T.beam)
    expect(KNOCKDOWN[0]!.b).toBe(T.falls)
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
    for (const b of [T.click, T.flung, T.struck, T.one, T.two, T.three, T.beam, T.batted, T.lands]) expect(Number.isInteger(b * 2)).toBe(true)
    expect([T.click, T.flung, T.struck]).toEqual([beat(9, 2.5), beat(9, 3), beat(10, 2.5)])
  })

  it('his marks grow by one step, only in the picture after a contact: none, then one, two, three', () => {
    const hit = shot(T.struck), third = shot(T.three), ray = shot(T.beam)
    expect([wearBeating(beat(9, 1)), wearBeating(hit)]).toEqual([0, 0])
    expect([wearBeating(hit + STEP), wearBeating(third)]).toEqual([1, 1])
    expect([wearBeating(third + STEP), wearBeating(ray)]).toEqual([2, 2])
    expect([wearBeating(ray + STEP), wearBeating(T.lands), wearBeating(T.lands + 8)]).toEqual([3, 3, 3])
    let last = 0
    for (let b = beat(9, 1); b <= T.lands; b += STEP) {
      const w = wearBeating(b)
      expect(w).toBeGreaterThanOrEqual(last)
      last = w
      expect(heroBeating(b).state.pose.wear ?? 0).toBe(w)
    }
  })

  it('first knock: he is lowest over the button exactly at the press, and still for a moment after it', () => {
    const low = at(T.click)[2]
    for (let b = beat(9, 2); b <= T.flung; b += STEP) expect(at(b)[2]).toBeGreaterThanOrEqual(low - 1e-9)
    expect(at(T.click - 0.12)[2] - low).toBeGreaterThan(8)
    expect(gone(T.click + 0.18, T.flung)).toBe(0)
    expect(T.flung - T.click).toBe(0.5)
  })

  it('first knock: thrown up and over, he keeps well clear of the spot until he is low, then slips in beneath and stops dead with one and a half beats to wait', () => {
    expect(T.struck - T.under).toBe(1.5)
    let top = 0, low = 0
    for (let b = T.flung; b <= T.under; b += STEP) {
      top = Math.max(top, at(b)[2])
      if (across(b, SPOT.slam.x, SPOT.slam.y) < 100) {
        if (low === 0) low = b
        expect(crown(b)).toBeLessThan(80)
      }
    }
    expect(top - at(T.flung)[2]).toBeGreaterThan(120)
    expect(T.under - low).toBeLessThan(0.3)
    expect(pace(T.under - 2 * STEP)).toBeGreaterThan(8)
    for (let b = T.under; b <= shot(T.struck); b += STEP) {
      expect(gone(T.under, b)).toBeLessThan(1e-6)
      expect(crown(b)).toBeLessThan(SPOT.slam.h + 4)
      expect(tip(b).z).toBeLessThanOrEqual(SPOT.slam.h + 1e-6)
    }
  })

  it('first knock: stopped there he only turns, his tip climbing to the spot and never dipping, and is done turning with most of a beat to spare', () => {
    let last = tip(T.under).z
    expect(SPOT.slam.h - last).toBeGreaterThan(40)
    for (let b = T.under + STEP; b <= shot(T.struck); b += STEP) {
      expect(tip(b).z).toBeGreaterThanOrEqual(last - 1e-6)
      last = tip(b).z
    }
    expect(heroBeating(T.under + 0.7).state).toEqual(heroBeating(shot(T.struck)).state)
  })

  it('first knock: in the picture of the hit his tip is on the spot; one picture on he lies flat beneath it, having gone straight down', () => {
    const hit = shot(T.struck), a = tip(hit)
    expect(Math.hypot(a.x - SPOT.slam.x, a.y - SPOT.slam.y, a.z - SPOT.slam.h)).toBeLessThan(0.01)
    expect(gone(hit - STEP, hit)).toBeLessThan(0.05)
    const k = keyAt(BEATING, hit + STEP)
    expect([k.h, k.up]).toEqual([HERO.flat, 0])
    expect(across(hit + STEP, at(hit)[0], at(hit)[1])).toBeLessThan(0.001)
    expect(gone(hit, hit + STEP)).toBeGreaterThan(25)
  })

  it('first knock: once down he lies wholly still for a beat or more', () => {
    const down = shot(T.struck, 1)
    expect(T.rises - down).toBeGreaterThanOrEqual(1)
    const a = heroBeating(down)
    for (let b = down; b <= T.rises; b += STEP) expect(heroBeating(b).state).toEqual(a.state)
  })

  it('second knock: he tips up off the floor, rocks his way to the first hole, looks about, and is at the peak of a small hop, at rest, in the picture of the first touch', () => {
    expect(keyAt(BEATING, T.rises + 0.45).up).toBe(1)
    const turns: number[] = []
    for (let b = T.rises + 0.45; b < T.stops; b += STEP) {
      const d = keyAt(BEATING, b + STEP).point - keyAt(BEATING, b).point
      if (Math.abs(d) > 0.01 && (turns.length === 0 || Math.sign(d) !== Math.sign(turns[turns.length - 1]!))) turns.push(d)
      expect(pace(b)).toBeLessThan(14)
    }
    expect(turns.length).toBeGreaterThanOrEqual(3)
    expect(across(T.stops, SPOT.craters[0].x, SPOT.craters[0].y)).toBeLessThan(1e-6)
    const hit = shot(T.one)
    expect(across(hit, SPOT.craters[0].x, SPOT.craters[0].y)).toBeLessThan(1e-6)
    expect(gone(hit - STEP, hit)).toBeLessThan(0.05)
    expect(at(hit)[2]).toBeGreaterThan(40)
    const k = keyAt(BEATING, hit + STEP)
    expect([k.h, k.up]).toEqual([HERO.flat, 0])
    expect(gone(hit, hit + STEP)).toBeGreaterThan(40)
  })

  it('second knock: the next touch finds him flat and still and sends him spinning along the floor, the longest step first, to stand up swaying at the second hole', () => {
    const hit = shot(T.two)
    expect(gone(hit - 3 * STEP, hit)).toBe(0)
    const way = Math.hypot(SPOT.craters[1].x - SPOT.craters[0].x, SPOT.craters[1].y - SPOT.craters[0].y)
    const step = (n: number): number => across(hit + n * STEP, at(hit + (n - 1) * STEP)[0], at(hit + (n - 1) * STEP)[1])
    expect(step(1)).toBeGreaterThan(way / 6)
    for (let n = 2; n <= 9; n++) expect(step(n)).toBeLessThan(step(n - 1))
    for (let n = 1; n <= 5; n++) expect(keyAt(BEATING, hit + n * STEP).up).toBeLessThan(0.02)
    const turned = keyAt(BEATING, hit + 9 * STEP).point - keyAt(BEATING, hit).point
    expect(turned).toBeGreaterThan(300)
    const last = shot(T.three)
    expect(across(last, SPOT.craters[1].x, SPOT.craters[1].y)).toBeLessThan(1e-6)
    expect(keyAt(BEATING, last).up).toBe(1)
    expect(gone(last - 2 * STEP, last)).toBeLessThan(0.05)
  })

  it('second knock: the last touch lays him flat where he stood; he lies motionless for more than two beats, stirs a little, then lifts only his tip and holds it', () => {
    const hit = shot(T.three), k = keyAt(BEATING, hit + STEP)
    expect([k.h, k.up]).toEqual([HERO.flat, 0])
    expect(gone(hit, hit + STEP)).toBeGreaterThan(10)
    expect(tip(hit).z - tip(hit + STEP).z).toBeGreaterThan(80)
    expect(T.stirs - (hit + STEP)).toBeGreaterThan(2)
    const a = heroBeating(hit + STEP)
    for (let b = hit + STEP; b <= T.stirs; b += STEP) expect(heroBeating(b).state).toEqual(a.state)
    expect(heroBeating(T.stirs + 0.3).state).not.toEqual(a.state)
    expect(heroBeating(T.lifts).state).toEqual(a.state)
    const lift = tip(T.lifts + 0.5).z - tip(T.lifts).z
    expect(lift).toBeGreaterThan(20)
    expect(lift).toBeLessThan(40)
    expect(gone(T.stirs, T.beam)).toBeLessThan(5)
    expect(heroBeating(T.beam).state.pose).toEqual({ ...heroBeating(T.lifts + 0.5).state.pose })
  })

  it('last knock: he comes down on one upright line at one slow pace, turning a little each picture, and is still falling at that pace in the picture of the hit', () => {
    const hit = shot(T.batted)
    for (let b = shot(T.falls, 1); b < hit - STEP / 2; b += STEP) {
      expect(at(b)[2] - at(b + STEP)[2]).toBeGreaterThan(4)
      expect(at(b)[2] - at(b + STEP)[2]).toBeLessThan(6)
      expect(across(b, at(hit)[0], at(hit)[1])).toBeLessThan(1e-6)
      const d = keyAt(BEATING, b + STEP).point - keyAt(BEATING, b).point
      expect(d).toBeGreaterThan(1)
      expect(d).toBeLessThan(4)
    }
    expect(at(T.falls)[2]).toBeGreaterThan(800)
    expect(at(hit)[2] - SPOT.swipe.h).toBeLessThan(0.2)
    expect(gone(hit, hit + STEP)).toBeGreaterThan(3 * gone(hit - STEP, hit) + 8)
    const lead = across(hit, SPOT.swipe.x, SPOT.swipe.y)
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
