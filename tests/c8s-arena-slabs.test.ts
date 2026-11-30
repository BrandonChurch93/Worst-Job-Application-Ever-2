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
  it('keeps what is broken to the end of the scene: two slabs tilted, the middle one sunk', () => {
    const tilt = (i: number, f: number): number => Math.hypot(slabPose(i, f).tiltX, slabPose(i, f).tiltY)
    const two = SLAB.tilted.slabs.map((id) => SLABS.findIndex((s) => s.id === id))
    for (const i of two) {
      expect(i).toBeGreaterThan(0)
      expect(tilt(i, CUE.BEAMS3)).toBeLessThan(0.05)
      for (const f of [CUE.VOLLEY, CUE.FIRE, CUE.WALK, SCENE.last]) expect(tilt(i, f)).toBeGreaterThan(0.09)
    }
    const mid = SLABS.findIndex((s) => s.id === 'middle')
    expect(slabPose(mid, CUE.FALL).lift).toBeGreaterThan(-5)
    for (const f of [CUE.DOWN + 30, CUE.WALK, SCENE.last]) expect(slabPose(mid, f).lift).toBeLessThan(-9)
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
    const i = SLABS.findIndex((s) => s.id === SLAB.tilted.slabs[0])
    const p = slabPose(i, f)
    const m = SLAB_MIDDLES[i]!
    const up = new THREE.Vector3(m.x - 960, 540 - m.y + 100, 0).applyMatrix4(slabMatrix(i, f))
    const left = new THREE.Vector3(m.x - 960 - 100, 540 - m.y, 0).applyMatrix4(slabMatrix(i, f))
    expect(Math.sign(up.z - p.lift)).toBe(Math.sign(p.tiltX))
    expect(Math.sign(left.z - p.lift)).toBe(Math.sign(p.tiltY))
  })
})
