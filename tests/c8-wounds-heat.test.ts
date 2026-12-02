// (Brandon's change note 013, item 13, December 1: the finishing blast stays, with its angles and the broken ground; after it ends the ground glows redder and hotter, scorched and smoking.
// The Builder, 7:08 PM MT, on Partner's reading of his words: scorched ground does not cool at a cut. The heat fades slowly through the walk, the landing and the press, to the end of the
// scene: one ground from the frame the boss is gone, one slow cooling curve, no jump at any frame.)
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { CUE, SCENE } from '../src/boss/film/cues'
import { HEAT, heatAt, heatLeftAt, veinCoolAt, veinWalkAt } from '../src/arena/wounds/stuff'
import { KEEP } from '../src/arena/clear'
import { PAGE } from '../src/arena/layout'
import { SIZE } from '../src/boss/look1/pose'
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

  // (The Builder, 11:44 AM and 12:09 PM MT, December 2: inside the cap's box and its 10 px ring 0 px stays; outside the ring the veins cool on the one curve of the heat, eased in
  // over the first 20 px so that no ring-shaped step shows. The cap's box at 960 and its 10 px ring lie inside 14 arena px of the button's box on the floor; MEASURED at draft on
  // 10250, 10310 and 10370: 0 px differ there. The curve is the arena helper's lavaDayFade, agreed 11:49 AM MT: 1 until 0.12 of the walk, a half every 0.44 of it.)
  it('cools the long veins on the one curve outside the ring round the Submit button, and not at all inside it, on every frame of the walk and the press', () => {
    const bx = KEEP.button.x - PAGE.w / 2, by = PAGE.h / 2 - KEEP.button.y, hw = SIZE.button.w / 2, hh = SIZE.button.h / 2
    // (26, not 14: the 10 px ring is the one round the WHOLE button with its dark rim, 6 to 12 film px wider than the orange cap; the Builder, 2:10 PM MT, December 2: that measure binds)
    const ring0 = HEAT.light.veinRing[0]
    expect(ring0).toBeGreaterThanOrEqual(26)
    expect(HEAT.light.veinRing[1] - HEAT.light.veinRing[0]).toBeGreaterThanOrEqual(20)
    let frames = 0
    for (let f = 10237; f <= CUE.PRESS + 10; f++) {
      frames++
      for (let x = bx - hw - ring0; x <= bx + hw + ring0; x += 6.5) for (let y = by - hh - ring0; y <= by + hh + ring0; y += 6.5) {
        if (Math.hypot(Math.max(Math.abs(x - bx) - hw, 0), Math.max(Math.abs(y - by) - hh, 0)) <= ring0) expect(veinCoolAt(x, y, f)).toBe(1)
      }
    }
    expect(frames).toBe(CUE.PRESS + 10 - 10237 + 1)
    // (THE FLOOR, the Builder, 2:33 PM MT, December 2: "the red count in the low strip, the east and the veins box is not under the join's own count on the same frame" and
    // "each count still falls from frame to frame, no rise". So the heat does not fall to nothing: HEAT.light.veinHold of the veins' light stays and HEAT.light.hold of the bed's,
    // the rest falls on the one curve (0.469 on 10250, 0.343 on 10310, 0.25 at the press); east of the button, from HEAT.light.farFrom, less stays. Sheets 87a to 87c.)
    const curve = (f: number): number => Math.pow(0.5, Math.max(0, Math.min(1, Math.max(0, (f - CUE.WALK) / (CUE.PRESS - CUE.WALK))) - 0.12) / 0.44)
    expect(curve(10250)).toBeCloseTo(0.469, 3)
    expect(curve(10310)).toBeCloseTo(0.343, 3)
    expect(curve(CUE.PRESS)).toBeCloseTo(0.25, 6)
    expect([HEAT.light.hold, HEAT.light.veinHold, HEAT.light.farHold, HEAT.light.farVeinHold, HEAT.light.veinStill]).toEqual([0.34, 0.6, 0.05, 0.35, 1.1])
    expect(HEAT.light.farFrom[0]).toBeGreaterThanOrEqual(hw + 10) // (the east begins east of the button's box: nothing of it in the veins box or the low strip)
    const west = (f: number): number => veinCoolAt(bx - hw - 200, by, f), far = (f: number): number => veinCoolAt(bx + hw + 200, by, f)
    for (const [at, hold, bed] of [[west, HEAT.light.veinHold, bx - hw - 200], [far, HEAT.light.farVeinHold, bx + hw + 200]] as const) {
      for (let f = CUE.GONE; f <= CUE.WALK + Math.floor(0.12 * (CUE.PRESS - CUE.WALK)); f++) { expect(at(f)).toBe(1); expect(heatLeftAt(f, bed)).toBe(1) }
      for (const f of [10250, 10310, CUE.PRESS]) expect(at(f)).toBeCloseTo(hold + (1 - hold) * curve(f), 9)
      expect(at(SCENE.last)).toBe(at(CUE.PRESS))
      // (a slow fade, no rise, no step: on every frame it falls or stands, by less than 0.006 a frame, and never under what stays)
      for (let f = CUE.GONE; f < SCENE.last; f++) { expect(at(f + 1)).toBeLessThanOrEqual(at(f)); expect(at(f) - at(f + 1)).toBeLessThan(0.006); expect(at(f)).toBeGreaterThanOrEqual(hold) }
      for (let f = CUE.GONE; f < SCENE.last; f++) { expect(heatLeftAt(f + 1, bed)).toBeLessThanOrEqual(heatLeftAt(f, bed)); expect(heatLeftAt(f, bed) - heatLeftAt(f + 1, bed)).toBeLessThan(0.006) }
    }
    expect(heatLeftAt(CUE.PRESS, bx - hw - 200)).toBeCloseTo(HEAT.light.hold + (1 - HEAT.light.hold) * 0.25, 9)
    expect(heatLeftAt(CUE.PRESS, bx + hw + 200)).toBeCloseTo(HEAT.light.farHold + (1 - HEAT.light.farHold) * 0.25, 9)
    // (the east keeps less than the west on every frame of the cooling, and passes into it with no step: less than 0.01 for each px at the press)
    for (let f = 10110; f <= CUE.PRESS; f += 10) expect(far(f)).toBeLessThan(west(f))
    for (let x = HEAT.light.farFrom[0] - 5; x < HEAT.light.farFrom[1] + 5; x++) { expect(Math.abs(veinCoolAt(x + 1, by - hh - 80, CUE.PRESS) - veinCoolAt(x, by - hh - 80, CUE.PRESS))).toBeLessThan(0.01); expect(Math.abs(heatLeftAt(CUE.PRESS, x + 1) - heatLeftAt(CUE.PRESS, x))).toBeLessThan(0.01) }
    // (no ring-shaped step: across the easing the factor changes by less than 0.06 for each px at the press, where it is steepest)
    for (let d = 0; d < 60; d++) expect(Math.abs(veinCoolAt(bx + hw + d + 1, by, CUE.PRESS) - veinCoolAt(bx + hw + d, by, CUE.PRESS))).toBeLessThan(0.06)
    // (one helper, used once in the new ground and on the TWO named lines of the kept ground: the long veins and the glowing tile joints; the Builder, 12:09 PM and 1:55 PM MT)
    const stuff = readFileSync('src/arena/wounds/stuff.ts', 'utf8'), old = readFileSync('src/arena/wounds/old.ts', 'utf8')
    expect(stuff.split('wVeinCool( vP, uFrame )').length - 1).toBe(1)
    expect(old.split('* wVeinWalk( vP, uFrame, breathe );').length - 1).toBe(2)
    expect(old.split("wVeinWalk(").length - 1).toBe(2 + 1) // (the two lines and the one place the head of the file names the factor)
    // (the kept veins' and joints' breath: the join's inside the ring on every frame; outside it NOTHING from 10230 on: the sheet critic, 1:39 PM MT, December 2)
    expect(HEAT.light.breath).toBe(0)
    for (let f = CUE.GONE; f <= SCENE.last; f += 7) for (const b of [0.4, 0.7, 1]) expect(veinWalkAt(bx + hw + 10, by, f, b)).toBe(b)
    for (const f of [CUE.GONE, CUE.WALK]) for (const b of [0.4, 0.7, 1]) expect(veinWalkAt(bx + hw + 300, by, f, b)).toBe(b)
    for (let f = 10230; f <= SCENE.last; f++) { const lo = veinWalkAt(bx + hw + 300, by, f, 0.4), hi = veinWalkAt(bx + hw + 300, by, f, 1); expect(Math.abs(hi - lo)).toBeLessThan(1e-9) }
  })
})
