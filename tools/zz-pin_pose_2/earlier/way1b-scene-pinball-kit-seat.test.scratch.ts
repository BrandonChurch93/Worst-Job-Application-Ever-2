// SCRATCH, UNREAD (order 715, December 4), imported by nothing, laid by nobody. An EARLIER trial, overtaken by what is pushed or by a later scratch: way 1, second state. It would replace tests/scene-pinball-kit-seat.test.ts; that file's md5 when this was made: UNKNOWN (not kept). Below this one line the file is byte for byte the scratch file of md5 b38f8ecc5bab1037043e16ad45b96c77.
import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { sealedFit } from '../src/cursor/fit'
import { CursorBody } from '../src/cursor/body'
import { FEEL } from '../src/cursor/act/feel'
import { boreRoom } from '../src/cursor/model/deform'
import { aimed, cross, depth, dot, kept, len, mixSeat, ROOM, drooped, seatPose, SPEND_OVER, spending, sub, swung, turned, unit, type Glass, type Seat, type V3 } from '../src/scenes/pinball/kit/seat'

// Where the view of src/cursor/view.ts puts his tip's direction for a pose: the body's own turn about z, then the shortest turn from the page's up to his face.
const drawnTip = (pose: ReturnType<typeof seatPose>): V3 => {
  const turn = -pose.lean - pose.spin
  const v = new THREE.Vector3(Math.cos(1.9924 + turn), Math.sin(1.9924 + turn), 0)
  const f = new THREE.Vector3(pose.face!.x, pose.face!.y, pose.face!.z).normalize()
  v.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), f))
  return [v.x, v.y, v.z]
}

const glass: Glass = { at: [120, -3300, -200], v: [3, -9, 0] }
const eyes: V3[] = [[120, -3900, 300], [700, -3000, 150], [-400, -3500, 900], [130, -3310, 800]]
const points: V3[] = [[100, -1500, -96], [900, -3300, -288], [-600, -3600, -288], [120, -3301, -900], [140, -3900, 250]]

