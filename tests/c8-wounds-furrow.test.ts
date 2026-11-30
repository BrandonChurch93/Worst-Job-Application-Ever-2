// The ground under the finishing blast (src/arena/wounds/furrow.ts): the Builder's order of 10:40 AM MT on the owner's word "the Kamehameha no longer destroys the ground".
import { describe, expect, it } from 'vitest'
import { finishBeamAt } from '../src/boss/film/beam'
import { BREAKS, CUE } from '../src/boss/film/cues'
import { PAGE } from '../src/arena/layout'
import { FINISH, finishPlace, nearArrow } from '../src/arena/wounds/arrow'
import { FURROW, beamEnd, furrow, furrowBow, furrowBurstLumps, furrowBursts, furrowChunks, furrowFree, furrowGlass, furrowPlates, furrowPuffs, furrowScorch, furrowSlag, lipAt, sweptAt } from '../src/arena/wounds/furrow'

const page = (p: { x: number; y: number }): { x: number; y: number } => ({ x: p.x + PAGE.w / 2, y: PAGE.h / 2 - p.y })

describe('the furrow of the finishing blast', () => {
  it('is cut as the beam\'s head passes, as wide and as deep as the beam, from its root through the button to the edge of the page', () => {
    const line = furrow()
    expect(line.length).toBeGreaterThan(30)
    const full = finishBeamAt(CUE.FIRE + 12)!
    for (const s of line) {
      const b = finishBeamAt(s.born)!
      expect(b).not.toBeNull()
      expect(s.born).toBeGreaterThanOrEqual(CUE.FIRE)
      // Cut on the frame the head reaches it, not before.
      expect(b.head).toBeGreaterThanOrEqual(s.d)
      const was = finishBeamAt(s.born - 1)
      if (was) expect(was.head).toBeLessThan(s.d)
      // As wide as the beam's cut at the floor, and as deep as its lowest line.
      expect(s.half).toBeGreaterThanOrEqual(full.half - 1e-6)
      expect(s.deep).toBeCloseTo(full.under, 6)
      // Under the beam: its middle within a quarter of its width of the beam's line at any frame it burns.
      for (const f of [s.born, CUE.BREAKS, beamEnd()]) {
        const q = finishBeamAt(Math.max(s.born, f))!
        const p = page(s)
        const off = (p.x - q.x) * -Math.sin(q.aim) + (p.y - q.y) * Math.cos(q.aim)
        expect(Math.abs(off)).toBeLessThan(s.half - q.half * 0.5)
      }
      // No cut before the beam's root; shallow where the arrow walks to the button, full depth well past it.
      expect(s.d).toBeGreaterThanOrEqual(full.root - 1e-6)
      // A ramp, not a step: near nothing at the root, three tenths at the button, full depth `ramp` px past it.
      if (s.d <= full.hit) expect(s.k).toBeLessThanOrEqual(FURROW.shallow + 1e-6)
      if (s.d >= full.hit + FURROW.ramp) expect(s.k).toBe(1)
    }
    expect(line[0]!.k).toBeLessThan(0.1)
    for (let i = 1; i < line.length; i++) { expect(line[i]!.k).toBeGreaterThanOrEqual(line[i - 1]!.k); expect(line[i]!.k - line[i - 1]!.k).toBeLessThan(0.1) }
    // It runs on to the edge of the page.
    const last = page(line[line.length - 1]!)
    expect(Math.min(last.x, PAGE.w - last.x, last.y, PAGE.h - last.y)).toBeLessThan(FURROW.step * 2)
    // Before it, where the tube has not come down to the floor yet, the floor is scorched.
    expect(furrowScorch().length).toBeGreaterThanOrEqual(3)
    for (const s of furrowScorch()) expect(s.d).toBeLessThan(full.root)
  })

  it('peels plates up along both lips, 40 to 120 px high, as the head passes', () => {
    const plates = furrowPlates()
    const line = furrow()
    expect(plates.length).toBeGreaterThanOrEqual(20)
    let left = 0, right = 0, tall = 0
    for (const w of plates) {
      const high = w.long * Math.sin(w.tip)
      expect(high).toBeLessThanOrEqual(FURROW.plate.high[1] + 1e-6)
      if (high >= FURROW.plate.high[0]) tall++
      // The raised edge stands over the lip: the hinge lies outside it by the plate's own run.
      let near = line[0]!
      for (const s of line) if (Math.hypot(s.x - w.x, s.y - w.y) < Math.hypot(near.x - w.x, near.y - w.y)) near = s
      const side = (w.x - near.x) * near.nx + (w.y - near.y) * near.ny
      if (side > 0) right++; else left++
      expect(Math.abs(side)).toBeGreaterThan(near.half)
      expect(w.from!).toBeGreaterThanOrEqual(CUE.FIRE)
      expect(w.from!).toBeLessThanOrEqual(near.born + FURROW.plate.late[1] + 3)
    }
    expect(left).toBeGreaterThanOrEqual(8)
    expect(right).toBeGreaterThanOrEqual(8)
    expect(tall).toBeGreaterThanOrEqual(plates.length * 0.8)
  })

  it('throws a bow wave of plates to both sides in the first 12 frames, and a chunk every 3 to 5 frames while the beam burns', () => {
    const bow = furrowBow()
    expect(bow.length).toBeGreaterThanOrEqual(16)
    for (const l of bow) { expect(l.born).toBeGreaterThanOrEqual(CUE.FIRE); expect(l.born).toBeLessThanOrEqual(CUE.FIRE + FURROW.bow.frames); expect(l.flat).toBeLessThan(0.4) }
    // It travels with the head: the later a plate lifts, the farther from the hands it starts.
    const b0 = finishBeamAt(CUE.FIRE + 12)!
    const along = (l: { x0: number; y0: number }): number => { const p = page({ x: l.x0, y: l.y0 }); return (p.x - b0.x) * Math.cos(b0.aim) + (p.y - b0.y) * Math.sin(b0.aim) }
    const byTime = [...bow].sort((a, b) => a.born - b.born)
    expect(along(byTime[byTime.length - 1]!)).toBeGreaterThan(along(byTime[0]!) + 100)
    const chunks = furrowChunks()
    expect(chunks.length).toBeGreaterThanOrEqual(30)
    const frames = [...new Set(chunks.map((c) => c.born))].sort((a, b) => a - b)
    expect(frames[0]!).toBeLessThanOrEqual(CUE.FIRE + FURROW.bow.frames + 5)
    expect(frames[frames.length - 1]!).toBeGreaterThanOrEqual(beamEnd() - 10)
    for (let i = 1; i < frames.length; i++) expect(frames[i]! - frames[i - 1]!).toBeLessThanOrEqual(10)
  })

  it('bursts along the furrow at each of the boss\'s five breaks', () => {
    const bursts = furrowBursts()
    expect(bursts.map((b) => b.frame)).toEqual([...BREAKS])
    expect(new Set(bursts.map((b) => b.at.d)).size).toBe(BREAKS.length)
    const lumps = furrowBurstLumps()
    for (const f of BREAKS) expect(lumps.filter((l) => l.born === f).length).toBeGreaterThanOrEqual(4)
    for (const f of BREAKS) expect(furrowPuffs().filter((p) => !p.puff.smoke && p.puff.born === f).length).toBeGreaterThanOrEqual(3)
  })

  it('takes the older wreck out of its way as the head passes, and has a pointed start and a wandering lip', () => {
    const line = furrow()
    const mid = line[Math.floor(line.length / 2)]!
    // On the line and on the molten shoulder: gone the frame the head passes. Well beside it: left alone.
    expect(sweptAt(mid.x, mid.y)).toBe(mid.born)
    expect(sweptAt(mid.x + mid.nx * mid.half * FURROW.shoulder, mid.y + mid.ny * mid.half * FURROW.shoulder)).toBe(mid.born)
    expect(sweptAt(mid.x + mid.nx * mid.half * (FURROW.sweep + 0.2), mid.y + mid.ny * mid.half * (FURROW.sweep + 0.2))).toBe(Infinity)
    // Behind the hands nothing is swept.
    const b = finishBeamAt(CUE.FIRE + 12)!
    expect(sweptAt(b.x - Math.cos(b.aim) * 60 - PAGE.w / 2, PAGE.h / 2 - (b.y - Math.sin(b.aim) * 60))).toBe(Infinity)
    // A point at the root, the full shoulder within `nose` px, and from there never straight for long.
    expect(lipAt(0, 1)).toBeLessThan(0.5)
    const full = Math.ceil(FURROW.nose / FURROW.step)
    const shares = line.slice(full).map((_, i) => lipAt(full + i, 1))
    for (const u of shares) { expect(u).toBeGreaterThan(1 - FURROW.wob * 1.5); expect(u).toBeLessThan(1 + FURROW.wob * 1.5) }
    expect(Math.max(...shares) - Math.min(...shares)).toBeGreaterThan(FURROW.wob)
  })

  it('stays after the beam: smoke, slag and glass along it, and nothing at rest where the arrow stands, walks or rests', () => {
    expect(furrowPuffs().filter((p) => p.puff.smoke && p.puff.born > beamEnd()).length).toBeGreaterThanOrEqual(5)
    expect(furrowSlag().length).toBeGreaterThanOrEqual(6)
    expect(furrowGlass().length).toBeGreaterThanOrEqual(3)
    const f = finishPlace()
    const rest = [...furrowBow(), ...furrowChunks(), ...furrowBurstLumps(), ...furrowSlag(), ...furrowGlass()]
    for (const l of rest) {
      const p = page(l)
      expect(Math.hypot(p.x - f.x, p.y - f.y)).toBeGreaterThan(FINISH.reach)
      expect(nearArrow(p.x, p.y, l.born, l.size / 2)).toBe(false)
      expect(furrowFree(p.x, p.y, l.born, l.size / 2)).toBe(true)
      expect(l.slab).toBeGreaterThanOrEqual(0)
    }
    for (const w of furrowPlates()) { const p = page(w); expect(Math.hypot(p.x - f.x, p.y - f.y)).toBeGreaterThan(FINISH.reach + w.long) }
  })
})
