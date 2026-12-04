// The nine slabs as bodies: which slab holds a point, and the pose of each by film frame.
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { CUE, SCENE } from '../src/boss/film/cues'
import { FILM_BREAKS } from '../src/boss/film/breaks'
import { SLABS } from '../src/arena/layout'
import { SLAB, SLAB_MIDDLES, slabAt, slabCarry, slabMatrix, slabPose, slabPoseNow, slabsOfFinish, slamBlow, slamJoltAt, slamReaches } from '../src/arena/lava/slabs'
import { KEEP, walkLine } from '../src/arena/clear'
import { SIZE } from '../src/boss/look1/pose'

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
  // Restated by the Builder's ruling of 2:13 AM MT Dec 2 ("your slabs and jets answer the blow: they start at the contact and travel
  // outward, later with distance"). Before it every slab moved at the frame the list of breaks cracks it, all eight outer ones at once.
  it('the slam jolts each slab when the shock from the blow reaches it: the struck slab with the blow, the others later with distance, none before the blow', () => {
    const blow = slamBlow()!
    const cracks = FILM_BREAKS.filter((q) => q.thing === 'slab' && q.how === 'cracked')
    expect(cracks.length).toBe(SLABS.length)
    const struck = slabAt(blow.x, blow.y)
    expect(slamJoltAt(struck)).toBe(blow.frame)
    const far = (i: number): number => Math.min(...SLABS[i]!.outline.map((p) => Math.hypot(p.x - blow.x, p.y - blow.y)))
    for (const b of cracks) {
      const at = slamJoltAt(b.index)
      // Still until then (to the frame, and at every frame of the scene before), moving within three frames after.
      for (const f of [SCENE.first, blow.frame - 1, Math.floor(at)]) expect(slabPose(b.index, f).lift, `slab ${b.index} at ${f}`).toBe(0)
      expect(slabPose(b.index, Math.floor(at) + 3).lift, `slab ${b.index}`).not.toBe(0)
      if (b.index !== struck) expect(at).toBeGreaterThan(blow.frame)
      // By the shock's own ring (the boss's shockAt), and never long after the list of breaks cracks the slab.
      if (b.index !== struck) expect(at).toBeLessThanOrEqual(slamReaches(SLAB_MIDDLES[b.index]!))
      expect(at).toBeLessThanOrEqual(b.frame + 8)
    }
    // Later with distance: a slab further from the blow never moves before a nearer one, and the furthest moves after the nearest.
    const others = cracks.map((b) => b.index).filter((i) => i !== struck).sort((i, j) => far(i) - far(j))
    for (let k = 1; k < others.length; k++) expect(slamJoltAt(others[k]!), `slab ${others[k]}`).toBeGreaterThanOrEqual(slamJoltAt(others[k - 1]!) - 0.26)
    expect(slamJoltAt(others[others.length - 1]!)).toBeGreaterThan(slamJoltAt(others[0]!) + 2)
  })
  it('breaks the floor up by the last volley and keeps it so: six slabs tilted, two of them sunk, one riding the flow, the middle one broken and tilted at the fall but not under', () => {
    const tilt = (i: number, f: number): number => Math.hypot(slabPose(i, f).tiltX, slabPose(i, f).tiltY)
    const all = SLABS.map((_, i) => i)
    for (const f of [CUE.VOLLEY, CUE.FIRE, CUE.WALK, SCENE.last]) {
      // Six by the last volley; one of them is the slab of his last stand, which drops flat at the boss's fall (the Builder, 3:29 PM MT), so five from there.
      expect(all.filter((i) => tilt(i, f) > 0.05).length).toBeGreaterThanOrEqual(f < CUE.FALL ? 6 : 5)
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
    // The fall breaks it and tilts it; the belly drives it flat, and flat it stays: the ground of the finish (the Builder, 3:29 PM MT).
    expect(tilt(mid, CUE.DOWN)).toBeGreaterThan(0.003)
    for (const f of [CUE.DOWN + 33, CUE.WALK, SCENE.last]) {
      expect(tilt(mid, f)).toBe(0)
      expect(Math.abs(slabPose(mid, f).lift)).toBeLessThan(2)
    }
    // The slab of the Submit button stays level and dry to the end.
    const slot = SLABS.findIndex((s) => s.id === 'bottom')
    for (const f of [CUE.VOLLEY, CUE.FIRE, CUE.WALK, SCENE.last]) {
      expect(slabPose(slot, f).lift).toBeGreaterThan(-4)
      expect(tilt(slot, f)).toBeLessThan(0.05)
    }
  })
  it('lays the ground of the finish flat: from 0.55 s after the belly strikes to the end the floor stands 2 px or less at his stand, along his walk, in the round where he kneels and under the button', () => {
    const held = slabsOfFinish()
    expect(held.filter(Boolean).length).toBeGreaterThanOrEqual(2)
    expect(held[slabAt(KEEP.feet.x, KEEP.feet.y)]).toBe(true)
    expect(held[SLABS.findIndex((s) => s.id === 'middle')]).toBe(true)
    // Other slabs heave as they do.
    expect(held.filter(Boolean).length).toBeLessThan(SLABS.length / 2)
    const walk = walkLine(), places: { x: number; y: number }[] = [{ ...KEEP.feet }]
    for (let k = 0; k <= 1; k += 0.05) places.push({ x: walk.from.x + (walk.to.x - walk.from.x) * k, y: walk.from.y + (walk.to.y - walk.from.y) * k })
    for (let a = 0; a < 16; a++) for (const r of [KEEP.clear * 0.5, KEEP.clear - 1]) places.push({ x: walk.to.x + Math.cos(a * Math.PI / 8) * r, y: walk.to.y + Math.sin(a * Math.PI / 8) * r })
    for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) places.push({ x: KEEP.button.x + dx * (SIZE.button.w / 2 + SLAB.flat.button - 1), y: KEEP.button.y + dy * (SIZE.button.h / 2 + SLAB.flat.button - 1) })
    let most = 0
    for (let f = CUE.DOWN + Math.round(0.55 * SCENE.fps); f <= SCENE.last; f++) for (const p of places) most = Math.max(most, Math.abs(slabCarry(p.x, p.y, f).z))
    expect(most).toBeLessThanOrEqual(2)
    // The slab of his stand had stood up before it dropped, and it drops within a third of a second of the boss's fall without a jump (the test above).
    expect(slabCarry(KEEP.feet.x, KEEP.feet.y, CUE.FALL).z).toBeGreaterThan(30)
    expect(Math.abs(slabCarry(KEEP.feet.x, KEEP.feet.y, CUE.FALL + Math.ceil(SLAB.flat.takes * SCENE.fps) + 1).z)).toBeLessThan(2)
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
