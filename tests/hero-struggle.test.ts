import { describe, expect, it } from 'vitest'
import { heroFinish } from '../src/cursor/fight/finish'
import { beat } from '../src/cursor/fight/plain'
import { STRUGGLE, STRUGGLE_AT, STRUGGLE_PLACE, heroStruggle, struggleFist } from '../src/cursor/fight/struggle'
import { POSES, STAND, tilt, toPage, type StandPose } from '../src/cursor/stand/rig'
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
    for (let b = T.knee; b <= T.pushes; b += STEP) expect({ ...he(b), tip: 0 }).toEqual({ ...he(T.knee), tip: 0 })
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

  it('46.4: from rest he is knocked back 20 or more in the first picture, less in each picture after, some 40 in five pictures and then still, away from the machine, his hands pulled in toward his body; his back heel is outside the smaller pit until the third picture and comes to rest on its middle', () => {
    const hit = shot(T.struck)
    expect(gone(hit - STEP, hit)).toBe(0)
    expect(gone(hit, hit + STEP)).toBeGreaterThanOrEqual(20)
    expect(gone(hit, hit + STEP)).toBeGreaterThan(gone(shot(T.fires), shot(T.fires, 1)) + 4)
    for (let n = 1; n < 5; n++) expect(gone(hit + n * STEP, hit + (n + 1) * STEP)).toBeLessThan(gone(hit + (n - 1) * STEP, hit + n * STEP))
    expect(gone(hit, hit + 5 * STEP)).toBeGreaterThan(38)
    expect(gone(hit, hit + 5 * STEP)).toBeLessThan(46)
    expect(gone(hit + 6 * STEP, shot(T.dragged))).toBe(0)
    expect(from(he(hit + STEP), MACHINE)).toBeGreaterThan(from(he(hit), MACHINE))
    expect(reach(he(hit + 2 * STEP))).toBeLessThan(reach(he(hit)) - 20)
    expect(he(hit + 5 * STEP).taut ?? 0).toBe(0)
    const pit = SPOT.pits.under
    for (const b of [hit, hit + STEP]) expect(from(foot(he(b), 0), pit)).toBeGreaterThan(pit.r + 2)
    for (const b of [hit + 2 * STEP, hit + 3 * STEP]) expect(from(foot(he(b), 0), pit)).toBeLessThan(pit.r - 2)
    expect(from(foot(he(shot(T.dragged)), 0), pit)).toBeLessThan(1)
  })

  it('bar 47: he is driven back twice more, on 47.1 and on 47.3+, each from rest and done in three pictures of 8 or more, and between the two he holds his place and shakes; his heel goes from one pit to the other, centre to centre, and is not within the larger pit in any picture before 47.3+', () => {
    for (const at of [T.dragged, T.jams]) {
      const hit = shot(at)
      expect(gone(hit - STEP, hit)).toBe(0)
      for (let n = 0; n < 3; n++) expect(gone(hit + n * STEP, hit + (n + 1) * STEP)).toBeGreaterThan(8)
      expect(gone(hit + 3 * STEP, hit + 6 * STEP)).toBeLessThan(0.5)
    }
    expect(he(shot(T.dragged, 3)).lean).toBeGreaterThan(he(shot(T.dragged)).lean + 0.1)
    const held = he(shot(T.dragged, 4))
    expect([held.x, held.y]).toEqual([SPOT.mid.x, SPOT.mid.y])
    for (let b = shot(T.dragged, 4); b <= shot(T.jams); b += STEP) expect([he(b).x, he(b).y]).toEqual([held.x, held.y])
    for (let b = T.dragged + 0.4; b <= T.jams; b += STEP) expect(he(b).tremble).toBeGreaterThan(0.3)
    const heel = foot(held, 0)
    expect(from(heel, SPOT.pits.under)).toBeGreaterThan(SPOT.pits.under.r + 5)
    for (let b = T.lands; b <= shot(T.jams) + STEP / 2; b += STEP) {
      expect(from(foot(he(b), 0), SPOT.pits.behind)).toBeGreaterThan(SPOT.pits.behind.r + 2)
      expect(from(foot(he(b), 1), SPOT.pits.behind)).toBeGreaterThan(SPOT.pits.behind.r + 2)
    }
    expect(from(foot(he(shot(T.jams, 1)), 0), SPOT.pits.behind)).toBeLessThan(SPOT.pits.behind.r)
    expect(from(SPOT.held, SPOT.rest) + from(SPOT.rest, SPOT.stop)).toBeGreaterThan(95)
    expect(from(SPOT.held, SPOT.rest) + from(SPOT.rest, SPOT.stop)).toBeLessThan(110)
    expect(SPOT.stop.y).toBeGreaterThan(SPOT.held.y)
  })

  it('47.3+: the heel is level with the floor in the picture of the beat and only goes under it once inside the larger pit; he ends with it on the pit\'s middle, under the floor, that leg at full length and the other bent, and holds there', () => {
    const p = he(T.jams + 0.3)
    expect(foot(he(shot(T.jams)), 0).z).toBeCloseTo(0, 6)
    for (let b = T.pushes + 0.8; b <= T.leaps; b += STEP) {
      for (const i of [0, 1] as const) {
        const f = foot(he(b), i)
        if (f.z < -1e-6) {
          expect(i).toBe(0)
          expect(b).toBeGreaterThan(shot(T.jams))
          expect(from(f, SPOT.pits.behind)).toBeLessThan(SPOT.pits.behind.r)
        }
      }
    }
    for (let b = shot(T.jams, 4); b <= T.stamps; b += STEP) expect([he(b).x, he(b).y, he(b).ground]).toEqual([SPOT.stop.x, SPOT.stop.y, 0])
    const heel = foot(p, 0)
    expect(from(heel, SPOT.pits.behind)).toBeLessThan(1)
    expect(heel.z).toBeLessThan(-8)
    expect(leg(p, 0)).toBeGreaterThan(STAND.leg)
    expect(leg(p, 1)).toBeLessThan(STAND.leg - 8)
    for (let b = T.jams + 0.3; b <= T.stamps - 0.6; b += STEP) expect(he(b)).toEqual(p)
  })

  it('from 45.1 to the end his plane stands straight up from the floor, whatever the pose; it comes up steadily while he kneels from 44.4, and before that it lies as the pose has it', () => {
    for (let b = T.pushes; b <= T.joins; b += STEP) expect(tilt(he(b))).toBeCloseTo(Math.PI / 2, 9)
    for (let b = T.lands; b <= T.knee; b += STEP) expect(he(b).tip ?? 0).toBe(0)
    expect(tilt(he(T.knee))).toBeCloseTo(STAND.rise, 9)
    let last = tilt(he(T.knee))
    for (let b = T.knee + STEP; b <= T.pushes; b += STEP) {
      expect(tilt(he(b))).toBeGreaterThan(last)
      last = tilt(he(b))
    }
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
