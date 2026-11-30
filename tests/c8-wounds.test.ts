import { describe, expect, it } from 'vitest'
import { PAGE, SLABS } from '../src/arena/layout'
import { slabAt } from '../src/arena/lava/slabs'
import { HOLES, SLAM_AT, WOUND, cracksOf, edgeOf, inMouth, lumpAt, onEdge, rubbleOf, slamCracks, trench, trenchRubble, wedgesOf } from '../src/arena/wounds/plan'
import { makeFilmWounds } from '../src/arena/wounds'
import { FILM_BREAKS, SWEEP } from '../src/boss/film/breaks'
import { CUE, SCENE, cueEnd, filmFrameNow } from '../src/boss/film/cues'

describe('the wounds of the boss arena in the film', () => {
  it('makes one hole for every crater of the list and one under every gun that breaks, at the frame the list gives', () => {
    const craters = FILM_BREAKS.filter((b) => b.thing === 'crater')
    const guns = new Set(FILM_BREAKS.filter((b) => b.thing === 'gun').map((b) => b.index))
    expect(HOLES.length).toBe(craters.length + guns.size)
    for (const b of craters) {
      const o = HOLES.find((x) => x.id === b.id)!
      expect(o.born).toBe(b.frame)
      expect(o.x).toBeCloseTo(b.x - PAGE.w / 2, 6)
      expect(o.y).toBeCloseTo(PAGE.h / 2 - b.y, 6)
      expect(o.slab).toBe(slabAt(b.x, b.y))
    }
    expect(HOLES.every((o) => o.born >= CUE.STRAFE && o.born <= CUE.FALL)).toBe(true)
  })

  it('gives every hole an outline of its own, and no two the same', () => {
    const seen = new Set<string>()
    for (const o of HOLES) {
      const shape = Array.from({ length: 12 }, (_, i) => (edgeOf(o, (i / 12) * 6.283) / o.r).toFixed(3)).join(',')
      expect(seen.has(shape)).toBe(false)
      seen.add(shape)
      const rs = Array.from({ length: 36 }, (_, i) => edgeOf(o, (i / 36) * 6.283) / o.r)
      expect(Math.max(...rs) - Math.min(...rs)).toBeGreaterThan(0.04)
      expect(Math.min(...rs)).toBeGreaterThan(0.45)
      expect(o.deep).toBeGreaterThan(0)
    }
  })

  it('throws away what lies outside the mouth and keeps what lies inside, by the one law', () => {
    for (const o of HOLES) {
      expect(inMouth(o, o.x, o.y)).toBe(true)
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.283
        const inside = onEdge(o, a, 0.9), outside = onEdge(o, a, 1.1)
        expect(inMouth(o, inside.x, inside.y)).toBe(true)
        expect(inMouth(o, outside.x, outside.y)).toBe(false)
      }
    }
  })

  it('leaves the strafing guns single pits, longer in the gun\'s line than across it, with chips and no ring cracks', () => {
    const pits = HOLES.filter((o) => o.kind === 'pit')
    expect(pits.length).toBeGreaterThan(8)
    for (const o of pits) {
      expect(o.long).toBeGreaterThanOrEqual(WOUND.pit.long[0])
      expect(cracksOf(o).length).toBe(0)
      expect(rubbleOf(o, 0).length).toBeGreaterThanOrEqual(WOUND.rubble.chips[0])
    }
  })

  it('lifts pieces of floor at the rim of every blown hole, outside its mouth', () => {
    HOLES.forEach((o, n) => {
      const w = wedgesOf(o, n)
      if (o.kind !== 'pit') expect(w.length).toBeGreaterThanOrEqual(WOUND.wedge.count[0])
      for (const x of w) {
        expect(inMouth(o, x.x, x.y)).toBe(false)
        expect(x.tip).toBeGreaterThan(0)
      }
    })
  })

  it('keeps what is thrown: a piece is in the air for its time, then lies where it fell for the rest of the film, on the page', () => {
    HOLES.forEach((o, n) => {
      for (const l of rubbleOf(o, n)) {
        expect(lumpAt(l, -0.1).shown).toBe(false)
        expect(lumpAt(l, l.air * 0.5).z).toBeGreaterThan(l.size * l.flat * 0.5)
        const rest = lumpAt(l, l.air + 0.01), late = lumpAt(l, 40)
        expect(rest.x).toBe(l.x)
        expect(late.x).toBe(rest.x)
        expect(late.y).toBe(rest.y)
        expect(late.z).toBe(rest.z)
        expect(late.turn).toBe(rest.turn)
        expect(Math.abs(l.x)).toBeLessThanOrEqual(PAGE.w / 2)
        expect(Math.abs(l.y)).toBeLessThanOrEqual(PAGE.h / 2)
      }
    })
  })

  it('cuts the trench in the frames of the sweep, in its order, each step filed on a slab', () => {
    const t = trench()
    expect(t.length).toBe(WOUND.trench.steps + 1)
    expect(t[0]!.born).toBe(CUE.SWEEP)
    expect(t[t.length - 1]!.born).toBeCloseTo(cueEnd('SWEEP'), 6)
    for (let i = 1; i < t.length; i++) expect(t[i]!.born).toBeGreaterThan(t[i - 1]!.born)
    for (const s of t) {
      expect(Math.hypot(s.nx, s.ny)).toBeCloseTo(1, 5)
      expect(s.half).toBeGreaterThanOrEqual(WOUND.trench.half * WOUND.trench.runWide[0] - 1e-9)
      expect(s.deep).toBeGreaterThan(0)
      expect(s.slab).toBeGreaterThanOrEqual(0)
      expect(s.slab).toBeLessThan(SLABS.length)
    }
    expect(SWEEP.reach).toBeGreaterThan(0)
    // Not of one width: straight runs and bites.
    const widths = new Set(t.map((s) => s.half.toFixed(2)))
    expect(widths.size).toBeGreaterThan(8)
    let runs = 0
    for (let i = 1; i < t.length; i++) if (t[i]!.half === t[i - 1]!.half) runs++
    expect(runs).toBeGreaterThan(t.length / 2)
    expect(Math.max(...t.map((s) => s.half))).toBeGreaterThan(WOUND.trench.half * WOUND.trench.biteWide[0] - 1e-9)
  })

  it('throws pieces out of the trench that stay where they fall', () => {
    const t = trench()
    const r = trenchRubble(t)
    expect(r.length).toBe(t.length)
    r.forEach((l, i) => {
      expect(l.born).toBe(t[i]!.born)
      expect(Math.hypot(l.x - t[i]!.x, l.y - t[i]!.y)).toBeGreaterThan(t[i]!.half * 0.5)
      expect(lumpAt(l, 30).x).toBeCloseTo(l.x, 6)
      expect(lumpAt(l, 30).y).toBeCloseTo(l.y, 6)
      expect(lumpAt(l, 300).x).toBe(lumpAt(l, 30).x)
    })
  })

  it('draws every crack as one line, thick at its root and thin at its end, and forks it', () => {
    const slam = slamCracks()
    const rays = slam.filter((c) => c.pts[0]!.w >= WOUND.slam.wide * 0.5)
    expect(rays.length).toBeGreaterThanOrEqual(WOUND.slam.rays - 2)
    for (const c of rays) {
      for (let i = 1; i < c.pts.length; i++) expect(c.pts[i]!.w).toBeLessThanOrEqual(c.pts[i - 1]!.w)
      expect(c.pts[c.pts.length - 1]!.w).toBeLessThan(c.pts[0]!.w)
    }
    // More cracks than rays and rings: the forks.
    expect(slam.length).toBeGreaterThan(WOUND.slam.rays + WOUND.slam.rings)
    const o = HOLES.find((x) => x.kind === 'crater')!
    expect(cracksOf(o).length).toBeGreaterThan(WOUND.crack.rays[0])
  })

  it('runs the slam\'s rings out from the feet after they land, on the page', () => {
    const c = slamCracks()
    expect(c.length).toBeGreaterThan(WOUND.slam.rings)
    for (const k of c) {
      expect(k.born).toBeGreaterThan(SLAM_AT.frame)
      expect(k.kept).toBeGreaterThan(0)
      for (const p of k.pts) {
        expect(Math.abs(p.x)).toBeLessThan(PAGE.w / 2)
        expect(Math.abs(p.y)).toBeLessThan(PAGE.h / 2)
      }
    }
    // The feet land when the list says, not at the start of the cue.
    expect(SLAM_AT.frame).toBe(Math.min(...FILM_BREAKS.filter((b) => b.thing === 'crater' && b.cue === 'SLAM').map((b) => b.frame)))
    expect(SLAM_AT.frame).toBeGreaterThanOrEqual(CUE.SLAM)
  })

  it('draws nothing where there is no film frame: the live site and every still', () => {
    expect(filmFrameNow()).toBeNull()
    const w = makeFilmWounds(7)
    expect(w.object.visible).toBe(false)
    w.pose({} as never, 0)
    expect(w.object.visible).toBe(false)
    expect(w.object.children.length).toBe(SLABS.length)
    // Until the floor's own bodies take the slab pose, the wounds do not take it either.
    expect(WOUND.ride).toBe(0)
    expect(SCENE.last).toBeGreaterThan(CUE.FALL)
    w.dispose()
  })
})
