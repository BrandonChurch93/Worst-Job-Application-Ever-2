// The ground under the finishing blast (src/arena/wounds/furrow.ts): the Builder's order of 10:40 AM MT on the owner's word "the Kamehameha no longer destroys the ground".
import { describe, expect, it } from 'vitest'
import { finishBeamAt } from '../src/boss/film/beam'
import { BREAKS, CUE } from '../src/boss/film/cues'
import { PAGE } from '../src/arena/layout'
import { KEEP } from '../src/arena/clear'
import { FINISH, LOW_LENS, WORDS, arrowHalts, byFinish, finishPlace, finishSightOver, finishSights, nearArrow, offWords, wordPlaces } from '../src/arena/wounds/arrow'
import { HOLES, rubbleOf, slamPlates, slamRubble, wedgesOf } from '../src/arena/wounds/plan'
import { furrowCrumbs } from '../src/arena/wounds/furrow'
import { makeLayout } from '../src/pages/step4/layout'
import { LIP, lipMayStand, nearKeep, offButton, offWalk, walkLine } from '../src/arena/clear'
import { FURROW, behindWalk, frontAt, tornAt, beamEnd, clearedAt, furrow, furrowBow, furrowBurstLumps, furrowBursts, furrowChunks, furrowDepthAt, furrowFree, furrowGlass, furrowLiftRubble, furrowLifts, furrowNear, offBarrel, onCut, furrowPlates, furrowPuffs, furrowScorch, furrowUnder, furrowFar, furrowGrit, furrowSlag, furrowStream, furrowWake, joined, lensBehind, lipAt, sweptAt } from '../src/arena/wounds/furrow'

const page = (p: { x: number; y: number }): { x: number; y: number } => ({ x: p.x + PAGE.w / 2, y: PAGE.h / 2 - p.y })

