import { describe, expect, it } from 'vitest'
import { BEAM, BEATING, BEATING_AT, BEATING_PLACE, BLOW1, KNOCKDOWN, ROCKETS, SEESAW, heroBeating, wearBeating } from '../src/cursor/fight/beating'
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

describe('his plain-arrow keys for the longer fight, all five knocks', () => {
  it('keys run forward and the named moments are in order', () => {
    for (let i = 1; i < BEATING.length; i++) expect(BEATING[i]!.b).toBeGreaterThan(BEATING[i - 1]!.b)
    const order = [T.click, T.flung, T.under, T.struck, T.rises, T.stops, T.one, T.two, T.three, T.stirs, T.lifts, T.beam, T.taken, T.slap, T.gives, T.thump, T.dazed, T.goes, T.sags, T.looks, T.tossed, T.away, T.falls, T.batted, T.glass, T.lands]
    for (let i = 1; i < order.length; i++) expect(order[i]!).toBeGreaterThan(order[i - 1]!)
    expect(BLOW1[BLOW1.length - 1]!.b).toBe(T.rises)
    expect(Math.abs(ROCKETS[ROCKETS.length - 1]!.b - T.taken) * FRAMES).toBeLessThan(0.6)
    expect(BEAM[0]!.b).toBeGreaterThan(ROCKETS[ROCKETS.length - 1]!.b)
    expect(SEESAW[0]!.b).toBeGreaterThan(BEAM[BEAM.length - 1]!.b)
    expect(SEESAW[SEESAW.length - 1]!.b).toBeLessThan(T.falls)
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
    for (const b of [T.click, T.flung, T.struck, T.one, T.two, T.three, T.beam, T.slap, T.gives, T.thump, T.tossed, T.batted, T.lands]) expect(Number.isInteger(b * 2)).toBe(true)
    expect([T.beam, T.taken, T.slap]).toEqual([beat(13, 1), beat(13, 1.25), beat(13, 1.5)])
    expect([T.click, T.flung, T.struck]).toEqual([beat(9, 2.5), beat(9, 3), beat(10, 2.5)])
  })

  it('his marks grow by one step, only in the picture after a contact: none, then one, two, three', () => {
    const hit = shot(T.struck), third = shot(T.three), ray = shot(T.taken)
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

  it('first knock: falling to the floor he passes wide of the place measured for the front of the machine\'s reared hull, by forty or more along his whole length', () => {
    const part = [1096, 742, 184] as const
    for (let b = shot(beat(9, 4)); b <= shot(T.under); b += STEP) {
      const a = at(b), t = tip(b)
      for (let s = 0; s <= 8; s++) expect(Math.hypot(a[0] + ((t.x - a[0]) * s) / 8 - part[0], a[1] + ((t.y - a[1]) * s) / 8 - part[1], a[2] + ((t.z - a[2]) * s) / 8 - part[2])).toBeGreaterThan(40)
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

  it('second knock: he tips up off the floor, rocks his way to the first spot, looks up, and is at the peak of a small hop, at rest, in the picture of the first touch', () => {
    expect(keyAt(BEATING, T.rises + 0.45).up).toBe(1)
    const turns: number[] = []
    for (let b = T.rises + 0.45; b < T.stops; b += STEP) {
      const d = keyAt(BEATING, b + STEP).point - keyAt(BEATING, b).point
      if (Math.abs(d) > 0.01 && (turns.length === 0 || Math.sign(d) !== Math.sign(turns[turns.length - 1]!))) turns.push(d)
      expect(pace(b)).toBeLessThan(14)
    }
    expect(turns.length).toBeGreaterThanOrEqual(3)
    expect(across(T.stops, SPOT.burst.x, SPOT.burst.y)).toBeLessThan(1e-6)
    const hit = shot(T.one)
    expect(across(hit, SPOT.burst.x, SPOT.burst.y)).toBeLessThan(1e-6)
    expect(gone(hit - STEP, hit)).toBeLessThan(0.05)
    expect(at(hit)[2]).toBeGreaterThan(40)
    const k = keyAt(BEATING, hit + STEP)
    expect([k.h, k.up]).toEqual([HERO.flat, 0])
    expect(gone(hit, hit + STEP)).toBeGreaterThan(40)
  })

  it('second knock: the next touch finds him flat and still and sends him spinning along the floor, the longest step first, to stand up swaying at the second spot', () => {
    const hit = shot(T.two)
    expect(gone(hit - 3 * STEP, hit)).toBe(0)
    const way = Math.hypot(SPOT.mark.x - SPOT.burst.x, SPOT.mark.y - SPOT.burst.y)
    const step = (n: number): number => across(hit + n * STEP, at(hit + (n - 1) * STEP)[0], at(hit + (n - 1) * STEP)[1])
    expect(step(1)).toBeGreaterThan(way / 9)
    for (let n = 2; n <= 16; n++) expect(step(n)).toBeLessThan(step(n - 1))
    for (let n = 1; n <= 12; n++) expect(keyAt(BEATING, hit + n * STEP).up).toBeLessThan(0.02)
    const turned = keyAt(BEATING, hit + 16 * STEP).point - keyAt(BEATING, hit).point
    expect(turned).toBeGreaterThan(300)
    const last = shot(T.three)
    expect(across(last, SPOT.mark.x, SPOT.mark.y)).toBeLessThan(1e-6)
    expect(keyAt(BEATING, last).up).toBe(1)
    expect(gone(last - 8 * STEP, last)).toBe(0)
    expect(Math.abs(keyAt(BEATING, last - 5 * STEP).point - keyAt(BEATING, last).point)).toBeGreaterThan(3)
    expect(heroBeating(last - STEP).state).toEqual(heroBeating(last).state)
    expect([T.one, T.two, T.three]).toEqual([beat(11, 2), beat(11, 3), beat(11, 4)])
  })

  it('second knock: the last touch flings him straight up off his tail, thirty or more in the first picture; he turns once over, flops flat on the same spot with a single low bounce and is down before the bar ends', () => {
    const hit = shot(T.three)
    expect(gone(hit - STEP, hit)).toBe(0)
    expect(at(hit + STEP)[2] - at(hit)[2]).toBeGreaterThan(30)
    let top = 0
    for (let n = 1; n <= 20; n++) {
      expect(across(hit + n * STEP, SPOT.mark.x, SPOT.mark.y)).toBeLessThan(1e-6)
      top = Math.max(top, at(hit + n * STEP)[2])
    }
    expect(top).toBeGreaterThan(150)
    expect(Math.abs(keyAt(BEATING, hit + 20 * STEP).point - keyAt(BEATING, hit).point - 360)).toBeLessThan(1)
    const down = keyAt(BEATING, hit + 20 * STEP)
    expect(down.h - HERO.flat).toBeLessThan(1)
    expect(down.up).toBeLessThan(0.01)
    let hop = 0
    for (let n = 21; n <= 26; n++) {
      expect(keyAt(BEATING, hit + n * STEP).up).toBeLessThan(0.01)
      hop = Math.max(hop, at(hit + n * STEP)[2] - HERO.flat)
    }
    expect(hop).toBeGreaterThan(5)
    expect(hop).toBeLessThan(15)
    const rest = hit + 27 * STEP, a = heroBeating(rest)
    expect(rest).toBeLessThan(beat(12, 1))
    expect([a.at[2], keyAt(BEATING, rest).up]).toEqual([HERO.flat, 0])
    for (let q = rest; q <= T.stirs; q += STEP) expect(heroBeating(q).state).toEqual(a.state)
    expect(T.stirs - rest).toBeGreaterThan(2)
    expect(heroBeating(T.stirs + 0.3).state).not.toEqual(a.state)
    expect(heroBeating(T.lifts).state).toEqual(a.state)
  })

  it('third knock: in the bar\'s last beat he gets up on his tail where he lies and sways; in the picture of the shot he is upright and at rest, his tip within reach of a level line from the gun\'s mouth', () => {
    const hit = shot(T.taken)
    expect(gone(T.lifts, hit)).toBeLessThan(15)
    expect(across(hit, SPOT.mark.x, SPOT.mark.y)).toBeLessThan(1e-6)
    expect(keyAt(BEATING, T.lifts + 0.3).up).toBe(1)
    expect(Math.abs(keyAt(BEATING, T.lifts + 0.48).point - keyAt(BEATING, hit).point)).toBeGreaterThan(5)
    expect(heroBeating(hit - STEP).state).toEqual(heroBeating(hit).state)
    expect(keyAt(BEATING, hit).up).toBe(1)
    expect(SPOT.muzzle.h - tip(hit).z).toBeGreaterThan(0)
    expect(SPOT.muzzle.h - tip(hit).z).toBeLessThan(25)
  })

  it('third knock: the second rocket spot and his resting place past the pillar lie on the gun\'s one line, the spot three hundred along it from the point the line is drawn from, and ninety past the gun\'s mouth where the machine now stands it; his hold is a little nearer the lens than the pillar\'s front', () => {
    const m = SPOT.muzzle, p = SPOT.pillar
    const off = (q: { x: number; y: number }): number => Math.abs((q.x - m.x) * (p.y - m.y) - (q.y - m.y) * (p.x - m.x)) / Math.hypot(p.x - m.x, p.y - m.y)
    for (const q of [SPOT.mark, SPOT.skid]) expect(off(q)).toBeLessThan(1e-6)
    expect(off(SPOT.mouth)).toBeLessThan(1)
    expect(Math.abs(Math.hypot(SPOT.mouth.x - SPOT.mark.x, SPOT.mouth.y - SPOT.mark.y) - 90)).toBeLessThan(2)
    for (let b = T.stirs; b <= T.taken; b += STEP) {
      const a = at(b), t = tip(b)
      for (let s = 0; s <= 8; s++) expect(Math.hypot(a[0] + ((t.x - a[0]) * s) / 8 - SPOT.mouth.x, a[1] + ((t.y - a[1]) * s) / 8 - SPOT.mouth.y, a[2] + ((t.z - a[2]) * s) / 8 - SPOT.mouth.h)).toBeGreaterThan(60)
    }
    expect(off(SPOT.pin)).toBeGreaterThan(10)
    expect(off(SPOT.pin)).toBeLessThan(16)
    expect(SPOT.pin.y - (p.y + p.half)).toBeGreaterThan(0)
    expect(SPOT.pin.y - (p.y + p.half)).toBeLessThan(10)
    expect(Math.hypot(SPOT.mark.x - m.x, SPOT.mark.y - m.y)).toBeCloseTo(300, 6)
    expect(SPOT.pin.x).toBeGreaterThan(p.x + p.half)
    expect(Math.hypot(SPOT.pin.x - p.x, SPOT.pin.y - p.y)).toBeGreaterThan(p.half + 20)
    expect(Math.hypot(SPOT.pin.x - p.x, SPOT.pin.y - p.y)).toBeLessThan(p.half + 40)
    expect(SPOT.skid.x).toBeLessThan(p.x)
    expect(SPOT.skid.x).toBeGreaterThan(PLACES.pane[0] + 20)
  })

  it('third knock: from rest he leaves along that line at one even pace, climbing as he goes, a sixteenth after the gun fires; by the eighth he is at the pillar at the gun\'s height, stopped dead; that he leaves away from the gun is proved here, by his first step measured against its line', () => {
    const hit = shot(T.taken), slap = shot(T.slap)
    expect(gone(hit - STEP, hit)).toBe(0)
    const first = gone(hit, hit + STEP)
    expect(first).toBeGreaterThan(18)
    expect(Math.round((slap - hit) * FRAMES)).toBe(7)
    expect(Math.round((hit - shot(T.beam)) * FRAMES)).toBe(8)
    const m = SPOT.muzzle, p = SPOT.pillar, run = Math.hypot(p.x - m.x, p.y - m.y)
    const went = [at(hit + STEP)[0] - at(hit)[0], at(hit + STEP)[1] - at(hit)[1]] as const
    expect((went[0] * (p.x - m.x) + went[1] * (p.y - m.y)) / (run * Math.hypot(went[0], went[1]))).toBeGreaterThan(0.98)
    for (let b = hit + STEP; b < slap - STEP / 2; b += STEP) {
      expect(gone(b, b + STEP)).toBeCloseTo(first, 0)
      expect(at(b + STEP)[0]).toBeLessThan(at(b)[0])
      expect(at(b + STEP)[2]).toBeGreaterThan(at(b)[2])
    }
    expect(across(slap, SPOT.pin.x, SPOT.pin.y)).toBeLessThan(0.5)
    expect(at(slap)[2]).toBeCloseTo(SPOT.muzzle.h, 0)
    expect(keyAt(BEATING, slap + STEP).up).toBe(1)
    expect(gone(slap + STEP, slap + 2 * STEP)).toBe(0)
  })

  it('third knock: held on the pillar he never shifts; his point goes round all the while, faster after each of four kicks', () => {
    const from = shot(T.slap, 1), to = shot(T.gives)
    const rate = (b: number): number => keyAt(BEATING, b + STEP).point - keyAt(BEATING, b).point
    for (let b = from; b < to; b += STEP) {
      expect(gone(from, b)).toBe(0)
      expect(rate(b)).toBeGreaterThan(4)
      expect(rate(b)).toBeLessThan(21)
    }
    const kicks = [beat(13, 2.5), beat(13, 4), beat(14, 1), beat(14, 2.5)]
    for (const k of kicks) expect(rate(k + 0.2)).toBeGreaterThan(rate(k - 0.2) + 2)
  })

  it('third knock: when the pillar goes he carries on down the same line, his first step the longest, comes down flat and lies still beyond it long before the top lands', () => {
    const hit = shot(T.gives)
    const step = (n: number): number => across(hit + n * STEP, at(hit + (n - 1) * STEP)[0], at(hit + (n - 1) * STEP)[1])
    expect(step(1)).toBeGreaterThan(15)
    for (let n = 2; n <= 20; n++) expect(step(n)).toBeLessThan(step(n - 1))
    for (let n = 1; n <= 20; n++) expect(at(hit + n * STEP)[2]).toBeLessThanOrEqual(at(hit + (n - 1) * STEP)[2])
    const k = keyAt(BEATING, hit + 21 * STEP)
    expect([k.h, k.up]).toEqual([HERO.flat, 0])
    expect(across(hit + 21 * STEP, SPOT.skid.x, SPOT.skid.y)).toBeLessThan(1e-6)
    expect(gone(hit + 21 * STEP, shot(T.thump))).toBe(0)
    expect((T.thump - T.gives) * FRAMES).toBeGreaterThan(60)
  })

  it('the fallen top jolts him: flat and still beforehand, he pops up about an inch where he lies and is flat again inside ten pictures', () => {
    const hit = shot(T.thump)
    expect(gone(hit - 3 * STEP, hit)).toBe(0)
    let top = 0
    for (let n = 1; n <= 9; n++) {
      top = Math.max(top, at(hit + n * STEP)[2])
      expect(across(hit + n * STEP, SPOT.skid.x, SPOT.skid.y)).toBeLessThan(1e-6)
    }
    expect(top - HERO.flat).toBeGreaterThan(20)
    expect(top - HERO.flat).toBeLessThan(30)
    const k = keyAt(BEATING, hit + 9 * STEP)
    expect([k.h, k.up]).toEqual([HERO.flat, 0])
    expect(gone(hit + 9 * STEP, T.dazed)).toBe(0)
  })

  it('15.3: his tip comes up off the floor where he lies and waits, then he is upright on the same spot and at rest in the picture of 15.4', () => {
    expect(gone(T.dazed - 0.15, T.dazed)).toBe(0)
    const lift = tip(T.dazed + 0.3).z - tip(T.dazed).z
    expect(lift).toBeGreaterThan(20)
    expect(lift).toBeLessThan(45)
    expect(gone(T.dazed + 0.3, T.dazed + 0.6)).toBe(0)
    const up = keyAt(BEATING, T.dazed + 0.85)
    expect([up.x, up.y, up.up]).toEqual([SPOT.skid.x, SPOT.skid.y, 1])
    for (let b = T.dazed; b <= T.goes; b += STEP) expect(across(b, SPOT.skid.x, SPOT.skid.y)).toBeLessThan(1e-6)
    expect(gone(T.dazed + 0.85, shot(T.goes))).toBe(0)
  })

  it('15.4 to 16.3: upright, he crosses to the far end of the slab in two straight lines at one pace of 12 or more a picture, with one corner of 50 degrees or more, never nearer than 200 to where the machine stood', () => {
    const go = shot(T.goes), end = shot(T.sags)
    const off = (b: number, p: { x: number; y: number }, q: { x: number; y: number }): number => Math.abs((at(b)[0] - p.x) * (q.y - p.y) - (at(b)[1] - p.y) * (q.x - p.x)) / Math.hypot(q.x - p.x, q.y - p.y)
    const first = pace(go + STEP)
    expect(first).toBeGreaterThan(12)
    let corners = 0
    for (let b = go + STEP; b < end - STEP; b += STEP) {
      expect(keyAt(BEATING, b).up).toBe(1)
      expect(Math.min(off(b, SPOT.skid, SPOT.corner), off(b, SPOT.corner, SPOT.far))).toBeLessThan(1e-6)
      expect(Math.hypot(at(b)[0] - 1033, at(b)[1] - 507)).toBeGreaterThan(200)
      if (Math.abs(pace(b) - first) > 0.01) corners++
      else expect(pace(b)).toBeCloseTo(first, 2)
    }
    expect(corners).toBeLessThanOrEqual(1)
    const a = Math.atan2(SPOT.corner.y - SPOT.skid.y, SPOT.corner.x - SPOT.skid.x), c = Math.atan2(SPOT.far.y - SPOT.corner.y, SPOT.far.x - SPOT.corner.x)
    expect((Math.abs(a - c) * 180) / Math.PI).toBeGreaterThan(50)
    expect(across(end, SPOT.far.x, SPOT.far.y)).toBeLessThan(first)
    expect(pace(end - STEP)).toBeGreaterThan(12)
  })

  it('16.3: at the far end he is thrown flat and slides back along the slab toward its near end, fast at first, a body length in all, turning half round on the floor until his tip points at the near end; then he stands, leaning that way, and is at rest for a beat before 17.1', () => {
    const hit = shot(T.sags), line = Math.hypot(SPOT.far.x - SPOT.near.x, SPOT.far.y - SPOT.near.y)
    for (let n = 0; n < 3; n++) {
      expect(pace(hit + n * STEP)).toBeGreaterThan(15)
      expect(Math.hypot(at(hit + (n + 1) * STEP)[0] - SPOT.near.x, at(hit + (n + 1) * STEP)[1] - SPOT.near.y)).toBeLessThan(Math.hypot(at(hit + n * STEP)[0] - SPOT.near.x, at(hit + n * STEP)[1] - SPOT.near.y))
    }
    const back = Math.hypot(SPOT.far.x - SPOT.seesaw.x, SPOT.far.y - SPOT.seesaw.y)
    expect(back).toBeCloseTo(HERO.scale * STAND.tip[1], 6)
    expect(Math.abs((SPOT.seesaw.x - SPOT.far.x) * (SPOT.near.y - SPOT.far.y) - (SPOT.seesaw.y - SPOT.far.y) * (SPOT.near.x - SPOT.far.x)) / line).toBeLessThan(1e-6)
    const down = keyAt(BEATING, hit + 3 * STEP), lies = keyAt(BEATING, T.sags + 0.6)
    expect(down.up).toBeLessThan(0.2)
    for (let b = T.thump; b <= shot(T.tossed); b += STEP) expect(tip(b).z).toBeGreaterThanOrEqual(0)
    expect([lies.x, lies.y, lies.h, lies.up]).toEqual([SPOT.seesaw.x, SPOT.seesaw.y, HERO.flat, 0])
    expect(lies.point - keyAt(BEATING, hit + 3 * STEP + STEP / 10).point).toBeGreaterThan(175)
    expect(lies.point - keyAt(BEATING, hit + 3 * STEP + STEP / 10).point).toBeLessThanOrEqual(180)
    const t = tip(T.sags + 0.6)
    const aim = Math.atan2(t.y - lies.y, t.x - lies.x) - Math.atan2(SPOT.near.y - lies.y, SPOT.near.x - lies.x)
    expect(Math.abs((aim * 180) / Math.PI)).toBeLessThan(1)
    expect(gone(T.sags + 0.6, T.looks - 0.25)).toBe(0)
    const up = keyAt(BEATING, T.looks)
    expect([up.x, up.y, up.up]).toEqual([SPOT.seesaw.x, SPOT.seesaw.y, 1])
    expect(tip(T.looks).x).toBeLessThan(up.x)
    expect(gone(T.looks, shot(T.tossed))).toBe(0)
    expect((T.tossed - T.looks) * FRAMES).toBeGreaterThan(28)
  })

  it('fourth knock: from rest he goes straight up, no later step longer than the first, turns once over in each of two eighths, and is far overhead three and a half beats on', () => {
    const hit = shot(T.tossed)
    expect(gone(hit - STEP, hit)).toBe(0)
    const first = at(hit + STEP)[2] - at(hit)[2]
    expect(first).toBeGreaterThan(25)
    for (let b = hit; b <= T.away; b += STEP) {
      expect(across(b, SPOT.seesaw.x, SPOT.seesaw.y)).toBeLessThan(1e-6)
      expect(at(b + STEP)[2] - at(b)[2]).toBeLessThanOrEqual(first + 5)
      if (b + STEP <= T.away) expect(at(b + STEP)[2]).toBeGreaterThan(at(b)[2])
    }
    const turn = (a: number, b: number): number => keyAt(BEATING, b).point - keyAt(BEATING, a).point
    expect(Math.abs(turn(beat(17, 2), beat(17, 2.5)) - 360)).toBeLessThan(8)
    expect(Math.abs(turn(beat(17, 2.5), beat(17, 3)) - 360)).toBeLessThan(8)
    expect(turn(beat(17, 1), beat(17, 2))).toBeLessThan(130)
    expect(at(T.away)[2]).toBeGreaterThan(1200)
    for (let b = T.away; b <= T.falls; b += STEP) expect(at(b)[2]).toBeGreaterThan(900)
    expect(at(T.falls - 2)[2] - at(T.falls)[2]).toBeCloseTo(at(T.falls)[2] - at(T.falls + 2)[2], 6)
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
