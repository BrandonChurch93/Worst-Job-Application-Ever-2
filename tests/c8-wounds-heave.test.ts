// The larger wreck behind the arrow where it hides (the Builder, 12:28 AM MT, December 1: larger rubble and wreck behind him, 8416 to 8683; the arrow stays readable where the film's lens shows him).
import { describe, expect, it } from 'vitest'
import { arrowAt } from '../src/boss/film/path'
import { CUE } from '../src/boss/film/cues'
import { filmLens } from '../src/boss/film/shots'
import { ARENA, PAGE, PILLARS } from '../src/arena/layout'
import { nearArrow } from '../src/arena/wounds/arrow'
import { HEAVE, heaveRocks, heaveSlabs, slabPlaces } from '../src/arena/wounds/heave'
import { HOLES, SLAM_AT, slamNear, trench, trenchRubble } from '../src/arena/wounds/plan'

const foot = HOLES.findIndex((o) => o.kind === 'slam')
// How near a place (arena frame) comes to the ground line from the film's lens to the arrow at a frame, and to the lens itself.
function sight(x: number, y: number, f: number): { line: number; lens: number } | null {
  const l = filmLens(f), a = arrowAt(f)
  if (!l || !a) return null
  const ax = a.x - PAGE.w / 2, ay = PAGE.h / 2 - a.y, vx = ax - l.eye[0], vy = ay - l.eye[1]
  const t = Math.max(0, Math.min(1, ((x - l.eye[0]) * vx + (y - l.eye[1]) * vy) / Math.max(1e-6, vx * vx + vy * vy)))
  return { line: Math.hypot(x - l.eye[0] - vx * t, y - l.eye[1] - vy * t), lens: Math.hypot(x - l.eye[0], y - l.eye[1]) }
}

describe('C8 wounds: the wreck behind the arrow where it hides', () => {
  it('heaves four to seven large slabs, in three sizes, each with thickness, none higher than the limit', () => {
    const slabs = heaveSlabs(foot)
    expect(slabs.length).toBeGreaterThanOrEqual(4)
    expect(slabs.length).toBeLessThanOrEqual(HEAVE.slabs)
    const longs = slabs.map((w) => w.long).sort((a, b) => a - b)
    expect(longs[longs.length - 1]!).toBeGreaterThanOrEqual(130)
    expect(longs[0]!).toBeLessThanOrEqual(105)
    for (const w of slabs) {
      expect(w.thick).toBeGreaterThanOrEqual(14)
      expect(w.long * Math.sin(w.tip) + w.thick).toBeLessThanOrEqual(HEAVE.high + 0.01)
      // They are there before he hides: the slam's shock wall lifts them.
      expect(w.from!).toBeGreaterThanOrEqual(SLAM_AT.frame)
      expect(w.from!).toBeLessThan(CUE.CRAWL)
    }
  })

  it('keeps every slab off the arrow, out of every lens\'s line to him and away from the lens, from the slam to round two', () => {
    let read = 0
    for (const w of heaveSlabs(foot)) {
      for (const q of slabPlaces(w)) {
        // (His clear ground at every place the film rests him from the lift on.)
        expect(nearArrow(q.x + PAGE.w / 2, PAGE.h / 2 - q.y, w.from!, 0)).toBe(false)
        for (let f = SLAM_AT.frame; f <= CUE.ROUND2; f += 3) {
          const s = sight(q.x, q.y, f)
          if (!s) continue
          read++
          expect(s.line).toBeGreaterThanOrEqual(HEAVE.sight)
          expect(s.lens).toBeGreaterThanOrEqual(HEAVE.lens)
        }
      }
    }
    expect(read).toBeGreaterThan(1000)
  })

  it('lies behind him in the frames he hides: beyond him in at least one lens, before him in none', () => {
    for (const w of heaveSlabs(foot)) {
      const m = slabPlaces(w)[4]!
      let behind = 0
      for (let f = HEAVE.hide[0]; f <= HEAVE.hide[1]; f += 3) {
        const l = filmLens(f), a = arrowAt(f)
        if (!l || !a) continue
        const ax = a.x - PAGE.w / 2, ay = PAGE.h / 2 - a.y
        const vx = ax - l.eye[0], vy = ay - l.eye[1], d = Math.hypot(vx, vy)
        const wx = m.x - l.eye[0], wy = m.y - l.eye[1]
        if ((wx * vx + wy * vy) / (d * Math.hypot(wx, wy)) < Math.cos(HEAVE.view)) continue
        const past = ((m.x - ax) * vx + (m.y - ay) * vy) / d
        expect(past).toBeGreaterThanOrEqual(-HEAVE.side)
        if (past > 0) behind++
      }
      expect(behind).toBeGreaterThan(0)
    }
  })

  it('stands in no pillar, on no corner gun, in no hole that is open by then; a crater blown there later takes it', () => {
    for (const w of heaveSlabs(foot)) {
      const m = slabPlaces(w)[4]!, px = m.x + PAGE.w / 2, py = PAGE.h / 2 - m.y, half = Math.max(w.long, w.wide) / 2
      for (const p of PILLARS) expect(Math.max(Math.abs(px - p.x), Math.abs(py - p.y))).toBeGreaterThanOrEqual(ARENA.pillar.foot / 2 + half)
      for (const o of HOLES) {
        const d = Math.hypot(m.x - o.x, m.y - o.y)
        if (o.kind === 'gun') expect(d).toBeGreaterThanOrEqual(o.r + half)
        if (o.born <= w.from! + 1) expect(d).toBeGreaterThanOrEqual(o.r + half)
        else if (d < o.r) expect(w.gone ?? Infinity).toBeLessThanOrEqual(o.born)
      }
    }
  })

  it('breaks blocks off the slabs, larger than the slam\'s chips, none on the arrow or in a lens\'s line to him', () => {
    const rocks = heaveRocks(foot)
    expect(rocks.length).toBeGreaterThanOrEqual(5)
    expect(Math.max(...rocks.map((l) => l.size))).toBeGreaterThanOrEqual(26)
    for (const l of rocks) {
      expect(l.chunk).toBe(true)
      expect(nearArrow(l.x + PAGE.w / 2, PAGE.h / 2 - l.y, l.born, l.size / 2)).toBe(false)
      for (let f = SLAM_AT.frame; f <= CUE.ROUND2; f += 3) { const s = sight(l.x, l.y, f); if (s) expect(s.line).toBeGreaterThanOrEqual(HEAVE.sight + l.size / 2) }
    }
  })

  it('draws the chips round the arrow as small thick blocks of the floor, not as tumbled stones', () => {
    // (The Builder, 12:32 AM MT: flat dark diamonds and spikes round the arrow in the low view at 8400 to 8500 read as paper cutouts.)
    const chips = slamNear(foot)
    expect(chips.length).toBeLessThanOrEqual(30)
    for (const l of chips) { expect(l.chunk).toBe(true); expect(l.size).toBeGreaterThanOrEqual(6) }
    // The first beam's chips beside its trench too; its slag stays a dark lump.
    const thrown = trenchRubble(trench())
    expect(thrown.filter((l) => l.chunk).length).toBeGreaterThan(thrown.length / 2)
    expect(thrown.some((l) => !l.chunk)).toBe(true)
  })
})
