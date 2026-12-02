// (Brandon's change note 013, item 13, December 1: the finishing blast stays, with its angles and the broken ground; after it ends the ground glows redder and hotter, scorched and smoking.
// The Builder, 7:08 PM MT, on Partner's reading of his words: scorched ground does not cool at a cut. The heat fades slowly through the walk, the landing and the press, to the end of the
// scene: one ground from the frame the boss is gone, one slow cooling curve, no jump at any frame.)
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { CUE, SCENE } from '../src/boss/film/cues'
import { HEAT, heatAt } from '../src/arena/wounds/stuff'
import { beamEnd } from '../src/arena/wounds/furrow'

const heat = (f: number): number => heatAt(f, CUE.GONE, CUE.PRESS)

describe('the heat the finishing blast leaves in the ground', () => {
  it('is counted from the frame the blast ends, by the cue and not by a fixed frame', () => {
    expect(beamEnd()).toBe(CUE.GONE)
    expect(heat(CUE.GONE)).toBe(1)
    for (const d of [0, 7, 60, 120, 324, 400]) expect(heatAt(5000 + d, 5000, 5000 + CUE.PRESS - CUE.GONE)).toBe(heat(CUE.GONE + d))
  })
  it('is hottest when the blast ends and only cools from there, slowly, with no step at any frame', () => {
    for (let f = CUE.GONE; f < SCENE.last; f++) {
      expect(heat(f + 1)).toBeLessThan(heat(f))
      // (no jump: less than one part in 150 from a frame to the next)
      expect(heat(f) - heat(f + 1)).toBeLessThan(1 / 150)
    }
    // (The sheet critic on sheet 71b, 12:14 AM MT, December 2: "The fall later: the heat at 0.85 or more of its first value to 10238 and falling after the press.") Through the walk it
    // falls slowly: 192 frames after the blast (10238 by the join's cues) nine tenths of it are left, at the press four fifths or more; from the press on it falls faster, a quarter
    // or more of what the press had gone a second later.
    expect(heat(CUE.GONE + 192)).toBeGreaterThanOrEqual(0.85)
    expect(heat(CUE.GONE + 192)).toBeLessThan(0.95)
    expect(heat(CUE.PRESS)).toBeLessThan(heat(CUE.PRESS - 132))
    expect(heat(CUE.PRESS)).toBeGreaterThanOrEqual(0.8)
    expect(heat(CUE.PRESS + 60) - HEAT.floor).toBeLessThan(0.76 * (heat(CUE.PRESS) - HEAT.floor))
    expect(heat(CUE.PRESS)).toBeGreaterThan(HEAT.floor)
    expect(heat(SCENE.last)).toBeGreaterThanOrEqual(HEAT.floor)
  })
  it('glows most on the first frame without the beam and no more on any later one (the Builder, 10:30 PM MT, December 1)', () => {
    // "the heat is highest on the first frame without the beam and fades slowly from there through the walk. So 10069 must read plainly redder than the join, not equal to it, and no
    // later frame redder than it."
    // What the ground glows by is what it has over the cooled crust: the share `fresh` (whole from HEAT.fresh[1] up) and the share `first` of its first second (whole from HEAT.first[1] up).
    // The beam is seen for 19 frames after the cue (its strength is 0 from the 19th); on that frame both shares are whole, and from there neither rises again.
    const sm = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
    const fresh = (f: number): number => sm(HEAT.fresh[0], HEAT.fresh[1], heat(f)), first = (f: number): number => sm(HEAT.first[0], HEAT.first[1], heat(f))
    const clear = CUE.GONE + 19
    expect(fresh(clear)).toBe(1)
    expect(first(clear)).toBe(1)
    for (let f = clear; f < SCENE.last; f++) { expect(fresh(f + 1)).toBeLessThanOrEqual(fresh(f)); expect(first(f + 1)).toBeLessThanOrEqual(first(f)) }
    // Slowly, and falling all the way: of the first share over four fifths are left at 192 frames after the blast and it is lower on every frame from the clear one to the press; the
    // fresh share is whole through the walk to the press and falls after it.
    expect(first(CUE.GONE + 192)).toBeGreaterThan(0.8)
    for (let f = clear; f < CUE.PRESS; f++) expect(first(f + 1)).toBeLessThan(first(f))
    expect(first(CUE.PRESS)).toBeGreaterThan(0.5)
    expect(fresh(CUE.PRESS)).toBeGreaterThan(0.9)
    expect(fresh(CUE.PRESS + 90)).toBeLessThan(0.6)
    // (Render h1, MEASURED red share in 100 at 10069, 10106, 10238: 2.26, 2.73, 2.38: the lens tilts down onto the ground in the first second and sees more of the beds, so a later
    // frame was redder than the first.) The ground's first breath: whole on the clear frame, falling on every frame, gone a second and a half after the blast.
    const breath = (f: number): number => sm(HEAT.flash[0], HEAT.flash[1], heat(f))
    expect(breath(clear)).toBe(1)
    for (let f = clear; f < CUE.GONE + 80; f++) expect(breath(f + 1)).toBeLessThan(breath(f))
    expect(breath(CUE.GONE + 90)).toBe(0)
    expect(HEAT.flashMore).toBeGreaterThan(0.5)
    expect(HEAT.firstMore).toBeGreaterThan(0)
    expect(HEAT.firstFlush).toBeGreaterThan(0)
    // The glow is its own light: it does not wait for the room's day (it was reddest two seconds after the beam while it did).
    const src = readFileSync(new URL('../src/arena/wounds/stuff.ts', import.meta.url), 'utf8')
    expect(src).toContain('c += glows * max( uDay.x, uAfter ) * inside')
    // The heat's numbers are written into the picture whole and not rounded to one place (0.45 was drawn as 0.5, the red glow's green and blue as 0).
    expect(src).not.toMatch(/\$\{glf\(HEAT\./)
  })
})