// How far apart two turns are, the short way round.
const apart = (a: number, b: number): number => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))
describe('the pinball kit: the seat', () => {
  it('his room in the glass is his own: the bore and his reach as his body files draw them', () => {
    expect(ROOM.bore).toBeCloseTo(boreRoom(0), 6)
    let most = 0
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2
      const fit = sealedFit(seatPose(turned([Math.cos(a), Math.sin(a), 0], [0, 0, 1]), glass), 0)
      expect(fit.hold).toBe(1)
      most = Math.max(most, fit.r)
    }
    expect(most).toBeLessThanOrEqual(ROOM.reach)
    expect(most).toBeGreaterThan(ROOM.reach - 1)
  })

  it('never stretches, squashes or scales him, whatever the caller adds', () => {
    for (const eye of eyes) for (const at of points) {
      const pose = seatPose(aimed(glass, eye, at), glass, { squash: 1.3, scale: 2, acting: 'scared' })
      expect(pose.squash).toBe(1)
      expect(pose.scale).toBe(1)
      expect(pose.acting).toBe('plain')
      expect(pose.feel.stretch).toBe(1)
      expect(pose.feel.tremble).toBe(0)
      expect(sealedFit(pose, 0).hold).toBe(1)
    }
  })

  it('draws his tip where the seat says, face to the lens', () => {
    for (const eye of eyes) for (const at of points) {
      const seat = aimed(glass, eye, at)
      expect(len(seat.tip)).toBeCloseTo(1, 9)
      expect(len(seat.face)).toBeCloseTo(1, 9)
      expect(dot(seat.tip, seat.face)).toBeCloseTo(0, 9)
      expect(dot(seat.face, unit(sub(eye, glass.at)))).toBeGreaterThan(0)
      const drawn = drawnTip(seatPose(seat, glass))
      expect(dot(drawn, seat.tip)).toBeGreaterThan(0.99999)
    }
  })

  it('points at the point where the lens sees his length, and shows the asked share of it where the way runs along the lens', () => {
    for (const eye of eyes) for (const at of points) {
      const to = unit(sub(eye, glass.at))
      const way = unit(sub(at, glass.at))
      const seat = aimed(glass, eye, at, 0.6)
      const seen = len(cross(seat.tip, to))
      expect(seen).toBeGreaterThanOrEqual(0.6 - 1e-9)
      if (len(cross(way, to)) >= 0.6) expect(dot(seat.tip, way)).toBeCloseTo(1, 9)
      else {
        // Leant out of the lens's line, he still points to the same side of the picture, and to the same side of the lens.
        const a = unit(cross(to, cross(way, to)))
        const b = unit(cross(to, cross(seat.tip, to)))
        if (len(cross(way, to)) > 1e-3) expect(dot(a, b)).toBeCloseTo(1, 6)
        expect(Math.sign(dot(seat.tip, to))).toBe(Math.sign(dot(way, to)) || 1)
      }
    }
  })

  it('keeps him inside the glass', () => {
    const seat: Seat = { ...aimed(glass, eyes[0]!, points[0]!), shift: [30, -20, 25] }
    const s = kept(seat.shift, seat.face)
    const flat = len(sub(s, [seat.face[0] * dot(s, seat.face), seat.face[1] * dot(s, seat.face), seat.face[2] * dot(s, seat.face)]))
    expect(flat).toBeLessThanOrEqual(ROOM.bore - ROOM.reach + 1e-9)
    expect(Math.abs(dot(s, seat.face))).toBeLessThanOrEqual(depth(flat) + 1e-9)
    const pose = seatPose(seat, glass)
    expect(Math.hypot(pose.x - 960 - glass.at[0], 540 - pose.y - glass.at[1], pose.z + 49 - glass.at[2])).toBeLessThan(ROOM.bore - ROOM.reach + depth(0) + 1e-6)
  })

  it('blends two seats by the shortest turn and turns one as a whole', () => {
    const a = aimed(glass, eyes[0]!, points[0]!)
    const b = aimed(glass, eyes[0]!, points[1]!)
    expect(mixSeat(a, b, 0)).toBe(a)
    expect(mixSeat(a, b, 1)).toBe(b)
    const full = Math.acos(Math.min(1, dot(a.tip, b.tip)))
    let was = a
    for (let i = 1; i <= 10; i++) {
      const m = mixSeat(a, b, i / 10)
      expect(len(m.tip)).toBeCloseTo(1, 9)
      expect(dot(m.tip, m.face)).toBeCloseTo(0, 9)
      expect(Math.acos(Math.min(1, dot(was.tip, m.tip)))).toBeLessThan(full / 10 + 0.2)
      was = m
    }
    expect(dot(was.tip, b.tip)).toBeCloseTo(1, 9)
    const s = swung(a, a.face, 0.3)
    expect(dot(s.face, a.face)).toBeCloseTo(1, 9)
    expect(Math.acos(dot(s.tip, a.tip))).toBeCloseTo(0.3, 9)
  })
  // WAY 1 (ruling T91 C 19): from the pipe's first blow the seat hands Thursday's own exhausted state by a share; without the share the pose is the plain one.
  const glassW: Glass = { at: [120, -40, 30], v: [0, -20, 0] }
  const seatW: Seat = turned([0.4, -0.9, 0.1], [0.2, 0.1, 1])
  it('no share handed in, or 0: the plain pose to the last number, his length 1 and his size 1', () => {
    const plain = seatPose(seatW, glassW)
    expect(seatPose(seatW, glassW, {}, 0)).toEqual(plain)
    expect(seatPose(seatW, glassW, {}, -3)).toEqual(plain)
    expect(plain.squash).toBe(1)
    expect(plain.scale).toBe(1)
    expect(plain.acting).toBe('plain')
    expect(plain.bend).toBe(0)
    expect(plain.feel).toEqual(FEEL.plain)
  })
  it('the whole share: Thursday\'s exhausted state with the old film\'s own numbers, read from its body; his turn, his place, his flat side and his size are the seat\'s', () => {
    const body = new CursorBody()
    body.act('exhausted')
    const old = body.pose()
    const plain = seatPose(seatW, glassW), spent = seatPose(seatW, glassW, {}, 1)
    expect(spent.acting).toBe('exhausted')
    expect(spent.squash).toBe(old.squash)
    expect(spent.bend).toBe(old.bend)
    expect(spent.feel).toEqual(FEEL.exhausted)
    expect(spent.squash).toBeLessThan(1)
    expect(spent.feel.melt).toBeGreaterThan(0)
    for (const key of ['x', 'y', 'z', 'spin', 'scale', 'inBall', 'centred', 'taken', 'onPage'] as const) expect(spent[key]).toBe(plain[key])
    // His turn is the seat's but for the droop of his point: the exhausted state's own lean at the most.
    expect(apart(spent.lean, plain.lean)).toBeLessThanOrEqual(Math.abs(old.feel.lean) + 1e-9)
    expect(spent.face).toEqual(plain.face)
    expect(spent.scale).toBe(1)
    // More than the whole is the whole.
    expect(seatPose(seatW, glassW, {}, 7)).toEqual(spent)
  })
  it('a share between: every number lies between the plain pose and the exhausted one, in step with the share, so it can come on over a few frames', () => {
    const plain = seatPose(seatW, glassW), spent = seatPose(seatW, glassW, {}, 1)
    let was = plain
    for (let i = 1; i <= 4; i++) {
      const p = seatPose(seatW, glassW, {}, i / 4)
      expect(p.squash).toBeCloseTo(1 + (spent.squash - 1) * (i / 4), 9)
      expect(p.bend).toBeCloseTo(spent.bend * (i / 4), 9)
      expect(p.feel.melt).toBeCloseTo(spent.feel.melt * (i / 4), 9)
      expect(p.squash).toBeLessThan(was.squash)
      expect(apart(p.lean, plain.lean)).toBeLessThanOrEqual(Math.abs(spent.feel.lean) * (i / 4) + 1e-9)
      expect(p.scale).toBe(1)
      was = p
    }
  })
  it('the spending is seen (T91 C 22): it begins on the blow, he is more than half plain two frames on, whole eight frames on, by even steps', () => {
    const blow = 100
    expect(spending(blow - 1, blow)).toBe(0)
    expect(spending(blow, blow)).toBeGreaterThan(0)
    expect(spending(blow + 2, blow)).toBeLessThan(0.5)
    expect(spending(blow + SPEND_OVER - 1, blow)).toBeLessThan(1)
    expect(spending(blow + SPEND_OVER, blow)).toBe(1)
    expect(spending(blow + 40, blow)).toBe(1)
    // Slowly at first, then he gives way: each step larger than the one before, and more than half of it falls in the last three frames.
    for (let n = blow + 1; n <= blow + SPEND_OVER; n++) expect(spending(n, blow) - spending(n - 1, blow)).toBeGreaterThan(spending(n - 1, blow) - spending(n - 2, blow))
    expect(spending(blow + SPEND_OVER - 3, blow)).toBeLessThan(0.5)
    // Over no frames it is whole on the blow's own frame.
    expect(spending(blow, blow, 0)).toBe(1)
    // And the pose it gives on every frame of it is a share of the two states: his length between the plain one and Thursday's, falling.
    const plain = seatPose(seatW, glassW), spent = seatPose(seatW, glassW, {}, 1)
    let last = plain.squash
    for (let n = blow; n <= blow + SPEND_OVER; n++) {
      const p = seatPose(seatW, glassW, {}, spending(n, blow))
      expect(p.squash).toBeLessThan(last)
      expect(p.squash).toBeGreaterThanOrEqual(spent.squash)
      expect(p.scale).toBe(1)
      last = p.squash
    }
  })
  it('his point drops as he spends himself: the whole arrow turned toward down the page by the exhausted lean, never past it, nothing bent or scaled', () => {
    const body = new CursorBody()
    body.act('exhausted')
    const lean = Math.abs(body.pose().feel.lean)
    expect(lean).toBeGreaterThan(0.1)
    const angle = (a: V3, b: V3): number => Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b)))))
    const down: V3 = [0, -1, 0]
    // Level, point to the left, his flat side to a lens over the page.
    const level: Seat = { tip: [-1, 0, 0], face: [0, 0, 1], shift: [0, 0, 0] }
    expect(drooped(level, 0)).toEqual(level)
    let last = angle(level.tip, down)
    for (const k of [0.25, 0.5, 0.75, 1]) {
      const d = drooped(level, k)
      // The whole arrow in his own plane: his flat side is where it was, his length 1, his point nearer down the page by the lean's share.
      expect(angle(d.face, level.face)).toBeLessThan(1e-9)
      expect(len(d.tip)).toBeCloseTo(1, 9)
      expect(angle(d.tip, level.tip)).toBeCloseTo(lean * k, 9)
      expect(angle(d.tip, down)).toBeLessThan(last)
      expect(d.tip[1]).toBeLessThan(0)
      last = angle(d.tip, down)
    }
    // From the other side too he drops, he does not rise.
    expect(drooped({ tip: [1, 0, 0], face: [0, 0, 1], shift: [0, 0, 0] }, 1).tip[1]).toBeLessThan(0)
    // A point that already hangs straight down the page is not turned; one nearly down goes no further than down.
    const hangs: Seat = { tip: [0, -1, 0], face: [0, 0, 1], shift: [0, 0, 0] }
    expect(angle(drooped(hangs, 1).tip, down)).toBeLessThan(1e-9)
    const nearly: Seat = { tip: unit([0.1, -1, 0]), face: [0, 0, 1], shift: [0, 0, 0] }
    expect(angle(drooped(nearly, 1).tip, down)).toBeLessThan(1e-9)
    // The pose takes it with the share, and at no share at all the pose is the plain one.
    const plain = seatPose(level, glassW), spent = seatPose(level, glassW, {}, 1)
    expect(apart(spent.lean, plain.lean)).toBeCloseTo(lean, 6)
    expect(spent.scale).toBe(1)
    expect(seatPose(level, glassW, {}, 0)).toEqual(plain)
  })
  it('behind its own switch: with pipeSpent off the pose is the plain one whatever share is handed in', async () => {
    vi.resetModules()
    vi.doMock('../src/scenes/pinball/switches', () => ({ pipeSpent: false }))
    const off = await import('../src/scenes/pinball/kit/seat')
    for (const share of [0, 0.3, 1]) {
      const p = off.seatPose(seatW, glassW, {}, share)
      expect(p).toEqual(off.seatPose(seatW, glassW))
      expect(p.squash).toBe(1)
      expect(p.acting).toBe('plain')
    }
    vi.doUnmock('../src/scenes/pinball/switches')
  })
})
