import { describe, expect, it } from 'vitest'
import { heroFinish } from '../src/cursor/fight/finish'
import { beat } from '../src/cursor/fight/plain'
import { STRUGGLE, STRUGGLE_AT, STRUGGLE_PLACE, heroStruggle, struggleFist } from '../src/cursor/fight/struggle'
import { POSES, STAND, toPage, type StandPose } from '../src/cursor/stand/rig'
import { GRID } from '../src/scenes/fight/clock/table'

const FRAMES = GRID.beatSeconds * GRID.fps
const STEP = 1 / FRAMES
const T = STRUGGLE_AT
const SPOT = STRUGGLE_PLACE
const MACHINE = { x: 829, y: 544 }
const he = heroStruggle
const shot = (b: number, n = 0): number => (Math.round(b * FRAMES) + n) / FRAMES
const gone = (a: number, b: number): number => Math.hypot(he(b).x - he(a).x, he(b).y - he(a).y, he(b).ground - he(a).ground)
const foot = (p: StandPose, i: 0 | 1): { x: number; y: number; z: number } => toPage(p, p.feet[i]![0], p.feet[i]![1], 0)
const from = (q: { x: number; y: number }, c: { x: number; y: number }): number => Math.hypot(q.x - c.x, q.y - c.y)
const leg = (p: StandPose, i: 0 | 1): number => Math.hypot(p.feet[i]![0] - p.hip[0], p.feet[i]![1] - p.hip[1])
const reach = (p: StandPose): number => Math.max(p.hands[0][0], p.hands[1][0])

