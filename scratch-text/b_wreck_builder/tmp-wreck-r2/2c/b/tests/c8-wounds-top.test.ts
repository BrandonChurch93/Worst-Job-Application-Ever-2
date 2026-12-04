// (The sheet critic's digest 498, point 1, December 2, on the camera's rest beside pillar 4: the lying top read as "a pale faceted boulder beside a dark stump", its torn end alone in
// the frame. The Builder, 6:03 PM MT: of the critic's two ways, "(ii) the top lies wholly out of this frame"; 6:30 PM MT: "Way (ii) is the way.")
// The top of a pillar broken low beside a resting arrow lies out of every picture of that rest, by a rule and with no place pinned: among the free places, far side first.
import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { CUT, TOP_HELD, pillarCuts, topPlace, topSeen } from '../src/arena/wounds/cuts'
import { FILM_LENGTHS } from './lib/film-lengths'
import type { FilmLens } from '../src/boss/film/shots'

const all = (): boolean => true
const none = (): boolean => false
const lens = (eye: [number, number, number], target: [number, number, number], fov = 40): FilmLens => ({ row: 'test', eye, target, up: [0, 0, 1], fov })
const near = (a: number, b: number): boolean => Math.abs(a - b) < 1e-9

describe('where the top of a cut pillar comes to lie', () => {
  it('lies at the first free place when no lens of a rest is asked, as it always did', () => {
    // A pillar cut by a beam, no rest beside it: the first offset, the first way.
    expect(topPlace(0.3, false, false, all, none)).toEqual({ dir: 0.3, off: CUT.off[0] })
    // The first free one in the order of the offsets and, within an offset, of the ways.
    const w3 = CUT.ways[3]!
    expect(topPlace(0.3, false, false, (d, o) => o === CUT.off[1] && near(d, 0.3 + w3), none)).toEqual({ dir: 0.3 + w3, off: CUT.off[1] })
    // A top thrown beside a rest: no nearer than CUT.low.off and on the far side only (no more than a sixth of a turn off the way from the lens).
    expect(topPlace(0.3, true, false, all, none)).toEqual({ dir: 0.3, off: CUT.low.off })
    const side = CUT.ways.find((w) => Math.abs(w) > 1.05)!
    expect(topPlace(0.3, true, false, (d) => near(d, 0.3 + side), none)).toEqual({ dir: 0.3, off: CUT.off[0] })
    // Nothing free at all: the first way at the first offset.
    expect(topPlace(0.3, true, true, none, all)).toEqual({ dir: 0.3, off: CUT.off[0] })
  })
  it("takes the first free place that stands in no picture of the rest, on the far side first and then on any side", () => {
    const offs = CUT.off.filter((o) => o >= CUT.low.off)
    expect(offs.length).toBeGreaterThanOrEqual(3)
    // Unseen from the third offset on, one way of the far side only: that one, though nearer places are free.
    const got = topPlace(1, true, true, all, (d, o) => o >= offs[2]! && near(d, 1 - 1))
    expect(got).toEqual({ dir: 0, off: offs[2] })
    // Unseen only on the near side: the far side is asked through every offset first, then any side.
    const sideways = CUT.ways.filter((w) => Math.abs(w) > 1.05)
    expect(sideways.length).toBeGreaterThan(0)
    const last = sideways[sideways.length - 1]!
    expect(topPlace(1, true, true, all, (d, o) => o === offs[0] && near(d, 1 + last))).toEqual({ dir: 1 + last, off: offs[0] })
    // A far side place further out wins over a near side place close by.
    expect(topPlace(1, true, true, all, (d, o) => (o === offs[offs.length - 1] && near(d, 1)) || (o === offs[0] && near(d, 1 + last)))).toEqual({ dir: 1, off: offs[offs.length - 1] })
    // Never a place that is not free, however unseen.
    expect(topPlace(1, true, true, (d, o) => o === offs[1] && near(d, 1 + CUT.ways[1]!), all)).toEqual({ dir: 1 + CUT.ways[1]!, off: offs[1] })
  })
  it('lies as before where no free place is out of the picture: the rule changes nothing then', () => {
    for (const first of [0, 0.9434, -2.1]) for (const free of [all, (d: number, o: number) => o >= CUT.off[2]! && Math.cos(d - first) > 0.5, (d: number) => Math.sin(d * 7) > 0]) {
      expect(topPlace(first, true, true, free, none)).toEqual(topPlace(first, true, false, free, none))
    }
  })
  it('counts a top as seen when any of its box stands in a picture, and not when the lens looks elsewhere', () => {
    const long = 145
    // A lens south of the foot, looking down at it: the top lying east of the foot is in its picture.
    expect(topSeen([lens([0, -600, 300], [0, 0, 0])], 0, 0, 0, 80, long)).toBe(true)
    // The same lens turned to look away from it: behind the lens, not seen.
    expect(topSeen([lens([0, -600, 300], [0, -1200, 0])], 0, 0, 0, 80, long)).toBe(false)
    // A top far off to the side of a narrow picture: not seen; with one of several lenses turned to it: seen.
    expect(topSeen([lens([0, -600, 300], [0, 0, 0], 20)], 2000, 0, 0, 80, long)).toBe(false)
    expect(topSeen([lens([0, -600, 300], [0, 0, 0], 20), lens([0, -600, 300], [2100, 0, 0], 20)], 2000, 0, 0, 80, long)).toBe(true)
    // No lens, nothing seen.
    expect(topSeen([], 0, 0, 0, 80, long)).toBe(false)
    // Its torn end alone at the frame's edge counts: the box is taken larger and the picture wider.
    expect(CUT.low.unseen.pad).toBeGreaterThanOrEqual(10)
    expect(CUT.low.unseen.more).toBeGreaterThanOrEqual(0.04)
    // A top whose near end stands just inside the picture's east edge and runs out of it: seen. Moved on along its own way until all of it is out: not seen.
    const l = lens([0, -600, 300], [0, 0, 0])
    let out = -1
    for (let x = 0; x <= 1600; x += 20) if (!topSeen([l], x, 0, 0, 80, long)) { out = x; break }
    expect(out).toBeGreaterThan(100)
    for (let x = out; x <= out + 800; x += 40) expect(topSeen([l], x, 0, 0, 80, long)).toBe(false)
  })
  it('keeps every top of the film at one of the offsets of the rule, a thrown one no nearer than its least', () => {
    const cuts = pillarCuts()
    expect(cuts.length).toBeGreaterThan(0)
    for (const c of cuts) {
      expect(CUT.off as readonly number[]).toContain(c.off)
      if (c.low) expect(c.off).toBeGreaterThanOrEqual(CUT.low.off)
    }
  })
  // (The Builder, 7:50 PM MT, December 2: the hold of the top as "a film-only key in src/film-order.json (absent = off, the live site untouched, one test: key off = 0 px)".)
  it('holds the top of a low stump at its kept face only with the film key "topHeld"; absent or false, every top lies by the rule', async () => {
    // The file as it is committed carries no such key, or carries it false: off.
    const order = JSON.parse(readFileSync(new URL('../src/film-order.json', import.meta.url), 'utf8')) as { topHeld?: unknown }
    expect(order.topHeld === undefined || order.topHeld === false).toBe(true)
    expect(TOP_HELD).toBe(false)
    // Read in one place, from the film's order and from nothing else (no name of the build's environment).
    const src = readFileSync(new URL('../src/arena/wounds/cuts.ts', import.meta.url), 'utf8')
    expect(src).toContain("export const TOP_HELD: boolean = (order as { topHeld?: boolean }).topHeld === true")
    expect(src).not.toContain('import.meta.env')
    expect(src.split('TOP_HELD').length - 1).toBe(2)
    const kept = CUT.low.face as Readonly<Record<number, number>>
    // A stump is low only beside a rest of the arrow, and the film has such a rest only with its lengths on (tests/lib/film-lengths.ts): both sides with the lengths on,
    // the file's own entries otherwise, and on the one side the one key added.
    const cutsWith = async (topHeld: boolean): Promise<ReturnType<typeof pillarCuts>> => {
      vi.resetModules()
      vi.doMock('../src/film-order.json', () => {
        const on = { ...order } as Record<string, unknown>
        for (const key of FILM_LENGTHS) on[key] = { ...(on[key] as object), on: true }
        if (topHeld) on.topHeld = true
        return { default: on }
      })
      await import('./setup')
      await import('../src/film/fight')
      return (await import('../src/arena/wounds/cuts')).pillarCuts()
    }
    const off = await cutsWith(false), held = await cutsWith(true)
    vi.doUnmock('../src/film-order.json')
    vi.resetModules()
    // Key true: the kept stumps' tops lie the way their faces slope, no nearer than a thrown top's least; every other number of every cut is as with the key off.
    expect(held.length).toBe(off.length)
    let n = 0
    held.forEach((c, i) => {
      const o = off[i]!
      if (c.low && kept[c.index] !== undefined) {
        n++
        expect(c.dir).toBe(kept[c.index])
        expect(c.off).toBeGreaterThanOrEqual(CUT.low.off)
        expect(CUT.off as readonly number[]).toContain(c.off)
        expect({ ...c, dir: 0, off: 0 }).toEqual({ ...o, dir: 0, off: 0 })
      } else expect(c).toEqual(o)
    })
    expect(n).toBeGreaterThan(0)
  })
})
