import { describe, expect, it } from 'vitest'
import { BEAM, BEATING, BEATING_AT, BEATING_DROPS, BEATING_PLACE, BLOW1, KNOCKDOWN, ROCKETS, SEESAW, heroBeating, wearBeating } from '../src/cursor/fight/beating'
import { heroEntrance } from '../src/cursor/fight/entrance'
import { PLACES } from '../src/cursor/fight/places'
import { OUTLINE, UNIT } from '../src/cursor/contract'
import { HERO, beat, keyAt, plainPose } from '../src/cursor/fight/plain'
import { POSES, STAND, toPage, type StandPose } from '../src/cursor/stand/rig'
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
const still = (from: number, to: number): number => {
  let run = 1, most = 1, last = JSON.stringify(heroBeating(from).state)
  for (let b = from + STEP; b <= to + STEP / 2; b += STEP) {
    const now = JSON.stringify(heroBeating(b).state)
    run = now === last ? run + 1 : 1
    most = Math.max(most, run)
    last = now
  }
  return most
}
const corners = (p: StandPose): { x: number; y: number }[] => OUTLINE.map(([ox, oy]) => {
  const dx = (ox - STAND.pivot[0]) * UNIT, dy = (STAND.pivot[1] - oy) * UNIT * p.stretch, c = Math.cos(p.lean), n = Math.sin(p.lean)
  return toPage(p, p.hip[0] + dx * c - dy * n, p.hip[1] + dx * n + dy * c, 0)
})
const edges = (p: StandPose): { x: number; y: number; z: number }[] => OUTLINE.flatMap(([ax, ay], i) => Array.from({ length: 16 }, (_, j) => {
  const [bx, by] = OUTLINE[(i + 1) % OUTLINE.length]!, ox = ax + ((bx - ax) * j) / 16, oy = ay + ((by - ay) * j) / 16
  const dx = (ox - STAND.pivot[0]) * UNIT, dy = (STAND.pivot[1] - oy) * UNIT * p.stretch, c = Math.cos(p.lean), n = Math.sin(p.lean)
  return toPage(p, p.hip[0] + dx * c - dy * n, p.hip[1] + dx * n + dy * c, 0)
}))
const shifts = (b: number): number => {
  const now = corners(heroBeating(b).state.pose), was = corners(heroBeating(b - STEP).state.pose)
  return Math.max(...now.map((c, i) => Math.hypot(c.x - was[i]!.x, c.y - was[i]!.y)))
}
const idles = (from: number, to: number, least = 4): number => {
  let run = 0, most = 0
  for (let b = from; b <= to + STEP / 2; b += STEP) {
    const now = edges(heroBeating(b).state.pose), was = edges(heroBeating(b - STEP).state.pose)
    run = Math.max(...now.map((c, i) => Math.hypot(c.x - was[i]!.x, c.y - was[i]!.y, c.z - was[i]!.z))) < least ? run + 1 : 0
    most = Math.max(most, run)
  }
  return most
}
const nib = (b: number): { x: number; y: number; z: number } => edges(heroBeating(b).state.pose)[0]!
const rests = (from: number, to: number, least = 4): number => {
  let run = 0, most = 0
  for (let b = from; b <= to + STEP / 2; b += STEP) {
    run = shifts(b) < least ? run + 1 : 0
    most = Math.max(most, run)
  }
  return most
}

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
      expect(Math.min(...edges(s.state.pose).map((c) => c.z))).toBeGreaterThanOrEqual(-1e-9)
    }
  })

  it('every hit and landing is named on a half beat of the bar, and his first meeting with the floor on a quarter', () => {
    expect(Number.isInteger(T.down * 4)).toBe(true)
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

  it('first knock: he presses with his tip on the half beat, the tip never lower from his coming over to the blow than two pictures after it touches, then looks round, shrinks, and is at rest in the picture of the blow', () => {
    const press = shot(T.click), hit = shot(T.flung), low = nib(press + 2 * STEP).z
    for (let b = beat(9, 2); b <= hit; b += STEP) expect(nib(b).z).toBeGreaterThanOrEqual(low - 1e-9)
    expect(nib(press).z - low).toBeGreaterThan(0)
    expect(nib(press).z - low).toBeLessThan(2)
    expect(at(T.click - 0.12)[2] - at(T.click)[2]).toBeGreaterThan(15)
    expect(T.flung - T.click).toBe(0.5)
    expect(still(shot(beat(9, 2), 1), hit)).toBeLessThanOrEqual(12)
    expect(gone(hit - STEP, hit)).toBeLessThan(0.05)
    expect(keyAt(BEATING, hit).point - keyAt(BEATING, T.click).point).toBeGreaterThan(40)
    expect(nib(press).z - nib(hit).z).toBeLessThan(0)
  })

  it('first knock: his tip lands on the bare plate, inside its flat top and short of its end, and goes down with it; from the turn of his lean to the blow no point of him is within fourteen across the page of the word, no low point within twenty one, and after the touch none is lower than in the picture of the blow', () => {
    const press = shot(T.click), hit = shot(T.flung), WORD = 1181, TOP = { end: 1217, north: 569.8, south: 583.7, h: 138.6, dips: 0.9 }
    const all = (b: number): { x: number; y: number; z: number }[] => edges(heroBeating(b).state.pose)
    const least = (b: number): number => Math.min(...all(b).map((c) => c.z))
    expect(nib(press).x).toBeGreaterThan(WORD + 21)
    expect(nib(press).x).toBeLessThan(TOP.end - 10)
    expect(nib(press).y).toBeGreaterThan(TOP.north + 5)
    expect(nib(press).y).toBeLessThan(TOP.south - 5)
    for (let n = 0; n <= 2; n++) expect(Math.abs(nib(press + n * STEP).z - (TOP.h - (n + 1) * TOP.dips))).toBeLessThan(0.1)
    for (let n = 0; n <= 2; n++) expect(least(press + n * STEP)).toBeGreaterThanOrEqual(nib(press + n * STEP).z - 1e-9)
    for (let b = press - 9 * STEP; b <= hit; b += STEP) for (const c of all(b)) {
      expect(c.x).toBeGreaterThan(WORD + 14)
      if (c.z < TOP.h + 30) expect(c.x).toBeGreaterThan(WORD + 21)
    }
    for (let b = press; b <= hit; b += STEP) expect(least(b)).toBeGreaterThanOrEqual(least(hit) - 1e-9)
    for (let b = press - 9 * STEP; b <= hit; b += STEP) for (const c of all(b)) if (c.z < 148) expect(c.x).toBeGreaterThanOrEqual(1202.1 + 0.22 * (c.y - 580))
  })

  it('first knock: he comes over the button without slowing, draws back from it and up, his lean turned over, no part of him lower on the way than his tip when it touches, waits there a few pictures, and drops onto it in three, his tip drawn back off it after; from his way in to the blow no stretch of over eight pictures passes with every corner of him under four page pixels a picture', () => {
    const over = shot(beat(9, 2)), press = shot(T.click), hit = shot(T.flung)
    const off = (b: number): number => across(b, PLACES.button[0], PLACES.button[1])
    expect(gone(over - 2 * STEP, over - STEP)).toBeGreaterThan(8)
    let top = over, waits = 0
    for (let b = over; b <= press; b += STEP) if (at(b)[2] > at(top)[2] + 1e-9) top = b
    expect(at(top)[2] - at(over)[2]).toBeGreaterThan(30)
    expect(off(top) - off(over)).toBeGreaterThan(10)
    expect(keyAt(BEATING, over).point - keyAt(BEATING, top).point).toBeGreaterThan(20)
    const least = (b: number): number => Math.min(...edges(heroBeating(b).state.pose).map((c) => c.z))
    for (let b = over - 2 * STEP; b <= press; b += STEP) expect(least(b)).toBeGreaterThanOrEqual(least(press) - 0.5)
    for (let b = top; b < press; b += STEP) if (gone(b, b + STEP) < 0.05) waits++
    expect(waits).toBeGreaterThanOrEqual(3)
    expect(waits).toBeLessThanOrEqual(8)
    expect(at(press - 3 * STEP)[2] - at(press)[2]).toBeGreaterThan(40)
    expect(off(press)).toBeLessThan(off(top))
    const reach = (b: number): number => Math.hypot(nib(b).x - PLACES.button[0], nib(b).y - PLACES.button[1])
    expect(reach(press + 6 * STEP) - reach(press)).toBeGreaterThan(3)
    expect(rests(shot(beat(9, 1), 1), hit)).toBeLessThanOrEqual(7)
  })

  it('first knock: the picture after the blow is his fastest of the flight, no step is under 25 px and each is lower on the page; his path is one arc with no corner that rises above the lid on his first two pictures, stands 15 px or more above the straight way and 12 px or more page-left of it on his first four, is within 4 px of it across the page from the fifth, and comes down onto it at the floor; he spins the same way at one rate, more than half a turn, and meets the floor a quarter beat after the blow standing on his tip', () => {
    const hit = shot(T.flung), land = shot(T.down), n = Math.round((land - hit) * FRAMES)
    expect(T.down - T.flung).toBe(0.25)
    for (let i = 1; i <= n; i++) expect(gone(hit + (i - 1) * STEP, hit + i * STEP)).toBeGreaterThanOrEqual(25)
    for (let i = 2; i <= n; i++) {
      expect(gone(hit + (i - 1) * STEP, hit + i * STEP)).toBeLessThan(gone(hit, hit + STEP))
      expect(at(hit + i * STEP)[1]).toBeGreaterThan(at(hit + (i - 1) * STEP)[1])
      if (i > 2) expect(at(hit + i * STEP)[2]).toBeLessThan(at(hit + (i - 1) * STEP)[2])
    }
    const a = at(hit), b = at(hit + STEP), z = at(land), lid = [0, 36, -37] as const
    expect((b[0] - a[0]) * lid[0] + (b[1] - a[1]) * lid[1] + (b[2] - a[2]) * lid[2]).toBeGreaterThan(0)
    expect(b[1]).toBeGreaterThan(a[1])
    const off = (i: number): number => { const q = at(hit + i * STEP); return a[0] + ((z[0] - a[0]) * (q[1] - a[1])) / (z[1] - a[1]) - q[0] }
    const over = (i: number): number => { const q = at(hit + i * STEP); return q[2] - a[2] - ((z[2] - a[2]) * (q[1] - a[1])) / (z[1] - a[1]) }
    for (let i = 1; i <= 4; i++) {
      expect(off(i)).toBeGreaterThanOrEqual(12)
      expect(over(i)).toBeGreaterThanOrEqual(15)
    }
    for (let i = 5; i <= n; i++) expect(Math.abs(off(i))).toBeLessThan(4)
    for (let i = 1; i <= n; i++) expect(over(i)).toBeLessThan(40)
    for (let i = 4; i <= n; i++) expect(over(i)).toBeLessThan(over(i - 1))
    expect(at(hit + STEP)[2]).toBeGreaterThan(a[2])
    expect(at(hit + 2 * STEP)[2]).toBeGreaterThan(a[2])
    const way = (i: number): [number, number, number] => { const p = at(hit + (i - 1) * STEP), q = at(hit + i * STEP); return [q[0] - p[0], q[1] - p[1], q[2] - p[2]] }
    for (let i = 2; i <= n; i++) {
      const u = way(i - 1), v = way(i)
      expect((u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / Math.hypot(...u) / Math.hypot(...v)).toBeGreaterThan(Math.cos((45 * Math.PI) / 180))
      expect(v[0]).toBeLessThan(3)
    }
    const turn = (i: number): number => keyAt(BEATING, hit + i * STEP).point - keyAt(BEATING, hit + (i - 1) * STEP).point
    for (let i = 2; i <= n; i++) expect(turn(i)).toBeCloseTo(turn(2), 3)
    expect(turn(2)).toBeGreaterThan(30)
    expect(turn(2) * n).toBeGreaterThan(180)
    for (let i = 0; i <= n; i++) {
      expect(tip(hit + i * STEP).z).toBeGreaterThanOrEqual(0)
      expect(keyAt(BEATING, hit + i * STEP).up).toBe(1)
    }
    for (let i = 4; i < n; i++) expect(tip(hit + i * STEP).x).toBeLessThan(at(hit + i * STEP)[0])
    expect(tip(land).z).toBeLessThan(HERO.flat + 2)
    expect(tip(land).x).toBeLessThan(z[0])
    expect(across(land, SPOT.fell.x, SPOT.fell.y)).toBeLessThan(0.75)
  })

  it('first knock: off his tip he is thrown at the spot, low, the way his spin runs, turned more than 60 degrees off his line of flight; he is in the air four pictures, never over 40 px clear of the floor, still turning the same way, and flat when he lands again', () => {
    const land = shot(T.down), HOPS = 4
    const came = [at(land)[0] - at(land - STEP)[0], at(land)[1] - at(land - STEP)[1]] as const
    const left = [at(land + STEP)[0] - at(land)[0], at(land + STEP)[1] - at(land)[1]] as const
    expect((came[0] * left[0] + came[1] * left[1]) / Math.hypot(came[0], came[1]) / Math.hypot(left[0], left[1])).toBeLessThan(0.5)
    expect(left[0]).toBeLessThan(-15)
    expect(Math.hypot(left[0], left[1])).toBeGreaterThan(20)
    let top = 0
    for (let i = 1; i <= HOPS; i++) {
      const p = at(land + (i - 1) * STEP), q = at(land + i * STEP), k = keyAt(BEATING, land + i * STEP)
      expect((q[0] - p[0]) * (SPOT.slam.x - p[0]) + (q[1] - p[1]) * (SPOT.slam.y - p[1])).toBeGreaterThan(0)
      expect(q[0]).toBeLessThan(p[0])
      expect(k.point - keyAt(BEATING, land + (i - 1) * STEP).point).toBeGreaterThan(20)
      const low = Math.min(tip(land + i * STEP).z, q[2])
      expect(low).toBeLessThanOrEqual(40)
      expect(low).toBeGreaterThanOrEqual(0)
      if (i < HOPS) top = Math.max(top, low)
    }
    expect(top).toBeGreaterThan(15)
    const k = keyAt(BEATING, land + HOPS * STEP)
    expect(k.up).toBeLessThan(0.01)
    expect(k.h - HERO.flat).toBeLessThan(0.5)
    expect(keyAt(BEATING, land + (HOPS - 1) * STEP).up).toBeGreaterThan(0.01)
  })

  it('first knock: from the floor to the spot his path curves out leftward and lower on the page, 24 to 36 px at its widest, every step on the page shorter than the one before; he lies on the spot 18 pictures after the floor and before the half beat; neither his middle nor his tip enters the box of the standing foot', () => {
    const land = shot(T.down), HOPS = 4, box = { x: [920, 985], y: [595, 645] } as const
    let rest = 0
    for (let i = 1; i <= 30 && rest === 0; i++) if (across(land + i * STEP, SPOT.slam.x, SPOT.slam.y) < 0.05) rest = i
    expect(rest).toBe(18)
    expect(land + rest * STEP).toBeLessThan(T.flung + 0.5 * 2)
    expect(land + rest * STEP).toBeLessThan(T.under)
    expect(at(land)[1]).toBeGreaterThan(SPOT.slam.y + 60)
    const page = (i: number): number => Math.hypot(at(land + i * STEP)[0] - at(land + (i - 1) * STEP)[0], at(land + i * STEP)[1] - at(land + (i - 1) * STEP)[1])
    for (let i = 1; i <= rest; i++) expect(at(land + i * STEP)[1]).toBeLessThan(at(land + (i - 1) * STEP)[1])
    for (let i = 2; i <= rest; i++) expect(page(i)).toBeLessThan(page(i - 1))
    const way = [SPOT.slam.x - SPOT.fell.x, SPOT.slam.y - SPOT.fell.y] as const, all = Math.hypot(way[0], way[1])
    let wide = 0
    for (let i = 1; i < rest; i++) {
      const q = at(land + i * STEP), out = ((q[0] - SPOT.fell.x) * way[1] - (q[1] - SPOT.fell.y) * way[0]) / all
      expect(out).toBeGreaterThan(0)
      wide = Math.max(wide, out)
    }
    expect(wide).toBeGreaterThanOrEqual(24)
    expect(wide).toBeLessThanOrEqual(36)
    const inside = (x: number, y: number): boolean => x >= box.x[0] && x <= box.x[1] && y >= box.y[0] && y <= box.y[1]
    for (let b = shot(T.flung); b <= shot(T.struck); b += STEP) {
      expect(at(b)[0]).toBeGreaterThanOrEqual(SPOT.slam.x - 1e-6)
      expect(inside(at(b)[0], at(b)[1])).toBe(false)
      expect(inside(tip(b).x, tip(b).y)).toBe(false)
    }
    for (let i = HOPS; i <= rest; i++) expect(keyAt(BEATING, land + i * STEP).up).toBeLessThan(0.01)
    const turned = (i: number): number => keyAt(BEATING, land + i * STEP).point - keyAt(BEATING, land + (i - 1) * STEP).point
    for (let i = 2; i <= 7; i++) expect(turned(i)).toBeLessThan(turned(i - 1))
    for (let i = 8; i <= rest; i++) {
      expect(turned(i)).toBeLessThanOrEqual(0)
      expect(turned(i)).toBeGreaterThan(-3)
    }
    expect(keyAt(BEATING, land + rest * STEP).point).toBeCloseTo(SPOT.slam.point + 360, 1)
  })

  it('first knock: where he lies he keeps trying to get up, his tip lifting and sinking four times or more, never the same over eight pictures, never turned past his lying heading; near the end he hauls himself a few pixels along his own length and slides back, lifts his tip to its highest, under sixty five, holds it six pictures, then one picture ahead of the hit jerks it aside and down, nothing of him under the floor in those last seventeen pictures; from the floor to the hit no stretch of over eight pictures passes with every point of his outline under four a picture, height counted', () => {
    const land = shot(T.down), hit = shot(T.struck)
    let rest = land
    while (across(rest, SPOT.slam.x, SPOT.slam.y) > 1e-6) rest += STEP
    expect(still(rest, hit - STEP)).toBeLessThanOrEqual(8)
    expect(idles(land + STEP, hit)).toBeLessThanOrEqual(8)
    for (let b = rest; b < hit - STEP / 2; b += STEP) expect(keyAt(BEATING, b).point).toBeLessThanOrEqual(SPOT.slam.point + 360 + 1e-6)
    let peaks = 0, top = 0, far = 0
    for (let b = rest; b < hit - STEP / 2; b += STEP) {
      const off = across(b, SPOT.slam.x, SPOT.slam.y)
      expect(off).toBeLessThan(b > hit - 17.5 * STEP && b < hit - 10.5 * STEP ? 9 : 1e-6)
      far = Math.max(far, off)
      const z = tip(b).z
      expect(z).toBeLessThan(65)
      expect(z).toBeGreaterThanOrEqual(HERO.flat - 1e-6)
      top = Math.max(top, z)
      if (z > 20 && z >= tip(b - STEP).z && z > tip(b + STEP).z) peaks++
    }
    expect(far).toBeGreaterThan(6)
    expect(peaks).toBeGreaterThanOrEqual(4)
    expect(tip(hit - STEP).z).toBeGreaterThan(50)
    const gaze = hit - 7 * STEP
    for (let n = 2; n <= 6; n++) expect({ ...keyAt(BEATING, hit - n * STEP), b: 0 }).toEqual({ ...keyAt(BEATING, gaze), b: 0 })
    expect(tip(gaze).z).toBeGreaterThanOrEqual(top - 1e-6)
    expect(tip(gaze).z - tip(hit - STEP).z).toBeGreaterThan(6)
    expect(keyAt(BEATING, hit - 2 * STEP).point - keyAt(BEATING, hit - STEP).point).toBeGreaterThan(10)
    for (let n = 1; n <= 17; n++) for (const c of edges(heroBeating(hit - n * STEP).state.pose)) expect(c.z).toBeGreaterThanOrEqual(0)
  })

  it('first knock: in the picture of the hit he lies level at the spot, his tip brought down forty five or more in that one picture; held there he wrenches his free end aside six times, lifting it only a little, and is pressed level six times, with nothing of him over eight up within twenty five of the foot, nothing of him over four and a tenth up inside the reach of the turning foot, and nothing of him under the floor; he goes slack when the weight leaves, straightens, and no stretch of over eight pictures passes with every corner of him under four page pixels a picture', () => {
    const hit = shot(T.struck), k = keyAt(BEATING, hit)
    expect([k.h, k.up]).toEqual([HERO.flat, 0])
    expect(across(hit, SPOT.slam.x, SPOT.slam.y)).toBeLessThan(1e-6)
    expect(tip(hit - STEP).z - tip(hit).z).toBeGreaterThan(45)
    expect(T.rises - hit).toBeGreaterThanOrEqual(1)
    const a = keyAt(BEATING, hit)
    const off = shot(beat(10, 4)), up = shot(T.rises), print = { x: [966, 1017], y: [596, 635] } as const, reach = { x: [964, 1021], y: [596, 639] } as const
    let shoves = 0, pressed = 0, high = false, top = 0
    for (let b = hit + STEP; b <= up + STEP / 2; b += STEP) {
      const now = keyAt(BEATING, b)
      expect(across(b, SPOT.slam.x, SPOT.slam.y)).toBeLessThan(10)
      expect(now.up).toBeLessThan(0.5)
      for (const c of edges(heroBeating(b).state.pose)) {
        expect(c.z).toBeGreaterThanOrEqual(0)
        if (c.y >= print.y[0] - 25) expect(c.z).toBeLessThan(8)
        if (c.x >= reach.x[0] && c.x <= reach.x[1] && c.y >= reach.y[0] && c.y <= reach.y[1]) expect(c.z).toBeLessThanOrEqual(4.1)
      }
      top = Math.max(top, tip(b).z)
      if (!high && Math.abs(now.point - a.point) > 12) { high = true; shoves++ }
      if (high && Math.abs(now.point - a.point) < 5) { high = false; pressed++ }
      if (b > off + 3.5 * STEP) expect(now.up).toBeLessThan(0.01)
    }
    expect([shoves, pressed]).toEqual([6, 6])
    expect(Math.abs(keyAt(BEATING, off).point - a.point)).toBeGreaterThan(12)
    expect(top).toBeGreaterThan(10)
    expect(rests(hit + STEP, up + 3 * STEP)).toBeLessThanOrEqual(7)
    const back = keyAt(BEATING, up)
    expect(across(up, SPOT.slam.x, SPOT.slam.y)).toBeLessThan(1e-6)
    expect(back.up).toBeLessThan(0.01)
    expect(Math.abs(back.point - a.point)).toBeLessThan(1)
    const t = tip(hit)
    expect(t.x > print.x[1] || t.y < print.y[0]).toBe(true)
    expect(Math.abs(at(hit)[0] - 993)).toBeLessThan(10)
  })

  it('first knock: once the foot hangs over him he hauls himself back out along the line he lies on, two tugs, level on the floor, and only then gets up; nothing of him stands over eighty while it is under the hanging sole, nothing of him comes within ten of the hanging foot, and nothing of him is under the floor all the way to the first spot', () => {
    const sole = [[960, 569], [963, 568], [999, 559], [1002, 558], [1006, 576], [1004, 577], [967, 585], [964, 585], [963, 580], [961, 574]] as const, under = 90.7, over = 113.5
    const clear = (x: number, y: number): number => {
      let inside = false, least = Infinity
      sole.forEach(([ax, ay], i) => {
        const [bx, by] = sole[(i + 1) % sole.length]!, dx = bx - ax, dy = by - ay
        if (ay > y !== by > y && x < ax + (dx * (y - ay)) / dy) inside = !inside
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
        least = Math.min(least, Math.hypot(x - ax - t * dx, y - ay - t * dy))
      })
      return inside ? 0 : least
    }
    const from = shot(T.rises), up = T.rises + 0.45, to = shot(T.stops), way = (keyAt(BEATING, from).point * Math.PI) / 180
    const behind = (b: number): number => (at(b)[1] - SPOT.slam.y) * Math.sin(way) - (at(b)[0] - SPOT.slam.x) * Math.cos(way)
    for (let b = from + STEP; b <= from + 5.5 * STEP; b += STEP) {
      expect(keyAt(BEATING, b).up).toBeLessThan(0.01)
      expect(behind(b)).toBeGreaterThan(behind(b - STEP) - 0.1)
    }
    expect(behind(from + 5 * STEP)).toBeGreaterThan(40)
    expect(across(up, SPOT.slam.x, SPOT.slam.y)).toBeGreaterThan(40)
    expect(keyAt(BEATING, up).up).toBe(1)
    for (let b = from; b <= to + STEP / 2; b += STEP) {
      for (const c of edges(heroBeating(b).state.pose)) {
        const d = clear(c.x, c.y)
        expect(c.z).toBeGreaterThanOrEqual(0)
        if (d <= 3) expect(c.z).toBeLessThanOrEqual(80)
        expect(Math.hypot(d, Math.max(0, under - c.z, c.z - over))).toBeGreaterThanOrEqual(10)
      }
    }
  })

  it('second knock: he tips up off the floor, rocks his way to the first spot, looks up, and is at the peak of a small hop, at rest, in the picture of the first touch; one picture on he is flat, driven a few pixels on the way it came', () => {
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
    const shove = across(hit + STEP, SPOT.burst.x, SPOT.burst.y)
    expect(shove).toBeGreaterThan(3)
    expect(shove).toBeLessThan(9)
    expect((at(hit + STEP)[0] - SPOT.burst.x) * (SPOT.burst.x - SPOT.side.x) + (at(hit + STEP)[1] - SPOT.burst.y) * (SPOT.burst.y - SPOT.side.y)).toBeGreaterThan(0)
  })

  it('before the first rocket he bolts for the first spot in lunges, his footing slipping back twice or more, goes half down once and is up again before he gets there, and no stretch of over eight pictures passes with every corner of him under four page pixels a picture', () => {
    const from = shot(T.rises + 0.45), to = shot(T.stops), hit = shot(T.one)
    const way = Math.hypot(SPOT.burst.x - SPOT.slam.x, SPOT.burst.y - SPOT.slam.y)
    const along = (b: number): number => ((at(b)[0] - SPOT.slam.x) * (SPOT.burst.x - SPOT.slam.x) + (at(b)[1] - SPOT.slam.y) * (SPOT.burst.y - SPOT.slam.y)) / way
    let slips = 0, back = false, low = 1, most = 0
    for (let b = from + STEP; b <= to + STEP / 2; b += STEP) {
      const d = along(b) - along(b - STEP)
      if (d < -0.5 && !back) slips++
      back = d < -0.5
      most = Math.max(most, d)
      low = Math.min(low, keyAt(BEATING, b).up)
      expect(along(b)).toBeGreaterThan(-1)
      expect(along(b)).toBeLessThan(way + 1)
    }
    expect(slips).toBeGreaterThanOrEqual(2)
    expect(most).toBeGreaterThan(6)
    expect(low).toBeLessThan(0.7)
    expect(low).toBeGreaterThan(0.4)
    expect(keyAt(BEATING, to - 2 * STEP).up).toBe(1)
    expect(gone(from + 3 * STEP, from + 5 * STEP)).toBeGreaterThan(6)
    expect(rests(from, hit)).toBeLessThanOrEqual(7)
  })

  it('second knock: driven flat he lies four pictures, claws a few pixels on with a twist and slides back twisting the other way, on his spot again by the eleventh picture, tries to rise, and is ducked and at rest when the next touch comes, with no stretch of over eight pictures in which every point of his outline is under four a picture, height counted; it sends him spinning over the ground, lying level, the longest step first, to the second spot inside fourteen pictures', () => {
    const first = shot(T.one), hit = shot(T.two)
    expect(still(first + STEP, hit)).toBeLessThanOrEqual(12)
    expect(idles(first + STEP, hit)).toBeLessThanOrEqual(8)
    let top = 0, far = 0, low = 0, high = 0
    for (let b = first + STEP; b <= hit; b += STEP) {
      const off = across(b, at(first + STEP)[0], at(first + STEP)[1]), k = keyAt(BEATING, b), turn = k.point - keyAt(BEATING, first + STEP).point
      expect(off).toBeLessThan(b > first + 4.5 * STEP && b < first + 10.5 * STEP ? 9 : 1e-6)
      far = Math.max(far, off)
      if (b < first + 11.5 * STEP) {
        expect(k.up).toBeLessThan(0.01)
        low = Math.min(low, turn)
        high = Math.max(high, turn)
      }
      top = Math.max(top, tip(b).z)
    }
    expect(far).toBeGreaterThan(5)
    expect(low).toBeLessThan(-12)
    expect(high).toBeGreaterThan(6)
    expect(top).toBeGreaterThan(40)
    expect(gone(hit - STEP, hit)).toBeLessThan(0.05)
    expect(keyAt(BEATING, hit).up).toBeGreaterThan(0.2)
    const step = (n: number): number => across(hit + n * STEP, at(hit + (n - 1) * STEP)[0], at(hit + (n - 1) * STEP)[1])
    expect(step(1)).toBeGreaterThan(20)
    for (let n = 2; n <= 12; n++) expect(step(n)).toBeLessThan(step(n - 1))
    for (let n = 1; n <= 12; n++) expect(keyAt(BEATING, hit + n * STEP).up).toBeLessThan(0.02)
    expect(keyAt(BEATING, hit + 12 * STEP).point - keyAt(BEATING, hit).point).toBeGreaterThan(300)
    expect(across(hit + 12 * STEP, SPOT.knocked.x, SPOT.knocked.y)).toBeLessThan(0.05)
    expect((SPOT.knocked.x - SPOT.burst.x) * (SPOT.burst.x - SPOT.side.x)).toBeGreaterThan(0)
    expect([T.one, T.two, T.three]).toEqual([beat(11, 2), beat(11, 3), beat(11, 4)])
  })

  it('second knock: at the second spot he stirs, and his tip is raised and he is at rest when the last one comes; one picture on he is thrown, that step the longest of the whole flight, each step over the floor shorter than the one before, straight from the second spot to the mark, turning the same way in every picture', () => {
    const hit = shot(T.three), N = 23
    expect(still(shot(T.two, 12), hit)).toBeLessThanOrEqual(12)
    expect(across(hit, SPOT.knocked.x, SPOT.knocked.y)).toBeLessThan(1e-6)
    expect(tip(hit).z).toBeGreaterThan(60)
    expect(gone(hit - STEP, hit)).toBeLessThan(0.05)
    const way = Math.hypot(SPOT.mark.x - SPOT.knocked.x, SPOT.mark.y - SPOT.knocked.y)
    const flat = (n: number): number => Math.hypot(at(hit + n * STEP)[0] - at(hit + (n - 1) * STEP)[0], at(hit + n * STEP)[1] - at(hit + (n - 1) * STEP)[1])
    const first = gone(hit, hit + STEP), turn = keyAt(BEATING, hit + STEP).point - keyAt(BEATING, hit).point
    expect(first).toBeGreaterThan(37)
    expect(flat(1)).toBeGreaterThan(20)
    expect(Math.abs(turn)).toBeGreaterThan(10)
    for (let n = 1; n <= N; n++) {
      const a = at(hit + n * STEP)
      if (n > 1) expect(gone(hit + (n - 1) * STEP, hit + n * STEP)).toBeLessThan(first)
      if (n > 1) expect(flat(n)).toBeLessThan(flat(n - 1))
      expect(Math.abs((a[0] - SPOT.knocked.x) * (SPOT.mark.y - SPOT.knocked.y) - (a[1] - SPOT.knocked.y) * (SPOT.mark.x - SPOT.knocked.x)) / way).toBeLessThan(0.01)
      expect((keyAt(BEATING, hit + n * STEP).point - keyAt(BEATING, hit + (n - 1) * STEP).point) * turn).toBeGreaterThan(100)
    }
    expect(way).toBeGreaterThan(120)
    expect(across(hit + N * STEP, BEATING_DROPS.three.x, BEATING_DROPS.three.y)).toBeLessThan(0.05)
    expect(Math.hypot(BEATING_DROPS.three.x - SPOT.knocked.x, BEATING_DROPS.three.y - SPOT.knocked.y) / way).toBeGreaterThan(0.4)
    expect(Math.hypot(BEATING_DROPS.three.x - SPOT.mark.x, BEATING_DROPS.three.y - SPOT.mark.y) / way).toBeGreaterThan(0.4)
    expect([wearBeating(hit), wearBeating(hit + STEP)]).toEqual([1, 2])
  })

  it('second knock: he goes up over thirty in the first picture and is over a hundred and fifty at the top, turning once over; he comes down level, short of the mark on the line to it, his tip toward the mark, and bounces once, low', () => {
    const from = shot(T.three, 3), hit = shot(T.three)
    expect(at(hit + STEP)[2] - at(hit)[2]).toBeGreaterThan(30)
    for (let n = 1; n <= 3; n++) expect(tip(hit + n * STEP).z).toBeGreaterThanOrEqual(0)
    let top = 0
    for (let n = 1; n <= 20; n++) {
      top = Math.max(top, at(from + n * STEP)[2])
      expect(tip(from + n * STEP).z).toBeGreaterThanOrEqual(0)
    }
    expect(top).toBeGreaterThan(150)
    const down = keyAt(BEATING, from + 20 * STEP)
    expect(down.h - HERO.flat).toBeLessThan(1)
    expect(down.up).toBeLessThan(0.01)
    expect(across(from + 20 * STEP, BEATING_DROPS.three.x, BEATING_DROPS.three.y)).toBeLessThan(0.05)
    const turned = Math.abs(down.point - keyAt(BEATING, hit).point)
    expect(turned).toBeGreaterThan(360)
    expect(turned).toBeLessThan(450)
    let hop = 0
    for (let n = 21; n <= 26; n++) {
      expect(keyAt(BEATING, from + n * STEP).up).toBeLessThan(0.01)
      hop = Math.max(hop, at(from + n * STEP)[2] - HERO.flat)
    }
    expect(hop).toBeGreaterThan(5)
    expect(hop).toBeLessThan(15)
    const rest = from + 27 * STEP, k = keyAt(BEATING, rest), t = tip(rest)
    expect([k.h, k.up]).toEqual([HERO.flat, 0])
    const aim = [SPOT.mark.x - k.x, SPOT.mark.y - k.y] as const, lies = [t.x - k.x, t.y - k.y] as const
    expect((aim[0] * lies[0] + aim[1] * lies[1]) / (Math.hypot(aim[0], aim[1]) * Math.hypot(lies[0], lies[1]))).toBeGreaterThan(0.999)
  })

  it('on the floor after the second knock he drags himself tip first to the mark in short pulls, twice gets half up on a beat and drops forward, and no stretch of over eight pictures passes with every corner of him under four page pixels a picture; he ends level on the mark with his tip toward the pillar', () => {
    const hit = shot(T.three), from = shot(T.three, 30), end = shot(T.lifts), drop = BEATING_DROPS.three
    const way = Math.hypot(SPOT.mark.x - drop.x, SPOT.mark.y - drop.y)
    const along = (b: number): number => ((at(b)[0] - drop.x) * (SPOT.mark.x - drop.x) + (at(b)[1] - drop.y) * (SPOT.mark.y - drop.y)) / way
    expect(way).toBeGreaterThan(50)
    expect(rests(hit + STEP, end)).toBeLessThanOrEqual(7)
    let pulls = 0, moving = false
    const tries: number[] = []
    for (let b = from; b <= end + STEP / 2; b += STEP) {
      const k = keyAt(BEATING, b), was = keyAt(BEATING, b - STEP)
      expect(along(b)).toBeGreaterThan(along(b - STEP) - 1e-6)
      expect(Math.abs((at(b)[0] - drop.x) * (SPOT.mark.y - drop.y) - (at(b)[1] - drop.y) * (SPOT.mark.x - drop.x)) / way).toBeLessThan(0.01)
      expect(k.up).toBeLessThan(0.7)
      expect(tip(b).z).toBeGreaterThanOrEqual(0)
      const goes = along(b) - along(b - STEP) > 1
      if (goes && !moving) pulls++
      moving = goes
      if (k.up > 0.01 && was.up <= 0.01) tries.push(Math.round((b - STEP) * FRAMES))
    }
    expect(pulls).toBeGreaterThanOrEqual(6)
    expect(tries).toEqual([Math.round((T.three + 2) * FRAMES), Math.round(T.stirs * FRAMES)])
    for (const f of tries) {
      const b = f / FRAMES
      let top = 0
      for (let n = 1; n <= 10; n++) top = Math.max(top, keyAt(BEATING, b + n * STEP).up)
      expect(top).toBeGreaterThan(0.45)
      expect(keyAt(BEATING, b + 10 * STEP).up).toBeLessThan(0.01)
      expect(along(b + 10 * STEP) - along(b)).toBeGreaterThan(3)
    }
    const up = keyAt(BEATING, T.lifts), t = tip(T.lifts)
    expect([up.h, up.up]).toEqual([HERO.flat, 0])
    expect(across(T.lifts, SPOT.mark.x, SPOT.mark.y)).toBeLessThan(1e-6)
    const aim = [SPOT.pillar.x - SPOT.mark.x, SPOT.pillar.y - SPOT.mark.y] as const, lies = [t.x - up.x, t.y - up.y] as const
    expect((aim[0] * lies[0] + aim[1] * lies[1]) / (Math.hypot(aim[0], aim[1]) * Math.hypot(lies[0], lies[1]))).toBeGreaterThan(0.999)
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

  it('third knock: up on his tail he tips over to one side once, past thirty degrees, pulls himself back through plumb in the picture of the shot, swings under eight degrees the other way, and stands plumb on his mark for the last four pictures before he is taken, no pose kept longer than eight pictures', () => {
    const fire = shot(T.beam), hit = shot(T.taken), plumb = keyAt(BEATING, hit).point
    let most = 0, least = 0, crests = 0
    for (let b = shot(T.lifts + 0.28, 1); b <= hit + STEP / 2; b += STEP) {
      const by = keyAt(BEATING, b).point - plumb
      if (by > 5 && by > keyAt(BEATING, b - STEP).point - plumb && by >= keyAt(BEATING, b + STEP).point - plumb) crests++
      most = Math.max(most, by)
      least = Math.min(least, by)
      expect(across(b, SPOT.mark.x, SPOT.mark.y)).toBeLessThan(9)
      expect(Math.min(...edges(heroBeating(b).state.pose).map((c) => c.z))).toBeLessThan(6)
    }
    expect(crests).toBe(1)
    expect(most).toBeGreaterThan(30)
    expect(most).toBeLessThan(40)
    expect(least).toBeLessThan(-4)
    expect(least).toBeGreaterThan(-8)
    expect(Math.abs(keyAt(BEATING, fire).point - plumb)).toBeLessThan(0.5)
    expect(across(fire, SPOT.mark.x, SPOT.mark.y)).toBeLessThan(0.2)
    for (let n = 0; n <= 3; n++) expect(heroBeating(hit - n * STEP).state).toEqual(heroBeating(hit).state)
    expect(idles(shot(T.lifts + 0.28, 1), hit)).toBeLessThanOrEqual(7)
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

  it('under the falling top he heaves himself up three times where he lies, each heave lower than the last, a quarter at most and the third under a tenth, flat between them and flat for the last seven pictures before it lands, no pose kept longer than eight', () => {
    const hit = shot(T.thump), from = hit - 50 * STEP, crests: number[] = []
    for (let b = from; b <= hit + STEP / 2; b += STEP) {
      const up = keyAt(BEATING, b).up
      if (up > 0.01 && up > keyAt(BEATING, b - STEP).up && up >= keyAt(BEATING, b + STEP).up) crests.push(up)
      expect(across(b, SPOT.skid.x, SPOT.skid.y)).toBeLessThan(1e-6)
    }
    expect(crests.length).toBe(3)
    const [first = 0, second = 0, third = 0] = crests
    expect(first).toBeGreaterThan(0.2)
    expect(first).toBeLessThanOrEqual(0.25)
    expect(second).toBeLessThan(first * 0.7)
    expect(third).toBeLessThan(second * 0.7)
    expect(third).toBeLessThan(0.1)
    for (let n = 0; n <= 6; n++) expect(heroBeating(hit - n * STEP).state).toEqual(heroBeating(hit).state)
    expect(idles(from - 2 * STEP, hit)).toBeLessThanOrEqual(7)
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

  it('15.3: his tip comes up off the floor where he lies, then he is upright on the same spot and at rest in the picture of 15.4', () => {
    expect(gone(T.dazed - 0.15, T.dazed)).toBe(0)
    const lift = tip(T.dazed + 0.3).z - tip(T.dazed).z
    expect(lift).toBeGreaterThan(20)
    expect(lift).toBeLessThan(45)
    expect(gone(T.dazed + 0.3, shot(T.dazed + 0.6, 2))).toBe(0)
    const up = keyAt(BEATING, T.dazed + 0.85)
    expect([up.x, up.y, up.up]).toEqual([SPOT.skid.x, SPOT.skid.y, 1])
    for (let b = T.dazed; b <= T.goes; b += STEP) expect(across(b, SPOT.skid.x, SPOT.skid.y)).toBeLessThan(1e-6)
    expect(gone(T.dazed + 0.85, shot(T.goes))).toBe(0)
  })

  it('15.3: with his tip raised he looks one way only, to the page right, turning thirty degrees in three pictures, keeping the look for six and coming back in three, never the other way, his place unmoved and no pose kept longer than eight pictures', () => {
    const from = shot(T.dazed + 0.3), base = keyAt(BEATING, T.dazed + 0.3).point
    const by = (b: number): number => keyAt(BEATING, b).point - base
    expect(Math.abs(by(from - STEP))).toBeLessThan(0.5)
    expect(by(from)).toBeLessThan(-2)
    expect(by(from + STEP)).toBeLessThan(by(from))
    expect(Math.abs(by(from + 2 * STEP) + 30)).toBeLessThan(1e-6)
    for (let n = 3; n <= 7; n++) expect(heroBeating(from + n * STEP).state).toEqual(heroBeating(from + 2 * STEP).state)
    expect(by(from + 8 * STEP)).toBeGreaterThan(by(from + 7 * STEP))
    expect(by(from + 9 * STEP)).toBeGreaterThan(by(from + 8 * STEP))
    expect(by(from + 9 * STEP)).toBeLessThan(-2)
    expect(Math.abs(by(from + 10 * STEP))).toBeLessThan(1e-6)
    for (let n = 0; n <= 10; n++) {
      expect(by(from + n * STEP)).toBeLessThan(1e-6)
      expect(keyAt(BEATING, from + n * STEP).up).toBe(keyAt(BEATING, T.dazed + 0.3).up)
    }
    expect(tip(from + 2 * STEP).x - tip(T.dazed + 0.3).x).toBeGreaterThan(25)
    expect(idles(shot(T.dazed, 1), shot(T.dazed + 0.85))).toBeLessThanOrEqual(7)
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

  it('15.4 to 16.3: on every picture of his run no point of his outline, his far end among them, steps more than twice as far as his place does, and none steps against the way his place goes; nearing the corner he comes up from his running lean to straight over nine pictures, his far end slowing, and goes back into it over nine more, his far end quickening, by no more than six degrees a picture', () => {
    const go = shot(T.goes), end = shot(T.sags), pictures = Math.round((end - go) * FRAMES)
    const place = (b: number): [number, number] => [at(b)[0], at(b)[1] - at(b)[2]]
    const seen = (b: number): [number, number][] => edges(heroBeating(b).state.pose).map((c) => [c.x, c.y - c.z])
    const points = (b: number): number => keyAt(BEATING, b).point
    const start = seen(go), spot = place(go)
    const reach = (i: number): number => Math.hypot(start[i]![0] - spot[0], start[i]![1] - spot[1])
    const far = start.reduce((most, _, i) => (reach(i) > reach(most) ? i : most), 0)
    const even = Math.hypot(place(go + 2 * STEP)[0] - place(go + STEP)[0], place(go + 2 * STEP)[1] - place(go + STEP)[1])
    const leans = points(go + STEP)
    let turned = 1
    for (let n = 2; n < pictures; n++) if (across(go + n * STEP, SPOT.corner.x, SPOT.corner.y) < across(go + turned * STEP, SPOT.corner.x, SPOT.corner.y)) turned = n
    let least = Infinity, most = 0, slowest = 0, fastest = 0
    for (let n = 1; n <= pictures; n++) {
      const b = go + n * STEP, here = place(b), was = place(b - STEP), run: [number, number] = [here[0] - was[0], here[1] - was[1]], step = Math.hypot(run[0], run[1])
      expect(step).toBeGreaterThan(12)
      const now = seen(b), before = seen(b - STEP)
      now.forEach((c, i) => {
        const moved: [number, number] = [c[0] - before[i]![0], c[1] - before[i]![1]]
        expect(Math.hypot(moved[0], moved[1])).toBeLessThanOrEqual(2 * step)
        expect(moved[0] * run[0] + moved[1] * run[1]).toBeGreaterThanOrEqual(0)
      })
      const ends = Math.hypot(now[far]![0] - before[far]![0], now[far]![1] - before[far]![1])
      if (ends < least) { least = ends; slowest = n }
      if (ends > most) { most = ends; fastest = n }
      expect(Math.abs(points(b) - points(b - STEP))).toBeLessThanOrEqual(6)
      if (Math.abs(n - turned) >= 10) expect(points(b)).toBeCloseTo(leans, 6)
      else if (Math.abs(n - turned) <= 7) expect(Math.abs(points(b) - leans)).toBeGreaterThan(1)
    }
    expect(Math.abs((((leans % 360) + 360) % 360) - 90)).toBeGreaterThan(25)
    expect(Math.abs((((points(go + turned * STEP) % 360) + 360) % 360) - 90)).toBeLessThan(1)
    expect(least).toBeLessThan(0.75 * even)
    expect(most).toBeGreaterThan(1.25 * even)
    expect(slowest).toBeLessThan(turned)
    expect(fastest).toBeGreaterThan(turned)
  })

  it('16.3: at the far end he is thrown flat and slides back along the slab toward its near end, fast at first, a body length in all, turning half round on the floor until his tip points at the near end; then he stands, leaning that way, with no pose kept longer than eight pictures between the hit and his standing', () => {
    const hit = shot(T.sags), line = Math.hypot(SPOT.far.x - SPOT.near.x, SPOT.far.y - SPOT.near.y)
    for (let n = 0; n < 3; n++) {
      expect(pace(hit + n * STEP)).toBeGreaterThan(15)
      expect(Math.hypot(at(hit + (n + 1) * STEP)[0] - SPOT.near.x, at(hit + (n + 1) * STEP)[1] - SPOT.near.y)).toBeLessThan(Math.hypot(at(hit + n * STEP)[0] - SPOT.near.x, at(hit + n * STEP)[1] - SPOT.near.y))
    }
    const back = Math.hypot(SPOT.far.x - SPOT.seesaw.x, SPOT.far.y - SPOT.seesaw.y)
    expect(back).toBeCloseTo(HERO.scale * STAND.tip[1], 6)
    expect(Math.abs((SPOT.seesaw.x - SPOT.far.x) * (SPOT.near.y - SPOT.far.y) - (SPOT.seesaw.y - SPOT.far.y) * (SPOT.near.x - SPOT.far.x)) / line).toBeLessThan(1e-6)
    const lain = T.sags + 0.6 + 4 * STEP
    const down = keyAt(BEATING, hit + 3 * STEP), lies = keyAt(BEATING, lain)
    expect(down.up).toBeLessThan(0.2)
    for (let b = T.thump; b <= shot(T.tossed); b += STEP) expect(tip(b).z).toBeGreaterThanOrEqual(0)
    expect([lies.x, lies.y, lies.h, lies.up]).toEqual([SPOT.seesaw.x, SPOT.seesaw.y, HERO.flat, 0])
    expect(keyAt(BEATING, hit + 3 * STEP + STEP / 10).point - lies.point).toBeGreaterThan(175)
    expect(keyAt(BEATING, hit + 3 * STEP + STEP / 10).point - lies.point).toBeLessThanOrEqual(180)
    const FOOT = [[1153.3, 473.4], [1147.4, 493.4], [1136.7, 505.9], [1100.9, 508.1]] as const
    const clear = (c: { x: number; y: number }): number => Math.min(...FOOT.slice(1).map(([bx, by], i) => {
      const [ax, ay] = FOOT[i] ?? [bx, by], dx = bx - ax, dy = by - ay, u = Math.min(1, Math.max(0, ((c.x - ax) * dx + (c.y - ay) * dy) / (dx * dx + dy * dy)))
      return Math.hypot(c.x - ax - u * dx, c.y - ay - u * dy)
    }))
    for (let b = hit + 4 * STEP; b <= shot(lain, 1); b += STEP) for (const c of edges(heroBeating(b).state.pose)) if (c.z < 40) expect(clear(c), `picture ${Math.round(b * FRAMES)}`).toBeGreaterThanOrEqual(10)
    const t = tip(lain)
    const aim = Math.atan2(t.y - lies.y, t.x - lies.x) - Math.atan2(SPOT.near.y - lies.y, SPOT.near.x - lies.x)
    expect(Math.abs((aim * 180) / Math.PI)).toBeLessThan(1)
    expect(gone(lain, T.looks - 0.25)).toBe(0)
    expect(idles(hit + STEP, shot(T.looks))).toBeLessThanOrEqual(7)
    const up = keyAt(BEATING, T.looks)
    expect([up.x, up.y, up.up]).toEqual([SPOT.seesaw.x, SPOT.seesaw.y, 1])
    expect(tip(T.looks).x).toBeLessThan(up.x)
    expect(gone(T.looks, shot(T.tossed))).toBe(0)
    expect((T.tossed - T.looks) * FRAMES).toBeGreaterThan(28)
  })

  it('16.4: stood up on the slab he rocks three times, to one side, the other and the first again, each rock smaller than the last, his low edge on the floor throughout, and he is motionless only in the last two pictures before he goes up', () => {
    const from = shot(T.looks), hit = shot(T.tossed), plumb = keyAt(BEATING, hit).point, rocks: number[] = []
    const by = (b: number): number => keyAt(BEATING, b).point - plumb
    for (let b = from + STEP; b <= hit + STEP / 2; b += STEP) {
      if (Math.abs(by(b)) > 2 && Math.abs(by(b)) > Math.abs(by(b - STEP)) && Math.abs(by(b)) >= Math.abs(by(b + STEP))) rocks.push(by(b))
      expect(across(b, SPOT.seesaw.x, SPOT.seesaw.y)).toBeLessThan(9)
      expect(Math.min(...edges(heroBeating(b).state.pose).map((c) => c.z))).toBeLessThan(1.5)
    }
    expect(rocks.length).toBe(3)
    const [first = 0, second = 0, third = 0] = rocks
    expect(Math.abs(first)).toBeGreaterThan(18)
    expect(first * second).toBeLessThan(0)
    expect(second * third).toBeLessThan(0)
    expect(Math.abs(second)).toBeLessThan(Math.abs(first) * 0.8)
    expect(Math.abs(third)).toBeLessThan(Math.abs(second) * 0.8)
    expect(heroBeating(hit - STEP).state).toEqual(heroBeating(hit).state)
    expect(heroBeating(hit - 2 * STEP).state).not.toEqual(heroBeating(hit).state)
    expect(idles(from, hit)).toBeLessThanOrEqual(7)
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
