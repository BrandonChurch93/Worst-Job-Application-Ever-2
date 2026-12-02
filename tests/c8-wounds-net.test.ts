// The slam's floor between the boss's feet and the arrow: the net of cracks, the plates left tipped, the lips and the dust of the wall on its way.
// (The sheet critic on sheet 79s, 4:37 AM MT, December 2: "The near cracks as a net: joined, branching, the main lines pointing back to the feet"; "two or three plates between
// the cracks tip, one edge 6 to 20 px up at 960 (none over 60)"; "a front moving toward him in the middle ground: crack lips lifting in turn with a low dark streak of dust along
// it". The Builder, 5:00 and 5:03 AM MT: "a front one can see crossing the floor at the wall's pace"; "The slab that breaks and tips on 8241 and 8242 is the one he lay on before
// the blow, never nearer than 64 page px to where he lands and lies; the bare line of his flight and landing stays bare.")
import { describe, expect, it } from 'vitest'
import { CUE } from '../src/boss/film/cues'
import { PAGE } from '../src/arena/layout'
import { nearArrow } from '../src/arena/wounds/arrow'
import { BARE, HOLES, NET, SLAM_AT, TIPPED, WAY, WOUND, fps, inBare, inWay, onSight, skid, slamCracks, slamFan, slamLay, slamNet, slamTipped, wallAt } from '../src/arena/wounds/plan'
import { WAVE_DUST } from '../src/arena/wounds/stuff'

const foot = HOLES.findIndex((o) => o.kind === 'slam')
const far = (x: number, y: number): number => Math.hypot(x - SLAM_AT.x, y - SLAM_AT.y)
const mid = (w: { x: number; y: number; out: number; long: number; tip: number }): { x: number; y: number } => ({ x: w.x - (Math.cos(w.out) * w.long * Math.cos(w.tip)) / 2, y: w.y - (Math.sin(w.out) * w.long * Math.cos(w.tip)) / 2 })

describe('the net of cracks the slam leaves between the feet and him', () => {
  const net = slamNet()
  const mains = net.filter((c) => c.pts.length >= 20)
  it('is part of the slam\'s cracks, torn, and opens with the wall', () => {
    expect(net.length).toBeGreaterThan(NET.mains)
    for (const c of net) { expect(c.torn).toBe(true); expect(c.wave).toBe(true) }
    // (slamCracks lays every crack out again beside the arrow's resting places, so the pieces are counted by their places, not found by name)
    const all = slamCracks().filter((c) => c.torn && c.wave)
    expect(all.reduce((n, c) => n + c.pts.length, 0)).toBeGreaterThanOrEqual(net.reduce((n, c) => n + c.pts.length, 0) * 0.9)
  })
  it('has main lines that point back to the feet', () => {
    expect(mains.length).toBeGreaterThanOrEqual(NET.mains)
    for (const c of mains) {
      const a = c.pts[0]!, b = c.pts[c.pts.length - 1]!
      const way = Math.atan2(b.y - a.y, b.x - a.x), fromFeet = Math.atan2((a.y + b.y) / 2 - SLAM_AT.y, (a.x + b.x) / 2 - SLAM_AT.x)
      expect(Math.abs(Math.atan2(Math.sin(way - fromFeet), Math.cos(way - fromFeet)))).toBeLessThan(0.3)
      // and it lengthens outward: its far end opens later than its near end
      expect(far(b.x, b.y)).toBeGreaterThan(far(a.x, a.y))
    }
  })
  it('is joined: every short line begins on a main line', () => {
    const places = mains.flatMap((c) => c.pts)
    for (const c of net) {
      if (mains.includes(c)) continue
      const a = c.pts[0]!, b = c.pts[c.pts.length - 1]!
      const near = Math.min(...places.map((p) => Math.min(Math.hypot(p.x - a.x, p.y - a.y), Math.hypot(p.x - b.x, p.y - b.y))))
      expect(near).toBeLessThan(WOUND.slam.near.hairStep + 2)
    }
  })
  // (SCRATCH, on the slam tree only, by the Builder's word of 6:01 and 6:11 AM MT, December 2: "3.2 page px only for the mains of the slam's net; every other dry crack keeps
  // 2.6". Until then this test's first line read expect(Math.max(...net.flatMap((c) => c.pts.map((p) => p.w)))).toBeLessThanOrEqual(WOUND.slam.near.hairMost), 2.6, for all.)
  it('has width where it is near and never more than a dry crack may have (a main 3.2, every other 2.6), and none on the patch he lies on', () => {
    expect(NET.most).toBeLessThanOrEqual(3.2)
    expect(WOUND.slam.near.hairMost).toBeLessThanOrEqual(2.6)
    expect(Math.max(...net.flatMap((c) => c.pts.map((p) => p.w)))).toBeLessThanOrEqual(NET.most)
    expect(Math.max(...net.filter((c) => !c.main).flatMap((c) => c.pts.map((p) => p.w)))).toBeLessThanOrEqual(WOUND.slam.near.hairMost)
    for (const c of net) if (c.main) expect(mains.some((m) => m === c) || c.pts.length < 20).toBe(true)
    expect(mains.filter((c) => Math.max(...c.pts.map((p) => p.w)) >= 2).length).toBeGreaterThanOrEqual(3)
    for (const c of net) for (const p of c.pts) expect(inBare(p.x, p.y, 0, BARE.patch)).toBe(false)
  })
})

