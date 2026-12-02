// The cracks that race over the page, where the film's lens looks past the page's lower edge (the Builder and the sheet critic, Dec 1:
// "the two plate lines of your floor stop in air ... They are yours to run on to the foot in that lens"; "they run on to the frame's
// edge or taper out"; "0 px at 7644 and before and from 7700 on; film only").
import { describe, expect, it } from 'vitest'
import { CUE, filmFrameNow, setFilmFrame } from '../src/boss/film/cues'
import { ARENA, PAGE, SEAMS } from '../src/arena/layout'
import { crackHalf, crackTime } from '../src/arena/change'
import { CRACK_TAIL, crackTailHalf, crackTailSide, crackTails, crackTailsOn, makeGround } from '../src/arena/ground'

const FPS = 60
describe('the tails of the cracks past the page\'s lower edge, in the film alone', () => {
  const tails = crackTails(7)
  it('every crack that ends on the page\'s lower edge has one, and no other crack has', () => {
    const low = SEAMS.filter((s) => s.to.startsWith('.') && s.points[s.points.length - 1]!.y === PAGE.h).map((s) => s.id)
    expect(low.length).toBe(2)
    expect(tails.map((t) => t.seam)).toEqual(low)
  })
  it('a tail starts where its crack ends, in its heading, and runs on down past the edge without turning back', () => {
    for (const t of tails) {
      const seam = SEAMS.find((s) => s.id === t.seam)!
      const end = seam.points[seam.points.length - 1]!, before = seam.points[seam.points.length - 2]!
      expect(t.points[0]).toEqual({ x: end.x, y: end.y })
      const h = Math.atan2(end.y - before.y, end.x - before.x)
      const first = Math.atan2(t.points[1]!.y - end.y, t.points[1]!.x - end.x)
      expect(Math.abs(first - h)).toBeLessThan(0.05)
      for (let i = 1; i < t.points.length; i++) {
        expect(t.points[i]!.y).toBeGreaterThan(t.points[i - 1]!.y)
        const a = Math.atan2(t.points[i]!.y - t.points[i - 1]!.y, t.points[i]!.x - t.points[i - 1]!.x)
        expect(Math.abs(a - h)).toBeLessThanOrEqual(2 * CRACK_TAIL.sway + 0.01)
      }
      // It reaches well past the page: farther down than a frame of the scene change's lens shows under the edge.
      expect(t.points[t.points.length - 1]!.y - PAGE.h).toBeGreaterThan(400)
    }
  })
  it('the crack races on along it without a pause, faster than on the page, so its young thin front is soon out of the frame', () => {
    for (const t of tails) {
      const seam = SEAMS.find((s) => s.id === t.seam)!
      const n = seam.points.length
      expect(t.reached[0]).toBe(crackTime(seam.id, n - 1))
      for (let i = 1; i < t.reached.length; i++) expect(t.reached[i]!).toBeGreaterThan(t.reached[i - 1]!)
      // px a second just before the edge and just past it: `haste` times the crack's own speed there, give or take the law's slow change.
      const last = Math.hypot(seam.points[n - 1]!.x - seam.points[n - 2]!.x, seam.points[n - 1]!.y - seam.points[n - 2]!.y) / (crackTime(seam.id, n - 1) - crackTime(seam.id, n - 2))
      const next = CRACK_TAIL.step / (t.reached[1]! - t.reached[0]!)
      expect(CRACK_TAIL.haste).toBeGreaterThanOrEqual(2)
      expect(next / last).toBeGreaterThan(0.8 * CRACK_TAIL.haste)
      expect(next / last).toBeLessThan(1.25 * CRACK_TAIL.haste)
      // Four frames after the crack meets the edge its front is over 400 px past it.
      const at = t.reached[0]! + 4 / FPS
      const run = t.reached.filter((r) => r <= at).length * CRACK_TAIL.step
      expect(run).toBeGreaterThan(400)
    }
  })
  it('behind its front the tail is as dark and wide as the crack is at the page\'s edge, all the way (the critic: "keeps its darkness and width to the frame\'s edge"), a little wider farther out where the lens blurs it most, with a pointed tip and no blunt end', () => {
    // The swell: nothing at the edge itself, so the tail joins its crack without a step; it only grows, by under half, within 200 px.
    expect(CRACK_TAIL.swell[0]).toBeGreaterThan(0)
    expect(CRACK_TAIL.swell[0]).toBeLessThan(0.5)
    expect(CRACK_TAIL.swell[1]).toBeGreaterThanOrEqual(80)
    expect(CRACK_TAIL.swell[1]).toBeLessThanOrEqual(200)
    for (const t of tails) {
      expect(t.swell[0]).toBe(1)
      for (let i = 1; i < t.swell.length; i++) {
        expect(t.swell[i]!).toBeGreaterThanOrEqual(t.swell[i - 1]!)
        // No step from one point to the next: under a tenth of the width.
        expect(t.swell[i]! - t.swell[i - 1]!).toBeLessThan(0.1)
      }
      expect(t.swell[t.swell.length - 1]).toBeCloseTo(1 + CRACK_TAIL.swell[0], 9)
      expect(t.wide[0]).toBe(1)
      expect(t.wide[t.wide.length - 1]).toBe(0)
      for (let i = 1; i < t.wide.length; i++) expect(t.wide[i]!).toBeLessThanOrEqual(t.wide[i - 1]!)
      const full = t.wide.filter((w) => w === 1).length * CRACK_TAIL.step
      expect(full).toBeGreaterThan(550)
      // The tail ends on the sky helper's carried ground, not past it.
      expect(t.points[t.points.length - 1]!.y).toBeLessThan(PAGE.h + CRACK_TAIL.sill)
      for (const frames of [1, 3, 5, 8, 12, 20]) {
        const time = t.reached[0]! + frames / FPS
        const edge = crackHalf(time, t.reached[0]!)
        for (let i = 0; i < t.points.length; i++) {
          const half = crackTailHalf(t, i, time)
          // Nothing ahead of the front.
          if (time < t.reached[i]!) expect(half).toBe(0)
          // Never wider than the crack at the edge with the swell's share on it.
          expect(half).toBeLessThanOrEqual(edge * t.swell[i]! + 1e-9)
          // Behind the tip, and before the last stretch, exactly as wide as the crack at the edge, times the swell there.
          if ((i === 0 || time >= t.reached[i]! + CRACK_TAIL.tip) && t.wide[i] === 1) expect(half).toBeCloseTo(edge * t.swell[i]!, 9)
          // At the edge itself: the crack's own width, to the last digit.
          if (i === 0) expect(half).toBeCloseTo(edge, 12)
        }
      }
      // Long after the crack has passed, the width at the very end is still nothing.
      expect(crackTailHalf(t, t.points.length - 1, 10)).toBe(0)
    }
  })
  it('the two pieces that meet at a point of a tail share one side step there, so the tail has no notch where it bends', () => {
    for (const t of tails) {
      for (let i = 0; i < t.points.length; i++) {
        const n = crackTailSide(t.points, i)
        expect(Math.hypot(n.x, n.y)).toBeCloseTo(1, 9)
        // Square to the line through the two neighbours.
        const a = t.points[Math.max(0, i - 1)]!, b = t.points[Math.min(t.points.length - 1, i + 1)]!
        expect(n.x * (b.x - a.x) + n.y * (b.y - a.y)).toBeCloseTo(0, 9)
        // And never far from square to either piece: the tail swings gently, so the width holds (under 1 percent lost).
        if (i > 0) {
          const q = t.points[i - 1]!, l = Math.hypot(t.points[i]!.x - q.x, t.points[i]!.y - q.y)
          expect(Math.abs(n.x * (t.points[i]!.x - q.x) + n.y * (t.points[i]!.y - q.y)) / l).toBeLessThan(0.1)
        }
      }
    }
  })
  it('drawn only in the film and only while the cracks are: never on the live page, never before the arrival, never once the page has split', () => {
    expect(crackTailsOn(null, true)).toBe(false)
    expect(crackTailsOn(null, false)).toBe(false)
    expect(crackTailsOn(CUE.ARRIVAL + 20, false)).toBe(false)
    expect(crackTailsOn(CUE.ARRIVAL + 20, true)).toBe(true)
    const ground = makeGround(7)
    const mesh = ground.object.getObjectByName('arena-crack-tails')!
    expect(mesh).toBeTruthy()
    expect(mesh.visible).toBe(false)
    const split = Math.ceil(ARENA.clearAt * FPS)
    try {
      // The live page: no film frame, whatever the time.
      expect(filmFrameNow()).toBe(null)
      for (const time of [-1, 0, 0.2, 0.4, 0.69, 0.7, 1, 3]) {
        ground.pose(time)
        expect(mesh.visible).toBe(false)
      }
      // The film: only from the arrival until the page splits.
      for (const f of [CUE.ARRIVAL - 60, CUE.ARRIVAL - 1, CUE.ARRIVAL, CUE.ARRIVAL + 24, CUE.ARRIVAL + split - 1, CUE.ARRIVAL + split, CUE.ARRIVAL + 56, CUE.ARRIVAL + 600]) {
        setFilmFrame(f)
        const time = (f - CUE.ARRIVAL) / FPS
        ground.pose(time)
        expect(mesh.visible).toBe(time >= 0 && time < ARENA.clearAt)
      }
      // And back out of the film it is gone again.
      setFilmFrame(null)
      ground.pose(0.4)
      expect(mesh.visible).toBe(false)
    } finally {
      setFilmFrame(null)
      ground.dispose()
    }
  })
})
