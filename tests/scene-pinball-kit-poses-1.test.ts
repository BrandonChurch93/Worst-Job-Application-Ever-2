import { describe, expect, test } from 'vitest'
import { drawBack, planted, pointClick, pointClickMarks, SLACK } from '../src/scenes/pinball/kit/poses-1'
import { dot, len, ROOM, seatPose, sub, unit, type Glass, type V3 } from '../src/scenes/pinball/kit/seat'

// The arrow's acts 5 and 8 in the pinball scene (owner pin_pose_1): plain functions of the frame, no size and no shape in them.
const glass: Glass = { at: [220, -3900, -240], v: [0, 0, 0] }
const eye: V3 = [620, -3750, -100]
const point: V3 = [200, -3944, -240]
const land = 942
const click = 990
const act5 = (n: number) => pointClick({ n, land, click, glass, eye, point })

describe('the pinball kit, acts 5 and 8 of the arrow', () => {
  test('any frame draws alone: the same frame asked twice, in any order, gives the same seat', () => {
    const first = [990, 950, 936, 1000, 970].map((n) => JSON.stringify(act5(n)))
    const again = [970, 1000, 936, 950, 990].map((n) => JSON.stringify(act5(n))).reverse()
    expect(again).toEqual(first)
  })
  test('every seat is a turn and a place: tip and face are unit vectors at right angles, the shift stays inside the play of the glass', () => {
    for (let n = 930; n <= 1005; n++) {
      const s = act5(n)
      expect(len(s.tip)).toBeCloseTo(1, 6)
      expect(len(s.face)).toBeCloseTo(1, 6)
      expect(Math.abs(dot(s.tip, s.face))).toBeLessThan(1e-6)
      expect(len(s.shift)).toBeLessThanOrEqual(ROOM.bore - ROOM.reach + 1e-9)
      expect(SLACK).toBeLessThanOrEqual(ROOM.bore - ROOM.reach + 1e-9)
    }
  })
  test('no act changes his size or his shape: the pose is plain, length 1, size 1, on every frame', () => {
    for (let n = 930; n <= 1005; n++) {
      const p = seatPose(act5(n), glass)
      expect(p.squash).toBe(1)
      expect(p.scale).toBe(1)
      expect(p.acting).toBe('plain')
      expect(p.arms).toBe(false)
    }
  })
  test('act 5: planted as a pointer after the landing, his tip on the place and dead still for the last 20 frames, then the tap on the click', () => {
    const m = pointClickMarks(land, click)
    expect(m.on).toBe(click - 20)
    expect(JSON.stringify(act5(m.stop))).toBe(JSON.stringify(planted(glass, eye)))
    const way = unit(sub(point, glass.at))
    const held = act5(m.on)
    // The place is seen from the side by this lens, so his tip lies on the way to it.
    expect(dot(held.tip, way)).toBeGreaterThan(0.999)
    for (let n = m.on; n < m.lift; n++) expect(JSON.stringify(act5(n))).toBe(JSON.stringify(held))
    // Drawn off the place just before the click, down on it and forward on the click's own frame.
    const before = act5(click - 1)
    const on = act5(click)
    expect(dot(before.tip, way)).toBeLessThan(0.99)
    expect(dot(before.shift, way)).toBeLessThan(-2)
    expect(dot(on.tip, way)).toBeGreaterThan(0.999)
    expect(dot(on.shift, way)).toBeGreaterThan(2)
    expect(len(act5(m.done).shift)).toBeLessThan(1e-9)
  })
  test('act 8: his tip on the far place, then leant back off it more and more with his middle at the rear of the glass, and down on it, still and forward, on the click', () => {
    const door: V3 = [0, -900, -60]
    const act8 = (n: number) => drawBack({ n, aim: 1329, draw: 1350, click: 1380, glass, eye, point: door })
    const way = unit(sub(door, glass.at))
    expect(JSON.stringify(act8(1328))).toBe(JSON.stringify(planted(glass, eye)))
    const on = act8(1345)
    expect(dot(on.tip, way)).toBeGreaterThan(0.999)
    expect(JSON.stringify(act8(1349))).toBe(JSON.stringify(on))
    // Further off his aim late than early; his middle back.
    const off = (n: number) => Math.acos(Math.min(1, dot(act8(n).tip, way)))
    expect(off(1378)).toBeGreaterThan(off(1360))
    // Large enough to be seen at playing size (the director, 2:52 AM MT Dec 4): half a radian and more with the tremble, and never past a right angle.
    expect(off(1378)).toBeGreaterThan(0.4)
    expect(off(1378)).toBeLessThan(1.0)
    expect(dot(act8(1370).shift, act8(1370).tip)).toBeLessThan(-2)
    const loosed = act8(1380)
    expect(dot(loosed.tip, way)).toBeGreaterThan(0.999)
    expect(dot(loosed.shift, way)).toBeGreaterThan(2)
    for (let n = 1320; n <= 1395; n++) {
      const s = act8(n)
      expect(len(s.tip)).toBeCloseTo(1, 6)
      expect(Math.abs(dot(s.tip, s.face))).toBeLessThan(1e-6)
      expect(len(s.shift)).toBeLessThanOrEqual(ROOM.bore - ROOM.reach + 1e-9)
      const p = seatPose(s, glass)
      expect(p.squash).toBe(1)
      expect(p.scale).toBe(1)
      expect(p.acting).toBe('plain')
      expect(JSON.stringify(act8(n))).toBe(JSON.stringify(s))
    }
  })
})
