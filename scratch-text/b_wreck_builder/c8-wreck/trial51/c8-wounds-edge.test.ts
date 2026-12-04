// What the slow front tears from the two edges of the finishing beam's light (src/arena/wounds/furrow.ts, FURROW.edge and FURROW.rip).
// The Builder, 2:55 AM MT, way (a): "dark broken floor edges 12 to 20 px high on both edges of the beam's light, the lens side too; they rise in order behind the 10 px front from 9866, never all at once;
// ragged and unequal, no row of like squares, no even sawtooth; the face toward the beam lit blue-white with a hot thread at its foot, the far face dark; never higher than a quarter of the beam's height
// where they stand; nothing in front of the arrow, the Submit button or the words Click to submit; 91 px kept from the button's outline."
// The Builder, 2:41 AM MT, order (2): "the pieces again, as pieces of THIS floor: broken plates and wedges in the dark material of the floor, no cubes; the rim that the beam cut hot orange to white for their
// first frames; a few large ones near the lens and many small; each one born at a lip of the channel on the frame the head of the beam passes it, thrown outward and down within about 40 frames, none hanging."
import { describe, expect, it } from 'vitest'
import { finishBeamAt } from '../src/boss/film/beam'
import { BREAKS, CUE } from '../src/boss/film/cues'
import { PAGE } from '../src/arena/layout'
import { LIP, offButton, offWalk } from '../src/arena/clear'
import { arrowPasses, byFinish, finishSightOver, hidesFinish, inFinishSight, offWords } from '../src/arena/wounds/arrow'
import { lumpAt } from '../src/arena/wounds/plan'
import { bandAt } from '../src/arena/wounds/stuff'
import { EDGE_MARK, FURROW, beamEnd, behindWalk, furrow, furrowEdge, furrowHot, furrowLifts, furrowPlates, furrowRip, furrowUnder, offBarrel, widensAt, type Rut } from '../src/arena/wounds/furrow'

