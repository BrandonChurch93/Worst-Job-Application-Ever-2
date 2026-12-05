import { describe, expect, it } from 'vitest'
import { PANES } from '../src/arena/layout'
import { plateTop } from '../src/arena/wounds/feet'
import { HOLES, inMouth, lx, ly, wedgesOf } from '../src/arena/wounds/plan'
import { OUTLINE, UNIT } from '../src/cursor/contract'
import { heroHush } from '../src/cursor/fight/hush'
import { HERO, beat } from '../src/cursor/fight/plain'
import { SECOND, SECOND_AT, SECOND_BLOWS, SECOND_PLACE, heroSecond, mirrored, secondFist, secondGlow } from '../src/cursor/fight/second'
import { POSES, STAND, bodyAt, palmsAt, shoulderOf, tilt, toPage, type StandPose } from '../src/cursor/stand/rig'
import { GRID } from '../src/scenes/fight/clock/table'
import { acted } from '../src/scenes/fight/clock/plan53'

const FRAMES = GRID.beatSeconds * GRID.fps
const T = SECOND_AT
const SPOT = SECOND_PLACE
const he = heroSecond
const frame = (b: number): number => Math.round(b * FRAMES)
const on = (f: number): StandPose => he(f / FRAMES)
const gone = (f: number): number => Math.hypot(on(f).x - on(f - 1).x, on(f).y - on(f - 1).y, on(f).ground - on(f - 1).ground)
const page = (f: number): number => Math.hypot(on(f).x - on(f - 1).x, on(f).y - on(f - 1).y)
const hand = (p: StandPose, i: 0 | 1): { x: number; y: number; z: number } => toPage(p, p.hands[i][0], p.hands[i][1], p.hands[i][2])
const from = (q: { x: number; y: number }, c: { x: number; y: number }): number => Math.hypot(q.x - c.x, q.y - c.y)
const span = (p: StandPose): number => Math.abs(p.hands[1][0] - p.hands[0][0])
const edge = (p: StandPose): { x: number; y: number; z: number }[] => OUTLINE.map(([ox, oy]) => {
  const dx = (ox - STAND.pivot[0]) * UNIT, dy = (STAND.pivot[1] - oy) * UNIT * p.stretch, c = Math.cos(p.lean), s = Math.sin(p.lean)
  return toPage(p, p.hip[0] + dx * c - dy * s, p.hip[1] + dx * s + dy * c, 0)
})
const stir = (f: number): number => { const a = edge(on(f)), b = edge(on(f - 1)); return Math.max(...a.map((q, i) => Math.hypot(q.x - b[i]!.x, q.y - b[i]!.y, q.z - b[i]!.z))) }
const alike = (a: number, z: number): number => { let run = 1, most = 1; for (let f = a + 1; f <= z; f++) { run = stir(f) >= 4 ? 1 : run + 1; most = Math.max(most, run) } return most }
const seen = (f: number): StandPose => on(acted(f))
const drift = (f: number): number => Math.hypot(seen(f).x - seen(f - 1).x, seen(f).y - seen(f - 1).y, seen(f).ground - seen(f - 1).ground)
const shift = (f: number): number => { const a = edge(seen(f)), b = edge(seen(f - 1)); return Math.max(...a.map((q, i) => Math.hypot(q.x - b[i]!.x, q.y - b[i]!.y, q.z - b[i]!.z))) }
const same = (a: number, z: number): number => { let run = 1, most = 1; for (let f = a + 1; f <= z; f++) { run = shift(f) >= 4 ? 1 : run + 1; most = Math.max(most, run) } return most }
const shoe = (f: number, i: 0 | 1): { x: number; y: number; z: number } => toPage(on(f), on(f).feet[i][0], on(f).feet[i][1], 0)
const FIRST = frame(T.begins), LAST = frame(T.joins)
const KIT = import.meta.glob<{ evenThrown?: (c: { at(name: string): number; today(n: number): { frame: number } | null }, n: number) => { near(x: number, y: number, z: number): { far: number } } | null }>('../src/scenes/fight/kit/machine-even.ts', { eager: true })
const thrown = Object.values(KIT)[0]?.evenThrown

