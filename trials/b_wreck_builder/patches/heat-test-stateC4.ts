// (Brandon's change note 013, item 13, December 1: the finishing blast stays, with its angles and the broken ground; after it ends the ground glows redder and hotter, scorched and smoking.
// The Builder, 7:08 PM MT, on Partner's reading of his words: scorched ground does not cool at a cut. The heat fades slowly through the walk, the landing and the press, to the end of the
// scene: one ground from the frame the boss is gone, one slow cooling curve, no jump at any frame.)
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { CUE, SCENE } from '../src/boss/film/cues'
import { HEAT, PANE, heatAt, heatLeftAt, underPane, veinCoolAt, veinWalkAt, fleckWalkAt } from '../src/arena/wounds/stuff'
import { paneFlat } from '../src/arena/wounds/stands'
import { trench, trenchGlass } from '../src/arena/wounds/plan'
import { KEEP } from '../src/arena/clear'
import { PAGE } from '../src/arena/layout'
import { SIZE } from '../src/boss/look1/pose'
import { beamEnd, furrowGlass } from '../src/arena/wounds/furrow'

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
  it("the kept ground's flecks beside the long cracks stand under the same factor outside the ring: the join's wave inside it, stilled at the wave's top and only falling outside (the Builder, 4:46 PM MT, December 2, as a trial)", () => {
    const bx = KEEP.button.x - PAGE.w / 2, by = PAGE.h / 2 - KEEP.button.y, hw = SIZE.button.w / 2
    const old = readFileSync('src/arena/wounds/old.ts', 'utf8')
    // (ONE line of the kept ground, its wave unchanged inside the helper; the head of the file names it once more)
    expect(old.split('* uDay.x * wFleckWalk( vP, uFrame, 0.55 + 0.35 * sin( uFrame * 0.05 + vP.x * 0.19 + vP.y * 0.11 ) ) *').length - 1).toBe(1)
    expect(old.split('wFleckWalk(').length - 1).toBe(1 + 1)
    // (the wave's own top: no fleck brighter than the join had it)
    expect(HEAT.light.fleckStill).toBe(0.9)
    const waves = [0.2, 0.55, 0.9]
    // (inside the ring the join's wave on every frame; outside it the join's until the walk begins)
    for (let f = CUE.GONE; f <= SCENE.last; f += 7) for (const w of waves) expect(fleckWalkAt(bx + hw + 10, by, f, w)).toBe(w)
    for (const f of [CUE.GONE, CUE.WALK]) for (const w of waves) expect(fleckWalkAt(bx + hw + 300, by, f, w)).toBe(w)
    // (outside the ring, from the end of the ease: no wave left, never over the wave's top, and from frame to frame it only falls or holds; west of the button and east)
    const eased = CUE.WALK + Math.ceil(HEAT.light.veinFade.from * (CUE.PRESS - CUE.WALK))
    for (const x of [bx - hw - 200, bx + hw + 300]) {
      for (let f = eased; f <= SCENE.last; f++) {
        const lo = fleckWalkAt(x, by, f, 0.2), hi = fleckWalkAt(x, by, f, 0.9)
        expect(Math.abs(hi - lo)).toBeLessThan(1e-9)
        expect(hi).toBeLessThanOrEqual(HEAT.light.fleckStill + 1e-12)
        if (f < SCENE.last) expect(fleckWalkAt(x, by, f + 1, 0.9)).toBeLessThanOrEqual(hi + 1e-12)
      }
    }
  })
  it("adds no light under a lying pane of glass: the pane stays glass (the sheet critic's point 7, December 2)", () => {
    // The ground can keep every pane of the plan free.
    const panes = [...trenchGlass(trench()), ...furrowGlass()]
    expect(furrowGlass().length).toBeGreaterThan(0)
    expect(panes.length).toBeLessThanOrEqual(PANE.most)
    // The free place is the pane's own outline, as its body is drawn: the corners of the drawn face are these five (the body keeps them as 32 bit numbers).
    const pos = paneFlat().getAttribute('position')
    const drawn = new Set<string>()
    for (let i = 0; i < pos.count; i++) if (pos.getZ(i) === 1) drawn.add(`${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)}`)
    expect([...drawn].sort()).toEqual(PANE.outline.map((c) => `${c[0].toFixed(4)},${c[1].toFixed(4)}`).sort())
    // Under a pane: its middle and a place just inside each corner; open ground: a place just outside each corner and each edge's middle.
    for (const l of panes) {
      const w = l.size, h = l.size * l.flat, c = Math.cos(l.turn), s = Math.sin(l.turn)
      const at = (u: number, v: number): [number, number] => [l.x + c * u * w - s * v * h, l.y + s * u * w + c * v * h]
      expect(underPane(l.x, l.y, l.x, l.y, w, h, l.turn)).toBe(true)
      PANE.outline.forEach((a, i) => {
        const b = PANE.outline[(i + 1) % PANE.outline.length]!
        expect(underPane(...at(a[0] * 0.9, a[1] * 0.9), l.x, l.y, w, h, l.turn)).toBe(true)
        expect(underPane(...at(a[0] * 1.15, a[1] * 1.15), l.x, l.y, w, h, l.turn)).toBe(false)
        expect(underPane(...at((a[0] + b[0]) * 0.5 * 1.2, (a[1] + b[1]) * 0.5 * 1.2), l.x, l.y, w, h, l.turn)).toBe(false)
      })
      // (no further than about 2 px past the outline anywhere)
      expect(PANE.grow * Math.max(w, h)).toBeLessThanOrEqual(2.5)
    }
    // The three lights the heat adds on the ground all stand under it: the cut's bed, the glow of the marks, the veins.
    const src = readFileSync(new URL('../src/arena/wounds/stuff.ts', import.meta.url), 'utf8')
    expect(src).toContain("min( 1.0, 1.3 * uHeat ) * wPaneOut( vX )")
    expect(src).toContain('glows *= wPaneOut( vP );')
    expect(src).toContain('veinLit *= mix( 1.0, wLightOut( vP ), uAfter ) * wPaneOut( vP );')
  })
  it("carries the coal bed east as coals in one length that ends west of film x 790, and lays no patch in the upper trench now; one that comes back lies 100 px or more clear of the button's ring (the sheet critic, 3:51, 7:27 and 9:47 PM MT, December 2)", () => {
    const bx = KEEP.button.x - PAGE.w / 2, by = PAGE.h / 2 - KEEP.button.y, hw = SIZE.button.w / 2, hh = SIZE.button.h / 2
    const ring = HEAT.light.veinRing[0]
    const beds = HEAT.light.more, upper = HEAT.light.upper
    // (The sheet critic on sheet 89a, 7:27 PM MT: "drop the third length; the second may stay as a faint tail or go"; "the ground east of x 790 is not yours to light".)
    expect(beds.length).toBe(1)
    // (A bed's light has gone at about 1.1 of its half lengths: exp( -d^4 ) is under a quarter there, under its torn foot.)
    const out = 1.1
    // Nothing of any of them east of film x 790 of the walk's view (film x = arena x + 660: arena x 130).
    for (const m of beds) expect(m[0] + out * m[2]).toBeLessThanOrEqual(130.5)
    const clear = (m: readonly number[]): number => {
      // The nearest place of the bed's outline to the outline of the whole button.
      let near = Infinity
      for (let a = 0; a < 6.2832; a += 0.05) {
        const x = m[0]! + Math.cos(a) * out * m[2]!, y = m[1]! + Math.sin(a) * out * m[3]!
        near = Math.min(near, Math.hypot(Math.max(Math.abs(x - bx) - hw, 0), Math.max(Math.abs(y - by) - hh, 0)))
      }
      return near
    }
    beds.forEach((m) => {
      // East of the button, south of it: the low strip of the walk's view.
      expect(m[0] - out * m[2]).toBeGreaterThan(bx)
      expect(m[1] + out * m[3]).toBeLessThan(by - hh)
      // Clear of the ring round the whole button by 30 px or more.
      expect(clear(m)).toBeGreaterThanOrEqual(ring + 30)
      // A length, not a disc.
      expect(m[2] / m[3]).toBeGreaterThanOrEqual(1.8)
      expect(m[4]).toBeLessThanOrEqual(1)
    })
    // (The sheet critic on sheet 90a, 8:39 PM MT, December 2: "two patches of the fork's own make (lumps of 8 to 15 px with lit cracks), each 60 to 90 px long, both
    // showing on 10250 and 10370, none nearer the button's ring than 100 px; or none".) Two, north of the button, in the soot of the trench's upper lip (film y 195 to
    // 250 of the walk's view: arena y 20 to 75); each 60 to 90 px long; none nearer than 100 px to the ring round the whole button (7 px outside the cap's box); 60 px
    // or more under the words Click to submit (film y 108: arena y 162); not touching one another.
    // (The sheet critic on sheet 90b, 8:58 PM MT, December 2: "ONE. My words stand: the ground east of x 790 is not yours to light. One patch at film x 625 to 700,
    // y 222 to 244".) One, and within that place: arena x -35 to 40, y 26 to 48.
    // (The sheet critic on sheet 91a, 9:47 PM MT, December 2: "Either three rows of lumps of about 8.5 px with no closed loops, or out. If 22 px of depth cannot hold
    // three rows, say so and it goes out. No scribble above the button.") It is out; what follows binds a patch that comes back.
    expect(upper.length).toBe(0)
    for (const m of upper) {
      expect(m[0] - out * m[2]).toBeGreaterThanOrEqual(-35)
      expect(m[0] + out * m[2]).toBeLessThanOrEqual(40)
      expect(m[1] - out * m[3]).toBeGreaterThanOrEqual(26)
      expect(m[1] + out * m[3]).toBeLessThanOrEqual(48)
    }
    upper.forEach((m, i) => {
      expect(m[1] - out * m[3]).toBeGreaterThanOrEqual(20)
      expect(m[1] + out * m[3]).toBeLessThanOrEqual(75)
      expect(2 * out * m[2]).toBeGreaterThanOrEqual(60)
      expect(2 * out * m[2]).toBeLessThanOrEqual(90)
      expect(clear(m)).toBeGreaterThanOrEqual(100 + 7)
      expect(m[1] + out * m[3]).toBeLessThanOrEqual(162 - 60)
      expect(m[4]).toBeLessThanOrEqual(1)
      for (let j = 0; j < i; j++) expect(Math.abs(m[0] - upper[j]![0]) - out * (m[2] + upper[j]![2])).toBeGreaterThanOrEqual(10)
    })
    // Most of an upper patch's cracks burn (the level drops by upLit there), so that it stands as a patch of lumps; the fork's are as they were.
    expect(HEAT.light.upLit).toBeGreaterThanOrEqual(0.15)
    expect(HEAT.light.upLit).toBeLessThanOrEqual(0.3)
    // (MEASURED on draw g16: at the fork's lump a patch held one joint and a half and stood as a star.) Inside an upper patch the lumps are smaller, 8 px or more
    // (the critic: "lumps of 8 to 15 px"), so that each patch holds two rows and a half of them or more.
    const lump = 1 / (HEAT.light.coal.cell * HEAT.light.upCell)
    expect(lump).toBeGreaterThanOrEqual(8)
    expect(lump).toBeLessThanOrEqual(15)
    for (const m of upper) expect((2 * 1.035 * m[3]) / lump).toBeGreaterThanOrEqual(2.5)
    // Their foot is torn and hard: it stands inside the light, the noise tears it by as much again, its edge is no wider than a tenth.
    const [at, torn, edge] = HEAT.light.moreFoot
    expect(at).toBeGreaterThan(0.1)
    expect(at + torn / 2).toBeLessThan(0.6)
    expect(torn).toBeGreaterThanOrEqual(0.2)
    expect(edge).toBeLessThanOrEqual(0.1)
    // They do not wait for the band's warmth (cold east of the cut in the walk's view) and they still keep off the kept ground, the button and the words.
    const src = readFileSync(new URL('../src/arena/wounds/stuff.ts', import.meta.url), 'utf8')
    // Inside them the light is coals, not the plates' seams with their halo (the sheet critic on sheet 89a: the fork "PAINT", "one smooth stroke with a pale core and no
    // crust across it"; asked: "three to five lumps by crust"; "no bright stroke over 15 film px unbroken, none over 5 wide"; "the brightest px in the cracks between
    // lumps, not along one line").
    const coal = HEAT.light.coal
    // Lumps of 8 to 15 px: three to five of them along the fork's 37 px.
    expect(1 / coal.cell).toBeGreaterThanOrEqual(8)
    expect(1 / coal.cell).toBeLessThanOrEqual(15)
    // A crack with its soft edge is under 5 px wide (in the lumps' measure a crack of w is w px of the lump's size wide, at most twice that where two lumps meet aslant).
    expect(2 * (coal.wide[1] + coal.soft) / coal.cell).toBeLessThan(5.5)
    // It burns in stretches of a noise of 10 px, so none runs 15 px unbroken; about half of the cracks burn.
    expect(src).toContain('float coalLit = smoothstep( ${glx(HEAT.light.coal.lit[0])}, ${glx(HEAT.light.coal.lit[1])}, wNoise( vP * 0.1 + 41.0 ) + ${glx(HEAT.light.upLit)} * upperK );')
    expect(src).toContain('float upperK = step( placedM, placedU ) * step( 0.001, placedU );')
    expect(src).toContain('float coalUp = mix( 1.0, ${glx(HEAT.light.upCell)}, upperK );')
    expect(src).toContain("* ${glx(HEAT.light.coal.cell)} * coalUp + 113.0 );")
    expect(coal.lit[0]).toBeGreaterThanOrEqual(0.4)
    expect(coal.lit[1] - coal.lit[0]).toBeLessThanOrEqual(0.2)
    // The brightest is the crack: a lump's face and its lip stay under the level at which the light turns orange (0.3 of the light's measure, before the heat's fall).
    expect(coal.line[0]).toBeGreaterThan(2 * coal.lip[0])
    expect(coal.face[2]).toBeLessThanOrEqual(0.35)
    expect(coal.lip[0]).toBeLessThanOrEqual(0.6)
    // The plates' seams and their halo are out inside a further bed, and the coals take their place, under the same fall, the same yield and the same places kept out.
    expect(src).toContain('lightM = lightM * footK * ( 1.0 - moreK ) * wLightOut( vP );')
    expect(src).toContain('lightT = max( lightT, lightMore * wLightOut( vP ) * lightL * ( 1.0 - yieldK ) * coalT );')
    // One list of places for both: the upper patches are the same coals, under the same gates.
    expect(src).toContain('${HEAT.light.more.map((m) =>')
    expect(src).toContain('${HEAT.light.upper.map((m) =>')
    expect(src).toContain('vec2 pm2 = pm * pm; float dm = dot( pm2, pm2 ); placedU = max( placedU, ${glx(m[4])} * exp( -dm )')
    expect(src).toMatch(/float lightMore = placedM \* smoothstep\([^;]*\* farKept \* bitten \* smoothstep\([^;]*dBox \) \* uAfter;/)
  })

  // (The sheet critic, December 2, on own 10106's low strip: "blots torn into coals and melt with hard edges and crust", "no feathered edge wider than about 6 px",
  // "the coals are NOT to be made duller".)
  it('tears the fresh beds into coals and melt with a hard foot once the beam is gone, and makes no glowing lump duller', () => {
    const torn = HEAT.light.torn
    // The glow ends between two near levels, low ones: a foot, not a haze; and it is torn by a noise of a few px.
    expect(torn.edge[1] - torn.edge[0]).toBeLessThanOrEqual(0.05)
    expect(torn.edge[1]).toBeLessThanOrEqual(0.15)
    // More of the lumps are crust toward the foot, most glow in the heart; a crusted lump keeps next to nothing.
    expect(torn.melt[0]).toBeLessThanOrEqual(0.35)
    expect(torn.melt[1]).toBeGreaterThanOrEqual(0.75)
    expect(torn.by[0]).toBeGreaterThan(torn.edge[1])
    expect(torn.crust).toBeLessThanOrEqual(0.12)
    // The joint between two crusted lumps is lit and is the brightest of the three; the seam between two glowing lumps is dark.
    expect(torn.crack).toBeGreaterThan(1)
    expect(torn.seam).toBeLessThanOrEqual(0.6)
    const src = readFileSync(new URL('../src/arena/wounds/stuff.ts', import.meta.url), 'utf8')
    // A glowing lump keeps the glow whole in its heart (factor 1 away from its seams and its crust): not duller there. Nothing changes while the beam burns (uAfter 0).
    expect(src).toContain('float tornK = tornEdge * mix( ${glx(HEAT.light.torn.crust)}, 1.0, max( tornMelt * ( 1.0 - ${glx(1 - HEAT.light.torn.seam)} * tornLine ) * wLumpHeart( tornF, vP ), ${glx(HEAT.light.torn.crack)} * tornLine * ( 1.0 - tornMelt ) ) );')
    // (The critic on 92a: "paint under wire".) A lump glows from its heart: the heart's factor, in numbers, is 0 on the crust and exactly 1 from a little way in, for
    // the lump with the widest crust too; the crusts are unlike by a factor of three or more.
    const lump = HEAT.light.lump, ss = (a: number, b: number, v: number): number => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k) }
    const heart = (d: number, id3: number): number => { const rim = lump.rim[0] + (lump.rim[1] - lump.rim[0]) * id3; return ss(rim, rim + lump.soft, d) * (lump.grade[0] + (1 - lump.grade[0]) * ss(rim, rim + lump.grade[1], d)) }
    for (const id3 of [0, 0.5, 1]) {
      expect(heart(0, id3)).toBe(0)
      expect(heart(lump.rim[1] + Math.max(lump.soft, lump.grade[1]), id3)).toBe(1)
      for (let d = 0; d < 1; d += 0.01) expect(heart(d + 0.01, id3)).toBeGreaterThanOrEqual(heart(d, id3))
    }
    expect(lump.rim[1] / lump.rim[0]).toBeGreaterThanOrEqual(3)
    expect(lump.rim[1] + Math.max(lump.soft, lump.grade[1])).toBeLessThanOrEqual(0.45)
    expect(lump.round).toBeLessThan(1)
    expect(src).toContain('return smoothstep( rim, rim + ${glx(HEAT.light.lump.soft)}, d ) * mix( ${glx(HEAT.light.lump.grade[0])}, 1.0, smoothstep( rim, rim + ${glx(HEAT.light.lump.grade[1])}, d ) );')
    expect(src).toContain('glows *= mix( 1.0, tornK, uAfter );')
    // The lumps are the further beds' own coals: the same cells, the same warp, the same joints.
    expect(src).toContain('vec3 tornF = wFork( ( vP + 3.0 * ( vec2( wNoise( vP * 0.13 + 7.0 ), wNoise( vP * 0.13 + 31.0 ) ) - 0.5 ) ) * ${glx(HEAT.light.coal.cell)} + 113.0 );')
    // Fewer lumps glow as the glow falls, never more: the share that glows grows with the glow's level only.
    expect(src).toContain('float tornAt = mix( ${glx(HEAT.light.torn.melt[0])}, ${glx(HEAT.light.torn.melt[1])}, smoothstep( ${glx(HEAT.light.torn.by[0])}, ${glx(HEAT.light.torn.by[1])}, litP ) );')
    expect(torn.melt[1]).toBeGreaterThan(torn.melt[0])
  })
  it("tears the light beside a long vein whole into the beds' lumps on every frame, and lets no place rise (the sheet critic on sheets 91a and 92a, 9:47 PM and 10:29 PM MT, December 2)", () => {
    // (The critic on 91a: "the soft blots on own 10106 are the vein's side light, not the wash"; on 92a, with a soft part kept for the walk: "The left blot is still paint
    // under wire"; agreed: "the side light torn through the whole walk".)
    const vt = HEAT.light.veinTorn
    expect('until' in vt).toBe(false)
    expect(vt.crust).toBeLessThanOrEqual(0.12)
    expect(vt.line).toBeGreaterThan(vt.crust)
    expect(vt.line).toBeLessThanOrEqual(0.5)
    expect(vt.lump).toBeGreaterThanOrEqual(1)
    expect(vt.edge[1] - vt.edge[0]).toBeLessThanOrEqual(0.05)
    expect(vt.melt[1]).toBeGreaterThan(vt.melt[0])
    expect(vt.by[1]).toBeGreaterThan(vt.by[0])
    // The shader's own sum, in numbers: all = the side light at full heat; id = the lump's number; line = 1 on a joint; n = the foot's noise.
    const ss = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
    const mix = (a: number, b: number, t: number): number => a + (b - a) * t
    const light = (all: number, x: number, y: number, f: number, id: number, line: number, n: number): number => {
      const now = all * heatLeftAt(f, x, y)
      const edge = ss(vt.edge[0], vt.edge[1], now * (0.7 + 0.6 * n))
      const at = mix(vt.melt[0], vt.melt[1], ss(vt.by[0], vt.by[1], now))
      return now * edge * mix(mix(vt.crust, vt.lump, 1 - ss(at - 0.02, at + 0.02, id)), vt.line, line)
    }
    let seen = 0, torn = 0
    for (const [x, y] of [[-300, -200], [0, -230], [150, 40], [330, -180]] as const) for (const all of [0.05, 0.2, 0.45, 0.6]) for (const id of [0.05, 0.3, 0.55, 0.8, 0.97]) for (const line of [0, 0.5, 1]) for (const n of [0, 0.5, 1]) {
      for (let f = CUE.GONE; f <= CUE.PRESS + 10; f++) {
        const a = light(all, x, y, f, id, line, n), b = light(all, x, y, f + 1, id, line, n)
        // No place rises on any frame.
        expect(b).toBeLessThanOrEqual(a + 1e-12)
        // Torn on every frame of the walk, not only before it: a crusted lump keeps next to nothing of the light.
        if (f >= 10230 && a < 0.5 * all * heatLeftAt(f, x, y)) torn++
        seen++
      }
    }
    expect(seen).toBeGreaterThan(200000)
    expect(torn).toBeGreaterThan(10000)
    const src = readFileSync(new URL('../src/arena/wounds/stuff.ts', import.meta.url), 'utf8')
    expect(src).toContain('float vbNow = vbAll * veinL;')
    expect(src).not.toContain('vbWalk')
    expect(src).toContain('float vtK = vtEdge * mix( mix( ${glx(HEAT.light.veinTorn.crust)}, ${glx(HEAT.light.veinTorn.lump)}, vtMelt * wLumpHeart( vtF, vP ) ), ${glx(HEAT.light.veinTorn.line)}, vtLine );')
    expect(src).toContain('max( veinIn * veinL * nearV * ${glx(HEAT.light.veinHot)} * veinCore, vbNow * vtK ) );')
    // The lumps are the beds' own: the same cells, the same warp.
    expect(src).toContain('vec3 vtF = wFork( ( vP + 3.0 * ( vec2( wNoise( vP * 0.13 + 7.0 ), wNoise( vP * 0.13 + 31.0 ) ) - 0.5 ) ) * ${glx(HEAT.light.coal.cell)} + 113.0 );')
  })
  it('lets the pools glow from the cores of their lumps through the walk: orange at 10106, a dull red at the press, the crust closing, no core rising; the lit seams in pieces and the veins uneven, none over 5 px wide (the sheet critic, 10:18 PM and 10:29 PM MT, December 2)', () => {
    // (The critic: "the fade cannot be seen: 10230 beside 10370 look alike"; asked: "from 10230 to 10370 the cores go from orange to dull red and the dark crust closes
    // over the lumps; never brighter or yellower than the button's cap"; "the veins uneven in width and breaking off, not a net".)
    const co = HEAT.light.cores, ss = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
    const mix = (a: number, b: number, t: number): number => a + (b - a) * t
    // The light's own colours: a deep red up to 0.3, orange whole at 0.75, yellow from 0.8.
    expect(co.level[0]).toBeLessThanOrEqual(0.4)
    expect(co.level[0]).toBeGreaterThanOrEqual(0.2)
    expect(co.level[1]).toBeGreaterThanOrEqual(0.75)
    // Never yellower than the button: by the button the light is held under the yellow (HEAT.light.most[0]), and a core's own level stays under the yellow's half.
    expect(HEAT.light.most[0]).toBeLessThanOrEqual(0.8)
    expect(co.level[1]).toBeLessThanOrEqual(1)
    // The crust closes: wider at the press than at 10106's heat; fewer lumps glow.
    expect(co.rim[0]).toBeGreaterThan(co.rim[1] + 0.15)
    expect(co.lit[0]).toBeLessThan(co.lit[1])
    // The shader's own sum, in numbers: d = how far inside the lump the place lies (0 at its joint); id = the lump's number.
    // (id2, id3: the lump's own second and third numbers; g: its neighbourhood's number. None of them changes with the frame.)
    const core = (x: number, y: number, f: number, d: number, id: number, id2 = 1, id3 = 0.25, g = id): number => {
      const hP = heatLeftAt(CUE.PRESS, x, y), hK = Math.pow(Math.min(1, Math.max(0, (heatLeftAt(f, x, y) - hP) / (1 - hP))), co.shape)
      const life = ss(0, co.fade, mix(co.lit[0], co.lit[1], hK) - mix(id, g, co.group[1]))
      const rim = (mix(co.rim[0], co.rim[1], hK) + co.closes * (1 - life)) * mix(co.crust[0], co.crust[1], id3)
      return ss(rim, rim + co.soft, d) * life * mix(co.grade[0], 1, ss(rim, rim + co.grade[1], d)) * mix(co.level[0], co.level[1], hK) * (0.45 + 0.55 * life) * mix(co.unlike, 1, id2)
    }
    let seen = 0, lit = 0
    for (const [x, y] of [[-300, -200], [0, -230], [82, -222], [150, 40]] as const) for (const d of [0.05, 0.15, 0.3, 0.45, 0.6]) for (const id of [0.02, 0.2, 0.4, 0.6, 0.8, 0.97]) {
      for (let f = CUE.GONE; f <= CUE.PRESS + 10; f++) {
        expect(core(x, y, f + 1, d, id)).toBeLessThanOrEqual(core(x, y, f, d, id) + 1e-12)
        // The same of a dull lump with a wide crust in a neighbourhood that goes out early, and of a bright one with a thin crust in one that stays.
        expect(core(x, y, f + 1, d, id, 0, 1, 0.9)).toBeLessThanOrEqual(core(x, y, f, d, id, 0, 1, 0.9) + 1e-12)
        expect(core(x, y, f + 1, d, id, 1, 0, 0.1)).toBeLessThanOrEqual(core(x, y, f, d, id, 1, 0, 0.1) + 1e-12)
        seen++
      }
      // A lump that glows at the press glows a dull red there and orange on 10230: the fade is to be seen between the two.
      const a = core(x, y, 10230, d, id), b = core(x, y, CUE.PRESS, d, id)
      if (b > 0.05) { lit++; expect(b).toBeLessThanOrEqual(0.4); expect(a).toBeGreaterThan(b * 1.4) }
    }
    expect(seen).toBeGreaterThan(30000)
    expect(lit).toBeGreaterThan(4)
    const src = readFileSync(new URL('../src/arena/wounds/stuff.ts', import.meta.url), 'utf8')
    expect(src).toContain('lightT = max( lightT, coreIn * ( 1.0 - yieldK ) * coreK * coreLevel );')
    // No chip and no field under a net: a core keeps off the corners, its lumps are unlike in light and in crust, and it is graded from its crust to its middle.
    expect(co.round).toBeLessThan(1)
    expect(co.unlike).toBeLessThanOrEqual(0.6)
    expect(co.crust[1] / co.crust[0]).toBeGreaterThanOrEqual(2)
    expect(co.grade[0]).toBeLessThanOrEqual(0.6)
    expect(src).toContain('float coreD = min( coalF.x, ${glx(HEAT.light.cores.round)} * coalF.y )')
    // The cores lie in the pools of the beds and in the further beds only: no new ground is lit.
    expect(src).toContain('float coreIn = max( min( 1.0, 1.6 * lightM ) * wPool( vP ), min( 1.0, 1.6 * lightMore ) * wLightOut( vP ) ) * ( 1.0 - smoothstep( ${glx(HEAT.light.cores.east[0])}, ${glx(HEAT.light.cores.east[1])}, vP.x ) );')
    // (The critic: "nothing east of x 790".) The walk's film x 790 lies 130 px east of the page's middle (film x = page x - 300, the page 1920 wide): no core past it.
    expect(co.east[1]).toBeLessThanOrEqual(790 + 300 - 1920 / 2)
    expect(co.east[0]).toBeLessThan(co.east[1])
    // No net: the seams and the coals' joints are lit in pieces.
    expect(src).toContain('float lightT = lightM * lightL * ( 1.0 - yieldK ) * netK * (')
    expect(HEAT.light.net.piece[0]).toBeGreaterThanOrEqual(0.45)
    // The veins: uneven by a factor of two or more, never over 5 px wide, with gaps.
    const rag = HEAT.light.veinRag
    expect(rag.wide[1] / rag.wide[0]).toBeGreaterThanOrEqual(2)
    expect(2.4 * rag.wide[1]).toBeLessThanOrEqual(5)
    expect(rag.gap[1]).toBeGreaterThan(rag.gap[0])
    expect(src).toContain('veinCore = max( veinCore, part * lit * ragGap * ( 1.0 - smoothstep( 0.8 * ragW, 2.4 * ragW, far ) ) );')
  })

  it("state C4 takes away and breaks up only: two places out, no fork burning, the light beside a seam a lip, the net in unlike pieces, the veins in short strokes under 5 px wide, lumps of three sizes (the sheet critic on sheets 93a and 93b, 11:13 PM MT, December 2)", () => {
    // (The critic: "it only takes away and breaks up, no new light": "(a) the light round the stone out, both X's (film (598, 490) and about x 707); (b) the bar at x 633
    // to 673 broken or out (I measure 42 by 11 px); (c) on 10106 lumps of unlike size, a few large, many small, none in rows, the left smear out; (d) the level band at the
    // top of the strip out or broken; (e) the dashes fewer and unlike, or out". The Builder, 11:18 PM MT: never yellow, no level raised, only falling.)
    const L = HEAT.light, src = readFileSync(new URL('../src/arena/wounds/stuff.ts', import.meta.url), 'utf8')
    // (a) The two places, in arena px (film x - 660, 270 - film y in the walk's view), each dark for 14 px or more round its middle, and clear of the button's ring.
    expect(L.out.length).toBe(2)
    for (const [film, o] of [[[598, 490], L.out[0]!], [[707, 490], L.out[1]!]] as const) {
      expect(Math.abs(o[0] - (film[0] - 660))).toBeLessThanOrEqual(6)
      expect(Math.abs(o[1] - (270 - film[1]))).toBeLessThanOrEqual(6)
      // (wLightOut: nothing where exp(-d2) > 0.6, d < 0.71 of the half size)
      expect(0.71 * Math.min(o[2], o[3])).toBeGreaterThanOrEqual(12)
      expect(Math.max(o[2], o[3])).toBeLessThanOrEqual(30)
      // The whole button with its dark rim is film x 566 to 752, y 344 to 418: the place's soft edge (1.27 of its half height) ends under it.
      expect(270 - (o[1] + 1.27 * o[3])).toBeGreaterThan(418 + 30)
    }
    // No fork burns: a seam and a coals' joint are dark at the place where three meet, and the light beside a seam goes with it.
    for (const f of [L.forks.seam, L.forks.coal]) { expect(f[0]).toBeGreaterThanOrEqual(0.1); expect(f[1]).toBeGreaterThan(f[0]) }
    expect(src).toContain('float seamFork = smoothstep( ${glx(HEAT.light.forks.seam[0])}, ${glx(HEAT.light.forks.seam[1])}, wFork( sq * ${glx(HEAT.seam.cell)} + 71.0 ).y );')
    expect(src).toContain('        arm *= seamFork;\n')
    expect(src).toContain('        halo *= seamFork;\n')
    expect(src).toContain('* coalLine * coalFork * netK + ${glx(HEAT.light.coal.lip[0])} * coalLip * coalLip * coalFork * ( 1.0 - coalLine ) )')
    // (e) The light beside a seam is a lip of 6 px or less (the seams' unit is 1 / HEAT.seam.cell px), no field for the net to cut into dashes; the net lets fewer
    // pieces through than in state C3 and has a wider noise in it.
    expect(L.halo / HEAT.seam.cell).toBeLessThanOrEqual(6)
    expect(L.net.piece[0]).toBeGreaterThanOrEqual(0.54)
    expect(L.net.wide[1]).toBeGreaterThanOrEqual(0.3)
    expect(L.net.wide[1]).toBeLessThanOrEqual(0.6)
    expect(L.net.wide[0]).toBeLessThan(L.net.fine / 2)
    // (b), (d) The veins. The core's WHOLE width is 2 * 2.4 * most (the older pin above read the half as the whole): under 5 px.
    expect(2 * 2.4 * L.veinRag.wide[1]).toBeLessThanOrEqual(5)
    expect(L.veinRag.wide[1] / L.veinRag.wide[0]).toBeGreaterThanOrEqual(2)
    // Short unlike strokes: a dark gap between any two (a stroke begins past its cell's start and never passes its end), none over 15 px even where the noise
    // stretches a cell most (a value noise's steepest slope is 1.5 a wave), a share of the cells dark, and no stroke brighter than the vein was.
    const b = L.brk
    expect(b.from[0]).toBeGreaterThanOrEqual(0.15)
    expect(b.from[0] + b.from[1]).toBeLessThan(0.9)
    const stretch = 1 / (1 - 1.5 * b.warp[0] / b.warp[1])
    expect(b.cell * (1 - b.from[0]) * stretch).toBeLessThanOrEqual(15)
    // (MEASURED on draw g25: strokes of 1 to 9 px on a core of up to 4.8 px stood as upright ticks.) No stroke is shorter than the widest core is wide, and the
    // longest is twice the shortest or more.
    expect(b.cell * b.long[0]).toBeGreaterThanOrEqual(2 * 2.4 * L.veinRag.wide[1])
    expect((b.long[0] + b.long[1]) / b.long[0]).toBeGreaterThanOrEqual(2)
    expect(b.dark).toBeGreaterThanOrEqual(0.25)
    expect(b.dark).toBeLessThanOrEqual(0.6)
    expect(b.level[1]).toBeLessThanOrEqual(1)
    expect(b.level[0]).toBeLessThan(b.level[1])
    expect(b.side).toBeLessThanOrEqual(1)
    // The vein nearest the button breaks the same way only outside the whole button's ring (its corner lies up to 29 arena px off the cap's box) and outside
    // the px where the veins are the join's to the px (veinRing[0]).
    expect(b.near[0]).toBeGreaterThanOrEqual(L.veinRing[0] + 4)
    expect(b.near[0]).toBeGreaterThan(29)
    expect(b.near[1]).toBeGreaterThan(b.near[0])
    expect(src).toContain('        ragGap *= brK;\n')
    expect(src).toContain('veinBeside = max( veinBeside, part * lit * mix( ${glx(HEAT.light.brk.side)}, 1.0, brG ) * ( 1.0 - smoothstep( 2.0, ${glx(HEAT.light.veinFar)}, far ) ) );')
    expect(src).toContain('mix( mix( veins, veinsB, smoothstep( ${glx(HEAT.light.brk.near[0])}, ${glx(HEAT.light.brk.near[1])}, dBoxV ) * uAfter ), veinsP, nearV ) * veinCool')
    expect(src).toContain('veinsB = max( veinsB, lit * ( brK * ( 1.0 - smoothstep( 1.0, 2.8, far ) ) + 0.22 * brG * ( 1.0 - smoothstep( 2.0, 10.0, far ) ) ) );')
    expect(src).toContain('veinsP = max( veinsP, min( 1.0, part ) * lit * ( ragGap * ( 1.0 - smoothstep( 1.0 * ragW, 2.8 * ragW, far ) ) + 0.22 * ragGap0 * brG * ( 1.0 - smoothstep( 2.0, 10.0, far ) ) ) );')
    // The light beside a vein and its soft glow lie in groups (a smooth noise along the vein), not cut by the strokes: no upright ticks.
    expect(b.group[2]).toBeGreaterThan(b.group[1])
    expect(b.group[0]).toBeGreaterThanOrEqual(1.5 * b.cell)
    // (e) The strewn dashes are the join's flecks on the kept ground. Outside the ring, south of the button's own height and well clear of the words (arena y 162
    // to 181), they stand only in patches: a factor of at most 1, eased in with the walk; in the ring and with the heat off it is not there.
    const ft = L.fleckThin
    expect(ft[2]).toBeGreaterThan(ft[1])
    expect(ft[1]).toBeGreaterThanOrEqual(0.4)
    expect(ft[3]).toBeLessThanOrEqual(162 - 60)
    expect(src).toContain('mix( wave, ${glx(HEAT.light.fleckStill)}, calm ) * mix( 1.0, wVeinLeft( p, frame ), ring ) * thin')
    expect(src).toContain('  float thin = mix( 1.0, smoothstep( ${glx(HEAT.light.fleckThin[1])}, ${glx(HEAT.light.fleckThin[2])}, wNoise( p * ${glx(HEAT.light.fleckThin[0])} + 301.0 ) ), calm * ( 1.0 - smoothstep( ${glx(HEAT.light.fleckThin[3] - 20)}, ${glx(HEAT.light.fleckThin[3])}, p.y ) ) );')
    // The stroke's own factor, in numbers, is never over 1 for any cell: it only takes away.
    const ss = (a: number, c: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (c - a))); return t * t * (3 - 2 * t) }
    let most = 0, dark = 0, seen = 0
    for (let h1 = 0; h1 <= 1; h1 += 0.1) for (let h2 = 0; h2 <= 1; h2 += 0.1) for (let h3 = 0; h3 <= 1; h3 += 0.1) for (let f = 0; f < 1; f += 0.02) {
      const s0 = b.from[0] + b.from[1] * h1, e = Math.min(1, s0 + b.long[0] + b.long[1] * h2)
      const k = ss(s0 - 0.05, s0 + 0.05, f) * (1 - ss(e - 0.05, e + 0.05, f)) * (b.level[0] + (b.level[1] - b.level[0]) * h3)
      most = Math.max(most, k); seen++
      if (f < b.from[0] - 0.05) { dark++; expect(k).toBe(0) }
    }
    expect(most).toBeLessThanOrEqual(1)
    expect(most).toBeGreaterThan(0.9)
    expect(dark).toBeGreaterThan(1000)
    expect(seen).toBeGreaterThan(60000)
    // (c) Lumps of three sizes: a few large (twice the middle size or more), many small; a dark joint where two sizes meet; all three uses of the lumps take them.
    const z = L.sizes
    expect(1 / z.big[1]).toBeGreaterThanOrEqual(1.8)
    expect(z.small[1]).toBeGreaterThanOrEqual(1.25)
    expect(z.small[0]).toBeLessThan(z.big[0])
    // (the sizes' noise lies round 0.5: fewer places over big[0] than under small[0])
    expect(z.big[0] - 0.5).toBeGreaterThan(0.5 - z.small[0])
    expect(z.joint).toBeGreaterThan(0)
    expect(src).toContain('  G.x = min( G.x, ${glx(HEAT.light.sizes.joint)} * min( abs( n - ${glx(HEAT.light.sizes.big[0])} ), abs( n - ${glx(HEAT.light.sizes.small[0])} ) ) );')
    expect(src).toContain('        tornF = wLumps( tornF, vP, 1.0 );\n')
    expect(src).toContain('        vtF = wLumps( vtF, vP, 1.0 );\n')
    expect(src).toContain('        coalF = wLumps( coalF, vP, coalUp );\n')
    // No level is raised by it: the levels of state C3 stand (line, beside, the coals' and the cores' own, the hottest the light may be).
    expect(L.line).toBe(2.1)
    expect(L.beside).toBe(1.7)
    expect(L.coal.line).toEqual([1.1, 2.0])
    expect(L.cores.level).toEqual([0.38, 0.95])
    expect(L.most).toEqual([0.8, 2.0])
    expect(L.veinHot).toBe(1.5)
    expect(L.veinBeside).toBe(0.6)
  })
})