describe('the edges of the finishing beam\'s light, torn by the slow front', () => {
  const all = [...furrow(), ...furrowUnder()].sort((p, q) => p.d - q.d)
  const beam = finishBeamAt(CUE.FIRE + 12)!
  const by = (x: number, y: number): Rut => all.reduce((best, s) => (Math.hypot(s.x - x, s.y - y) < Math.hypot(best.x - x, best.y - y) ? s : best), all[0]!)

  it('has one slow front: the frame the bank widens at a step is the frame its rim rises and its pieces are torn off', () => {
    for (const o of furrowHot(bandAt)) expect(widensAt(o.s)).toBe(o.widens)
    expect(FURROW.hot.second.at).toBe(9866)
    expect(FURROW.hot.second.speed).toBe(10)
  })

  it('raises a low dark rim on both edges of the light: 12 to 20 px high, in order behind the front, ragged, off the button, the walk, the words, the barrel and every line of sight', () => {
    const E = FURROW.edge, rim = furrowEdge()
    expect(rim.length).toBeGreaterThanOrEqual(36)
    let north = 0, south = 0
    const wides: number[] = [], highs: number[] = [], tips: number[] = [], turns: number[] = []
    const others = [...furrowPlates(), ...furrowLifts()]
    for (const w of rim) {
      const high = w.long * Math.sin(w.tip), flat = w.long * Math.cos(w.tip)
      expect(high).toBeGreaterThanOrEqual(12 - 1e-6)
      expect(high).toBeLessThanOrEqual(20 + 1e-6)
      // Never higher than a quarter of the beam's height.
      expect(high).toBeLessThanOrEqual(0.25 * 2 * beam.radius)
      wides.push(w.wide); highs.push(high); tips.push(w.tip); turns.push(w.turn)
      // The shader knows it by its mark: a dark piece of the floor, lit only on the faces that look at the beam, a hot thread at its foot.
      expect(w.life![2]).toBe(EDGE_MARK)
      expect(w.lip).toBe(true)
      const c = Math.cos(w.out), sn = Math.sin(w.out), c2 = Math.cos(w.out + w.turn), s2 = Math.sin(w.out + w.turn), cx = w.x - c * flat / 2, cy = w.y - sn * flat / 2
      const near = by(w.x - c * flat, w.y - sn * flat)
      if ((w.x - near.x) * near.nx + (w.y - near.y) * near.ny > 0 === near.ny > 0) north++; else south++
      // It rises the frame the slow front is there (up to `late` frames after), never before 9866, and stays to the end of the film unless it stands behind his walk.
      expect(w.from!).toBeGreaterThanOrEqual(FURROW.hot.second.at)
      expect(w.from! - widensAt(near)).toBeGreaterThanOrEqual(-3)
      expect(w.from! - widensAt(near)).toBeLessThanOrEqual(E.late + 3)
      expect(w.from!).toBeLessThan(beamEnd())
      const mx = cx + PAGE.w / 2, my = PAGE.h / 2 - cy, half = Math.hypot(flat, w.wide) / 2
      if (behindWalk(mx, my, half)) expect(w.gone).toBeLessThanOrEqual(CUE.GONE); else expect(w.gone).toBeUndefined()
      for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) {
        const qx = cx + c2 * flat * u - s2 * w.wide * v, qy = cy + s2 * flat * u + c2 * w.wide * v, px = qx + PAGE.w / 2, py = PAGE.h / 2 - qy
        const where = `rim ${w.seed} at ${px.toFixed(0)},${py.toFixed(0)}`
        // Outside the light: on its edge, not in it.
        const s = by(qx, qy)
        expect(Math.abs((qx - s.x) * s.nx + (qy - s.y) * s.ny), where).toBeGreaterThanOrEqual(s.beam)
        expect(offButton(px, py), where).toBeGreaterThanOrEqual(91)
        expect(offWalk(px, py), where).toBeGreaterThanOrEqual(LIP.walk / 2)
        expect(offWords(px, py), where).toBeGreaterThanOrEqual(20)
        expect(offBarrel(px, py), where).toBeGreaterThanOrEqual(0)
        expect(byFinish(px, py), where).toBe(false)
        expect(arrowPasses(px, py, w.from!, 60), where).toBe(false)
        expect(high, where).toBeLessThanOrEqual(finishSightOver(px, py, 0, w.from!))
        // Nothing in front of the arrow, his hands, the Submit button or the words, from the finish's lens, on any frame it stands.
        for (let f = w.from!; f <= CUE.PRESS; f += 5) expect(hidesFinish(px, py, high * (0.5 - u), 3, f), `${where} at ${f}`).toBe(false)
        // It stands in no slab of the lips.
        for (const o of others) {
          const of = o.long * Math.cos(o.tip), ox = o.x - Math.cos(o.out) * of / 2, oy = o.y - Math.sin(o.out) * of / 2, oc = Math.cos(o.out + o.turn), os = Math.sin(o.out + o.turn)
          expect(Math.abs((qx - ox) * oc + (qy - oy) * os) < of / 2 && Math.abs(-(qx - ox) * os + (qy - oy) * oc) < o.wide / 2, where).toBe(false)
        }
      }
    }
    // Both edges, the lens side too.
    expect(north).toBeGreaterThanOrEqual(16)
    expect(south).toBeGreaterThanOrEqual(16)
    // In order, never all at once: the first stands by 9890, the last not before 9980, and no frame raises more than four.
    const froms = rim.map((w) => w.from!).sort((p, q) => p - q)
    expect(froms[0]!).toBeLessThanOrEqual(9890)
    expect(froms[froms.length - 1]!).toBeGreaterThanOrEqual(9980)
    for (const f of froms) expect(froms.filter((g) => g === f).length).toBeLessThanOrEqual(4)
    // Ragged and unequal: the widths spread three to one and more, the heights, tilts and turns differ.
    expect(Math.max(...wides) / Math.min(...wides)).toBeGreaterThanOrEqual(3)
    expect(Math.max(...highs) - Math.min(...highs)).toBeGreaterThanOrEqual(6)
    expect(Math.max(...tips) - Math.min(...tips)).toBeGreaterThanOrEqual(0.5)
    expect(Math.min(...turns)).toBeLessThan(-0.15)
    expect(Math.max(...turns)).toBeGreaterThan(0.15)
  })

  it('throws thin plates of the floor from both edges as the front passes: born on the edge, down within 40 frames, none left lying, a few large and many small, never in front of the button, the words, his hands or the arrow', () => {
    const R = FURROW.rip, rips = furrowRip()
    expect(rips.length).toBeGreaterThanOrEqual(50)
    let north = 0, south = 0, large = 0, small = 0, largeLens = 0
    for (const l of rips) {
      const s = by(l.x0, l.y0), off = (l.x0 - s.x) * s.nx + (l.y0 - s.y) * s.ny, land = l.born + Math.ceil(l.air * 60)
      const lens = off > 0 === s.ny > 0
      if (lens) north++; else south++
      if (l.size > R.mid[1]) { large++; if (lens) largeLens++ } else if (l.size <= R.small[1]) small++
      // A plate, not a cube: thin for its size, drawn with the floor's own piece.
      expect(l.plate).toBe(true)
      expect(l.torn).toBe(true)
      expect(l.flat).toBeLessThanOrEqual(0.3)
      // Born on the edge of the light the frame the slow front passes it.
      expect(Math.abs(off)).toBeGreaterThanOrEqual(s.beam)
      expect(Math.abs(off)).toBeLessThanOrEqual(s.beam + 12 + 0.35 * l.size)
      expect(l.born - widensAt(s)).toBeGreaterThanOrEqual(-2)
      expect(l.born - widensAt(s)).toBeLessThanOrEqual(R.late + 2)
      // Thrown outward, down within 40 frames, and gone where it lands: none hangs, none stays.
      const end = by(l.x, l.y)
      expect(Math.abs((l.x - end.x) * end.nx + (l.y - end.y) * end.ny)).toBeGreaterThan(Math.abs(off))
      expect(l.gone).toBeUndefined()
      expect(l.ends! - l.born).toBeLessThanOrEqual(40)
      expect(l.ends!).toBe(land + R.ends)
      expect(lumpAt(l, l.air).z).toBeLessThanOrEqual(l.size * l.flat * 0.5 + 1e-6)
      expect(l.ends!).toBeLessThanOrEqual(beamEnd() + 40)
      for (let f = l.born; f <= land + 1; f++) {
        const p = lumpAt(l, (f - l.born) / 60), px = p.x + PAGE.w / 2, py = PAGE.h / 2 - p.y, where = `piece born ${l.born} at ${f}: ${px.toFixed(0)},${py.toFixed(0)}`
        expect(offButton(px, py), where).toBeGreaterThanOrEqual(20 + l.size / 2)
        expect(hidesFinish(px, py, p.z, l.size / 2, f, 12), where).toBe(false)
        // (The Builder, 12:38 PM MT: nothing flying within 70 px of the ground line from the low lens to the arrow.)
        expect(inFinishSight(px, py, l.size / 2, f, f), where).toBe(false)
      }
    }
    expect(north).toBeGreaterThanOrEqual(15)
    expect(south).toBeGreaterThanOrEqual(25)
    // A few large ones, most of them on the lens's lip, and many small.
    expect(large).toBeGreaterThanOrEqual(3)
    expect(large).toBeLessThanOrEqual(12)
    expect(largeLens).toBeGreaterThanOrEqual(3)
    expect(small).toBeGreaterThanOrEqual(3 * large)
    // While the low side lens looks (9864 to 9928) pieces fly on every frame from 9892 on (the front leaves his hands at about 9884).
    for (let f = 9892; f <= 9926; f++) expect(rips.filter((l) => l.born <= f && l.ends! > f).length, `frame ${f}`).toBeGreaterThanOrEqual(6)
    expect(BREAKS.length).toBe(5)
  })
})
