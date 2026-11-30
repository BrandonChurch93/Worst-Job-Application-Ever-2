import { describe, expect, it } from 'vitest'
import { FIRE, GIVE, LAST, SCALE, SEEN, SHUDDER, beamLead, finishState, type FinishInput, type FinishMarks } from '../src/boss/finish/acting'
import { BREAKS } from '../src/boss/look1/pose'
import { SHOUT } from '../src/boss/tune'
import { POSES, bodyAt, feetFor, palmsAt } from '../src/cursor/stand/rig'

const FPS = 60
const ARROW = { x: 690, y: 548 }
const BASE = { arms: SHOUT.arms, charge: SHOUT.beats[0], fire: SHOUT.fire, end: SHOUT.gone }
type Path = { name: string; marks: FinishMarks; shot: number }
const FILM: Path = { name: 'the film', marks: { ...BASE, thrust: BASE.fire - FIRE.ahead }, shot: 1 }
const HOLD: Path = { name: 'a charged shot let go on the site', marks: { ...BASE, thrust: BASE.fire }, shot: 0.8 }
const CLICK: Path = { name: 'a click for the small blast', marks: { ...BASE, charge: BASE.fire - 0.3, end: BASE.fire + 1.6 }, shot: 0.25 }
const PATHS = [FILM, HOLD, CLICK]

const input = (p: Path, time: number): FinishInput => ({
  time, arrow: ARROW, marks: p.marks, target: { x: 960, y: 650 },
  charge: Math.min(p.shot, Math.max(0, (time - p.marks.charge!) / (p.marks.fire! - p.marks.charge! - 0.3 + 1e-9)) * p.shot), shot: p.shot
})
const at = (p: Path, time: number) => finishState(input(p, time))
const leaves = (p: Path): number => p.marks.fire! + beamLead(p.marks.thrust, p.marks.fire)
const frames = (p: Path, from: number, n: number) => Array.from({ length: n + 1 }, (_, k) => at(p, from + k / FPS))
const handX = (s: ReturnType<typeof at>): number => s.pose.hands[0][0]
const travel = (list: ReturnType<typeof frames>): number => list.slice(1).reduce((sum, s, k) => sum + Math.hypot(s.pose.hands[0][0] - list[k]!.pose.hands[0][0], s.pose.hands[0][1] - list[k]!.pose.hands[0][1]), 0) / (list.length - 1)
const rises = (v: number[], over: number): number => v.filter((x, k) => x > over && (k === 0 || v[k - 1]! <= over)).length

