// The fallen Submit button stays free (the Builder, 4:05 PM MT: nothing may lie on the button or on its word from DOWN to the press; every plate clear of the button's box by 20 px or more on every frame, held by a test).
// Every plate and every piece of the wounds, the furrow's own among them: where it stands or lies at rest in those frames, and where it flies once the beam is gone and the home view looks down on the word.
import { describe, expect, it } from 'vitest'
import { CUE } from '../src/boss/film/cues'
import { PAGE } from '../src/arena/layout'
import { offButton } from '../src/arena/clear'
import { HOLES, SLAM_AT, fps, lumpAt, rubbleOf, slamFront, slamNear, slamPlates, slamRubble, trench, trenchRubble, wedgesOf, type Lump, type Wedge } from '../src/arena/wounds/plan'
import { pillarCuts, stumpRubble } from '../src/arena/wounds/cuts'
import { clearedAt, FURROW, furrowBow, furrowBurstLumps, furrowChunks, furrowCrumbs, furrowGlass, furrowGrit, furrowPlates, furrowSlag, furrowStream, furrowWake, kneltAt, onCut } from '../src/arena/wounds/furrow'

const FREE = 20
// The home view's lens after the blast, page px and px over the floor (MEASURED at 10106: it looks down from here). A thing in the air hides the floor at the place its ray from this lens meets the floor.
const HOME = { x: 882, y: 562, z: 1425 }

describe('the fallen Submit button stays free of the wounds', () => {
  const plates: { w: Wedge; born: number }[] = [], pieces: Lump[] = []
  HOLES.forEach((o, n) => { for (const w of wedgesOf(o, n)) plates.push({ w, born: w.from ?? o.born }); pieces.push(...rubbleOf(o, n)) })
  const foot = HOLES.findIndex((o) => o.kind === 'slam')
  if (foot >= 0) {
    for (const w of [...slamPlates(foot), ...slamFront(foot)]) plates.push({ w, born: w.from ?? SLAM_AT.frame })
    pieces.push(...slamRubble(foot), ...slamNear(foot))
  }
  pieces.push(...trenchRubble(trench()))
  for (const c of pillarCuts()) pieces.push(...stumpRubble(c))
  for (const w of furrowPlates()) plates.push({ w, born: w.from ?? CUE.FIRE })
  pieces.push(...furrowBow(), ...furrowWake(), ...furrowChunks(), ...furrowStream(), ...furrowGrit(), ...furrowBurstLumps(), ...furrowSlag(), ...furrowCrumbs(), ...furrowGlass())

  it('has no plate within 20 px of the button\'s box on any frame from DOWN to the press', () => {
    expect(plates.length).toBeGreaterThan(150)
    let near = 0
    for (const { w, born } of plates) {
      if (born > CUE.PRESS) continue
      const run = w.long * Math.cos(w.tip), half = Math.max(w.wide, 8) / 2
      // (A plate that reached into the button's ground is taken away at the boss's fall, before DOWN: clearedAt, as the drawing does it.)
      const gone = Math.min(clearedAt(w.x - Math.cos(w.out) * run / 2, w.y - Math.sin(w.out) * run / 2, Math.max(w.long, w.wide) / 2), kneltAt(w.x, w.y, Math.max(w.long, w.wide) / 2, born))
      // (The drawing shows nothing from the frame it is taken away, whenever it would have come up: index.ts, sweptW.)
      if (gone <= CUE.DOWN) continue
      for (const k of [0, 0.25, 0.5, 0.75, 1]) if (offButton(w.x - Math.cos(w.out) * run * k + PAGE.w / 2, PAGE.h / 2 - (w.y - Math.sin(w.out) * run * k)) - half < FREE) { near++; break }
    }
    expect(near).toBe(0)
  })

  it('has no piece at rest within 20 px of the button\'s box on any frame from DOWN to the press', () => {
    expect(pieces.length).toBeGreaterThan(800)
    let near = 0
    for (const l of pieces) {
      const rest = Math.ceil(l.born + l.air * fps)
      if (l.gone !== undefined || rest > CUE.PRESS) continue
      const gone = Math.min(clearedAt(l.x, l.y, l.size / 2), kneltAt(l.x, l.y, l.size / 2, l.born))
      if (gone <= CUE.DOWN) continue
      if (offButton(l.x + PAGE.w / 2, PAGE.h / 2 - l.y) - l.size / 2 < FREE) near++
    }
    expect(near).toBe(0)
  })

  it('has no piece in the air over the button or its word, seen from the home view, from the frame the beam is gone to the press', () => {
    let over = 0, flying = 0
    for (const l of pieces) {
      const last = Math.min(l.gone ?? Infinity, Math.ceil(l.born + l.air * fps))
      for (let f = Math.max(CUE.GONE, Math.ceil(l.born)); f <= Math.min(last, CUE.PRESS); f++) {
        const at = lumpAt(l, (f - l.born) / fps)
        if (!at.shown) continue
        flying++
        // Where its ray from the home lens meets the floor.
        const px = at.x + PAGE.w / 2, py = PAGE.h / 2 - at.y, k = HOME.z / Math.max(1, HOME.z - at.z)
        if (offButton(HOME.x + (px - HOME.x) * k, HOME.y + (py - HOME.y) * k) - (l.size / 2) * k < 0) over++
      }
    }
    expect(flying).toBeGreaterThan(0)
    expect(over).toBe(0)
  })

  it('leaves none of the rubble the finishing beam throws on the width of the cut, on either side of the button', () => {
    // (The Builder, 4:44 PM MT. What it throws breaks where it lands: FURROW.rest px is the largest piece left of it. The crumbs strewn along the channel, 11 px and less, are the Builder's own order of 2:56 PM MT and stay.)
    expect(FURROW.rest).toBeLessThanOrEqual(24)
    const flown = [...furrowBow(), ...furrowWake(), ...furrowChunks(), ...furrowBurstLumps()]
    expect(flown.length).toBeGreaterThan(100)
    let on = 0
    for (const l of flown) if (l.gone === undefined && onCut(l.x, l.y, Math.min(l.size, FURROW.rest) / 2)) on++
    expect(on).toBe(0)
  })
})
