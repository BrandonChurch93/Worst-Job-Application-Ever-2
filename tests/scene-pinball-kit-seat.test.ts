import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { sealedFit } from '../src/cursor/fit'
import { boreRoom } from '../src/cursor/model/deform'
import { aimed, cross, depth, dot, kept, len, mixSeat, ROOM, seatPose, sub, swung, turned, unit, type Glass, type Seat, type V3 } from '../src/scenes/pinball/kit/seat'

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
})
