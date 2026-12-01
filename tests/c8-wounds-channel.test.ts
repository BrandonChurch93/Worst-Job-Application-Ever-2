// The channel as it is seen opening while the finishing beam burns (src/arena/wounds/furrow.ts, FURROW.hot): the Builder's ruling of 12:47 AM MT on the owner's word "the Kamehameha no longer destroys the ground".
// "ONE channel under the beam that opens behind the head of the beam, near end first, hot inside, its two lips lifting in order, the pieces thrown outward from that line only,
// and far fewer loose pieces elsewhere in the frame."
import { describe, expect, it } from 'vitest'
import { finishBeamAt } from '../src/boss/film/beam'
import { BREAKS, CUE } from '../src/boss/film/cues'
import { PAGE } from '../src/arena/layout'
import { offWords } from '../src/arena/wounds/arrow'
import { bandAt } from '../src/arena/wounds/stuff'
import { FURROW, beamEnd, furrow, furrowHot, furrowUnder, hotAt, tornAt } from '../src/arena/wounds/furrow'

describe('the channel opening under the finishing beam', () => {
  const H = FURROW.hot, hot = furrowHot(bandAt)
  const beam = finishBeamAt(CUE.FIRE + 12)!
  const under = furrowUnder(), buttonD = (under[0]!.d + under[under.length - 1]!.d) / 2
  const d0 = Math.min(...[...furrow(), ...under].map((s) => s.d))

  it('is hot only while the beam burns: nothing before the fire, as strong as the beam, out within a quarter of a second, cold from the frame the Submit button must be the brightest warm thing (10069)', () => {
    expect(hotAt(CUE.FIRE - 1)).toBe(0)
    expect(hotAt(CUE.DOWN)).toBe(0)
    for (let f = CUE.FIRE; f <= beamEnd(); f++) { expect(hotAt(f)).toBeCloseTo(finishBeamAt(f)!.strength, 6); expect(hotAt(f)).toBeLessThanOrEqual(1) }
    expect(hotAt(CUE.FIRE + 30)).toBeGreaterThan(0.9)
    // Out after the beam, never rising again.
    for (let f = beamEnd() + 1; f <= CUE.PRESS; f++) expect(hotAt(f)).toBeLessThanOrEqual(hotAt(f - 1))
    expect(H.out2).toBeLessThanOrEqual(15)
    expect(hotAt(beamEnd() + H.out2)).toBe(0)
    expect(hotAt(10069)).toBe(0)
    expect(hotAt(CUE.WALK)).toBe(0)
    expect(hotAt(CUE.PRESS)).toBe(0)
  })

  it('lies on both sides of the beam along the whole channel, its inner edge under the beam\'s light and its outer edge outside it, so that it is seen from above', () => {
    for (const side of [-1, 1]) {
      const rows = hot.filter((o) => o.side === side)
      expect(rows.length).toBeGreaterThanOrEqual(60)
      // From a little in front of the hands (not under the arrow, who stands behind them) to the far end of the cut.
      expect(rows[0]!.s.d).toBeGreaterThanOrEqual(d0 + H.from)
      expect(rows[0]!.s.d).toBeLessThanOrEqual(d0 + H.from + FURROW.step)
      expect(rows[rows.length - 1]!.s.d).toBe(Math.max(...furrow().map((s) => s.d)))
      for (const o of rows) {
        expect(o.inner).toBeLessThan(o.narrow)
        expect(o.wide).toBeGreaterThanOrEqual(o.narrow)
        // Past its nose the narrow bank shows at least 12 px outside the beam's light on the floor.
        if (o.s.d >= d0 + H.from + H.nose) expect(o.narrow, `step at ${o.s.d}`).toBeGreaterThanOrEqual(o.s.beam + 12)
        // Where the cut itself is narrower than the light, the bank begins under the light.
        if (o.s.half * FURROW.shoulder < o.s.beam * H.under) expect(o.inner).toBeLessThan(Math.max(beam.half, o.s.beam))
      }
    }
  })

  it('opens near end first, each step the frame the tearing front passes it, and never before the head of the beam is there', () => {
    for (const side of [-1, 1]) {
      const rows = hot.filter((o) => o.side === side)
      for (let i = 0; i < rows.length; i++) {
        expect(rows[i]!.from).toBe(tornAt(rows[i]!.s))
        expect(rows[i]!.from).toBeGreaterThanOrEqual(rows[i]!.s.born)
        if (i) { expect(rows[i]!.s.d).toBeGreaterThan(rows[i - 1]!.s.d); expect(rows[i]!.from).toBeGreaterThanOrEqual(rows[i - 1]!.from) }
      }
      expect(rows[0]!.from).toBeLessThanOrEqual(CUE.FIRE + 6)
      expect(rows[rows.length - 1]!.from).toBeGreaterThanOrEqual(rows[0]!.from + 30)
    }
  })

  // (The Builder, 1:49 and 2:41 AM MT: one channel behind the head of the beam, seen opening, from just in front of his hands to the boss, both banks, by 10020 at the latest.
  // Until then the second front began at the second break, ran 14.5 px a frame and reached the far end at 10045: it was seen from above only, and only its far end.)
  it('opens a second time where the film watches the beam: once the low lens at his side has cut in, a slow front runs from the near end, behind it the bank widens; it passes the button while that lens looks, and the whole of it is wide by 10020', () => {
    // The low lens at his side: film frames 9864 to 9928.
    const lens = [9864, 9928] as const
    expect(H.second.at).toBeGreaterThanOrEqual(lens[0])
    expect(H.second.at).toBeLessThanOrEqual(lens[0] + 6)
    // Slow enough to be watched: 12 px a frame or less (the tearing front runs 22).
    expect(H.second.speed).toBeLessThanOrEqual(12)
    for (const side of [-1, 1]) {
      const rows = hot.filter((o) => o.side === side)
      for (let i = 0; i < rows.length; i++) {
        expect(rows[i]!.widens).toBeGreaterThanOrEqual(H.second.at)
        expect(rows[i]!.widens).toBeGreaterThanOrEqual(rows[i]!.from)
        if (i) expect(rows[i]!.widens).toBeGreaterThanOrEqual(rows[i - 1]!.widens)
      }
      // Wide at the button, where the scorched band that stays is widest: 80 px or more past the light; the front is there while the low lens looks, with 20 frames of that lens left.
      const atButton = rows.reduce((best, o) => (Math.abs(o.s.d - buttonD) < Math.abs(best.s.d - buttonD) ? o : best), rows[0]!)
      expect(atButton.wide).toBeGreaterThanOrEqual(atButton.s.beam + 80)
      expect(atButton.widens).toBeGreaterThan(lens[0] + 10)
      expect(atButton.widens + H.second.grow).toBeLessThanOrEqual(lens[1] - 20)
      // Past its nose the wide bank reaches 70 px or more past the light everywhere, the beam's haze being about that wide.
      for (const o of rows) if (o.s.d >= d0 + H.from + H.nose && offWords(o.s.x + o.side * o.s.nx * (o.wide + 8) + PAGE.w / 2, PAGE.h / 2 - (o.s.y + o.side * o.s.ny * (o.wide + 8))) > H.words + 8) expect(o.wide, `step at ${o.s.d}`).toBeGreaterThanOrEqual(o.s.beam + 70)
      // The whole of it, to the far end of the cut, has widened by 10020, well before the beam goes out.
      for (const o of rows) expect(o.widens + H.second.grow, `step at ${o.s.d}`).toBeLessThanOrEqual(10020)
      expect(beamEnd()).toBeGreaterThan(10020)
    }
    // From just in front of his hands: it is at its full width within 70 px of where the cut begins.
    expect(H.from + H.nose).toBeLessThanOrEqual(70)
  })

  it('keeps off the words Click to submit: its widest reach stays 12 px or more from their box', () => {
    for (const o of hot) {
      const px = o.s.x + o.side * o.s.nx * o.wide + PAGE.w / 2, py = PAGE.h / 2 - (o.s.y + o.side * o.s.ny * o.wide)
      expect(offWords(px, py), `step at ${o.s.d}, side ${o.side}`).toBeGreaterThanOrEqual(12)
    }
  })

  it('throws far fewer loose pieces than before (the same ruling): chunks in twos, not threes, under half the bow wave, the stream and the grit, a third fewer of the wake, five to a burst', () => {
    expect(FURROW.chunk.group).toBeLessThanOrEqual(2)
    expect(FURROW.bow.count + FURROW.bow.near).toBeLessThanOrEqual(21)
    // (Thrown outward from the line: no more than 120 px on along the beam, where it was 260.)
    expect(FURROW.bow.forward).toBeLessThanOrEqual(120)
    expect(FURROW.wake.skip).toBeGreaterThanOrEqual(0.4)
    expect(FURROW.stream.group / FURROW.stream.every).toBeLessThanOrEqual(0.7)
    expect(FURROW.grit.each).toBeLessThanOrEqual(3)
    expect(FURROW.burst.pieces).toBeLessThanOrEqual(5)
  })
})
