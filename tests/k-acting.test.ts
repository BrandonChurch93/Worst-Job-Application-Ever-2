import { describe, expect, it } from 'vitest'
import { FIRE, SCALE, beamLead, finishState, type FinishInput, type FinishMarks } from '../src/boss/finish/acting'
import { SHOUT } from '../src/boss/tune'
import { POSES, feetFor } from '../src/cursor/stand/rig'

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
    expect(late.pose.hip[1]).toBeLessThan(POSES.charge1.hip[1] - 3)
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
    it(`at the fire, ${p.name}: thrown back with both feet skidding, then leaning into the beam, arms rigid and shaking, the edge fluttering`, () => {
      const go = leaves(p)
      const hit = frames(p, go, 9)
      const back = Math.max(...hit.map((s) => s.pose.lean))
      const kick = 0.4 + 0.6 * p.shot
      expect(back - hit[0]!.pose.lean).toBeGreaterThan(0.25 * kick)
      expect(Math.min(...hit.map((s) => s.pose.hip[0]))).toBeLessThan(hit[0]!.pose.hip[0] - 6 * kick)
      const skid = at(p, go + 0.2)
      expect(feetFor(ARROW).x - skid.feet.x).toBeGreaterThan(0.45 * FIRE.shove * SCALE * p.shot)
      expect(skid.fx.skid.length).toBe(2)
      expect(skid.pose.feet[0][1]).toBe(0)
      expect(skid.pose.feet[1][1]).toBe(0)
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

  it('shakes harder under the beam than in the hold before it, and harder the longer it is held', () => {
    const hold = travel(frames(FILM, FILM.marks.fire! - 0.25, 12))
    const first = travel(frames(FILM, FILM.marks.fire! + 0.3, 12))
    const long = travel(frames(FILM, FILM.marks.fire! + 2, 12))
    expect(first).toBeGreaterThan(hold * 1.5)
    expect(long).toBeGreaterThan(first * 1.2)
  })

  it('gives ground with the back foot in steps while the front foot stays down, and ends a whole shove back', () => {
    const list = frames(FILM, FILM.marks.fire!, Math.round((BASE.end - BASE.fire) * FPS) - 1)
    expect(rises(list.map((s) => s.pose.feet[0][1]), 0.3)).toBe(4)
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
    it(`as the beam dies, ${p.name}: tips forward, catches itself on the front foot, drops its shoulders and breathes once`, () => {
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
      const from = end + FIRE.caught + FIRE.drop * 0.6
      const air = frames(p, from, Math.round(FIRE.breath * FPS)).map((s) => s.pose.puff)
      expect(rises(air, 0.12)).toBe(1)
      expect(Math.max(...air)).toBeGreaterThan(0.2)
      expect(air[air.length - 1]!).toBeLessThan(0.02)
      const rest = frames(p, from + FIRE.breath, 90).map((s) => s.pose.puff)
      expect(Math.max(...rest)).toBeLessThan(0.02)
    })
  }
})