describe('his keys with limbs for bars 35 through 41 of the longer fight', () => {
  it('keys never run backward, the named moments are in order and each falls on a beat or a half beat', () => {
    for (let i = 1; i < SECOND.length; i++) expect(SECOND[i]!.b).toBeGreaterThanOrEqual(SECOND[i - 1]!.b)
    const order = Object.values(T)
    for (let i = 1; i < order.length; i++) expect(order[i]!).toBeGreaterThanOrEqual(order[i - 1]!)
    for (const b of order) expect(Number.isInteger(b * 2)).toBe(true)
    expect(SECOND[0]!.b).toBe(beat(35, 1))
    expect(SECOND[SECOND.length - 1]!.b).toBe(beat(42, 1))
  })

  it('is a plain function of the beat, one size on every picture and that the size the film draws him at, never under the floor, and his stretch stays inside the poses he already has', () => {
    for (let f = FIRST; f <= LAST; f++) {
      const p = on(f)
      expect(on(f)).toEqual(p)
      expect(p.scale).toBe(HERO.scale)
      expect(p.ground).toBeGreaterThanOrEqual(0)
      expect(p.stretch).toBeGreaterThanOrEqual(POSES.knees.stretch - 1e-9)
      expect(p.stretch).toBeLessThanOrEqual(POSES.fireOver.stretch + 1e-9)
      for (const v of [p.x, p.y, p.ground, p.lean, p.tip ?? 0]) expect(Number.isFinite(v)).toBe(true)
    }
  })

  it('hands over to the keys of bar 42 with the very same pose, at the size the film draws both', () => {
    expect(heroHush(beat(42, 1)).tip).toBeUndefined()
    expect(he(beat(42, 1))).toEqual({ ...heroHush(beat(42, 1)), tip: 0, scale: HERO.scale })
  })

  it('a pose turned to face the other way turns back into itself', () => {
    for (const p of [POSES.ready, POSES.fire, POSES.charge0, POSES.knees]) {
      const back = mirrored(mirrored(p))
      expect(back.hip).toEqual(p.hip)
      expect(back.hands).toEqual(p.hands)
      expect(back.feet).toEqual(p.feet)
      expect(back.lean).toBeCloseTo(p.lean, 12)
      expect(back.bear ?? 0).toBeCloseTo(p.bear ?? 0, 12)
    }
    expect(mirrored(POSES.fire).hands[0][0]).toBeLessThan(0)
  })

  it('bar 35: he stays on the one spot of the lid where bar 34 left him and sinks by six stages, one to each half beat, peering in and shrinking back in each, his fists lower after each and a shoe lifted and set down again in three of them; then he leans in, draws back, holds an open hand out toward the word and snatches it away, and only in the last three pictures does the open hand come down, its fingertips on the lid short of the word; no shoe, knee, wrist or open fingertip of his passes the near line and no heel the far one, and no stretch of over seven pictures passes with his middle, hands and feet all under four page pixels a picture', () => {
    const start = he(T.begins), end = frame(T.burst), S = HERO.scale
    const near = SPOT.word.x - 55, back = SPOT.word.x - 99
    const lid = (x: number): number => SPOT.seat.h + SPOT.slope * (x - SPOT.seat.x)
    const marks = (p: StandPose): { x: number; y: number; z: number }[] => [bodyAt(p), hand(p, 0), hand(p, 1), toPage(p, p.feet[0][0], p.feet[0][1], 0), toPage(p, p.feet[1][0], p.feet[1][1], 0)]
    const stirs = (f: number): number => { const was = marks(on(f - 1)), now = marks(on(f)); return Math.max(...was.map((q, i) => Math.hypot(now[i]!.x - q.x, now[i]!.y - q.y, now[i]!.z - q.z))) }
    const fists = (f: number): number => hand(on(f), 0).z + hand(on(f), 1).z
    const sole = (p: StandPose, i: 0 | 1): { x: number; y: number; z: number } => toPage(p, p.feet[i][0], p.feet[i][1], 0)
    const inBody = (p: StandPose, ux: number, uy: number): [number, number] => {
      const dx = (ux - STAND.pivot[0]) * UNIT, dy = (STAND.pivot[1] - uy) * UNIT * p.stretch, c = Math.cos(p.lean), s = Math.sin(p.lean)
      return [p.hip[0] + dx * c - dy * s, p.hip[1] + dx * s + dy * c]
    }
    const knee = (p: StandPose, i: 0 | 1): number => {
      const h = inBody(p, STAND.hips[i]![0], STAND.hips[i]![1]), ax = p.feet[i][0], ay = p.feet[i][1] + STAND.ankle, dx = ax - h[0], dy = ay - h[1], d = Math.max(1e-3, Math.hypot(dx, dy))
      const bend = d < STAND.leg ? Math.sqrt((STAND.leg * STAND.leg - d * d) / 4) : 0
      const cx = (h[0] + ax) / 2 + (-dy / d) * (bend * 2 + 1.5) * p.knees[i]
      return toPage(p, 0.25 * h[0] + 0.5 * cx + 0.25 * ax, 0, 0).x
    }
    const tip = (p: StandPose): { x: number; y: number; z: number } => {
      const s = shoulderOf(p, 1), w = p.hands[1], d = Math.hypot(w[0] - s[0], w[1] - s[1])
      return toPage(p, w[0] + ((w[0] - s[0]) / d) * SPOT.fingers, w[1] + ((w[1] - s[1]) / d) * SPOT.fingers, w[2])
    }
    expect(from(start, SPOT.seat)).toBeLessThan(0.01)
    expect(SPOT.word.x - SPOT.seat.x).toBe(SPOT.rides)
    expect(start.hip).toEqual([-1, 27])
    expect(start.lean).toBeCloseTo(-0.14, 9)
    expect(start.hands).toEqual([[4, 44, 8], [14, 50, 10]])
    expect(start.feet).toEqual([[-0.5, 0], [1.5, 0]])
    expect(start.grip).toEqual([1, 1])
    for (let f = FIRST; f <= end; f++) {
      const p = on(f)
      expect(from(p, SPOT.seat)).toBeLessThan(0.01)
      expect(p.ground).toBe(SPOT.seat.h)
      expect(tilt(p)).toBeCloseTo(Math.PI / 2, 9)
      for (const i of [0, 1] as const) {
        const at = sole(p, i)
        expect(at.x - (STAND.shoe[0] * 0.72 - 2) * S).toBeGreaterThanOrEqual(back)
        expect(at.x + (STAND.shoe[0] * 1.18 + 2) * S).toBeLessThanOrEqual(near)
        expect(at.z).toBeGreaterThanOrEqual(lid(at.x) - 0.5)
        expect(hand(p, i).x).toBeLessThanOrEqual(near - 7)
        if (f > FIRST) expect(knee(p, i)).toBeLessThanOrEqual(near)
      }
      if (p.grip[1] < 1) expect(tip(p).x).toBeLessThanOrEqual(near)
    }
    let shifts = 0
    for (let k = 0; k < 6; k++) {
      const f = frame(T.begins + k / 2), was = on(f), up = on(f + 1), in3 = on(f + 4), out = on(f + 9), now = on(f + 12)
      expect(fists(f + 12)).toBeLessThan(fists(f) - 8)
      expect(now.hip[1]).toBeLessThan(was.hip[1] - 0.4)
      expect(in3.lean).toBeLessThan(was.lean - 0.12)
      expect(out.lean).toBeGreaterThan(in3.lean + 0.15)
      expect(bodyAt(in3).x).toBeGreaterThan(bodyAt(out).x + 3)
      for (const i of [0, 1] as const) {
        expect(sole(now, i).z).toBeLessThan(lid(sole(now, i).x) + 0.01)
        if (Math.abs(now.feet[i][0] - was.feet[i][0]) < 0.5) continue
        shifts++
        expect(sole(up, i).z - lid(sole(up, i).x)).toBeGreaterThan(3)
      }
    }
    expect(shifts).toBe(3)
    expect(fists(frame(T.stops)) - fists(FIRST)).toBeLessThan(-50)
    const stood = marks(on(frame(T.stops)))
    let lean = 0
    for (let f = frame(T.stops); f <= end; f++) {
      const p = on(f), m = marks(p)
      expect(from(m[3]!, stood[3]!)).toBeLessThan(0.01)
      expect(from(m[4]!, stood[4]!)).toBeLessThan(0.01)
      lean = Math.max(lean, -p.lean)
      if (f <= end - 3) expect(hand(p, 1).z - lid(hand(p, 1).x)).toBeGreaterThan(15)
    }
    expect(lean).toBeGreaterThan(0.38)
    expect(on(frame(T.stops) + 10).lean).toBeGreaterThan(-0.06)
    const held = frame(T.stops + 0.5) + 4, offer = on(held), reach = tip(offer), gone8 = on(held + 5)
    expect(offer.grip[1]).toBe(0)
    expect(reach.x).toBeGreaterThan(SPOT.word.x - SPOT.short)
    expect(reach.z - lid(reach.x)).toBeGreaterThan(8)
    expect(reach.z - lid(reach.x)).toBeLessThan(20)
    expect(hand(gone8, 1).x).toBeLessThan(hand(offer, 1).x - 10)
    expect(hand(gone8, 1).z).toBeGreaterThan(hand(offer, 1).z + 15)
    expect(gone8.lean).toBeGreaterThan(offer.lean + 0.2)
    const p = on(end), h = tip(p)
    expect(Math.abs(h.x - (SPOT.word.x - SPOT.short))).toBeLessThan(1)
    expect(Math.abs(h.z - lid(h.x))).toBeLessThan(1)
    expect(Math.abs(h.y - SPOT.word.y)).toBeLessThan(10)
    expect(p.grip[1]).toBeLessThan(0.01)
    let rest = 0, most = 0
    for (let f = FIRST + 1; f <= end; f++) {
      rest = stirs(f) < 4 ? rest + 1 : 0
      most = Math.max(most, rest)
    }
    expect(most).toBeLessThanOrEqual(7)
  })

  it('36.1: off the lid he goes up 20 px or more a picture and further from the word on every picture until he is 30 over where he stood, and in those pictures no wrist, knee or shoe of his is past the near line', () => {
    const f = frame(T.burst), S = HERO.scale, near = SPOT.word.x - 55
    let n = f + 1
    for (; on(n - 1).ground < SPOT.seat.h + 30; n++) {
      const p = on(n)
      expect(p.ground - on(n - 1).ground).toBeGreaterThanOrEqual(20)
      expect(p.x).toBeLessThan(on(n - 1).x - 5)
      for (const i of [0, 1] as const) {
        expect(hand(p, i).x).toBeLessThanOrEqual(near - 7)
        expect(toPage(p, p.feet[i][0], p.feet[i][1], 0).x + (STAND.shoe[0] * 1.18 + 2) * S).toBeLessThanOrEqual(near)
      }
    }
    expect(n - f).toBeGreaterThanOrEqual(3)
  })

  it('36.1: still on the burst frame, gone 20 px or more by the next, and his arms open over three frames, not one', () => {
    const f = frame(T.burst)
    expect(gone(f)).toBeLessThan(0.01)
    expect(gone(f + 1)).toBeGreaterThanOrEqual(20)
    expect(on(f + 1).ground).toBeGreaterThan(on(f).ground + 15)
    expect(span(on(f + 1))).toBeGreaterThan(span(on(f)))
    expect(span(on(f + 2))).toBeGreaterThan(span(on(f + 1)) + 5)
    expect(span(on(f + 3))).toBeGreaterThan(span(on(f + 2)) + 5)
    let top = 0
    for (let n = f; n <= frame(T.gun); n++) top = Math.max(top, on(n).ground)
    expect(top).toBeGreaterThan(SPOT.tops.thrown - 10)
    expect(top).toBeLessThanOrEqual(SPOT.tops.thrown + 1)
  })

  it('36.2+ to 36.4: down at the far gun, flat while he lies, kneeling by 36.3, upright and standing by 36.4', () => {
    const lies = on(frame(T.gun) + 2)
    expect(from(lies, SPOT.gun0)).toBeLessThan(0.01)
    expect(lies.ground).toBe(0)
    expect(tilt(lies)).toBeCloseTo(0, 9)
    const knee = on(frame(T.knee) + 1)
    expect(Math.abs(knee.hip[1] - POSES.knees.hip[1])).toBeLessThan(0.5)
    expect(tilt(knee)).toBeCloseTo(Math.PI / 2, 6)
    const up = on(frame(T.up))
    expect(up.hip[1]).toBeGreaterThan(POSES.ready.hip[1] - 0.5)
    expect(from(up, SPOT.gun0)).toBeLessThan(0.01)
  })

  it('36.4+ to 37.3: leaving the hole along one straight line and then level along the width, at one even pace, into the punch', () => {
    const a = frame(T.leaps) + 2, z = frame(T.punch)
    let turned = 0
    for (let f = a; f <= z; f++) {
      expect(page(f)).toBeGreaterThan(10)
      expect(page(f)).toBeLessThan(13)
      const p = on(f)
      if (p.y < SPOT.strikes.y - 0.01) {
        const t = (p.y - SPOT.gun0.y) / (SPOT.strikes.y - SPOT.gun0.y)
        expect(Math.abs(p.x - (SPOT.gun0.x + (SPOT.crater.x - SPOT.gun0.x) * t))).toBeLessThan(0.5)
      } else turned++
    }
    expect(turned).toBeGreaterThan(5)
    const c = on(z), fist = hand(c, 0)
    expect(from(fist, SPOT.helm)).toBeLessThan(1.5)
    expect(Math.abs(fist.z - SPOT.helm.h)).toBeLessThan(1.5)
    expect(hand(on(z - 3), 0).x).toBeLessThan(fist.x - 100)
    expect(gone(z + 1)).toBeLessThan(0.5)
    expect(secondFist(T.punch)).toBe(1)
  })

  it('37.3 to 38.1: off the blow he leaps back to page-left, his first picture the fastest, lands and coils on the floor with eight pictures or fewer at rest before 37.4; from 37.4 he springs after the hull faster every picture and goes into the swing at three quarters of its first step or more, a long straight run that bends once round to the foot side, no corner over thirty degrees in the leap, the run, the bend or where they meet the swing', () => {
    const z = frame(T.punch), a = frame(T.follows), d0 = frame(T.dives)
    const marks = (p: StandPose): { x: number; y: number; z: number }[] => [bodyAt(p), hand(p, 0), hand(p, 1), toPage(p, p.feet[0][0], p.feet[0][1], 0), toPage(p, p.feet[1][0], p.feet[1][1], 0)]
    const stirs = (f: number): number => { const was = marks(on(f - 1)), now = marks(on(f)); return Math.max(...was.map((q, i) => Math.hypot(now[i]!.x - q.x, now[i]!.y - q.y))) }
    const bends = (f: number): number => {
      const u = [on(f - 1).x - on(f - 2).x, on(f - 1).y - on(f - 2).y, on(f - 1).ground - on(f - 2).ground], v = [on(f).x - on(f - 1).x, on(f).y - on(f - 1).y, on(f).ground - on(f - 1).ground]
      return (u[0]! * v[0]! + u[1]! * v[1]! + u[2]! * v[2]!) / Math.hypot(...u) / Math.hypot(...v)
    }
    let down = z + 2
    while (on(down).ground > 0.5) down++
    expect(gone(z + 2)).toBeGreaterThan(25)
    for (let f = z + 3; f <= down; f++) {
      expect(gone(f)).toBeLessThan(gone(z + 2))
      expect(gone(f)).toBeGreaterThanOrEqual(4)
      expect(on(f).x).toBeLessThan(on(f - 1).x)
      expect(on(f).ground).toBeLessThan(on(f - 1).ground)
      expect(bends(f)).toBeGreaterThan(Math.cos((30 * Math.PI) / 180))
    }
    expect(down).toBeLessThanOrEqual(a - 4)
    expect(from(on(a), SPOT.after)).toBeLessThan(0.01)
    expect(on(a).ground).toBe(0)
    expect(SPOT.strikes.x - SPOT.after.x).toBeGreaterThan(100)
    let rest = 0, coils = 0
    for (let f = down + 1; f <= a; f++) {
      if (stirs(f) < 4) rest++
      else coils++
      expect(from(on(f), SPOT.after)).toBeLessThan(1)
    }
    expect(coils).toBeGreaterThanOrEqual(2)
    expect(rest).toBeGreaterThanOrEqual(3)
    expect(rest).toBeLessThanOrEqual(8)
    expect(gone(a + 1)).toBeGreaterThanOrEqual(4)
    for (let f = a + 2; f <= d0 + 1; f++) expect(gone(f)).toBeGreaterThan(gone(f - 1))
    expect(gone(d0) / gone(d0 + 1)).toBeGreaterThan(0.75)
    expect(SPOT.gains).toBeGreaterThan(2)
    for (let f = a + 1; f <= d0 - 8; f++) expect(on(f).x).toBeGreaterThan(on(f - 1).x + 4)
    for (let f = a + 3; f <= d0 + 2; f++) expect(bends(f)).toBeGreaterThan(Math.cos((30 * Math.PI) / 180))
    let most = 0
    for (let f = a + 2; f <= d0; f++) most = Math.max(most, SPOT.after.y - on(f).y)
    expect(most).toBeLessThan(90)
    for (let f = a + 1; f <= d0; f++) expect(on(f).ground).toBeGreaterThan(on(f - 1).ground)
  })

  it('37.4 to 38.2: after it off the floor; from 38.1 he swings round the foot side of the crown, no nearer its middle than the near figure and no further than the berth, low at first and rising each picture, then one bent line past the hull on its left hand and down, 25 px or more every picture, no corner in it, standing beyond the hull by 38.2', () => {
    for (let f = frame(T.follows) + 1; f < frame(T.lands); f++) expect(on(f).ground).toBeGreaterThan(0)
    const d0 = frame(T.dives), R = SPOT.reel, N = SPOT.swings
    for (let f = d0 + 2; f <= frame(T.lands) - 3; f++) expect(on(f).x).toBeGreaterThan(on(f - 1).x)
    const crown = (n: number): { x: number; y: number; a: number } => {
      const i = n < R[1].n ? 0 : 1, p = R[i]!, q = R[i + 1]!, t = (n - p.n) / (q.n - p.n), a = ((p.a + (q.a - p.a) * t) * Math.PI) / 180
      return { x: p.x + (q.x - p.x) * t + SPOT.crown * Math.cos(a), y: p.y + (q.y - p.y) * t + SPOT.crown * Math.sin(a), a }
    }
    const side = (n: number): number => { const c = crown(n), q = on(d0 + n); return Math.atan2((q.x - c.x) * Math.sin(c.a) - (q.y - c.y) * Math.cos(c.a), (q.x - c.x) * Math.cos(c.a) + (q.y - c.y) * Math.sin(c.a)) }
    for (let n = 0; n <= N; n++) {
      expect(from(on(d0 + n), crown(n))).toBeGreaterThan(SPOT.near - 4)
      expect(from(on(d0 + n), crown(n))).toBeLessThan(SPOT.berth + 4)
      if (n > 0) expect(side(n)).toBeGreaterThan(side(n - 1))
      if (n > 0) expect(on(d0 + n).ground).toBeGreaterThan(on(d0 + n - 1).ground)
    }
    expect(Math.abs(side(0))).toBeLessThan(0.25)
    expect(side(N)).toBeGreaterThan(1.5)
    expect(from(on(d0), SPOT.dives)).toBeLessThan(6)
    expect(on(d0).ground).toBeLessThan(170)
    expect(on(d0 + N).ground).toBeLessThan(280)
    expect(from(on(d0 + N), SPOT.over)).toBeLessThan(6)
    let top = 0
    for (let f = d0 + 1; f <= frame(T.lands); f++) {
      expect(gone(f)).toBeGreaterThanOrEqual(25)
      top = Math.max(top, on(f).ground)
      if (f < d0 + 2) continue
      const u = [on(f - 1).x - on(f - 2).x, on(f - 1).y - on(f - 2).y, on(f - 1).ground - on(f - 2).ground], v = [on(f).x - on(f - 1).x, on(f).y - on(f - 1).y, on(f).ground - on(f - 1).ground]
      expect((u[0]! * v[0]! + u[1]! * v[1]! + u[2]! * v[2]!) / Math.hypot(...u) / Math.hypot(...v)).toBeGreaterThan(Math.cos((30 * Math.PI) / 180))
    }
    expect(top).toBeLessThan(300)
    const down = on(frame(T.lands) + 1)
    expect(from(down, SPOT.faces)).toBeLessThan(0.01)
    expect(down.ground).toBe(0)
  })

  it('38.2 to 38.3+: a pace back from where he came down, never left of it, leaning one way and then the other, on the spot once more before the hop', () => {
    const a = frame(T.lands) + 1, z = frame(T.hops) - 6
    let far = 0
    for (let f = a; f <= z; f++) {
      const p = on(f)
      expect(p.ground).toBe(0)
      expect(p.x).toBeGreaterThanOrEqual(SPOT.faces.x - 0.01)
      far = Math.max(far, from(p, SPOT.faces))
    }
    expect(far).toBeGreaterThanOrEqual(12)
    expect(far).toBeLessThan(20)
    expect(on(a + 5).lean).toBeGreaterThan(0.1)
    expect(on(z).lean).toBeLessThan(-0.1)
  })

  it('38.3+: one hop on the spot, 100 px or more at its peak, down again ahead of the rows', () => {
    let top = 0
    for (let f = frame(T.hops) - 6; f <= frame(T.rows); f++) {
      const p = on(f)
      expect(from(p, SPOT.faces)).toBeLessThan(0.01)
      top = Math.max(top, p.ground)
    }
    expect(top).toBeGreaterThanOrEqual(100)
    expect(on(frame(T.hops)).ground).toBeGreaterThan(60)
    expect(on(frame(T.rows)).ground).toBe(0)
    expect(gone(frame(T.rows) + 2)).toBeLessThan(0.01)
    expect(gone(frame(T.rows) + 5)).toBeGreaterThan(2)
  })

  it('38.4: two short steps back as the pits come on, before he runs', () => {
    const a = frame(T.rows) + 3, z = a + 17
    for (let f = a + 1; f <= z; f++) {
      expect(on(f).x).toBeGreaterThanOrEqual(on(f - 1).x - 0.01)
      expect(on(f).ground).toBe(0)
    }
    const step = on(a + 11).x - SPOT.faces.x
    expect(step).toBeGreaterThan(8)
    expect(on(z).x - SPOT.faces.x).toBeCloseTo(2 * step, 0)
    expect(page(z + 6)).toBeGreaterThan(7)
  })

  it('38.4 to 39.2+: he runs the right half to its end, never back, 7 to 11 px a frame, over the trench in the air, stopped at the end wall', () => {
    const a = frame(T.rows) + 4, z = frame(T.bolt)
    for (let f = a + 1; f <= z; f++) expect(on(f).x).toBeGreaterThanOrEqual(on(f - 1).x - 0.01)
    for (let f = a + 22; f <= z - 6; f++) {
      expect(page(f)).toBeGreaterThan(7)
      expect(page(f)).toBeLessThan(11)
      expect(on(f).y).toBeGreaterThan(628)
      expect(on(f).y).toBeLessThan(642)
    }
    let over = 0
    for (let f = a; f <= z; f++) if (Math.abs(on(f).x - SPOT.trench.x) < 12) over = Math.max(over, on(f).ground)
    expect(over).toBeGreaterThanOrEqual(40)
    const end = on(z)
    expect(from(end, SPOT.end)).toBeLessThan(0.01)
    expect(end.ground).toBe(0)
    expect(gone(z)).toBeLessThan(0.01)
  })

  it('39.2+ to 39.4: the shot in his back sends him 24 px or more in its first frame, 400 up at its peak, ending flat by the near gun', () => {
    const f = frame(T.bolt)
    expect(gone(f + 1)).toBeGreaterThanOrEqual(24)
    expect(on(f + 1).y).toBeGreaterThan(on(f).y)
    let top = 0
    for (let n = f; n <= frame(T.hole); n++) top = Math.max(top, on(n).ground)
    expect(top).toBeGreaterThanOrEqual(400)
    const lies = on(frame(T.hole) + 2)
    expect(from(lies, SPOT.gun3)).toBeLessThan(0.01)
    expect(lies.ground).toBe(0)
    expect(tilt(lies)).toBeCloseTo(0, 9)
    expect(tilt(on(frame(T.kneels) + 1))).toBeCloseTo(Math.PI / 2, 6)
  })

  it('40.2+ to 40.4: one straight even flight, palms at his hip, and both palms on the mark on the blast frame, facing left, then four still frames in the film as it is played', () => {
    const a = frame(T.flies) + 2, z = frame(T.blast)
    for (let f = a; f <= z; f++) {
      expect(page(f)).toBeGreaterThan(12)
      expect(page(f)).toBeLessThan(15)
      const p = on(f)
      const t = (p.x - SPOT.gun3.x) / (SPOT.fires.x - SPOT.gun3.x)
      expect(Math.abs(p.y - (SPOT.gun3.y + (SPOT.fires.y - SPOT.gun3.y) * t))).toBeLessThan(0.5)
    }
    const palms = palmsAt(on(z))!
    expect(from(palms, SPOT.side)).toBeLessThan(1.5)
    expect(Math.abs(palms.z - SPOT.side.h)).toBeLessThan(1.5)
    expect(palms.face.x).toBeLessThan(-0.99)
    for (let n = 1; n <= 4; n++) expect(drift(z + n)).toBeLessThan(0.5)
    expect(palmsAt(on(z - 6))!.x).toBeGreaterThan(on(z - 6).x - 30)
    expect(secondGlow(T.flies)).toBe(0)
    expect(secondGlow(T.blast)).toBe(1)
    expect(secondGlow(T.falls)).toBe(0)
  })

  it('bars 35 through 41: never more than eight pictures running with his middle, both hands and both feet each moving under a pixel', () => {
    const marks = (p: StandPose): { x: number; y: number; z: number }[] => [bodyAt(p), hand(p, 0), hand(p, 1), toPage(p, p.feet[0][0], p.feet[0][1], 0), toPage(p, p.feet[1][0], p.feet[1][1], 0)]
    const stirs = (f: number): number => { const was = marks(on(f - 1)), now = marks(on(f)); return Math.max(...was.map((q, i) => Math.hypot(now[i]!.x - q.x, now[i]!.y - q.y, now[i]!.z - q.z))) }
    let run = 0, worst = 0
    for (let f = FIRST + 1; f <= LAST; f++) {
      run = stirs(f) < 1 ? run + 1 : 0
      worst = Math.max(worst, run)
    }
    expect(worst).toBeLessThanOrEqual(8)
  })

  it('bar 41: he holds to the lip through the wait, fists up from 41.3, slow where his leap peaks when he is caught, 25 px or more away one picture later and that step 50 px or longer, then along one straight line, across the left pane on 41.4+, every point of his outline 100 or more up as he crosses, slower on every picture, never sinking, turning one way, to within half a pixel of where bar 42 has him', () => {
    const z = frame(T.swipe)
    for (let f = frame(T.spent) + 8; f <= z - 8; f++) {
      expect(from(on(f), SPOT.lip)).toBeLessThan(0.01)
      expect(on(f).ground).toBe(0)
    }
    expect(on(frame(T.fists) + 1).grip).toEqual([1, 1])
    expect(secondFist(T.fists)).toBe(1)
    const c = on(z), m = bodyAt(c)
    expect(from(c, SPOT.swipe)).toBeLessThan(0.5)
    expect(m.z).toBeGreaterThanOrEqual(150)
    expect(m.z).toBeLessThanOrEqual(173)
    expect(gone(z)).toBeLessThan(3)
    expect(gone(z + 1)).toBeGreaterThanOrEqual(25)
    const line = { x: SPOT.touch.x - SPOT.swipe.x, y: SPOT.touch.y - SPOT.swipe.y }
    const all = Math.hypot(line.x, line.y)
    const along = (f: number): number => ((on(f).x - on(f - 1).x) * line.x + (on(f).y - on(f - 1).y) * line.y) / all
    expect(along(z + 1)).toBeGreaterThanOrEqual(3 * Math.abs(along(z)))
    expect(along(z + 1) / page(z + 1)).toBeGreaterThan(0.999)
    const met = heroHush(T.joins), g = frame(T.breaks), rail = PANES[0]!.x
    expect(SPOT.pane.x).toBe(rail)
    expect(from(on(g), SPOT.pane)).toBeLessThan(2)
    expect(SPOT.pane.y).toBeGreaterThan(PANES[0]!.y0)
    expect(SPOT.pane.y).toBeLessThan(PANES[0]!.y1)
    expect(Math.abs(on(g).ground - SPOT.pane.h)).toBeLessThan(0.5)
    for (let f = z + 1; f <= LAST; f++) if (f !== g) expect(Math.sign(on(f).x - rail)).toBe(f < g ? 1 : -1)
    expect(page(z + 1)).toBeGreaterThanOrEqual(50)
    for (let f = z + 2; f <= LAST; f++) expect(page(f)).toBeLessThan(page(f - 1))
    expect(Math.min(...edge(on(g)).map((q) => q.z))).toBeGreaterThanOrEqual(100)
    for (let f = z + 2; f <= LAST; f++) {
      expect(along(f) / page(f)).toBeGreaterThan(0.999)
      expect(on(f).ground).toBeGreaterThanOrEqual(on(f - 1).ground)
      expect(on(f).lean).toBeGreaterThan(on(f - 1).lean)
    }
    expect(heroHush(T.joins + 0.2).lean).toBeGreaterThan(met.lean)
    expect(SPOT.touch).toEqual({ x: met.x, y: met.y, h: met.ground })
    expect(gone(LAST)).toBeLessThan(2)
    expect(from(on(LAST), SPOT.touch)).toBeLessThan(0.5)
    expect(Math.abs(on(LAST).ground - SPOT.touch.h)).toBeLessThan(0.5)
    expect(Math.abs(on(LAST).lean - met.lean)).toBeLessThan(0.01)
  })

  it('bars 35 through 41: on every picture every point of his outline, both hands and both shoes are at floor height or over it', () => {
    for (let f = FIRST; f <= LAST; f++) {
      const p = on(f)
      expect(Math.min(...edge(p).map((q) => q.z), hand(p, 0).z, hand(p, 1).z, shoe(f, 0).z, shoe(f, 1).z)).toBeGreaterThan(-0.01)
    }
  })

  it.runIf(thrown)('36.1, in a tree that holds the machine: his soles are on its lid on the burst frame; from the next picture every point of his outline, both hands and both shoes are 30 px or more clear of the thrown lid for as long as it is seen, and further from it on each of the first thirty pictures', () => {
    const named = (name: string): number => { const [bar, b] = name.split('.'); return frame(beat(Number(bar), parseFloat(b!) + (b!.endsWith('+') ? 0.5 : 0))) }
    const clock = { at: named, today: (): null => null }, z = frame(T.burst)
    const clear = (f: number): number => {
      const lid = thrown!(clock, f)!, p = on(f)
      return Math.min(...[...edge(p), hand(p, 0), hand(p, 1), shoe(f, 0), shoe(f, 1)].map((q) => lid.near(q.x, q.y, q.z).far))
    }
    expect(thrown!(clock, z - 1)).toBeNull()
    expect(clear(z)).toBeGreaterThanOrEqual(0)
    expect(clear(z)).toBeLessThan(1)
    let seen = 0
    for (let f = z + 1; thrown!(clock, f); f++) {
      expect(clear(f)).toBeGreaterThanOrEqual(30)
      if (f <= z + 30) expect(clear(f)).toBeGreaterThan(clear(f - 1))
      seen++
    }
    expect(seen).toBeGreaterThanOrEqual(30)
  })

  it('36.3 to 36.4+: from flat he is on his knees in three pictures, a hand slides 20 px off the knee and his middle drops 12 px by 36.3+, he is on his feet in three pictures at 36.4, all on the one spot, and at most eight pictures are alike before he leaps', () => {
    const k = frame(T.knee), s = frame(T.knee + 0.5), u = frame(T.up)
    expect(tilt(on(k - 3))).toBeLessThan(0.6)
    expect(tilt(on(k))).toBeGreaterThan(1.5)
    expect(hand(on(s), 1).x - hand(on(s - 3), 1).x).toBeGreaterThanOrEqual(20)
    expect(bodyAt(on(s - 3)).z - bodyAt(on(s)).z).toBeGreaterThanOrEqual(12)
    expect(bodyAt(on(u)).z - bodyAt(on(u - 3)).z).toBeGreaterThanOrEqual(15)
    for (let f = k; f <= frame(T.leaps); f++) {
      expect(from(on(f), SPOT.gun0)).toBeLessThan(0.01)
      expect(on(f).ground).toBe(0)
    }
    expect(alike(k, frame(T.leaps))).toBeLessThanOrEqual(8)
  })

  it('38.2 to 38.2+: after he lands he gives ground in two quick short steps, a shoe 4 px or more off the floor in each and both shoes down between them, 12 px or more gone by 38.2+', () => {
    const s = frame(T.lands + 0.5)
    expect(Math.max(shoe(s - 5, 1).z, shoe(s - 4, 1).z)).toBeGreaterThanOrEqual(4)
    expect(Math.max(shoe(s - 3, 0).z, shoe(s - 3, 1).z)).toBeLessThan(1)
    expect(Math.max(shoe(s - 2, 0).z, shoe(s - 1, 0).z)).toBeGreaterThanOrEqual(4)
    expect(from(on(s), on(s - 6))).toBeGreaterThanOrEqual(12)
    for (let f = frame(T.lands) + 1; f <= s; f++) expect(Math.min(shoe(f, 0).z, shoe(f, 1).z)).toBeGreaterThan(-0.01)
  })

  it('38.2+ to 38.3+: he turns about in three pictures, 8 px or more a picture, then bounces twice on his toes, 12 px or more up each time, on his way back to his spot, and at most eight pictures are alike from the landing to the hop', () => {
    const s = frame(T.lands + 0.5), t = frame(T.lands + 1)
    for (let f = s + 6; f <= s + 8; f++) expect(stir(f)).toBeGreaterThanOrEqual(8)
    for (const top of [t - 2, t + 2]) {
      expect(bodyAt(on(top)).z - bodyAt(on(top - 2)).z).toBeGreaterThanOrEqual(12)
      expect(bodyAt(on(top)).z - bodyAt(on(top + 2)).z).toBeGreaterThanOrEqual(12)
    }
    expect(from(on(t + 4), SPOT.faces)).toBeLessThan(0.5)
    expect(alike(frame(T.lands), frame(T.hops))).toBeLessThanOrEqual(8)
  })

  it('40.1 to 40.2+: kneeling in the hole he throws both hands onto its rim in four pictures, heaves his middle 10 px or more up, one hand comes off and his middle drops 15 px or more in two pictures by 40.1+ while the other hand keeps its hold, he gets both hands on the rim again, is on his feet in four pictures by 40.2, his knees give 12 px or more, and at most eight pictures are alike from his landing to the flight; on every one of those pictures he is on the one spot, and a hand lower than 4 px lies on the floor outside the mouth of the hole, never over it', () => {
    const k = frame(T.kneels), d = frame(T.kneels + 0.5), p = frame(T.palms), z = frame(T.flies), g = SPOT.gun3
    const o = HOLES.find((q) => q.kind === 'gun' && Math.hypot(q.x - lx(g.x), q.y - ly(g.y)) < 1)!
    const over = (q: { x: number; y: number }, part = 1): boolean => inMouth(o, lx(g.x + (q.x - g.x) * part), ly(g.y + (q.y - g.y) * part))
    const grips = (f: number, i: 0 | 1): boolean => { const h = hand(on(f), i); return h.z < 4 && !over(h) && over(h, 0.8) }
    for (const f of [k + 4, k + 8, k + 13, d + 8]) for (const i of [0, 1] as const) expect(grips(f, i)).toBe(true)
    expect(bodyAt(on(k + 11)).z - bodyAt(on(k + 8)).z).toBeGreaterThanOrEqual(10)
    expect(hand(on(d), 0).z - hand(on(d - 2), 0).z).toBeGreaterThanOrEqual(8)
    expect(over(hand(on(d), 0))).toBe(true)
    expect(bodyAt(on(d - 2)).z - bodyAt(on(d)).z).toBeGreaterThanOrEqual(15)
    for (let f = d - 2; f <= d + 5; f++) expect(grips(f, 1)).toBe(true)
    expect(bodyAt(on(p)).z - bodyAt(on(p - 4)).z).toBeGreaterThanOrEqual(20)
    expect(bodyAt(on(p + 5)).z - bodyAt(on(p + 7)).z).toBeGreaterThanOrEqual(12)
    expect(alike(frame(T.hole), z + 1)).toBeLessThanOrEqual(8)
    for (let f = frame(T.hole) + 2; f <= z; f++) {
      expect(from(on(f), g)).toBeLessThan(0.01)
      expect(on(f).ground).toBe(0)
      for (const i of [0, 1] as const) {
        const h = hand(on(f), i)
        if (h.z < 4) expect(over(h)).toBe(false)
      }
    }
  })

  it('40.1 to 40.2+: a hand over a lifted plate round the hole is never lower than the top of that plate, and a hand lower than 4 px lies on bare floor 3 px or more clear of every plate', () => {
    const g = SPOT.gun3
    const o = HOLES.find((q) => q.kind === 'gun' && Math.hypot(q.x - lx(g.x), q.y - ly(g.y)) < 1)!
    const plates = wedgesOf(o, HOLES.indexOf(o))
    const hides = (q: { x: number; y: number; z: number }, grown: number): boolean => plates.some((w) => {
      const run = w.long * Math.cos(w.tip), end = w.thick * Math.sin(w.tip), dx = lx(q.x) - w.x, dy = ly(q.y) - w.y
      const along = dx * Math.cos(w.out + w.turn) + dy * Math.sin(w.out + w.turn), across = dy * Math.cos(w.out + w.turn) - dx * Math.sin(w.out + w.turn)
      return along >= -run - grown && along <= end + grown && Math.abs(across) <= w.wide / 2 + grown && q.z < plateTop(w, 1)
    })
    expect(plates.length).toBeGreaterThan(0)
    let low = 0
    for (let f = frame(T.kneels); f <= frame(T.flies); f++) for (const i of [0, 1] as const) {
      const h = hand(on(f), i)
      expect(hides(h, 0)).toBe(false)
      if (h.z < 4) { low++; expect(hides(h, 3)).toBe(false) }
    }
    expect(low).toBeGreaterThanOrEqual(30)
  })

  it('40.1 to 40.2+: no point of his outline and neither shoe is lower than the top of a lifted plate it is over, and the shoe nearer the page left, while lower than 4 px, keeps 3 px or more off every plate', () => {
    const g = SPOT.gun3
    const o = HOLES.find((q) => q.kind === 'gun' && Math.hypot(q.x - lx(g.x), q.y - ly(g.y)) < 1)!
    const plates = wedgesOf(o, HOLES.indexOf(o))
    const hides = (q: { x: number; y: number; z: number }, grown: number): boolean => plates.some((w) => {
      const run = w.long * Math.cos(w.tip), end = w.thick * Math.sin(w.tip), dx = lx(q.x) - w.x, dy = ly(q.y) - w.y
      const along = dx * Math.cos(w.out + w.turn) + dy * Math.sin(w.out + w.turn), across = dy * Math.cos(w.out + w.turn) - dx * Math.sin(w.out + w.turn)
      return along >= -run - grown && along <= end + grown && Math.abs(across) <= w.wide / 2 + grown && q.z < plateTop(w, 1)
    })
    let low = 0, points = 0
    for (let f = frame(T.kneels); f <= frame(T.flies); f++) {
      for (const q of edge(on(f))) { points++; expect(hides(q, 0)).toBe(false) }
      for (const i of [0, 1] as const) expect(hides(shoe(f, i), 0)).toBe(false)
      const left = shoe(f, 0).x < shoe(f, 1).x ? shoe(f, 0) : shoe(f, 1)
      if (left.z < 4) { low++; expect(hides(left, 3)).toBe(false) }
    }
    expect(points).toBeGreaterThanOrEqual(7 * 40)
    expect(low).toBeGreaterThanOrEqual(40)
  })

  it('39.4 to 40.1: on the touch picture he is flat by the near gun, then he pushes his chest more than half way up in half a beat and kneels; on every picture no hand and no point along his outline, taken every 2 px, is lower than the top of a lifted plate it is over, a hand lower than 4 px keeps 3 px or more off every plate, nothing of him is under the floor, neither leg is longer than the rig makes it, and at most eight pictures are alike', () => {
    const g = SPOT.gun3
    const o = HOLES.find((q) => q.kind === 'gun' && Math.hypot(q.x - lx(g.x), q.y - ly(g.y)) < 1)!
    const plates = wedgesOf(o, HOLES.indexOf(o))
    const hides = (q: { x: number; y: number; z: number }, grown: number): boolean => plates.some((w) => {
      const run = w.long * Math.cos(w.tip), end = w.thick * Math.sin(w.tip), dx = lx(q.x) - w.x, dy = ly(q.y) - w.y
      const along = dx * Math.cos(w.out + w.turn) + dy * Math.sin(w.out + w.turn), across = dy * Math.cos(w.out + w.turn) - dx * Math.sin(w.out + w.turn)
      return along >= -run - grown && along <= end + grown && Math.abs(across) <= w.wide / 2 + grown && q.z < plateTop(w, 1) - 0.01
    })
    const rim = (p: StandPose): { x: number; y: number; z: number }[] => {
      const a = edge(p), all: { x: number; y: number; z: number }[] = []
      a.forEach((q, i) => {
        const b = a[(i + 1) % a.length]!, n = Math.max(1, Math.ceil(Math.hypot(b.x - q.x, b.y - q.y, b.z - q.z) / 2))
        for (let k = 0; k < n; k++) all.push({ x: q.x + ((b.x - q.x) * k) / n, y: q.y + ((b.y - q.y) * k) / n, z: q.z + ((b.z - q.z) * k) / n })
      })
      return all
    }
    const leg = (p: StandPose, i: 0 | 1): number => {
      const u = STAND.hips[i]!, dx = (u[0] - STAND.pivot[0]) * UNIT, dy = (STAND.pivot[1] - u[1]) * UNIT * p.stretch, c = Math.cos(p.lean), s = Math.sin(p.lean)
      return Math.hypot(p.feet[i][0] - (p.hip[0] + dx * c - dy * s), p.feet[i][1] + STAND.ankle - (p.hip[1] + dx * s + dy * c))
    }
    const touch = frame(T.hole), top = frame(T.hole + 0.5), kneels = frame(T.kneels)
    const lies = on(touch)
    expect(from(lies, g)).toBeLessThan(0.01)
    expect(tilt(lies)).toBeLessThan(0.001)
    expect(Math.max(...edge(lies).map((q) => q.z))).toBeLessThan(0.01)
    expect(plates.some((w) => plateTop(w, 1) > 25)).toBe(true)
    let points = 0, low = 0, over = 0
    for (let f = touch; f <= kneels; f++) {
      const p = on(f)
      expect(from(p, g)).toBeLessThan(0.01)
      for (const q of rim(p)) { points++; if (hides({ ...q, z: -1 }, 0)) over++; expect(hides(q, 0)).toBe(false) }
      for (const i of [0, 1] as const) {
        const h = hand(p, i)
        expect(hides(h, 0)).toBe(false)
        if (h.z < 4) { low++; expect(hides(h, 3)).toBe(false) }
        expect(leg(p, i)).toBeLessThanOrEqual(STAND.leg)
      }
      expect(Math.min(...rim(p).map((q) => q.z), hand(p, 0).z, hand(p, 1).z, shoe(f, 0).z, shoe(f, 1).z)).toBeGreaterThan(-0.01)
    }
    expect(points).toBeGreaterThanOrEqual(29 * 150)
    expect(over).toBeGreaterThanOrEqual(100)
    for (let f = touch + 6; f <= top; f++) expect(tilt(on(f)) - tilt(on(f - 1))).toBeGreaterThan(0.05)
    expect(tilt(on(top))).toBeGreaterThan(Math.PI / 4)
    expect(tilt(on(top + 1)) - tilt(on(top))).toBeLessThan(0.02)
    expect(Math.abs(tilt(on(kneels)) - Math.PI / 2)).toBeLessThan(0.01)
    expect(alike(touch, kneels)).toBeLessThanOrEqual(8)
    const arm = (p: StandPose, i: 0 | 1): number => { const s = shoulderOf(p, i), w = p.hands[i]; return Math.hypot(w[0] - s[0], w[1] - s[1], w[2] - s[2]) }
    for (let f = touch - 5; f <= kneels; f++) for (const i of [0, 1] as const) expect(arm(on(f), i)).toBeLessThanOrEqual(50.9)
    for (const i of [0, 1] as const) {
      const rest = hand(lies, i)
      for (let f = touch; f <= top; f++) {
        const h = hand(on(f), i)
        expect(from(h, rest)).toBeLessThan(0.5)
        expect(hides({ ...h, z: -1 }, 0)).toBe(false)
        expect(inMouth(o, lx(h.x), ly(h.y))).toBe(false)
        expect(h.z).toBeGreaterThan(6)
        expect(h.z).toBeLessThan(9)
      }
      let high = 0
      for (let f = top; f <= kneels; f++) high = Math.max(high, hand(on(f), i).z)
      expect(high).toBeGreaterThanOrEqual(30)
      expect(arm(on(top), i)).toBeGreaterThan(arm(lies, i) + 20)
    }
  })

  it('the list of his blows in bars 35 through 41: each is one of his keys by beat and by place, they run in order, each on the first picture at or after its key; on that picture he is within 0.6 px of the place at its height, save one landing he walks on from, which is within 8 px of him one picture sooner; on a landing his soles are on the floor, and on a strike a hand, or the middle of both, is within 2 px of the point named', () => {
    expect(SECOND_BLOWS.length).toBe(12)
    let last = FIRST, moved = 0
    for (const o of SECOND_BLOWS) {
      expect(SECOND.some((k) => Math.abs(k.b - o.b) < 1e-6 && Math.hypot(k.x - o.at.x, k.y - o.at.y, (k.h ?? 0) - o.at.h) < 1e-6)).toBe(true)
      expect(o.frame).toBeGreaterThan(last)
      expect(o.frame).toBeLessThan(LAST)
      expect(o.frame - o.b * FRAMES).toBeGreaterThanOrEqual(-0.03)
      expect(o.frame - o.b * FRAMES).toBeLessThan(1)
      last = o.frame
      const p = on(o.frame), off = (q: StandPose): number => Math.hypot(q.x - o.at.x, q.y - o.at.y, q.ground - o.at.h)
      if (off(p) >= 0.6) { moved++; expect(o.does).toBe('lands'); expect(off(on(o.frame - 1))).toBeLessThan(8) }
      if (o.does === 'lands') expect(p.ground).toBeLessThan(0.5)
      if (o.does === 'strikes') {
        const a = hand(p, 0), b = hand(p, 1), to = (q: { x: number; y: number; z: number }): number => Math.hypot(q.x - o.on!.x, q.y - o.on!.y, q.z - o.on!.h)
        expect(Math.min(to(a), to(b), to({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 }))).toBeLessThan(2)
      }
    }
    expect(moved).toBe(1)
    expect(SECOND_BLOWS.filter((o) => o.does !== 'lands').map((o) => o.by)).toEqual(['lid', 'helm', 'shot', 'side', 'swipe', 'pane'])
  })

  it('40.4: after the blast his fall starts slowly, so in the film as it is played seven pictures are alike from the blast frame and the eighth is not', () => {
    const z = frame(T.blast)
    expect(same(z, z + 6)).toBe(7)
    expect(shift(z + 7)).toBeGreaterThanOrEqual(4)
    expect(stir(z + 8)).toBeGreaterThanOrEqual(4)
    for (let f = z + 8; f <= frame(T.falls); f++) expect(gone(f)).toBeGreaterThan(gone(f - 1))
  })

  it('41.1 to 41.3: spent on the lip he heaves twice, his middle 20 px lower folded than gasping, starts upright as he looks, shrinks back 15 px or more, and at most eight pictures are alike', () => {
    const a = frame(T.spent)
    for (const g of [a + 12, a + 30]) {
      expect(bodyAt(on(g)).z - bodyAt(on(g + 6)).z).toBeGreaterThanOrEqual(20)
      expect(on(g).lean - on(g + 6).lean).toBeGreaterThanOrEqual(0.4)
    }
    expect(bodyAt(on(a + 43)).z - bodyAt(on(a + 41)).z).toBeGreaterThanOrEqual(18)
    expect(bodyAt(on(a + 47)).x - bodyAt(on(a + 50)).x).toBeGreaterThanOrEqual(15)
    expect(alike(a, frame(T.fists))).toBeLessThanOrEqual(8)
  })

  it('41.3 to 41.4: his fists come up 15 px or more in two pictures and then hold their height, he steps back and then forward on the lip with a shoe 4 px or more off the floor in each, draws 25 px back before he leaps, and at most eight pictures are alike', () => {
    const q = frame(T.fists), w = frame(T.swipe)
    for (const i of [0, 1] as const) {
      expect(hand(on(q), i).z - hand(on(q - 2), i).z).toBeGreaterThanOrEqual(15)
      for (let f = q + 1; f <= q + 18; f++) expect(Math.abs(hand(on(f), i).z - hand(on(q + 1), i).z)).toBeLessThan(0.5)
    }
    expect(Math.max(shoe(q + 5, 0).z, shoe(q + 6, 0).z)).toBeGreaterThanOrEqual(4)
    expect(shoe(q + 4, 0).x - shoe(q + 7, 0).x).toBeGreaterThanOrEqual(15)
    expect(Math.max(shoe(q + 12, 1).z, shoe(q + 13, 1).z)).toBeGreaterThanOrEqual(4)
    expect(shoe(q + 14, 0).x - shoe(q + 11, 0).x).toBeGreaterThanOrEqual(15)
    expect(bodyAt(on(q + 18)).x - bodyAt(on(w - 7)).x).toBeGreaterThanOrEqual(25)
    for (let f = q; f <= w - 7; f++) expect(Math.min(shoe(f, 0).z, shoe(f, 1).z)).toBeGreaterThan(-0.01)
    expect(alike(q, w - 7)).toBeLessThanOrEqual(8)
  })
})