describe('his keys with limbs for bars 42 through 49 of the longer fight', () => {
  it('keys never run backward, the named moments are in order and each falls on a beat or a half beat', () => {
    for (let i = 1; i < STRUGGLE.length; i++) expect(STRUGGLE[i]!.b).toBeGreaterThanOrEqual(STRUGGLE[i - 1]!.b)
    const order = Object.values(T)
    for (let i = 1; i < order.length; i++) expect(order[i]!).toBeGreaterThan(order[i - 1]!)
    for (const b of order) expect(Number.isInteger(b * 2)).toBe(true)
    expect(STRUGGLE[0]!.b).toBe(beat(42, 1))
    expect(STRUGGLE[STRUGGLE.length - 1]!.b).toBe(beat(50, 1))
  })

  it('is a plain function of the beat, never scaled, and his stretch stays inside the poses he already has', () => {
    for (let b = T.lands; b <= T.joins; b += STEP) {
      const p = he(b)
      expect(he(b)).toEqual(p)
      expect(p.scale).toBeUndefined()
      expect(p.stretch).toBeGreaterThanOrEqual(POSES.knees.stretch - 1e-9)
      expect(p.stretch).toBeLessThanOrEqual(POSES.fireOver.stretch + 1e-9)
    }
  })

  it('ends as the hang of the film as it stands begins: equal in every field to that picture', () => {
    expect(he(T.joins)).toEqual(heroFinish(beat(52, 1)))
    expect(he(T.hangs)).toEqual(he(T.joins))
    expect(he((T.hangs + T.joins) / 2)).toEqual(he(T.joins))
  })

  it('42.1: he lies flat, a little toward the machine from the ring, slides to the ring and then lies without moving until he stirs', () => {
    const p = he(T.lands)
    expect([p.x, p.y, p.ground, p.rise]).toEqual([SPOT.lands.x, SPOT.lands.y, 0, 0])
    expect(SPOT.lands.x - SPOT.ring.x).toBeGreaterThan(40)
    expect(gone(shot(T.lands), shot(T.lands, 1))).toBeGreaterThan(8)
    const lies = he(T.lands + 0.6)
    expect([lies.x, lies.y]).toEqual([SPOT.ring.x, SPOT.ring.y])
    for (let b = T.lands + 0.6; b <= T.stirs - 0.15; b += STEP) expect(he(b)).toEqual(lies)
    expect(he(T.stirs + 0.15)).not.toEqual(lies)
    for (let b = T.stirs + 0.7; b <= T.props; b += STEP) expect(he(b)).toEqual(lies)
  })

  it('bars 44 and 45: the fist closes on 44.2 and opens as he gets up; he is on his knees from 44.4 to 45.1, then on his feet a step nearer the machine with his hands together by 45.3', () => {
    expect([struggleFist(T.fist - STEP), struggleFist(T.fist), struggleFist(T.pushes), struggleFist(T.stands)]).toEqual([0, 1, 1, 0])
    for (let b = T.knee; b <= T.pushes; b += STEP) expect(he(b)).toEqual(he(T.knee))
    expect(he(T.knee).feet).toEqual(POSES.knees.feet)
    const up = he(T.stands)
    expect([up.x, up.y]).toEqual([SPOT.stance.x, SPOT.stance.y])
    expect(SPOT.stance.x - SPOT.ring.x).toBeGreaterThan(40)
    expect(Math.hypot(up.hands[0][0] - up.hands[1][0], up.hands[0][1] - up.hands[1][1])).toBeLessThan(20)
    for (let b = T.pushes; b <= T.fires; b += STEP) expect(he(b).ground).toBe(0)
  })

  it('46.1: as the beat falls he is in his firing pose where he stood, the next picture he is kicked back, and he has stopped moving again a whole beat before the ball reaches him', () => {
    const p = he(T.fires)
    expect(p.hands).toEqual(POSES.fire.hands)
    expect([p.x, p.y]).toEqual([SPOT.stance.x, SPOT.stance.y])
    expect(he(T.fires - STEP / 2).hands).not.toEqual(POSES.fire.hands)
    expect(he(shot(T.fires, 1)).x).toBeLessThan(p.x - 4)
    for (let b = T.struck - 1; b <= T.struck; b += STEP) expect(he(b)).toEqual(he(T.struck))
    expect([he(T.struck).x, he(T.struck).y]).toEqual([SPOT.held.x, SPOT.held.y])
  })

  it('46.4: from rest he is knocked back as hard as his own recoil for two pictures and then slows, some 35 to 40 in six pictures, away from the machine, his hands pulled in toward his body; his back heel is outside the smaller pit until the third picture and inside it after', () => {
    const hit = shot(T.struck), recoil = gone(shot(T.fires), shot(T.fires, 1))
    expect(gone(hit - STEP, hit)).toBe(0)
    expect(gone(hit, hit + STEP)).toBeGreaterThan(recoil - 0.5)
    expect(gone(hit + STEP, hit + 2 * STEP)).toBeGreaterThan(recoil - 0.5)
    expect(gone(hit + 2 * STEP, hit + 3 * STEP)).toBeLessThan(gone(hit + STEP, hit + 2 * STEP))
    expect(gone(hit, hit + 6 * STEP)).toBeGreaterThan(35)
    expect(gone(hit, hit + 6 * STEP)).toBeLessThan(40)
    expect(from(he(hit + STEP), MACHINE)).toBeGreaterThan(from(he(hit), MACHINE))
    expect(reach(he(hit + 2 * STEP))).toBeLessThan(reach(he(hit)) - 20)
    expect(he(hit + 6 * STEP).taut ?? 0).toBe(0)
    const pit = SPOT.pits.under
    for (const b of [hit, hit + STEP]) expect(from(foot(he(b), 0), pit)).toBeGreaterThan(pit.r)
    for (const b of [hit + 2 * STEP, hit + 6 * STEP, shot(T.dragged)]) expect(from(foot(he(b), 0), pit)).toBeLessThan(pit.r)
  })

  it('bar 47: he is knocked back three more times, on 47.1, 47.2 and 47.3, each from rest and done in three pictures, and holds his ground shaking between them; between 80 and 100 pixels in all, down the page as he goes', () => {
    const way = Math.hypot(SPOT.stop.x - SPOT.held.x, SPOT.stop.y - SPOT.held.y)
    expect(way).toBeGreaterThan(80)
    expect(way).toBeLessThan(100)
    expect(SPOT.stop.y).toBeGreaterThan(SPOT.held.y)
    for (const at of [T.dragged, T.dragged + 1, T.dragged + 2]) {
      const hit = shot(at)
      expect(gone(hit - STEP, hit)).toBe(0)
      for (let n = 0; n < 3; n++) expect(gone(hit + n * STEP, hit + (n + 1) * STEP)).toBeGreaterThan(5)
      const done = he(hit + 4 * STEP)
      for (let b = hit + 4 * STEP; b <= hit + FRAMES * STEP - 2 * STEP; b += STEP) expect([he(b).x, he(b).y]).toEqual([done.x, done.y])
      expect(he(hit + 0.6).tremble).toBeGreaterThan(0.2)
      expect(he(hit + 3 * STEP).lean).toBeGreaterThan(he(hit).lean + 0.1)
    }
    expect(from(foot(he(shot(T.dragged, 4)), 0), SPOT.pits.under)).toBeGreaterThan(SPOT.pits.under.r)
  })

  it('47.3+: he is at his stop and moves no further; his back heel drops into the larger pit, under the floor and near its middle, that leg at full length and the other bent, and he holds there', () => {
    const p = he(T.jams + 0.3)
    for (let b = T.jams; b <= T.stamps; b += STEP) expect([he(b).x, he(b).y, he(b).ground]).toEqual([SPOT.stop.x, SPOT.stop.y, 0])
    const heel = foot(p, 0)
    expect(from(heel, SPOT.pits.behind)).toBeLessThan(3)
    expect(heel.z).toBeLessThan(-5)
    expect(foot(he(shot(T.jams)), 0).z).toBeCloseTo(0, 6)
    expect(leg(p, 0)).toBeGreaterThan(STAND.leg)
    expect(leg(p, 1)).toBeLessThan(STAND.leg - 8)
    for (let b = T.jams + 0.3; b <= T.stamps - 0.6; b += STEP) expect(he(b)).toEqual(p)
  })

  it('bar 48: on 48.1 he stamps with the jammed foot, still down the hole; he comes out of it clear of its rim, is pushed back onto it through the bar, throws his body forward twice braced in it and leaves the floor from it', () => {
    const pit = SPOT.pits.behind
    expect(foot(he(T.stamps - 0.25), 0).z).toBeGreaterThan(0)
    expect(foot(he(T.stamps), 0).z).toBeLessThan(-5)
    expect(from(foot(he(T.stamps), 0), pit)).toBeLessThan(pit.r)
    expect(from(foot(he(T.stamps + 0.3), 0), pit)).toBeGreaterThan(pit.r + 10)
    for (const b of [T.throws - 0.3, T.throws, T.again, T.again + 0.15, T.leaps]) expect(from(foot(he(b), 0), pit)).toBeLessThan(pit.r)
    expect(he(T.again + 0.15).hip[0]).toBeGreaterThan(he(T.again).hip[0] + 8)
    expect(he(T.throws).hip[0]).toBeGreaterThan(he(T.throws - 0.3).hip[0] + 8)
    for (let b = T.stamps; b <= T.leaps; b += STEP) expect(he(b).ground).toBe(0)
  })

  it('bar 49: he crouches and leaves the floor on the beat, passes each named place on its half beat, is highest at 49.2, with no dip on the way up', () => {
    expect(he(T.leaps).hip[1]).toBeLessThan(POSES.fire.hip[1] - 8)
    expect(gone(shot(T.leaps), shot(T.leaps, 1))).toBeGreaterThan(10)
    const rows = [[T.lifted, SPOT.lift], [T.hits, SPOT.peak], [T.sinks, SPOT.sinks], [T.settles, SPOT.settles], [T.hangs, SPOT.hang]] as const
    for (const [b, q] of rows) expect([he(b).x, he(b).y, he(b).ground]).toEqual([q.x, q.y, q.h])
    let last = 0
    for (let b = T.leaps; b <= T.hits; b += STEP) {
      expect(he(b).ground).toBeGreaterThanOrEqual(last)
      last = he(b).ground
    }
    for (let b = T.lands; b <= T.joins; b += STEP) expect(he(b).ground).toBeLessThanOrEqual(SPOT.peak.h)
    expect(he(T.hits).ground - he(shot(T.hits, 1)).ground).toBeGreaterThan(8)
  })

  it('bar 49: through the whole leap his two hands are together ahead of him and his body lies along the line from him to the hull in its hole, within a degree at each named place', () => {
    const rows = [[T.lifted, SPOT.lift], [T.hits, SPOT.peak], [T.sinks, SPOT.sinks], [T.settles, SPOT.settles]] as const
    for (const [b, q] of rows) {
      const p = he(b), down = (Math.atan2(q.h, Math.hypot(SPOT.hull.x - q.x, SPOT.hull.y - q.y)) * 180) / Math.PI
      expect(Math.abs(((p.lean + Math.PI / 2) * 180) / Math.PI + down)).toBeLessThan(1)
    }
    for (let b = T.lifted; b <= T.joins; b += STEP) {
      const p = he(b)
      expect(Math.hypot(p.hands[0][0] - p.hands[1][0], p.hands[0][1] - p.hands[1][1])).toBeLessThan(10)
      expect(Math.hypot(p.hands[1][0] - p.hip[0], p.hands[1][1] - p.hip[1])).toBeGreaterThan(70)
    }
  })
})