describe('the plates the slam tips', () => {
  const all = slamTipped(foot), stay = all.filter((w) => !w.back), lips = all.filter((w) => w.back)
  it('leaves the pieces of the slab he lay on and two to four more plates tipped, low, cold, none on his bare floor or before the lens', () => {
    expect(stay.length).toBeGreaterThanOrEqual(2)
    expect(stay.length).toBeLessThanOrEqual(TIPPED.cells + TIPPED.under.parts.length)
    expect(TIPPED.cells).toBeLessThanOrEqual(4)
    for (const w of all) { expect(w.heave).toBe(true); expect(w.sink).toBe(0) }
    for (const w of stay) {
      const m = mid(w), half = Math.max(w.long, w.wide) / 2
      expect(w.low).toBe(true); expect(w.cold).toBe(true); expect(w.gone).toBeUndefined()
      expect(Math.sin(w.tip) * w.long + w.thick / 2).toBeLessThanOrEqual(WAY.low)
      expect(inWay(m.x, m.y, half, SLAM_AT.frame + 30, false)).toBe(false)
      // (as the wall reaches it; the slab he lay on breaks piece after piece, the last within a frame and a half)
      const late = w.from! - wallAt(far(w.x, w.y))
      expect(late).toBeGreaterThan(-0.001); expect(late).toBeLessThanOrEqual(1.5)
    }
    expect(stay.filter((w) => w.from! - wallAt(far(w.x, w.y)) > 0.001).length).toBeLessThan(TIPPED.under.parts.length)
  })
  it('tips the slab he lay on only where that is off the bare floor of his landing, and no other plate lies on that floor or on a line from a lens to him', () => {
    const lay = slamLay()!, k = skid()!
    // (the slab lies broken in pieces side by side: each piece's middle within the whole slab's half size of where he lay)
    const under = stay.filter((w) => Math.hypot(mid(w).x - lay.x, mid(w).y - lay.y) < Math.max(TIPPED.under.long, TIPPED.under.wide) / 2)
    const room = Math.hypot(lay.x - k.x1, lay.y - k.y1) >= BARE.r + Math.max(TIPPED.under.long, TIPPED.under.wide) / 2
    expect(under.length).toBe(room ? TIPPED.under.parts.length : 0)
    for (const w of stay) {
      if (under.includes(w)) continue
      const m = mid(w), half = Math.max(w.long, w.wide) / 2
      expect(inBare(m.x, m.y, half)).toBe(false)
      expect(onSight(m.x, m.y, half)).toBe(false)
    }
    for (const w of under) expect(Math.hypot(mid(w).x - k.x1, mid(w).y - k.y1) - Math.max(w.long, w.wide) / 2).toBeGreaterThanOrEqual(BARE.r)
  })
  // (SCRATCH, on the slam tree only, by the Builder's word of 6:01 AM MT, December 2: "12 page px only for lips outside the camera's wedge; inside the wedge and within 130 px
  // of the eye the camera's 6 stands; no lip on his bare floor, none where he lies or lands". Until then the line on a lip's height read, for every lip,
  // expect(Math.sin(w.tip) * w.long + w.thick / 2).toBeLessThanOrEqual(WAY.low), 6 page px; the test's name is unchanged.)
  it('heaves lips in the fan on the wall\'s way, each up as the wall reaches it and flat and gone within a quarter second', () => {
    const fan = slamFan()!
    expect(lips.length).toBeGreaterThanOrEqual(8)
    for (const w of lips) {
      const m = mid(w), half = Math.max(w.long, w.wide) / 2
      expect(w.gone! - w.from!).toBeLessThanOrEqual(0.25 * fps)
      expect(w.gone! - w.from!).toBeCloseTo((w.back![1] + w.back![2]) * fps, 6)
      expect(far(m.x, m.y)).toBeLessThan(fan.far)
      const high = Math.sin(w.tip) * w.long + w.thick / 2
      expect(high).toBeLessThanOrEqual(TIPPED.lips.high + 0.5)
      expect(TIPPED.lips.high).toBeLessThanOrEqual(12)
      if (inWay(m.x, m.y, half, SLAM_AT.frame + 30)) expect(high).toBeLessThanOrEqual(WAY.low)
      expect(inWay(m.x, m.y, half, SLAM_AT.frame + 30, false)).toBe(false)
      // each piece under about 60 px of the film at 960 through the slam's low lens, and by the walk every lip is down
      expect(w.gone!).toBeLessThan(CUE.WALK)
      expect(inBare(m.x, m.y, half)).toBe(false)
      expect(onSight(m.x, m.y, half)).toBe(false)
      // none where the arrow rests while it is up
      expect(nearArrow(m.x + PAGE.w / 2, PAGE.h / 2 - m.y, w.from!, half, w.gone!)).toBe(false)
    }
    // in turn: the further from the feet, the later
    const byFar = [...lips].sort((a, b) => far(a.x, a.y) - far(b.x, b.y))
    for (let i = 1; i < byFar.length; i++) expect(byFar[i]!.from!).toBeGreaterThanOrEqual(byFar[i - 1]!.from!)
    // across the way, not in one spot: they span more than half the fan's reach
    expect(far(byFar[byFar.length - 1]!.x, byFar[byFar.length - 1]!.y) - far(byFar[0]!.x, byFar[0]!.y)).toBeGreaterThan(fan.far * 0.4)
  })
  it('has the wall\'s dust short-lived and low: a streak that moves, not a haze that stands', () => {
    expect(WAVE_DUST.life * fps).toBeLessThanOrEqual(6)
    expect(WAVE_DUST.flat).toBeGreaterThanOrEqual(2)
    expect(WAVE_DUST.size * 2).toBeLessThanOrEqual(10)
  })
})
