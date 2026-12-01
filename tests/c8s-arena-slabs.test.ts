// The nine slabs as bodies: which slab holds a point, and the pose of each by film frame.
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { CUE, SCENE } from '../src/boss/film/cues'
import { FILM_BREAKS } from '../src/boss/film/breaks'
import { SLABS } from '../src/arena/layout'
import { SLAB, SLAB_MIDDLES, slabAt, slabCarry, slabMatrix, slabPose, slabPoseNow } from '../src/arena/lava/slabs'

describe('which slab holds a point of the page', () => {
  it('gives every slab its own middle, and a slab to every point of the page and off it', () => {
    SLAB_MIDDLES.forEach((m, i) => expect(slabAt(m.x, m.y)).toBe(i))
    for (let y = -40; y <= 1120; y += 40) for (let x = -40; x <= 1960; x += 40) {
      const i = slabAt(x, y)
      expect(i).toBeGreaterThanOrEqual(0)
      expect(i).toBeLessThan(SLABS.length)
    }
    expect(SLABS[slabAt(960, 548)]!.id).toBe('middle')
    expect(SLABS[slabAt(960, 1000)]!.id).toBe('bottom')
    expect(SLABS[slabAt(960, 60)]!.id).toBe('top')
  })
})

describe('the pose of a slab by film frame', () => {
  it('is rest with no film frame, outside the scene, and until the slam cracks the floor', () => {
    for (let i = 0; i < SLABS.length; i++) {
      for (const f of [null, SCENE.first - 1, SCENE.last + 1, SCENE.first, CUE.SLAM]) {
        const p = slabPose(i, f)
        expect([p.lift, p.tiltX, p.tiltY]).toEqual([0, 0, 0])
      }
      expect(slabPoseNow(i).lift).toBe(0)
      expect(slabMatrix(i, null).equals(new THREE.Matrix4())).toBe(true)
    }
  })
  it('never jumps: from one film frame to the next no slab moves more than 6 px or turns more than a degree', () => {
    for (let i = 0; i < SLABS.length; i++) {
      let last = slabPose(i, SCENE.first)
      for (let f = SCENE.first + 1; f <= SCENE.last; f++) {
        const p = slabPose(i, f)
        expect(Math.abs(p.lift - last.lift)).toBeLessThan(6)
        expect(Math.abs(p.tiltX - last.tiltX)).toBeLessThan(Math.PI / 180)
        expect(Math.abs(p.tiltY - last.tiltY)).toBeLessThan(Math.PI / 180)
        last = p
      }
    }
  })
  it('moves each slab at the frame the list of breaks cracks it', () => {
    for (const b of FILM_BREAKS.filter((q) => q.thing === 'slab' && q.how === 'cracked')) {
      expect(slabPose(b.index, b.frame).lift).toBe(0)
      expect(slabPose(b.index, b.frame + 3).lift).not.toBe(0)
    }
  })
  it('breaks the floor up by the last volley and keeps it so: six slabs tilted, two of them sunk, one riding the flow, the middle one broken and tilted at the fall but not under', () => {
    const tilt = (i: number, f: number): number => Math.hypot(slabPose(i, f).tiltX, slabPose(i, f).tiltY)
    const all = SLABS.map((_, i) => i)
    for (const f of [CUE.VOLLEY, CUE.FIRE, CUE.WALK, SCENE.last]) {
      expect(all.filter((i) => tilt(i, f) > 0.05).length).toBeGreaterThanOrEqual(6)
      expect(all.filter((i) => i !== 0 && slabPose(i, f).lift < -12).length).toBe(2)
    }
    // Nothing of it before the second stage.
    for (const i of all) expect(tilt(i, CUE.STAGE2)).toBeLessThan(0.05)
    const rider = SLABS.findIndex((s) => s.id === SLAB.rides.slab)
    expect(Math.hypot(slabPose(rider, CUE.BEAMS3).slideX, slabPose(rider, CUE.BEAMS3).slideY)).toBe(0)
    const far = (f: number): number => Math.hypot(slabPose(rider, f).slideX, slabPose(rider, f).slideY)
    expect(far(CUE.VOLLEY)).toBeGreaterThan(4)
    expect(far(CUE.FALL)).toBeGreaterThan(far(CUE.VOLLEY))
    expect(far(SCENE.last)).toBeGreaterThan(30)
    for (const i of all) if (i !== rider) expect([slabPose(i, SCENE.last).slideX, slabPose(i, SCENE.last).turn]).toEqual([0, 0])
    const mid = SLABS.findIndex((s) => s.id === 'middle')
    expect(slabPose(mid, CUE.FALL).lift).toBeGreaterThan(-5)
    // The fall breaks it and tilts it, but it stays standing ground for the finish: it rides the lava, it does not go under.
    for (const f of [CUE.DOWN + 30, CUE.WALK, SCENE.last]) {
      expect(tilt(mid, f)).toBeGreaterThan(0.03)
      expect(slabPose(mid, f).lift).toBeGreaterThan(0)
      expect(slabPose(mid, f).lift).toBeLessThan(12)
    }
    // The slab of the Submit button stays level and dry to the end.
    const slot = SLABS.findIndex((s) => s.id === 'bottom')
    for (const f of [CUE.VOLLEY, CUE.FIRE, CUE.WALK, SCENE.last]) {
      expect(slabPose(slot, f).lift).toBeGreaterThan(-4)
      expect(tilt(slot, f)).toBeLessThan(0.05)
    }
  })
  it('carries a point with its slab: the middle of a slab is lifted by the slab lift, and at rest nothing moves', () => {
    const m = SLAB_MIDDLES[3]!
    const rest = slabCarry(m.x, m.y, null)
    expect([rest.x, rest.y, rest.z, rest.slab]).toEqual([m.x - 960, 540 - m.y, 0, 3])
    const f = CUE.VOLLEY
    const c = slabCarry(m.x, m.y, f)
    expect(c.z).toBeCloseTo(slabPose(3, f).lift, 6)
    expect(c.x).toBeCloseTo(m.x - 960, 6)
  })
  it('tilts the way it says: tiltX above 0 lifts the upper edge, tiltY above 0 lifts the left edge', () => {
    const f = CUE.VOLLEY
    const i = SLABS.findIndex((s) => s.id === 'right')
    const p = slabPose(i, f)
    const m = SLAB_MIDDLES[i]!
    const up = new THREE.Vector3(m.x - 960, 540 - m.y + 100, 0).applyMatrix4(slabMatrix(i, f))
    const left = new THREE.Vector3(m.x - 960 - 100, 540 - m.y, 0).applyMatrix4(slabMatrix(i, f))
    expect(Math.sign(up.z - p.lift)).toBe(Math.sign(p.tiltX))
    expect(Math.sign(left.z - p.lift)).toBe(Math.sign(p.tiltY))
  })
})