describe('the acting of the standing arrow in the finish', () => {
  it('says the same thing twice for the same marks and time, on every path', () => {
    for (const p of PATHS) for (let f = 0; f < 420; f += 7) expect(at(p, f / FPS)).toEqual(at(p, f / FPS))
  })

  it('charge: the stance sinks as the ball grows, the tremble and the shake of the arms grow with it, the fingers work round the ball', () => {
    const early = at(FILM, BASE.charge + 0.9)
    const late = at(FILM, FILM.marks.thrust! - 0.02)
    expect(late.fx.ball!.size).toBeGreaterThan(early.fx.ball!.size)
    expect(late.pose.hip[1]).toBeLessThan(early.pose.hip[1] - 4)
    expect(late.pose.hip[1]).toBeLessThan(POSES.charge1.hip[1] - 6)
    expect(late.pose.stretch).toBeLessThan(POSES.charge1.stretch - 0.02)
    expect(late.pose.feet[1][0] - late.pose.feet[0][0]).toBeGreaterThan(early.pose.feet[1][0] - early.pose.feet[0][0] + 5)
    expect(late.pose.tremble).toBeGreaterThan(early.pose.tremble + 0.3)
    const calm = travel(frames(FILM, BASE.charge + 0.8, 18))
    const wild = travel(frames(FILM, FILM.marks.thrust! - 0.35, 18))
    expect(wild).toBeGreaterThan(calm * 1.5)
    expect(wild).toBeGreaterThan(1)
    const grips = frames(FILM, FILM.marks.thrust! - 1.2, 66).map((s) => s.pose.grip)
    for (const n of [0, 1]) expect(Math.max(...grips.map((g) => g[n]!)) - Math.min(...grips.map((g) => g[n]!))).toBeGreaterThan(0.3)
    expect(Math.max(...grips.map((g) => Math.abs(g[0] - g[1])))).toBeGreaterThan(0.2)
    for (const s of frames(FILM, BASE.charge + 0.6, 85)) { expect(s.pose.hands[0][0]).toBeLessThan(0); expect(s.pose.hands[1][0]).toBeLessThan(0) }
  })

  it('winds up for six to eight frames and thrusts in four to five, a little past the hold: the film, and the click', () => {
    for (const [p, from] of [[FILM, FILM.marks.thrust!], [CLICK, CLICK.marks.fire!]] as const) {
      const list = frames(p, from, 18).map(handX)
      const low = list.indexOf(Math.min(...list))
      expect(low).toBeGreaterThanOrEqual(6)
      expect(low).toBeLessThanOrEqual(8)
      expect(list[low]!).toBeLessThan(list[0]! - 4)
      const there = list.findIndex((x, k) => k > low && x > 45)
      expect(there - low).toBeGreaterThanOrEqual(4)
      expect(there - low).toBeLessThanOrEqual(5)
    }
    const film = frames(FILM, FILM.marks.thrust!, 34).map(handX)
    const most = Math.max(...film.slice(0, 16))
    expect(most - POSES.aim.hands[0][0]).toBeGreaterThan(3)
    expect(most - POSES.aim.hands[0][0]).toBeLessThan(10)
    expect(Math.abs(film[18]! - POSES.aim.hands[0][0])).toBeLessThan(1)
    const body = frames(FILM, FILM.marks.thrust!, 12).map((s) => s.pose.lean)
    expect(Math.max(...body)).toBeGreaterThan(0.3)
    expect(body[12]!).toBeLessThan(-0.1)
  })

  it('lets go at once with a little overshoot when the visitor lets go: no wind-up, in front within five frames', () => {
    const list = frames(HOLD, HOLD.marks.fire!, 12).map(handX)
    expect(list[1]! - list[0]!).toBeGreaterThan(10)
    expect(list.findIndex((x) => x > 45)).toBeLessThanOrEqual(5)
    expect(Math.max(...list) - list[12]!).toBeGreaterThan(1)
    expect(Math.max(...list) - list[12]!).toBeLessThan(3)
  })

  for (const p of PATHS) {
    it(`at the fire, ${p.name}: thrown back onto its back foot, fighting forward into the beam within twenty frames, arms rigid and shaking, the edge fluttering`, () => {
      const go = leaves(p)
      const hit = frames(p, go, 9)
      const back = Math.max(...hit.map((s) => s.pose.lean))
      const kick = 0.4 + 0.6 * p.shot
      expect(back - hit[0]!.pose.lean).toBeGreaterThan(0.25 * kick)
      expect(Math.min(...hit.map((s) => s.pose.hip[0]))).toBeLessThan(hit[0]!.pose.hip[0] - 6 * kick)
      const give = hit.map((s) => handX(s))
      expect(give[2]! - give[0]!).toBeLessThan(8)
      const caught = GIVE.at[0] + GIVE.creep[0] + GIVE.step
      const stagger = frames(p, go, Math.round(caught * FPS) + 1)
      expect(rises(stagger.map((s) => s.pose.feet[0][1]), 0.3)).toBe(1)
      expect(Math.max(...stagger.map((s) => s.pose.feet[0][1]))).toBeGreaterThan(8 * p.shot)
      const skid = at(p, go + caught + 0.02)
      expect(feetFor(ARROW).x - skid.feet.x).toBeGreaterThan(0.95 * (FIRE.skid + (1 - FIRE.skid) * GIVE.part[0]) * FIRE.shove * SCALE * p.shot)
      expect(skid.fx.skid.length).toBe(2)
      expect(skid.pose.feet[0][1]).toBe(0)
      expect(skid.pose.feet[1][1]).toBe(0)
      const fought = frames(p, go, 20)
      expect(fought[8]!.pose.lean).toBeLessThan(back - 0.2 * kick)
      expect(fought[20]!.pose.lean).toBeLessThan(POSES.fire.lean - 0.08)
      const held = at(p, go + 0.7)
      expect(held.pose.lean).toBeLessThan(POSES.fire.lean - 0.03)
      expect(held.pose.lean).toBeLessThan(Math.min(...hit.map((s) => s.pose.lean)) + 0.5)
      expect(held.pose.hip[0]).toBeGreaterThan(POSES.fire.hip[0])
      expect(held.pose.strain).toBe(1)
      expect(held.pose.grip).toEqual([0, 0])
      expect(held.pose.hands[0][0]).toBeGreaterThan(50)
      expect(held.fx.beam).not.toBeNull()
      const shake = travel(frames(p, go + 0.6, 30))
      expect(shake).toBeGreaterThan(2.2 * p.shot)
      const flutter = frames(p, go + 0.6, 30).map((s) => s.pose.puff)
      expect(held.pose.tremble).toBeGreaterThan(0.8 * p.shot)
      expect(Math.max(...flutter) - Math.min(...flutter)).toBeGreaterThan(0.15 * p.shot)
    })
  }

  it('shudders across the beam twelve to fifteen times a second, hardest as the beam hits it and at each break, and not at all without a beam', () => {
    expect(SHUDDER.hz).toBeGreaterThanOrEqual(12)
    expect(SHUDDER.hz).toBeLessThanOrEqual(15)
    const fire = FILM.marks.fire!
    const swing = (from: number, n: number): number => { const v = frames(FILM, from, n).map((s) => s.pose.rise); return Math.max(...v) - Math.min(...v) }
    const turns = (from: number, n: number): number => { const v = frames(FILM, from, n).map((s) => s.pose.rise - POSES.fire.rise); return v.filter((x, k) => k > 0 && x * v[k - 1]! < 0).length }
    const hot = swing(fire + 0.1, 12)
    const calm = swing(fire + 0.9, 12)
    expect(hot).toBeGreaterThan(1.6 * SHUDDER.tip)
    expect(calm).toBeGreaterThan(SHUDDER.calm * 1.6 * SHUDDER.tip)
    expect(calm).toBeLessThan(0.8 * hot)
    expect(turns(fire + 0.5, 60)).toBeGreaterThanOrEqual(24)
    expect(turns(fire + 0.5, 60)).toBeLessThanOrEqual(30)
    const sides = frames(FILM, fire + 0.1, 12).map((s) => s.pose.hands[0][2])
    expect(Math.max(...sides) - Math.min(...sides)).toBeGreaterThan(SHUDDER.arms)
    const blast = BASE.end - fire
    for (const at of BREAKS) expect(swing(fire + at * blast + 0.01, 8)).toBeGreaterThan(1.15 * swing(fire + at * blast - 0.16, 8))
    expect(swing(fire - 0.3, 12)).toBe(0)
    expect(swing(BASE.end + FIRE.close + 0.05, 12)).toBeLessThan(0.002)
    const still = fire + GIVE.at[3] + GIVE.creep[3] + GIVE.step + GIVE.sag + 0.2
    expect(Math.abs(at(FILM, still).fx.beam!.y - at(FILM, still + 1 / SHUDDER.hz / 2).fx.beam!.y)).toBeLessThan(0.01)
  })

  it('shakes harder under the beam than in the hold before it, and harder the longer it is held', () => {
    const hold = travel(frames(FILM, FILM.marks.fire! - 0.25, 12))
    const first = travel(frames(FILM, FILM.marks.fire! + 0.3, 12))
    const long = travel(frames(FILM, FILM.marks.fire! + 2, 12))
    expect(first).toBeGreaterThan(hold * 1.5)
    expect(long).toBeGreaterThan(first * 1.2)
  })

  it('gives ground with the back foot in steps while the front foot stays down, and ends a whole shove back', () => {
    const list = frames(FILM, FILM.marks.fire!, Math.round((BASE.end - BASE.fire) * FPS) - 1)
    const lifts = list.map((s) => s.pose.feet[0][1])
    expect(rises(lifts, 0.3)).toBe(4)
    expect(rises(lifts, 8)).toBe(4)
    expect(Math.max(...lifts)).toBeLessThanOrEqual(10)
    for (let k = 0; k < 4; k++) {
      const up = GIVE.at[k]! + GIVE.creep[k]!
      expect((1 - FIRE.skid) * GIVE.part[k]! * FIRE.shove).toBeGreaterThanOrEqual(7.5)
      expect((1 - FIRE.skid) * GIVE.part[k]! * FIRE.shove).toBeLessThanOrEqual(10)
      const before = at(FILM, FILM.marks.fire! + up + GIVE.step - 0.04)
      const landed = at(FILM, FILM.marks.fire! + up + GIVE.step + 0.05)
      expect(landed.pose.feet[0][1]).toBe(0)
      expect(landed.pose.hip[1]).toBeLessThan(before.pose.hip[1] - 2)
      expect(at(FILM, FILM.marks.fire! + up + GIVE.step + GIVE.sag + 0.05).pose.hip[1]).toBeGreaterThan(landed.pose.hip[1] + 2)
    }
    const views = [0, ...SEEN.cuts, Infinity]
    for (let k = 0; k < 4; k++) {
      const from = GIVE.at[k]!
      const to = from + GIVE.creep[k]! + GIVE.step
      expect(views.findIndex((c, n) => from >= c && to <= views[n + 1]!), `step ${k + 1}`).toBe([0, 1, 1, 2][k])
    }
    expect(GIVE.at).toEqual([0.02, 0.45, 0.91, 1.55])
    expect(GIVE.at[2] + GIVE.creep[2] + GIVE.step).toBeLessThanOrEqual(SEEN.feet[0][1] - SEEN.land)
    expect(GIVE.at[0] + GIVE.creep[0] + GIVE.step).toBeLessThan(SEEN.hot)
    for (const s of list) expect(s.pose.feet[1][1]).toBe(0)
    const page = list.map((s) => s.feet.x + SCALE * s.pose.feet[0][0])
    let stood = 0
    for (let k = 31; k < list.length; k++) if (list[k]!.pose.feet[0][1] === 0 && list[k - 1]!.pose.feet[0][1] === 0 && Math.abs(page[k]! - page[k - 1]!) < 0.05) stood++
    expect(stood).toBeGreaterThan(100)
    const end = list[list.length - 1]!
    expect(feetFor(ARROW).x - end.feet.x).toBeGreaterThan(0.99 * FIRE.shove * SCALE)
    expect(end.pose.feet[0][0]).toBeCloseTo(POSES.fire.feet[0][0], 6)
    const short = at(CLICK, CLICK.marks.end! - 0.01)
    expect(feetFor(ARROW).x - short.feet.x).toBeGreaterThan(0.6 * FIRE.shove * SCALE * CLICK.shot)
  })

  for (const p of PATHS) {
    it(`as the beam dies, ${p.name}: tips forward, catches itself on the front foot and drops its shoulders; the breath is kept for the knees`, () => {
      const end = p.marks.end!
      const last = at(p, end - 1 / FPS)
      const tip = at(p, end + FIRE.tip)
      expect(tip.pose.lean).toBeLessThan(last.pose.lean - 0.1)
      expect(tip.pose.hip[0]).toBeGreaterThan(last.pose.hip[0] + 3)
      const fall = frames(p, end, Math.round((FIRE.caught + 0.05) * FPS))
      expect(rises(fall.map((s) => s.pose.feet[1][1]), 0.3)).toBe(1)
      const caught = at(p, end + FIRE.caught)
      expect(caught.pose.feet[1][1]).toBeLessThan(0.05)
      expect(caught.pose.feet[1][0]).toBeGreaterThan(POSES.fire.feet[1][0] + 8)
      expect(caught.pose.hip[1]).toBeLessThan(last.pose.hip[1] - 3)
      expect(caught.fx.beam).toBeNull()
      const dropped = at(p, end + FIRE.caught + FIRE.drop)
      expect(dropped.pose.hands[0][1]).toBeLessThan(27)
      expect(dropped.pose.hands[1][1]).toBeLessThan(27)
      expect(dropped.pose.hands[0][0]).toBeLessThan(0)
      expect(dropped.pose.strain).toBeLessThan(0.05)
      const rest = frames(p, end + FIRE.caught + FIRE.drop, 120).map((s) => s.pose.puff)
      expect(Math.max(...rest)).toBeLessThan(0.02)
    })
  }

  it('breathes once on its knees, deep enough to see from above, and is still again before the fist', () => {
    const walk = BASE.end + 0.4
    const kneel = walk + 2.8
    const marks: FinishMarks = { ...FILM.marks, walk, kneel }
    const on = (time: number) => finishState({ ...input(FILM, time), marks, walk: { x: 820, y: 700, walked: 318, pace: 0 }, button: { x: 960, y: 650, w: 226, h: 61 } })
    const list = Array.from({ length: Math.round(LAST.breath * FPS) + 1 }, (_, k) => on(kneel + LAST.down + k / FPS))
    const still = list[0]!
    const full = list[Math.round(list.length / 2)]!
    expect(rises(list.map((s) => s.pose.stretch - still.pose.stretch), 0.05)).toBe(1)
    expect(full.pose.stretch).toBeGreaterThan(still.pose.stretch + 0.09)
    expect(full.pose.hip[1]).toBeGreaterThan(still.pose.hip[1] + 5)
    expect(full.pose.puff).toBeGreaterThan(still.pose.puff + 0.35)
    expect(full.pose.hands[0][1]).toBeGreaterThan(still.pose.hands[0][1] + 3)
    const out = list[list.length - 1]!
    expect(out.pose.stretch).toBeCloseTo(still.pose.stretch, 2)
    expect(out.pose.hip[1]).toBeCloseTo(still.pose.hip[1], 1)
  })

  it('lets no jolt into the root of the beam: from one frame to the next it steps under 9 px as it opens and under 4.6 px while it burns', () => {
    for (const p of PATHS) {
      const from = leaves(p)
      const list = frames(p, from + 1 / FPS, Math.round((p.marks.end! - from) * FPS) - 2).map((s) => s.fx.beam!)
      list.forEach((b, k) => { if (k > 0) expect(Math.hypot(b.x - list[k - 1]!.x, b.y - list[k - 1]!.y, b.z - list[k - 1]!.z)).toBeLessThan(k > 12 ? 4.6 : 9) })
    }
  })

  it('holds the place between the palms while the recoil throws the body back: in the fifth of a second after the beam leaves the palms stay within 4.5 px and the body goes back over 20', () => {
    for (const p of [FILM, HOLD]) {
      const t = leaves(p)
      const far = (a: { x: number; y: number; z: number }, b: { x: number; y: number; z: number }): number => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
      const first = at(p, t).pose
      const list = Array.from({ length: 25 }, (_, k) => at(p, t + k / 120).pose)
      const palms = Math.max(...list.map((q) => far(palmsAt(q)!, palmsAt(first)!)))
      const body = Math.max(...list.map((q) => far(bodyAt(q), bodyAt(first))))
      console.log(`${p.name}: the palms move ${palms.toFixed(2)} px at most, the middle of the body ${body.toFixed(2)} px`)
      expect(palms).toBeLessThan(4.5)
      expect(body).toBeGreaterThan(20 * p.shot)
    }
  })

  it('is one figure across the moment the beam leaves: nothing of the pose starts anew, the plane falls back from rest, and no half of a shutter holds two figures', () => {
    const flat = (q: ReturnType<typeof at>): number[] => [q.pose.x, q.pose.y, ...q.pose.hip, q.pose.lean * 100, q.pose.stretch * 100, q.pose.rise * 100, q.pose.puff * 10, q.pose.tremble * 10, q.pose.strain * 10, ...q.pose.hands.flat(), ...q.pose.feet.flat(), ...q.pose.grip]
    for (const p of PATHS) {
      const t = leaves(p)
      const before = at(p, t - 1e-6)
      const after = at(p, t + 1e-6)
      flat(before).forEach((v, k) => expect(Math.abs(flat(after)[k]! - v)).toBeLessThan(0.02))
      expect(Math.hypot(after.fx.ball!.x - before.fx.ball!.x, after.fx.ball!.y - before.fx.ball!.y)).toBeLessThan(0.05)
    }
    const t = leaves(FILM)
    expect(at(FILM, t).pose.rise).toBeCloseTo(POSES.aim.rise, 6)
    expect(Math.abs(at(FILM, t + 1 / FPS).pose.rise - POSES.aim.rise)).toBeLessThan(0.015)
    expect(at(FILM, t + FIRE.back + 0.02).pose.rise).toBeLessThan(POSES.fire.rise + 0.02)
    const half = Array.from({ length: 2 * Math.round(FIRE.back * FPS) + 3 }, (_, k) => at(FILM, t + k / (2 * FPS)).pose.rise)
    expect(Math.max(...half.slice(1).map((v, k) => Math.abs(v - half[k]!)))).toBeLessThan(0.03)
    expect(FIRE.join).toBeGreaterThanOrEqual(2 / FPS)
  })

  it('shows the beam leaving on the very frame it leaves, on every path, and is the beam it was from the next frame on', () => {
    for (const p of PATHS) {
      const from = leaves(p)
      const first = at(p, from).fx.beam!
      expect(first).not.toBeNull()
      expect(first.age).toBeCloseTo(FIRE.first, 12)
      expect(first.open).toBeGreaterThan(0.004)
      const next = at(p, from + 1 / FPS).fx.beam!
      expect(next.age).toBeCloseTo(1 / FPS, 9)
      expect(next.open).toBeGreaterThan(first.open)
      expect(at(p, from - 1 / FPS).fx.beam).toBeNull()
    }
    expect(FIRE.first).toBeLessThan(1 / FPS)
    expect(at(FILM, leaves(FILM)).fx.beam!.open).toBeGreaterThan(0.2)
  })

  it('keeps no crackle on the ground while the beam burns, on every path, and has the charge crackle as it did up to the frame before', () => {
    expect(FIRE.crackle).toBe(0)
    for (const p of PATHS) {
      const from = leaves(p)
      for (let k = 0; k <= Math.round((p.marks.end! - from) * FPS); k += 3) expect(at(p, from + k / FPS).fx.crackle).toBe(0)
      expect(at(p, from).fx.aura).toBeGreaterThan(0)
    }
    expect(at(FILM, leaves(FILM) - 1 / FPS).fx.crackle).toBeGreaterThan(0.9)
  })
})
