import { describe, expect, test } from 'vitest'
import { drawBack, drawBackMarks, JAB, planted, pointClick, pointClickMarks, SLACK, turnShown } from '../src/scenes/pinball/kit/poses-1'
import { cross, dot, len, mixSeat, ROOM, seatPose, shown, sub, unit, type Glass, type Seat, type V3 } from '../src/scenes/pinball/kit/seat'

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
  test('act 5: planted as a pointer after the landing, his tip on the place and dead still for 20 frames, then the draw-off and THE JAB two frames before the click (T67 b), held through the click', () => {
    const m = pointClickMarks(land, click)
    expect(m.jab).toBe(click - JAB)
    expect(m.on).toBe(m.jab - 20)
    expect(JSON.stringify(act5(m.stop))).toBe(JSON.stringify(planted(glass, eye)))
    const way = unit(sub(point, glass.at))
    const held = act5(m.on)
    // The place is seen from the side by this lens, so his tip lies on the way to it.
    expect(dot(held.tip, way)).toBeGreaterThan(0.999)
    for (let n = m.on; n < m.lift; n++) expect(JSON.stringify(act5(n))).toBe(JSON.stringify(held))
    // His point is on the place no less than 6 frames before the draw-off (T67 b, point 1).
    expect(m.lift - m.on).toBeGreaterThanOrEqual(6)
    // Drawn off the place just before the jab; down on it and forward on the jab's own frame, two before the click, and held so through the click.
    const before = act5(m.jab - 1)
    const on = act5(m.jab)
    expect(dot(before.tip, way)).toBeLessThan(0.99)
    expect(dot(before.shift, way)).toBeLessThan(-2)
    expect(dot(on.tip, way)).toBeGreaterThan(0.999)
    expect(dot(on.shift, way)).toBeGreaterThan(2)
    for (let n = m.jab; n <= click + 2; n++) expect(JSON.stringify(act5(n))).toBe(JSON.stringify(on))
    expect(len(act5(m.done).shift)).toBeLessThan(1e-9)
  })
  test('act 8: his tip on the far place, then rocked back off it and forward onto it again with his middle at the rear of the glass (T63 c), still on the line before the click, and down on it and forward on the click', () => {
    const door: V3 = [0, -900, -60]
    const act8 = (n: number) => drawBack({ n, aim: 1329, draw: 1350, click: 1380, glass, eye, point: door })
    const way = unit(sub(door, glass.at))
    expect(JSON.stringify(act8(1328))).toBe(JSON.stringify(planted(glass, eye)))
    const on = act8(1345)
    expect(dot(on.tip, way)).toBeGreaterThan(0.999)
    expect(JSON.stringify(act8(1349))).toBe(JSON.stringify(on))
    const off = (n: number) => Math.acos(Math.min(1, dot(act8(n).tip, way)))
    // He rocks back far enough to be seen (a quarter of a radian and more at the fullest), never as far as he once stayed (T63 c: level at the plate).
    const most = Math.max(...Array.from({ length: 30 }, (_, i) => off(1350 + i)))
    expect(most).toBeGreaterThan(0.25)
    expect(most).toBeLessThan(0.6)
    // The lean ENDS on the door's line: over the last fifth of the wind-up he is within the tremble of it, and on the frame before the click still and on it.
    for (let n = 1374; n < 1380; n++) expect(off(n)).toBeLessThan(0.2)
    expect(off(1379)).toBeLessThan(0.07)
    // The bowstring (T63 j): his middle goes back along his own line a little more on every frame of the wind-up.
    for (let n = 1351; n < 1380; n++) expect(dot(act8(n).shift, act8(n).tip)).toBeLessThan(dot(act8(n - 1).shift, act8(n - 1).tip) - 0.05)
    expect(dot(act8(1379).shift, act8(1379).tip)).toBeLessThan(-2.5)
    expect(drawBackMarks(832)).toEqual({ aim: 834, turn: 8, draw: 842 })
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
  test('a click set up on his way to the flipper (T92 c): with no planting his tip goes straight onto the place and is on it as it is on the planted pointer when the draw-off begins', () => {
    const at = (n: number) => pointClick({ n, land: 972, click, glass, eye, point, plant: false, still: 6 })
    const m = pointClickMarks(972, click, 6)
    expect(m.on).toBeLessThanOrEqual(m.lift)
    expect(JSON.stringify(at(m.on))).toBe(JSON.stringify(pointClick({ n: m.on, land: 972, click, glass, eye, point, still: 6 })))
    for (let n = 972; n <= click + 10; n++) expect(len(at(n).tip)).toBeCloseTo(1, 6)
  })
  test('the turn onto the place never goes edge on (T28 point 4, T101 c): between two seats that show the lens the same side, every frame shows at least the lesser of what the two ends show, with his tip where the plain turn has it', () => {
    // seats by a plain rule, no chance in them: tips and faces all round, each face turned to the lens's side
    const e = unit(sub(eye, glass.at))
    const seat = (i: number): Seat => {
      const tip = unit([Math.sin(i * 1.7 + 0.3), Math.cos(i * 2.3 + 1.1), Math.sin(i * 0.9 + 2)])
      const lean: V3 = [Math.sin(i * 3.1) * 0.9, Math.cos(i * 1.3) * 0.9, Math.sin(i * 2.9 + 1) * 0.9]
      const want: V3 = [e[0] + lean[0], e[1] + lean[1], e[2] + lean[2]]
      const face = unit(sub(want, [tip[0] * dot(want, tip), tip[1] * dot(want, tip), tip[2] * dot(want, tip)]))
      return { tip, face: dot(face, e) < 0 ? [-face[0], -face[1], -face[2]] : face, shift: [0, 0, 0] }
    }
    let dipped = 0
    for (let i = 0; i < 60; i++) {
      const a = seat(i), b = seat(i + 100)
      const least = Math.min(shown(a, glass, eye), shown(b, glass, eye))
      expect(JSON.stringify(turnShown(a, b, 0, glass, eye).tip.map((x) => x.toFixed(6)))).toBe(JSON.stringify(a.tip.map((x) => x.toFixed(6))))
      for (let j = 0; j <= 20; j++) {
        const plain = mixSeat(a, b, j / 20), s = turnShown(a, b, j / 20, glass, eye)
        const most = len(cross(unit(plain.tip), e))
        if (shown(plain, glass, eye) < least - 1e-6) dipped++
        expect(shown(s, glass, eye), `pair ${i}, step ${j}`).toBeGreaterThanOrEqual(Math.min(least, most) - 1e-6)
        expect(len(sub(s.tip, plain.tip))).toBeLessThan(1e-9)
        expect(len(s.face)).toBeCloseTo(1, 6)
        expect(Math.abs(dot(unit(s.tip), s.face))).toBeLessThan(1e-6)
      }
    }
    // the plain turn does dip on some of these pairs: the test bites
    expect(dipped).toBeGreaterThan(0)
  })
})