describe('the furrow of the finishing blast', () => {
  it('is cut as the beam\'s head passes, as wide and as deep as the beam, from its root through the button to the edge of the page', () => {
    const line = furrow()
    expect(line.length).toBeGreaterThan(30)
    const full = finishBeamAt(CUE.FIRE + 12)!
    for (const s of line) {
      const b = finishBeamAt(s.born)!
      const p0 = page(s)
      expect(b).not.toBeNull()
      expect(s.born).toBeGreaterThanOrEqual(CUE.FIRE)
      // Cut on the frame the head reaches it, not before.
      expect(b.head).toBeGreaterThanOrEqual(s.d)
      const was = finishBeamAt(s.born - 1)
      if (was) expect(was.head).toBeLessThan(s.d)
      // As wide as the beam's cut at the floor, and as deep as its lowest line.
      // (The Builder, 2:09 and 2:45 PM MT: from above ONE channel. Before the button the cut is a wedge, as the scorch of the approved picture is: FURROW.wedge of the beam's width with its sway, under two thirds of the beam, growing from the hands on; past the button the beam's full width as before.)
      if (s.d < full.hit) { expect(s.half).toBeGreaterThanOrEqual(full.half * FURROW.wedge[0] - 1e-6); expect(s.half).toBeLessThanOrEqual(full.half * 0.65) }
      // (3:08 PM MT: ONE narrow channel with the button in it. Past the button it begins as wide as the wedge ended and has the beam's full width `widen` px on.)
      else { expect(s.half).toBeGreaterThanOrEqual(full.half * FURROW.wedge[1] - 1e-6); if (s.d >= full.hit + FURROW.widen) expect(s.half).toBeGreaterThanOrEqual(full.half - 1e-6) }
      expect(s.deep).toBeCloseTo(full.under * FURROW.dig, 6)
      // Under the beam: its middle within a quarter of its width of the beam's line at any frame it burns.
      for (const f of [s.born, CUE.BREAKS, beamEnd()]) {
        const q = finishBeamAt(Math.max(s.born, f))!
        const p = page(s)
        const off = (p.x - q.x) * -Math.sin(q.aim) + (p.y - q.y) * Math.cos(q.aim)
        expect(Math.abs(off)).toBeLessThan(s.d < full.hit + FURROW.widen ? s.half * 0.5 : s.half - q.half * 0.5)
      }
      // No cut before its start in front of the hands, and none on the button or within `box` px of its outline (the Builder, 2:45 PM MT: for the cut the keep is the button's box plus the 17 px it stands up), over the whole width of the step.
      expect(s.d).toBeGreaterThanOrEqual(full.root * FURROW.start - 1e-6)
      let off = Infinity
      for (const u of [-1, 0, 1]) off = Math.min(off, offButton(p0.x + s.nx * s.half * FURROW.shoulder * u, p0.y - s.ny * s.half * FURROW.shoulder * u) - FURROW.box)
      expect(off).toBeGreaterThan(0)
      expect(FURROW.box).toBeGreaterThanOrEqual(17)
      // (The Builder, 3:08 PM MT: shallow wherever he walks and kneels, 12 px deep or less from his stand at the fire to past the kneel spot; full depth only beyond the far side of the button, by a slope and not a step.)
      // Before the button `trough` px at most; past it the trough's depth where it begins and full depth `ramp` px on. No step: next to nothing where it meets the button's keep, and closed to a point.
      expect(FURROW.trough).toBeLessThanOrEqual(12)
      expect(FURROW.ramp).toBeGreaterThanOrEqual(60)
      if (s.d < full.hit) expect(s.deep * s.k).toBeLessThanOrEqual(FURROW.trough + 1e-6)
      if (s.d >= furrowFar()[0]!.d + FURROW.ramp && off >= FURROW.close) { expect(s.k).toBe(1); expect(s.open).toBe(1) }
      // (The Builder, 3:46 PM MT: the channel runs THROUGH the place of the button. The lips do not close toward the button any more; the depth does.)
      if (off < FURROW.close / 2) expect(s.deep * s.k).toBeLessThan(FURROW.trough * 0.6)
      if (off < FURROW.step / 4) expect(s.k).toBeLessThan(0.03)
      if (off < FURROW.close) expect(s.open).toBe(1)
    }
    // Through the button: between the two stretches of the cut the channel goes on flat (no depth at all), every step of it inside the button's keep, so that from the hands to the edge of the page no step is missing.
    const flat = furrowUnder()
    expect(flat.length).toBeGreaterThanOrEqual(8)
    for (const s of flat) {
      expect(s.k).toBe(0)
      expect(s.open).toBe(1)
      const p0 = page(s)
      let off = Infinity
      for (const u of [-1, 0, 1]) off = Math.min(off, offButton(p0.x + s.nx * s.half * FURROW.shoulder * u, p0.y - s.ny * s.half * FURROW.shoulder * u) - FURROW.box)
      expect(off).toBeLessThanOrEqual(0)
    }
    const whole = [...line, ...flat].sort((a, b) => a.d - b.d)
    for (let i = 1; i < whole.length; i++) expect(joined(whole[i - 1]!, whole[i]!)).toBe(true)
    // ONE long narrow channel, 5 to 1 or longer: from the hands to 400 px past the button it is at least five times as long as it is wide at its widest there.
    const seen = whole.filter((s) => s.d <= full.hit + 400)
    const long = seen[seen.length - 1]!.d - seen[0]!.d, wide = Math.max(...seen.map((s) => 2 * s.half * FURROW.shoulder * s.open))
    expect(long / wide).toBeGreaterThanOrEqual(5)
    // The shallow part by the ground itself: on the arrow's walk from his stand to the kneel spot, and everywhere within the arena's clear round of the kneel spot, the bed lies `trough` px deep at most.
    const walk = walkLine()
    for (let t = 0; t <= 1.0001; t += 0.005) for (const side of [-12, 0, 12]) expect(furrowDepthAt(walk.from.x + (walk.to.x - walk.from.x) * t, walk.from.y + (walk.to.y - walk.from.y) * t + side).deep).toBeLessThanOrEqual(12)
    for (let a = -KEEP.clear; a <= KEEP.clear; a += 4) for (let b = -KEEP.clear; b <= KEEP.clear; b += 4) if (Math.hypot(a, b) <= KEEP.clear) expect(furrowDepthAt(KEEP.kneel.x + a, KEEP.kneel.y + b).deep).toBeLessThanOrEqual(12)
    // And it is a trough to be seen there, not a scratch: over half the allowed depth along most of it.
    expect(furrowNear().filter((s) => s.deep * s.k > FURROW.trough * 0.5).length).toBeGreaterThanOrEqual(6)
    expect(line[0]!.k).toBeLessThan(0.1)
    // (Before the button the cut opens fast in front of the hands: a quarter of the depth from one step to the next at most; past it an eighth.)
    for (let i = 1; i < line.length; i++) if (joined(line[i - 1]!, line[i]!)) expect(Math.abs(line[i]!.k - line[i - 1]!.k)).toBeLessThan(line[i]!.d < full.hit ? 0.25 : 0.13)
    // Two stretches: a short one before the button, a long one past it.
    expect(line.filter((s, i) => i > 0 && !joined(line[i - 1]!, s)).length).toBe(1)
    expect(furrowFar().length).toBeGreaterThan(30)
    expect(furrowFar()[0]!.d).toBeGreaterThan(full.hit)
    // Its full depth only where nobody walks: beyond the far side of the button as seen from him.
    for (const s of line) if (s.deep * s.k > 12) expect((s.x + PAGE.w / 2 - KEEP.button.x) * Math.cos(full.aim) + (PAGE.h / 2 - s.y - KEEP.button.y) * Math.sin(full.aim)).toBeGreaterThan(88)
    // It runs on to the edge of the page.
    const last = page(line[line.length - 1]!)
    expect(Math.min(last.x, PAGE.w - last.x, last.y, PAGE.h - last.y)).toBeLessThan(FURROW.step * 2)
    // Before it, where the tube has not come down to the floor yet, the floor is scorched.
    // (Since the Builder's word of 12:38 PM MT the cut begins at the hands: the scorch before it is the short piece behind them.)
    expect(furrowScorch().length).toBeGreaterThanOrEqual(2)
    for (const s of furrowScorch()) expect(s.d).toBeLessThan(full.root * FURROW.start)
  })

  it('peels plates up along both lips, 40 to 120 px high, as the tearing front passes', () => {
    const plates = furrowPlates()
    const line = furrow()
    expect(plates.length).toBeGreaterThanOrEqual(20)
    let left = 0, right = 0, tall = 0, low = 0
    for (const w of plates) {
      const high = w.long * Math.sin(w.tip)
      expect(high).toBeLessThanOrEqual(FURROW.plate.high[1] + 1e-6)
      if (high >= FURROW.plate.high[0]) tall++
      // (A plate between the finish's low lens and the arrow, or reaching into the finish's ground, lies low: the Builder, 12:38 PM MT.)
      // (and the low rim along the stretch the home view sees, `rim.high` at most: the Builder, 3:08 PM MT, low torn lips)
      if (high <= Math.max(FINISH.high, FURROW.rim.high[1])) low++
      // The raised edge stands over the lip: the hinge lies outside it by the plate's own run.
      let near = line[0]!
      for (const s of line) if (Math.hypot(s.x - w.x, s.y - w.y) < Math.hypot(near.x - w.x, near.y - w.y)) near = s
      const side = (w.x - near.x) * near.nx + (w.y - near.y) * near.ny
      if (side > 0) right++; else left++
      expect(Math.abs(side)).toBeGreaterThan(near.half)
      expect(w.from!).toBeGreaterThanOrEqual(CUE.FIRE)
      // (The Builder, 5:16 PM MT: the lip of the floor itself is seen lifting at the tearing front. Before the button and where the cut opens that is the frame the head passes.)
      expect(w.from!).toBeLessThanOrEqual(tornAt(near) + FURROW.plate.late[1] + 3)
    }
    expect(left).toBeGreaterThanOrEqual(8)
    expect(right).toBeGreaterThanOrEqual(8)
    expect(tall).toBeGreaterThanOrEqual((plates.length - low) * 0.8)
    expect(tall).toBeGreaterThanOrEqual(20)
  })

  it('throws a bow wave of plates to both sides in the first 12 frames, and a chunk every 3 to 5 frames while the beam burns', () => {
    const bow = furrowBow()
    expect(bow.length).toBeGreaterThanOrEqual(16)
    // (It bursts up in front of the hands as the beam leaves them, and breaks out again where the cut opens past the button's round.)
    const open = furrowFar()[0]!.born
    expect(bow.filter((l) => l.born < open).length).toBeGreaterThanOrEqual(8)
    for (const l of bow) { expect(l.born).toBeGreaterThanOrEqual(CUE.FIRE); expect(l.born).toBeLessThanOrEqual(open + FURROW.bow.frames); expect(l.flat).toBeLessThan(0.4) }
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

  it('throws a wake of slabs up and out from both lips as the head passes', () => {
    const wake = furrowWake(), line = furrow()
    // (The Builder, 12:47 AM MT: far fewer loose pieces elsewhere in the frame. Before it one for every step of the cut and more; now one for every second step.)
    expect(wake.length).toBeGreaterThanOrEqual(line.length / 2)
    let left = 0, right = 0
    for (const l of wake) {
      let near = line[0]!
      const along = (s: (typeof line)[number]): number => Math.abs((l.x0 - s.x) * s.tx + (l.y0 - s.y) * s.ty)
      for (const s of line) if (along(s) < along(near)) near = s
      // Thrown the frame the tearing front passes its place (the head itself before the button and where the cut opens; the slower front behind the head along the far stretch), or a few frames after;
      // from the lip, to rest beyond the rim on its own side.
      expect(l.born).toBeGreaterThanOrEqual(tornAt(near))
      expect(l.born).toBeLessThanOrEqual(tornAt(near) + FURROW.wake.late + 2)
      const from = (l.x0 - near.x) * near.nx + (l.y0 - near.y) * near.ny, to = (l.x - near.x) * near.nx + (l.y - near.y) * near.ny
      expect(Math.sign(to)).toBe(Math.sign(from))
      expect(Math.abs(to)).toBeGreaterThan(Math.abs(from))
      expect(l.high).toBeGreaterThanOrEqual(FURROW.wake.high[0])
      if (from > 0) right++; else left++
    }
    expect(left).toBeGreaterThan(line.length * 0.3)
    expect(right).toBeGreaterThan(line.length * 0.3)
    // Dust from the lips while the beam burns.
    expect(furrowPuffs().filter((p) => !p.puff.smoke && !BREAKS.includes(p.puff.born as never)).length).toBeGreaterThanOrEqual(20)
  })

  it('tears open behind the beam\'s head at a front that runs along the far cut, and the wave of plates rises at that front and falls behind it', () => {
    // (The Builder, 4:44 PM MT. MEASURED: the head is off the page from 9864; the front reaches the far wall between 9880 and 9928, so the low lens sees the ground being torn in its frames.)
    const far = furrowFar(), last = far[far.length - 1]!
    for (let i = 1; i < far.length; i++) expect(tornAt(far[i]!)).toBeGreaterThanOrEqual(tornAt(far[i - 1]!))
    for (const s of furrow()) expect(tornAt(s)).toBeGreaterThanOrEqual(s.born)
    expect(tornAt(far[0]!)).toBe(far[0]!.born)
    expect(tornAt(last)).toBeGreaterThanOrEqual(CUE.FIRE + 42)
    // (Re-seated 5:40 PM MT, the Builder: the speed is mine to tune. MEASURED: the low lens looks until 9928, FIRE + 90.)
    expect(tornAt(last)).toBeLessThanOrEqual(CUE.FIRE + 90)
    // The plates in the air at a frame started in one stretch behind the front, not all along the cut: a wave.
    const b0 = finishBeamAt(CUE.FIRE + 12)!
    const along = (l: { x0: number; y0: number }): number => { const p = page({ x: l.x0, y: l.y0 }); return (p.x - b0.x) * Math.cos(b0.aim) + (p.y - b0.y) * Math.sin(b0.aim) }
    const wake = furrowWake().filter((l) => along(l) > far[0]!.d)
    expect(wake.length).toBeGreaterThanOrEqual(30)
    const reach = (FURROW.wake.air[1] * 60 + FURROW.wake.late + 2) * FURROW.front.speed + 60
    for (const f of [CUE.FIRE + 26, CUE.FIRE + 34, CUE.FIRE + 42]) {
      const up = wake.filter((l) => l.born <= f && f < l.born + l.air * 60)
      expect(up.length, `plates in the air at ${f}`).toBeGreaterThanOrEqual(6)
      for (const l of up) { expect(along(l)).toBeLessThanOrEqual(frontAt(f) + 60); expect(along(l)).toBeGreaterThanOrEqual(frontAt(f) - reach) }
    }
  })

  it('lifts two or three large slabs ahead of the beam\'s head and rolls a low wake of dust out from both lips behind the tearing front', () => {
    // (The Builder, 7:49 PM MT.) No size or place is written here: read from FURROW.herald and FURROW.wakeDust.
    const H = FURROW.herald, far = furrowFar()
    const heralds = furrowBow().filter((l) => l.size >= H.size[0])
    expect(heralds.length).toBeGreaterThanOrEqual(2)
    expect(heralds.length).toBeLessThanOrEqual(H.ahead.length)
    for (const l of heralds) {
      let near = far[0]!
      for (const r of far) if (Math.hypot(l.x0 - r.x, l.y0 - r.y) < Math.hypot(l.x0 - near.x, l.y0 - near.y)) near = r
      // Up before the head's light is there, never before the fire; larger than any slab of the wake; a plate with a dark underside, not a chip; at rest off the cut.
      expect(l.born).toBeLessThan(near.born)
      expect(l.born).toBeGreaterThanOrEqual(CUE.FIRE)
      expect(l.size).toBeGreaterThan(Math.max(...FURROW.wake.sizes.map((z) => z[1])))
      expect(l.plate).toBe(true)
      expect(l.flat).toBeLessThan(0.25)
      expect(l.air * 60).toBeGreaterThanOrEqual(30)
    }
    const W = FURROW.wakeDust
    const low = furrowPuffs().map((p) => p.puff).filter((p) => !p.smoke && p.z === W.low && far.some((r) => tornAt(r) + 1 === p.born))
    expect(low.length).toBeGreaterThanOrEqual(Math.floor(far.length / W.every))
    let left = 0, right = 0
    for (const p of low) {
      let near = far[0]!
      for (const r of far) if (Math.hypot(p.x - r.x, p.y - r.y) < Math.hypot(p.x - near.x, p.y - near.y)) near = r
      // Behind the front, not ahead of it; rolling outward from its own lip.
      expect(p.born).toBeGreaterThan(tornAt(near) - 1)
      const side = (p.x - near.x) * near.nx + (p.y - near.y) * near.ny
      expect(Math.sign(p.wx * near.nx + p.wy * near.ny)).toBe(Math.sign(side))
      if (side < 0) left++; else right++
    }
    expect(left).toBeGreaterThan(0)
    expect(right).toBeGreaterThan(0)
  })

  it('has no slab of the lips behind the walking arrow and lays nothing on the words: north of his walk within rim.head px of it each is gone with the beam\'s last burst, standing or lying, and no plate or piece lies on "Click to submit"', () => {
    // (The Builder, 5:41 PM MT: nothing lies across the arrow, dark or pale.)
    const w = walkLine()
    expect(FURROW.rim.head).toBeGreaterThanOrEqual(150)
    let seen = 0, taken = 0
    for (const p of furrowPlates()) {
      // Its middle on the floor, page px.
      const mx = p.x - Math.cos(p.out) * p.long * Math.cos(p.tip) / 2 + PAGE.w / 2, my = PAGE.h / 2 - (p.y - Math.sin(p.out) * p.long * Math.cos(p.tip) / 2)
      seen++
      // Behind his walk a slab of the lips is taken by the beam's last burst, well before he sets off; elsewhere it stays.
      if (behindWalk(mx, my, Math.max(p.long * Math.cos(p.tip), p.wide) / 2)) { taken++; expect(p.gone, `plate at ${mx.toFixed(0)},${my.toFixed(0)}`).toBeLessThanOrEqual(CUE.GONE) }
      else if (p.gone !== undefined) expect(behindWalk(mx, my, 80)).toBe(true)
    }
    expect(seen).toBeGreaterThanOrEqual(60)
    expect(taken).toBeGreaterThanOrEqual(3)
    expect(BREAKS[BREAKS.length - 1]!).toBeLessThan(CUE.GONE)
    // The rule looks north of the line only: a place as far south of it is free.
    const mid = { x: (w.from.x + w.to.x) / 2, y: (w.from.y + w.to.y) / 2 }
    expect(behindWalk(mid.x, mid.y - 100, 0)).toBe(true)
    expect(behindWalk(mid.x, mid.y + 100, 0)).toBe(false)

    // (The Builder, 5:51 PM MT: nothing lies on the words "Click to submit" either.) The words' box as the page's layout has it lies inside the box the wreck keeps.
    const said = makeLayout().defeated
    expect(said.x).toBeGreaterThanOrEqual(WORDS.x - WORDS.half[0])
    expect(said.x + said.w).toBeLessThanOrEqual(WORDS.x + WORDS.half[0])
    expect(said.y).toBeGreaterThanOrEqual(WORDS.y - WORDS.half[1])
    // The tails of the p and the b's foot: a third of the cap under the line.
    expect(said.y + said.h * 1.33).toBeLessThanOrEqual(WORDS.y + WORDS.half[1])
    // The five kept places of the words, held here on their own (tests/c8-wounds.test.ts leaves them out of the arrow's rests): five, each in the list every rule of the arrow's rests reads,
    // each with the words' own gap, from before the fire to the press, and together they cover the whole box of the words with 10 px to spare.
    expect(wordPlaces().length).toBe(5)
    expect(WORDS.gap).toBeGreaterThanOrEqual(34)
    for (const q of wordPlaces()) {
      expect(q.gap).toBe(WORDS.gap)
      expect(arrowHalts().some((a) => a.x === q.x && a.y === q.y && a.gap === q.gap && a.from <= CUE.ARMS && a.to >= CUE.PRESS)).toBe(true)
      expect(nearArrow(q.x, q.y, CUE.FORMED), 'kept for a thing born at any frame of the film').toBe(true)
    }
    for (let x = said.x; x <= said.x + said.w; x += 4) for (const y of [said.y, said.y + said.h * 1.33]) expect(wordPlaces().some((q) => Math.hypot(x - q.x, y - q.y) <= q.gap - 10), `the words at ${x.toFixed(0)},${y.toFixed(0)}`).toBe(true)
    // No lifted plate of a crater, of the slam or of the cut's lips reaches onto that box.
    const foot = HOLES.findIndex((o) => o.kind === 'slam')
    const lifted = [...furrowPlates(), ...HOLES.flatMap((o, n) => wedgesOf(o, n)), ...(foot >= 0 ? slamPlates(foot) : [])]
    expect(lifted.length).toBeGreaterThan(200)
    for (const p of lifted) {
      const lies = p.long * Math.cos(p.tip)
      const mx = p.x - Math.cos(p.out) * lies / 2 + PAGE.w / 2, my = PAGE.h / 2 - (p.y - Math.sin(p.out) * lies / 2)
      expect(offWords(mx, my) - Math.max(lies, p.wide) / 2, `plate at ${mx.toFixed(0)},${my.toFixed(0)}`).toBeGreaterThan(0)
    }
    // Nothing thrown that stays comes to rest on it: the pieces of every crater and of the slam, and all the cut throws.
    const thrown = [...furrowBow(), ...furrowWake(), ...furrowChunks(), ...furrowStream(), ...furrowGrit(), ...furrowBurstLumps(), ...furrowSlag(), ...furrowCrumbs(), ...furrowGlass(), ...HOLES.flatMap((o, n) => rubbleOf(o, n)), ...(foot >= 0 ? slamRubble(foot) : [])]
    // (How many there are to try: over 1500 before the Builder's ruling of 12:47 AM MT, far fewer loose pieces; over 1200 since.)
    expect(thrown.length).toBeGreaterThan(1200)
    for (const l of thrown) {
      if ((l.gone ?? Infinity) <= CUE.DOWN) continue
      const q = page(l)
      expect(offWords(q.x, q.y) - l.size / 2, `piece at ${q.x.toFixed(0)},${q.y.toFixed(0)} size ${l.size.toFixed(0)}`).toBeGreaterThan(0)
    }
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
    const shares = line.map((s, i) => (s.open === 1 ? lipAt(i, 1) : -1)).filter((u) => u >= 0)
    expect(shares.length).toBeGreaterThan(30)
    for (const u of shares) { expect(u).toBeGreaterThan(1 - FURROW.wob * 1.5); expect(u).toBeLessThan(1 + FURROW.wob * 1.5) }
    expect(Math.max(...shares) - Math.min(...shares)).toBeGreaterThan(FURROW.wob)
  })

  it('keeps the button\'s ground: what would rest on it is gone from the boss\'s fall', () => {
    const b = { x: KEEP.button.x - PAGE.w / 2, y: PAGE.h / 2 - KEEP.button.y }
    expect(clearedAt(b.x, b.y, 10)).toBe(CUE.FALL)
    expect(clearedAt(b.x + KEEP.clear + 5, b.y, 10)).toBe(CUE.FALL)
    expect(clearedAt(b.x, b.y + KEEP.clear + 60, 10)).toBe(Infinity)
    // None of the furrow's own pieces rests there.
    for (const l of [...furrowBow(), ...furrowWake(), ...furrowChunks(), ...furrowBurstLumps(), ...furrowSlag(), ...furrowGlass()]) expect(clearedAt(l.x, l.y, l.size / 2)).toBe(Infinity)
  })

  it('stays after the beam: smoke, slag and glass along it, and nothing at rest where the arrow stands, walks or rests', () => {
    expect(furrowPuffs().filter((p) => p.puff.smoke && p.puff.born > beamEnd()).length).toBeGreaterThanOrEqual(5)
    expect(furrowSlag().length).toBeGreaterThanOrEqual(6)
    expect(furrowGlass().length).toBeGreaterThanOrEqual(3)
    const f = finishPlace()
    const rest = [...furrowBow(), ...furrowWake(), ...furrowChunks(), ...furrowBurstLumps(), ...furrowSlag(), ...furrowGlass()]
    for (const l of rest) {
      const p = page(l)
      expect(Math.hypot(p.x - f.x, p.y - f.y)).toBeGreaterThan(FINISH.reach)
      expect(nearArrow(p.x, p.y, l.born, l.size / 2)).toBe(false)
      expect(furrowFree(p.x, p.y, l.born, l.size / 2)).toBe(true)
      expect(l.slab).toBeGreaterThanOrEqual(0)
    }
    // A plate near the finish place stands no higher than the finish allows.
    // (Measured at the plate's own body: from its hinge back to its raised edge.)
    for (const w of furrowPlates()) { const p = page(w); expect(Math.hypot(p.x - f.x, p.y - f.y)).toBeGreaterThan(FINISH.reach); const lie = w.long * Math.cos(w.tip), m = page({ x: w.x - Math.cos(w.out) * lie / 2, y: w.y - Math.sin(w.out) * lie / 2 }); if (Math.hypot(m.x - f.x, m.y - f.y) <= FINISH.reach + Math.max(lie, w.wide) / 2) expect(w.long * Math.sin(w.tip)).toBeLessThanOrEqual(FINISH.high) }
  })

  it('is deep in front of the hands, where the film looks, and keeps the low lens\'s sight of the arrow free', () => {
    // (The Builder, 12:38 PM MT: the deep cut from the arrow's stand to the round's edge; nothing standing or flying within 70 px of the ground line from the lens to the arrow.)
    const near = furrowNear()
    expect(near.length).toBeGreaterThanOrEqual(6)
    const deepest = Math.max(...near.map((s) => s.deep * s.k))
    // (The Builder, 3:08 PM MT: shallow there now, 12 px or less; the pin of the depth on his walk stands in the first test.)
    expect(deepest).toBeGreaterThan(6)
    expect(deepest).toBeLessThanOrEqual(12)
    expect(near[near.length - 1]!.k).toBeLessThan(0.03)
    // The bed's depth by name, for the arrow's walk: deepest on the cut's middle line, nothing beside the cut or in the button's round.
    const top = near.find((s) => s.deep * s.k === deepest)!
    expect(furrowDepthAt(top.x + PAGE.w / 2, PAGE.h / 2 - top.y).deep).toBeCloseTo(deepest, 3)
    expect(furrowDepthAt(top.x + top.nx * top.half * 2 + PAGE.w / 2, PAGE.h / 2 - (top.y + top.ny * top.half * 2)).deep).toBe(0)
    expect(furrowDepthAt(KEEP.button.x, KEEP.button.y).deep).toBe(0)
    expect(furrowDepthAt(top.x + PAGE.w / 2, PAGE.h / 2 - top.y).from).toBe(top.born)
    const sights = finishSights(), f = finishPlace()
    expect(sights.length).toBeGreaterThan(40)
    expect(LOW_LENS.wide).toBe(70)
    const seen = (px: number, py: number, from: number, to: number): boolean => sights.some((l) => {
      if (l.f < from || l.f > to) return false
      const vx = f.x - l.ex, vy = f.y - l.ey, t = Math.max(0, Math.min(1, ((px - l.ex) * vx + (py - l.ey) * vy) / (vx * vx + vy * vy)))
      return Math.hypot(px - l.ex - vx * t, py - l.ey - vy * t) < LOW_LENS.wide
    })
    const flown = [...furrowBow(), ...furrowWake(), ...furrowChunks(), ...furrowBurstLumps(), ...furrowStream()]
    for (const l of flown) {
      const land = l.born + Math.ceil(l.air * 60)
      for (let k = 0; k <= 1.0001; k += 0.05) expect(seen(l.x0 + (l.x - l.x0) * k + PAGE.w / 2, PAGE.h / 2 - (l.y0 + (l.y - l.y0) * k), l.born, land), `piece born ${l.born} in flight`).toBe(false)
      // (A slab of the stream never rests: the beam takes it.)
      if (l.gone === undefined && l.size * Math.max(l.flat, 0.5) > FINISH.high) expect(seen(l.x + PAGE.w / 2, PAGE.h / 2 - l.y, land, Infinity), `piece born ${l.born} at rest`).toBe(false)
    }
    // (The Builder, 1:28 PM MT: a fixed rim slab may hide the lower part of the beam and nothing of the arrow.) A plate that stands in a line of sight stays under that line to the arrow's feet.
    for (const w of furrowPlates()) if (w.long * Math.sin(w.tip) > FINISH.high) {
      const lie = w.long * Math.cos(w.tip), m = page({ x: w.x - Math.cos(w.out) * lie / 2, y: w.y - Math.sin(w.out) * lie / 2 })
      for (const l of sights) {
        if (l.f < w.from!) continue
        const vx = f.x - l.ex, vy = f.y - l.ey, t = Math.max(0, Math.min(1, ((m.x - l.ex) * vx + (m.y - l.ey) * vy) / (vx * vx + vy * vy)))
        if (Math.hypot(m.x - l.ex - vx * t, m.y - l.ey - vy * t) < LOW_LENS.wide) expect(w.long * Math.sin(w.tip), `plate at ${m.x.toFixed(0)},${m.y.toFixed(0)} against the lens of ${l.f}`).toBeLessThan(l.ez * (1 - t))
      }
    }
    // The rim in front of the hands: slabs on both lips, up to 60 px high, from the frame the head passes; none within 70 px of the button's outline; a flat gap of 120 px round the walk's line.
    const rim = furrowPlates().filter((w) => { const p = page(w); return p.x < KEEP.button.x - KEEP.clear })
    // (On the south lip, side -1, the level line of the walk runs close by: until the walk is measured the gap is kept round three lines and fewer slabs fit there.)
    for (const side of [-1, 1]) expect(rim.filter((w) => Math.sign((w.x - near[3]!.x) * near[3]!.nx + (w.y - near[3]!.y) * near[3]!.ny) === side).length, `lip ${side}`).toBeGreaterThanOrEqual(side < 0 ? 2 : 3)
    for (const w of rim) {
      const lie = w.long * Math.cos(w.tip), m = page({ x: w.x - Math.cos(w.out) * lie / 2, y: w.y - Math.sin(w.out) * lie / 2 }), half = Math.max(lie, w.wide) / 2
      expect(w.long * Math.sin(w.tip)).toBeLessThanOrEqual(60 + 1e-6)
      expect(w.from!).toBeGreaterThanOrEqual(CUE.FIRE)
      expect(offButton(m.x, m.y) - half).toBeGreaterThanOrEqual(70)
      // The arena helper's rule for the lips: the height, the button's outline, the flat gap round the walk.
      // (The step of the cut the slab stands at: the nearest.)
      const passes = [...near].sort((a, b) => Math.hypot(a.x - w.x, a.y - w.y) - Math.hypot(b.x - w.x, b.y - w.y))[0]!.born
      expect(lipMayStand({ x: m.x, y: m.y, half, high: w.long * Math.sin(w.tip), born: w.from! }, passes), `rim slab at ${m.x.toFixed(0)},${m.y.toFixed(0)}`).toBe(true)
    }
    // The ground in front of the hands is thrown while the beam burns: pieces from that stretch at the start and later.
    const last = near[near.length - 1]!
    const from = flown.filter((l) => (l.x0 - near[0]!.x) * near[0]!.tx + (l.y0 - near[0]!.y) * near[0]!.ty < last.d - near[0]!.d + 20)
    expect(from.filter((l) => l.born <= CUE.FIRE + FURROW.bow.frames).length).toBeGreaterThanOrEqual(10)
    expect(from.filter((l) => l.born > CUE.FIRE + 30).length).toBeGreaterThanOrEqual(20)
  })

  it('goes on tearing behind the head for as long as the beam burns: the bed deepens and slabs lift from the lips and stream along the beam into it (the Builder, 1:17 PM MT)', () => {
    const end = beamEnd(), stream = furrowStream(), grit = furrowGrit(), near = furrowNear(), far = furrowFar()
    // The bed: a share of its depth as the head passes, all of it as the beam goes out, never shallower from one frame to the next.
    expect(FURROW.first).toBeGreaterThan(0.2)
    expect(FURROW.first).toBeLessThan(0.6)
    const top = [...near].sort((a, b) => b.k - a.k)[0]!
    const at = (f: number): number => furrowDepthAt(top.x + PAGE.w / 2, PAGE.h / 2 - top.y, f).deep
    expect(at(top.born - 1)).toBe(0)
    expect(at(top.born)).toBeCloseTo(top.deep * top.k * FURROW.first, 3)
    expect(at(end)).toBeCloseTo(top.deep * top.k, 3)
    for (let f = top.born; f < end; f++) expect(at(f + 1)).toBeGreaterThanOrEqual(at(f))
    // The stream: slabs in the air at every frame of the beam, from both stretches; each is taken inside the beam while it burns and none comes to rest.
    // (Over 150 before the Builder's ruling of 12:47 AM MT, far fewer loose pieces: two every three frames since, and still some in the air at every frame, as the lines below hold.)
    expect(stream.length).toBeGreaterThan(80)
    for (const l of stream) {
      expect(l.gone).toBe(l.born + Math.ceil(l.air * 60))
      expect(l.gone!).toBeLessThanOrEqual(end)
      expect(l.born).toBeGreaterThanOrEqual(CUE.FIRE)
      // It lifts from a lip the head has passed and ends inside the beam's width, farther along it.
      const s = [...near, ...far].reduce((a, b) => (Math.hypot(b.x - l.x0, b.y - l.y0) < Math.hypot(a.x - l.x0, a.y - l.y0) ? b : a))
      expect(s.born).toBeLessThanOrEqual(l.born)
      expect(Math.abs((l.x0 - s.x) * s.nx + (l.y0 - s.y) * s.ny)).toBeGreaterThan(s.half * 0.8)
      expect(Math.abs((l.x - s.x) * s.nx + (l.y - s.y) * s.ny)).toBeLessThan(s.half * 0.6)
      expect((l.x - l.x0) * s.tx + (l.y - l.y0) * s.ty).toBeGreaterThanOrEqual(-1e-6)
      // Inside the beam's body, not over it.
      expect(l.high).toBeLessThanOrEqual(finishBeamAt(CUE.FIRE + 12)!.axis + finishBeamAt(CUE.FIRE + 12)!.radius)
      // Never over the button's round.
      for (let k = 0; k <= 1.0001; k += 0.05) expect(Math.hypot(l.x0 + (l.x - l.x0) * k + PAGE.w / 2 - KEEP.button.x, PAGE.h / 2 - (l.y0 + (l.y - l.y0) * k) - KEEP.button.y)).toBeGreaterThanOrEqual(KEEP.clear)
    }
    for (let f = CUE.FIRE + FURROW.bow.frames; f <= end - 60; f++) {
      const up = stream.filter((l) => l.born <= f && f < l.gone!)
      expect(up.length, `frame ${f}`).toBeGreaterThanOrEqual(f < CUE.FIRE + 40 ? 3 : 8)
      // In front of the hands too, where the film's low lens looks.
      // (Re-seated 2:58 PM MT on the wedge: from 9931 to 9943 the lens swings round and looks along the cut, and by the Builder's word of 12:38 PM MT no slab may fly within 70 px of its line to the arrow; there the ground in the air in front of the hands is the spray, MEASURED 7 small pieces at the fewest, and no slab. Slab or spray, at every frame.)
      if (f >= CUE.FIRE + 30) expect(up.filter((l) => l.x0 + PAGE.w / 2 < KEEP.button.x - KEEP.clear).length + grit.filter((l) => l.born <= f && f < l.gone!).length, `frame ${f}, in front of the hands`).toBeGreaterThanOrEqual(5)
      if (f >= CUE.FIRE + 30 && (f < 9925 || f > 9955)) expect(up.filter((l) => l.x0 + PAGE.w / 2 < KEEP.button.x - KEEP.clear).length, `frame ${f}, slabs in front of the hands`).toBeGreaterThanOrEqual(1)
    }
  })
  it('throws a spray of small pieces from the cut in front of the hands while the beam burns, forward and outward along the beam, none of it at rest, none while a lens stands behind the arrow (the Builder, 2:09 and 2:56 PM MT; limit c of 1:28 PM MT)', () => {
    const grit = furrowGrit(), end = beamEnd(), near = furrowNear()
    expect(grit.length).toBeGreaterThanOrEqual(300)
    // The view from behind, 9838 to 9870: a lens stands behind the arrow there, and not from 9868 on at the lens north of the cut.
    expect(lensBehind(9850)).toBe(true)
    expect(lensBehind(9880)).toBe(false)
    const s0 = near[0]!
    for (const l of grit) {
      expect(l.size).toBeLessThanOrEqual(FURROW.grit.size[1])
      expect(l.gone).toBeDefined()
      expect(l.gone!).toBeLessThanOrEqual(end)
      for (let q = l.born; q <= l.gone!; q += 3) expect(lensBehind(q), `piece born ${l.born} at ${q}`).toBe(false)
      // Forward along the beam and outward from the cut.
      expect((l.x - l.x0) * s0.tx + (l.y - l.y0) * s0.ty).toBeGreaterThanOrEqual(-1e-6)
      expect(Math.abs((l.x - s0.x) * s0.nx + (l.y - s0.y) * s0.ny)).toBeGreaterThan(Math.abs((l.x0 - s0.x) * s0.nx + (l.y0 - s0.y) * s0.ny))
      // Never over the button's round, nor by the place he stands.
      for (let k = 0; k <= 1.0001; k += 0.25) { const px = l.x0 + (l.x - l.x0) * k + PAGE.w / 2, py = PAGE.h / 2 - (l.y0 + (l.y - l.y0) * k); expect(Math.hypot(px - KEEP.button.x, py - KEEP.button.y)).toBeGreaterThanOrEqual(KEEP.clear) }
    }
  })

  it('tears large slabs of the floor up along both lips outside the beam\'s light: mixed sizes and tilts, tipping with the head and at the last three breaks, staying, and inside every limit of the button, the walk, the words, the barrel and the arrow\'s sight', () => {
    // (The Builder, 8:09 PM MT: yes to lip slabs hinged outside the light of the beam; sizes mixed 90 to 180 px, uneven gaps and tilts, no even row; the tipping travels with the head; a further stretch is torn up
    // at each of the last three breaks; 91 px or more from the outline of the button, nothing on the walk or the words, the near lip no higher than the lower third of the beam from the low side lens.)
    // (The Builder, 2:55 AM MT, point 4: the lower bank's slabs cut by about half, none larger than about 60 px across; the sizes 90 to 180 px hold for the upper bank.)
    const L = FURROW.lift, lifts = furrowLifts()
    expect(lifts.length).toBeGreaterThanOrEqual(12)
    expect(L.wide[0]).toBeGreaterThanOrEqual(90)
    expect(L.wide[1]).toBeLessThanOrEqual(180)
    expect(L.button).toBeGreaterThanOrEqual(91)
    expect(L.words).toBeGreaterThanOrEqual(20)
    // The lower third of the beam: its light stands twice its half width over the floor at most.
    const beam = finishBeamAt(CUE.FIRE + 12)!
    expect(L.nearHigh).toBeLessThanOrEqual((2 * beam.radius) / 3)
    // The barrel's lying box, as the Builder gave it.
    expect(L.barrel).toEqual({ x: 1260, y: 400, yaw: -0.35, long: 220, half: 30 })
    const all = [...furrow(), ...furrowUnder()], far = furrowFar()
    const buttonD = (furrowUnder()[0]!.d + furrowUnder()[furrowUnder().length - 1]!.d) / 2
    const lastThree = BREAKS.slice(-3)
    const atBreak = [0, 0, 0]
    let north = 0, south = 0, withHead = 0
    const wides: number[] = [], tips: number[] = [], turns: number[] = []
    for (const w of lifts) {
      expect(w.lip).toBe(true)
      wides.push(w.wide); tips.push(w.tip)
      const c = Math.cos(w.out), sn = Math.sin(w.out), flat = w.long * Math.cos(w.tip), high = w.long * Math.sin(w.tip)
      // The step of the channel next to its raised edge, and how far from the beam's line that edge lies: outside the light.
      // (Each is turned a little about its own middle: the raised edge is measured at its middle and at both its corners, as turned.)
      const c2 = Math.cos(w.out + w.turn), s2 = Math.sin(w.out + w.turn), cx = w.x - c * flat / 2, cy = w.y - sn * flat / 2
      const ex = w.x - c * flat, ey = w.y - sn * flat
      let near = all[0]!
      for (const s of all) if (Math.hypot(s.x - ex, s.y - ey) < Math.hypot(near.x - ex, near.y - ey)) near = s
      const off = (ex - near.x) * near.nx + (ey - near.y) * near.ny
      for (const v of [-0.5, 0, 0.5]) {
        const qx = cx - c2 * flat / 2 - s2 * w.wide * v, qy = cy - s2 * flat / 2 + c2 * w.wide * v
        let by = all[0]!
        for (const s of all) if (Math.hypot(s.x - qx, s.y - qy) < Math.hypot(by.x - qx, by.y - qy)) by = s
        expect(Math.abs((qx - by.x) * by.nx + (qy - by.y) * by.ny), `slab ${w.seed}: its raised edge at ${v} from the beam's line`).toBeGreaterThanOrEqual(Math.max(beam.radius, beam.half) + 12)
      }
      turns.push(w.turn)
      if (off * near.ny > 0) {
        north++
        expect(high, `slab ${w.seed} on the lip toward the low lens`).toBeLessThanOrEqual(L.nearHigh + 1e-6)
        expect(w.wide).toBeGreaterThanOrEqual(L.wide[0])
        expect(w.wide).toBeLessThanOrEqual(L.wide[1])
      } else {
        // (The Builder, 2:55 AM MT, point 4: on the lower bank the lip slabs cut by about half and none larger than about 60 px across.)
        south++
        expect(w.wide, `slab ${w.seed} on the lower bank`).toBeLessThanOrEqual(60)
        expect(w.long, `slab ${w.seed} on the lower bank`).toBeLessThanOrEqual(60)
      }
      // When it tips: with the head, or at one of the last three breaks.
      expect(w.from!).toBeGreaterThanOrEqual(CUE.FIRE)
      const k = lastThree.findIndex((b) => w.from! >= b && w.from! <= b + L.outer.late)
      if (k >= 0) atBreak[k]!++
      else { withHead++; expect(Math.abs(w.from! - near.born), `slab ${w.seed} tips as the head passes`).toBeLessThanOrEqual(L.late + 2); expect(near.d).toBeGreaterThanOrEqual(buttonD - L.hands - L.wide[1] / 2) }
      // Its footprint on the page, as turned: nine places from the raised edge to the hinge.
      const mx = w.x - c * flat / 2 + PAGE.w / 2, my = PAGE.h / 2 - (w.y - sn * flat / 2), half = Math.hypot(flat, w.wide) / 2
      for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) {
        const px = cx + c2 * flat * u - s2 * w.wide * v + PAGE.w / 2, py = PAGE.h / 2 - (cy + s2 * flat * u + c2 * w.wide * v)
        const where = `slab ${w.seed} at ${px.toFixed(0)},${py.toFixed(0)}`
        expect(px, where).toBeGreaterThan(0); expect(px, where).toBeLessThan(PAGE.w)
        expect(py, where).toBeGreaterThan(0); expect(py, where).toBeLessThan(PAGE.h)
        expect(offButton(px, py), where).toBeGreaterThanOrEqual(91)
        expect(offWalk(px, py), where).toBeGreaterThanOrEqual(LIP.walk / 2)
        expect(offWords(px, py), where).toBeGreaterThanOrEqual(20)
        expect(byFinish(px, py), where).toBe(false)
        // Under every line of sight from the finish's low lens to the arrow's feet.
        expect(high, where).toBeLessThanOrEqual(finishSightOver(px, py, 0, w.from!))
        // Not under the barrel.
        const t = Math.max(-220, Math.min(220, (px - 1260) * Math.cos(-0.35) + (py - 400) * Math.sin(-0.35)))
        expect(Math.hypot(px - 1260 - Math.cos(-0.35) * t, py - 400 - Math.sin(-0.35) * t), where).toBeGreaterThanOrEqual(30)
      }
      // Inside the button's kept ground no higher than the arena helper's lip.
      if (nearKeep(mx, my).d < KEEP.clear + half) expect(high, `slab ${w.seed} in the kept ground`).toBeLessThanOrEqual(LIP.high)
      // It stays; only north of the arrow's walk it is taken by the beam's last burst, having stood a while.
      if (behindWalk(mx, my, half)) { expect(w.gone, `slab ${w.seed} behind the walk`).toBeLessThanOrEqual(CUE.GONE); expect(w.gone! - w.from!).toBeGreaterThanOrEqual(L.shown) }
      else expect(w.gone).toBeUndefined()
    }
    expect(north).toBeGreaterThanOrEqual(3)
    // (The lower bank had twelve before that ruling.)
    expect(south).toBeGreaterThanOrEqual(4)
    expect(south).toBeLessThanOrEqual(7)
    expect(withHead).toBeGreaterThanOrEqual(3)
    for (const n of atBreak) expect(n).toBeGreaterThanOrEqual(2)
    // Mixed, not an even row: the sizes and the tilts spread.
    expect(Math.max(...wides) - Math.min(...wides)).toBeGreaterThanOrEqual(50)
    expect(Math.max(...tips) - Math.min(...tips)).toBeGreaterThanOrEqual(0.2)
    // and they do not stand square to the cut: turned either way, by a quarter of a radian between the most turned.
    expect(Math.max(...turns) - Math.min(...turns)).toBeGreaterThanOrEqual(0.25)
    expect(Math.min(...turns)).toBeLessThan(0)
    expect(Math.max(...turns)).toBeGreaterThan(0)
    expect(far.length).toBeGreaterThan(0)
  })

  it('lays rubble at the feet of the torn-up slabs: three sizes, the large few, under the raised edge and at the ends, off the cut, the button, the walk, the words, the barrel and the arrow', () => {
    // (The Builder, 8:09 PM MT: large tilted lip slabs with rubble at their feet.)
    const lifts = furrowLifts(), rubble = furrowLiftRubble(), R = FURROW.lift.rubble, L = FURROW.lift
    expect(rubble.length).toBeGreaterThanOrEqual(lifts.length * 3)
    expect(rubble.length).toBeLessThanOrEqual(lifts.length * R.each[1])
    const sizes = rubble.map((l) => l.size)
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(R.size[0])
    expect(Math.max(...sizes)).toBeLessThanOrEqual(R.size[1])
    // Three sizes, not a cloud of splinters: small, middle and large all there, the large the fewest.
    const third = (R.size[1] - R.size[0]) / 3
    const small = sizes.filter((v) => v < R.size[0] + third).length, large = sizes.filter((v) => v >= R.size[1] - third).length, middle = sizes.length - small - large
    expect(large).toBeGreaterThanOrEqual(3)
    expect(middle).toBeGreaterThanOrEqual(large)
    expect(small).toBeGreaterThanOrEqual(middle)
    let fed = 0
    for (const w of lifts) {
      const flat = w.long * Math.cos(w.tip), near = rubble.filter((l) => Math.hypot(l.x - (w.x - Math.cos(w.out) * flat / 2), l.y - (w.y - Math.sin(w.out) * flat / 2)) < Math.hypot(flat, w.wide) / 2 + R.out[1] + R.beside[1] + R.size[1])
      if (near.length >= 2) fed++
    }
    // Nearly every slab has its own (a few stand where nothing else may lie).
    expect(fed).toBeGreaterThanOrEqual(Math.ceil(lifts.length * 0.75))
    for (const l of rubble) {
      const px = l.x + PAGE.w / 2, py = PAGE.h / 2 - l.y, half = l.size / 2, tag = `rubble at ${Math.round(px)}, ${Math.round(py)}`
      // Each belongs to a slab: it falls after that slab starts to tip and lies beside it.
      const own = lifts.filter((w) => Math.hypot(l.x0 - w.x, l.y0 - w.y) < w.long && l.born > (w.from ?? 0))
      expect(own.length, tag).toBeGreaterThan(0)
      expect(onCut(l.x, l.y, half), tag).toBe(false)
      expect(offButton(px, py), tag).toBeGreaterThanOrEqual(L.button + half)
      expect(offWalk(px, py), tag).toBeGreaterThanOrEqual(LIP.walk / 2 + half)
      expect(offWords(px, py), tag).toBeGreaterThanOrEqual(L.words + half)
      expect(offBarrel(px, py), tag).toBeGreaterThanOrEqual(half)
      expect(nearArrow(px, py, l.born, half), tag).toBe(false)
      expect(byFinish(px, py, half), tag).toBe(false)
      // (The Builder, 5:41 PM MT: nothing lies across the walking arrow.)
      if (behindWalk(px, py, half)) expect(l.gone ?? Infinity, tag).toBeLessThanOrEqual(BREAKS[BREAKS.length - 1]! + 6)
      // It goes when its slab goes.
      for (const w of own) if (w.gone !== undefined && own.length === 1) expect(l.gone, tag).toBe(w.gone)
    }
  })

  it('covers neither the arrow nor the ball of light in his hands while a lens stands behind him (9838 to 9870): no piece, plate, slab or smoke of the cut flies or stands between that lens and them', () => {
    // (The Builder, 1:28 PM MT, limit c: in the view from behind at 9838 to 9870 nothing of yours covers the hands, the ball of light or the arrow.)
    // The film's low lenses over the Builder's frames, 9838 to 9870. In this film the lens stands behind him until 9862 (on the hands' side of the beam's root); from 9865 it stands north of the cut and looks across it.
    const place = finishPlace(), beam = finishBeamAt(CUE.FIRE + 12)!
    const behind = (l: { ex: number; ey: number }): boolean => (l.ex - beam.x) * Math.cos(beam.aim) + (l.ey - beam.y) * Math.sin(beam.aim) < 0
    const sights = finishSights().filter((l) => l.f >= CUE.FIRE && l.f <= 9870)
    expect(sights.length).toBeGreaterThanOrEqual(10)
    expect(sights[0]!.f).toBeLessThanOrEqual(CUE.FIRE + LOW_LENS.every)
    expect(sights.filter(behind).length).toBeGreaterThanOrEqual(8)
    expect(sights.filter((l) => !behind(l)).length).toBeGreaterThanOrEqual(1)
    // Is a thing of this half size at this place of the page between the lens of that frame and the arrow, or between it and the ball of light at the beam's root?
    // The arrow: anywhere along the sight to where he stands, and round that place. The ball of light: nearer to the lens than its middle and outside the light itself
    // (the beam's light is `beam.half` wide each side of its root; a piece inside it is in the light, not over it, and one beyond it lies behind it).
    const between = (l: { ex: number; ey: number }, px: number, py: number, half: number): boolean => {
      const side = (to: { x: number; y: number }, past: boolean): boolean => {
        const vx = to.x - l.ex, vy = to.y - l.ey
        const along = ((px - l.ex) * vx + (py - l.ey) * vy) / Math.max(1e-6, vx * vx + vy * vy)
        if (!past && along >= 1) return false
        const t = Math.max(0, Math.min(1, along))
        return Math.hypot(px - l.ex - vx * t, py - l.ey - vy * t) < LOW_LENS.wide + half
      }
      return side(place, true) || (side(beam, false) && Math.hypot(px - beam.x, py - beam.y) > beam.half)
    }
    const lumps = [...furrowBow(), ...furrowWake(), ...furrowChunks(), ...furrowStream(), ...furrowGrit(), ...furrowBurstLumps(), ...furrowSlag(), ...furrowCrumbs(), ...furrowLiftRubble()]
    expect(lumps.length).toBeGreaterThan(500)
    let seen = 0, low = 0
    for (const l of sights) {
      for (const p of lumps) {
        if (p.born > l.f || (p.gone ?? Infinity) <= l.f) continue
        seen++
        const land = p.born + Math.ceil(p.air * 60), k = Math.min(1, (l.f - p.born) / Math.max(1, land - p.born))
        const px = p.x0 + (p.x - p.x0) * k + PAGE.w / 2, py = PAGE.h / 2 - (p.y0 + (p.y - p.y0) * k)
        // (In the air it counts whatever its size; at rest only if it stands higher than the finish's low things may.)
        if (k >= 1 && p.size * Math.max(p.flat, 0.5) <= FINISH.high) continue
        expect(between(l, px, py, p.size / 2), `piece born ${p.born} at frame ${l.f}, page ${Math.round(px)}, ${Math.round(py)}`).toBe(false)
      }
      for (const w of [...furrowPlates(), ...furrowLifts()]) {
        const from = w.from ?? Infinity
        if (from > l.f || (w.gone ?? Infinity) <= l.f) continue
        seen++
        const flat = w.long * Math.cos(w.tip), high = w.long * Math.sin(w.tip) + w.thick
        if (high <= FINISH.high) continue
        const mx = w.x - Math.cos(w.out) * flat / 2 + PAGE.w / 2, my = PAGE.h / 2 - (w.y - Math.sin(w.out) * flat / 2)
        const tag = `slab ${w.seed} at frame ${l.f}, page ${Math.round(mx)}, ${Math.round(my)}`
        if (behind(l)) { expect(between(l, mx, my, Math.hypot(flat, w.wide) / 2), tag).toBe(false); continue }
        // From the lens north of the cut the slabs of the near lip stand in front of the light: each wholly under the line of sight from that lens to the floor under the ball's middle (and, by the test of the rim, under every sight to the arrow's feet).
        if (!between(l, mx, my, Math.hypot(flat, w.wide) / 2)) continue
        const vx = beam.x - l.ex, vy = beam.y - l.ey, len = Math.hypot(vx, vy)
        const before = len - ((mx - l.ex) * vx + (my - l.ey) * vy) / len - flat / 2
        low++
        expect(high, tag).toBeLessThanOrEqual(l.ez * before / len)
      }
      for (const { puff } of furrowPuffs()) {
        if (puff.born > l.f) continue
        seen++
        expect(between(l, puff.x + PAGE.w / 2, PAGE.h / 2 - puff.y, puff.size / 2), `smoke born ${puff.born} at frame ${l.f}`).toBe(false)
      }
    }
    // (The test looks at something: things of the cut are there in those frames.)
    expect(seen).toBeGreaterThan(50)
    expect(low).toBeGreaterThan(0)
  })

  it('keeps every thrown piece, plate and slab of the cut off the box the boss\'s barrel lies in at the end (the Builder: about 220 px each way along yaw -0.35 from (1260, 400), 30 px each side)', () => {
    expect(FURROW.lift.barrel).toEqual({ x: 1260, y: 400, yaw: -0.35, long: 220, half: 30 })
    // (The barrel as the film shows it at 10250, page px: its two ends lie in the box, a place 100 px to its side does not.)
    expect(offBarrel(1053, 475)).toBeLessThan(0)
    expect(offBarrel(1467, 325)).toBeLessThan(0)
    expect(offBarrel(1260, 500)).toBeGreaterThan(60)
    // Thrown pieces where they come to rest: the whole of each outside the box.
    const lists = { bow: furrowBow(), wake: furrowWake(), chunks: furrowChunks(), bursts: furrowBurstLumps(), slag: furrowSlag(), rubble: furrowLiftRubble() }
    let rest = 0, plates = 0
    for (const [name, lumps] of Object.entries(lists)) for (const p of lumps) {
      if (p.gone !== undefined) continue
      rest++
      if (p.plate) plates++
      const px = p.x + PAGE.w / 2, py = PAGE.h / 2 - p.y
      expect(offBarrel(px, py), `${name}: piece of ${p.size.toFixed(0)} px at ${px.toFixed(0)},${py.toFixed(0)}`).toBeGreaterThanOrEqual(p.size / 2)
    }
    // (How many there are to try: over 300 at rest and over 150 plates before the Builder's ruling of 12:47 AM MT, far fewer loose pieces; over 250 and over 90 since.)
    expect(rest).toBeGreaterThan(250)
    expect(plates).toBeGreaterThan(90)
    // The plates of the lips and the torn-up slabs: nine places of each footprint, as turned, outside the box.
    let slabs = 0
    for (const w of [...furrowPlates(), ...furrowLifts()]) {
      if (w.gone !== undefined) continue
      slabs++
      const c = Math.cos(w.out), sn = Math.sin(w.out), flat = w.long * Math.cos(w.tip)
      const c2 = Math.cos(w.out + w.turn), s2 = Math.sin(w.out + w.turn), cx = w.x - c * flat / 2, cy = w.y - sn * flat / 2
      for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0, 0.5]) {
        const px = cx + c2 * flat * u - s2 * w.wide * v + PAGE.w / 2, py = PAGE.h / 2 - (cy + s2 * flat * u + c2 * w.wide * v)
        expect(offBarrel(px, py), `slab ${w.seed} at ${px.toFixed(0)},${py.toFixed(0)}`).toBeGreaterThanOrEqual(0)
      }
    }
    expect(slabs).toBeGreaterThan(80)
  })
})
