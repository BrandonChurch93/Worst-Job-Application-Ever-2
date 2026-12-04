// The nine slabs as bodies: which slab holds a point, and the pose of each by film frame.
import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { CUE, SCENE } from '../src/boss/film/cues'
import { FILM_BREAKS } from '../src/boss/film/breaks'
import { SLABS } from '../src/arena/layout'
import { LANDING, SLAB, SLAB_MIDDLES, slabAt, slabCarry, slabMatrix, slabPose, slabPoseNow, slabsOfFinish } from '../src/arena/lava/slabs'
import { fightRowIn } from '../src/boss/film/shots'
import { FIGHT_BEFORE, fightFilm, fileFilm, setPlayedFrame } from '../src/film-clock'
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

// The pose as the film plays it: `own` counts every played frame of the boss's unit as the file counts (src/film-clock.ts); the frame of the file that is on the
// screen then is asked, with the clock set as the film sets it. With the lengths off `own` is the file's frame.
const playedPose = (i: number, own: number): ReturnType<typeof slabPose> => {
  setPlayedFrame(own, own)
  try { return slabPose(i, fileFilm(own)) } finally { setPlayedFrame(null) }
}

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
  it('never jumps: from one played frame to the next no slab moves more than 6 px or turns more than a degree', () => {
    // As played: a frame of the file the film rests on is one pose for every count it is held, and what is keyed to the fight's own count moves inside the rest.
    for (let i = 0; i < SLABS.length; i++) {
      let last = playedPose(i, SCENE.first)
      for (let f = SCENE.first + 1; f <= fightFilm(SCENE.last); f++) {
        const p = playedPose(i, f)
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
    // The fall breaks it and tilts it; the belly drives it flat, and flat it stays: the ground of the finish (the Builder, 3:29 PM MT). Where the film rests
    // before the fall the hull has struck it flat on the strike, before the fall's frame (order 674).
    if (LANDING) expect(tilt(mid, CUE.DOWN)).toBe(0)
    else expect(tilt(mid, CUE.DOWN)).toBeGreaterThan(0.003)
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
    // The slab of his stand had stood up before it dropped, and it drops within a third of a second without a jump (the test above): from the boss's fall,
    // or from the machine's strike where the film rests before the fall.
    expect(slabCarry(KEEP.feet.x, KEEP.feet.y, CUE.FALL - 2).z).toBeGreaterThan(30)
    if (!LANDING) expect(slabCarry(KEEP.feet.x, KEEP.feet.y, CUE.FALL).z).toBeGreaterThan(30)
    expect(Math.abs(slabCarry(KEEP.feet.x, KEEP.feet.y, CUE.FALL + Math.ceil(SLAB.flat.takes * SCENE.fps) + 1).z)).toBeLessThan(2)
  })
  it('answers the machine on its strike where the film rests before the fall (order 674): the ground of the finish lies flat within flat.takes of it and nothing of the landing moves from the count the ground lies still', () => {
    const fall = fightFilm(CUE.FALL) - FIGHT_BEFORE, all = SLABS.map((_, i) => i), held = slabsOfFinish()
    if (!LANDING) {
      // No rest before the fall: the frame before the fall is played once, and the floor answers the fall and the belly's strike as the file has them
      // (the tests above): the slab of his stand has not begun to drop on the frame of the fall and the middle slab is not yet flat when the belly strikes.
      expect(fightFilm(CUE.FALL) - fightFilm(CUE.FALL - 1)).toBe(1)
      expect(fightFilm(CUE.FALL - 1) - fightFilm(CUE.FALL - 2)).toBe(1)
      const stand = slabAt(KEEP.feet.x, KEEP.feet.y), mid = SLABS.findIndex((s) => s.id === 'middle')
      expect(Math.abs(Math.hypot(slabPose(stand, CUE.FALL).tiltX, slabPose(stand, CUE.FALL).tiltY) - Math.hypot(slabPose(stand, CUE.FALL - 1).tiltX, slabPose(stand, CUE.FALL - 1).tiltY))).toBeLessThan(1e-4)
      expect(Math.hypot(slabPose(mid, CUE.DOWN).tiltX, slabPose(mid, CUE.DOWN).tiltY)).toBeGreaterThan(0.003)
      return
    }
    const own = (count: number): number => count + FIGHT_BEFORE
    const steps = (i: number, from: number, to: number): { lift: number; tilt: number; slide: number } => {
      const most = { lift: 0, tilt: 0, slide: 0 }
      for (let c = from + 1; c <= to; c++) {
        const a = playedPose(i, own(c - 1)), b = playedPose(i, own(c))
        most.lift = Math.max(most.lift, Math.abs(b.lift - a.lift))
        most.tilt = Math.max(most.tilt, Math.abs(b.tiltX - a.tiltX), Math.abs(b.tiltY - a.tiltY))
        most.slide = Math.max(most.slide, Math.hypot(b.slideX - a.slideX, b.slideY - a.slideY))
      }
      return most
    }
    // The strike lies inside the rest, `ahead` counts before the fall comes on the screen, and the ground lies still `still` counts after it.
    expect(LANDING.strike).toBe(fall - SLAB.landing.ahead)
    expect(LANDING.still).toBe(LANDING.strike + SLAB.landing.still)
    expect(fileFilm(own(LANDING.strike))).toBe(CUE.FALL - 1)
    expect(fileFilm(own(fall))).toBe(CUE.FALL)
    expect(Math.ceil(SLAB.flat.takes * SCENE.fps)).toBeLessThan(SLAB.landing.still)
    // Up to the strike the rest holds every slab where it stood.
    for (const i of all) expect(steps(i, LANDING.strike - 60, LANDING.strike)).toEqual({ lift: 0, tilt: 0, slide: 0 })
    // On the strike the floor answers: the slab of his stand is on its way down, every other slab jolts, and the slab under the hull alone lies as it lay.
    const mid = SLABS.findIndex((s) => s.id === 'middle')
    const lean = (i: number, c: number): number => Math.hypot(playedPose(i, own(c)).tiltX, playedPose(i, own(c)).tiltY)
    const height = (x: number, y: number, c: number): number => { setPlayedFrame(own(c), own(c)); try { return slabCarry(x, y, fileFilm(own(c))).z } finally { setPlayedFrame(null) } }
    // The slab he stands on takes no jolt (the Builder, 8:13 PM MT Dec 3: "his ground must not move against his shoes"): what is left is its own slow sway.
    const his = slabAt(KEEP.stand.x, KEEP.stand.y)
    for (const i of all) if (i !== his && i !== mid) expect(steps(i, LANDING.strike, LANDING.still).lift).toBeGreaterThan(1)
    expect(steps(his, LANDING.strike, LANDING.still).lift).toBeLessThan(0.05)
    // The slab of his stand lies flat once the drop has run, before the count the ground lies still, and stays so up to the beam.
    const flatFrom = LANDING.strike + Math.ceil(SLAB.flat.takes * SCENE.fps)
    expect(flatFrom).toBeLessThan(LANDING.still)
    // The slab under the hull is neither lowered nor struck flat (the Builder, 10:05 PM MT Dec 3: "the struck slab keeps Thursday's lean from the strike
    // to the cut and goes level after the cut, out of view"): from the strike to the cut it does not move at all, and the way to level lies wholly between
    // the cut (the camera's rows, read by name) and the frame before the file's cue DOWN is played, so that nothing of the ground answers on that cue.
    const flatAgain = fightFilm(CUE.DOWN) - FIGHT_BEFORE
    const cut = fightRowIn(LANDING.strike)!.until
    expect(cut).toBeLessThanOrEqual(flatAgain - Math.ceil(SLAB.flat.takes * SCENE.fps))
    expect(cut).toBeGreaterThan(LANDING.still)
    expect(SLAB.landing.lean).toBe(0)
    expect(steps(mid, LANDING.strike - 60, cut)).toEqual({ lift: 0, tilt: 0, slide: 0 })
    expect(lean(mid, cut)).toBeGreaterThan(0.01)
    expect(steps(mid, cut, flatAgain - 1).tilt).toBeGreaterThan(0)
    expect(steps(mid, flatAgain - 1, flatAgain + 60)).toEqual({ lift: 0, tilt: 0, slide: 0 })
    expect(lean(mid, flatAgain - 1)).toBe(0)
    // Under the hull's own box about the button (its corners as its middle) the ground stands from the strike to the cut where it stood before it, to
    // the thousandth of a px: the hull neither rises nor sinks with it.
    for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) {
      const x = KEEP.button.x + (dx * SIZE.hull.long) / 2, y = KEEP.button.y + (dy * SIZE.hull.wide) / 2
      expect(slabAt(x, y)).toBe(mid)
      for (let c = LANDING.strike; c <= cut; c++) expect(Math.abs(height(x, y, c) - height(x, y, LANDING.strike - 1))).toBeLessThan(0.001)
    }
    // The ground the torn cannon lands and lies on (Thursday's: its landing place and its rest) is at or above floor level from the strike to the cut
    // (the Builder, 7:55 PM MT Dec 3: "dry at or above floor level").
    for (const [x, y] of [[1196, 427], [1260, 400]]) for (let c = LANDING.strike; c < cut; c++) expect(height(x!, y!, c)).toBeGreaterThanOrEqual(0)
    // Level on the count before the file's cue DOWN is played, on that count, and on every count after.
    for (const i of all) if (held[i]) for (let c = i === mid ? flatAgain - 1 : flatFrom; c <= flatFrom + 400; c++) {
      const p = playedPose(i, own(c))
      expect(Math.abs(p.lift)).toBeLessThan(0.02)
      expect(Math.hypot(p.tiltX, p.tiltY)).toBe(0)
    }
    // From the count the ground lies still to the frame before the arms go up nothing of the landing moves: what is left is the slabs' slow ride on the lava
    // and the one floe's drift, the room's own (under 0.05 px of lift and under 0.2 px of drift from one played frame to the next).
    const until = fightFilm(CUE.ARMS - 1) - FIGHT_BEFORE
        for (const i of all) for (const [a, b] of i === mid ? [[LANDING.still, cut], [flatAgain - 1, until]] : [[LANDING.still, until]]) {
      const m = steps(i, a!, b!)
      expect(m.lift).toBeLessThan(held[i] ? 1e-9 : 0.05)
      expect(m.tilt * 300).toBeLessThan(held[i] ? 1e-9 : 0.05)
      expect(m.slide).toBeLessThan(0.2)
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
