// The floor the slam breaks round the arrow (slamFront, slamNear, the dry cracks): low, and none of it where he lands and lies or on the line from a lens to him.
// (The Builder, 10:30 PM MT, December 1: "No plate comes or goes at a cut: the plan holds from the slam's landing through the lie and on, the same in every shot that shows that
// floor; what you take out is never thrown up at all." The Builder, 11:51 PM MT: the dark slabs near the slam's lens hide the arrow's throw; "bare floor where he lands and lies
// (8250 to 8682)"; 12:49 AM MT, December 2: "Keep a clear patch under him and one body length round him free of plates, piles and dark wedges; cracks may run up to it". The sheet critic on sheets 72 and 73, December 2: "the floor stays broken but low: a piece cracked through, sunk or tilted 5 to 12 px at 960";
// "Nothing higher than his own thickness; nothing nearer the lens than he on the line to him"; "chips under 20 px jump and fall back inside 12 frames, none between the lens and
// him"; cracks of "unlike widths, a break and a chip on each, no even curve".)
import { describe, expect, it } from 'vitest'
import { CUE } from '../src/boss/film/cues'
import { arrowAt } from '../src/boss/film/path'
import { filmLens } from '../src/boss/film/shots'
import { BARE, HOLES, LIE, SLAM_AT, WOUND, inBare, lowHalves, lowRim, lx, ly, lyingSights, onSight, skid, slamCracks, slamFront, slamGrit, slamHalt, slamNear, slamRubble, LOW_GAP } from '../src/arena/wounds/plan'

// How far a place on the floor lies from the line lens to him at a frame, in the room (counted here by its own sum).
const offLine = (x: number, y: number, f: number): number | null => {
  const l = filmLens(f), a = arrowAt(f)
  if (!l || !a) return null
  const e = l.eye, t = [lx(a.x), ly(a.y), (a.z ?? 0) + LIE.high]
  const d = [t[0]! - e[0], t[1]! - e[1], t[2]! - e[2]], p = [x - e[0], y - e[1], LIE.high - e[2]]
  const k = Math.min(1, Math.max(0, (p[0]! * d[0]! + p[1]! * d[1]! + p[2]! * d[2]!) / (d[0]! ** 2 + d[1]! ** 2 + d[2]! ** 2)))
  return Math.hypot(p[0]! - d[0]! * k, p[1]! - d[1]! * k, p[2]! - d[2]! * k)
}

describe('the floor the slam breaks round the arrow', () => {
  const foot = HOLES.findIndex((o) => o.kind === 'slam')
  const plates = slamFront(foot), chips = slamNear(foot)

  it('reads the film\'s own lens on every third frame from the landing of the feet to TURN, by name', () => {
    const s = lyingSights()
    expect(s.length).toBeGreaterThan(100)
    expect(s[0]!.f).toBe(SLAM_AT.frame)
    expect(s[s.length - 1]!.f).toBeGreaterThan(CUE.TURN - LIE.every)
  })

  // (The sheet critic on sheet 75a, 1:49 AM MT, December 2: "an emptied floor is not destruction"; each low piece tipped 3 to 8 degrees. The count stays three to five, as the older test of this plan holds it; the plates are shorter and tipped more.)
  it('breaks three to five plates loose, each low and tipped 3 to 8 degrees: its highest edge no more than 6 px over the floor, less than he is thick', () => {
    expect(plates.length).toBeGreaterThanOrEqual(3)
    expect(plates.length).toBeLessThanOrEqual(5)
    for (const w of plates) { expect(w.tip * 180 / Math.PI).toBeGreaterThanOrEqual(2.9); expect(w.tip * 180 / Math.PI).toBeLessThanOrEqual(8) }
    for (const w of plates) for (const half of lowHalves(w)) {
      expect(half.low).toBe(true)
      const top = half.long * Math.sin(half.tip) + half.thick / 2 - (half.sink ?? 0)
      expect(top).toBeLessThanOrEqual(6)
      expect(top).toBeGreaterThan(1.5)
      // the low end's top stays over the floor's marks
      expect(half.thick / 2 - (half.sink ?? 0)).toBeGreaterThanOrEqual(0.6 - 1e-9)
    }
  })

  it('cracks each plate through: two pieces side by side inside the plate\'s own width, unlike in width and in tilt, a thin gap between them', () => {
    // (The sheet critic on sheet 73, (b): "a gap is 2 to 6 px at 1920 with a lit edge". The lying lens shows a page px as about 10 px at 1920: the gap is 0.3 to 0.55 page px.)
    expect(LOW_GAP[0]).toBeGreaterThanOrEqual(0.2)
    expect(LOW_GAP[1]).toBeLessThanOrEqual(0.6)
    for (const w of plates) {
      const [a, b] = lowHalves(w)
      expect(a!.wide + b!.wide).toBeLessThan(w.wide - LOW_GAP[0] + 0.01)
      expect(a!.wide + b!.wide).toBeGreaterThan(w.wide - LOW_GAP[1] - 0.01)
      expect(Math.abs(a!.wide - b!.wide) / w.wide).toBeLessThan(0.26)
      expect(b!.tip).toBeLessThan(a!.tip * 0.66)
      // (their outlines do not reach past the whole plate's sides)
      // (across the plate, from its middle; a piece is turned about its own middle, a little its own way)
      const run = w.long * Math.cos(w.tip), cx = w.x - (Math.cos(w.out) * run) / 2, cy = w.y - (Math.sin(w.out) * run) / 2
      const side = (p: { x: number; y: number }): number => -(p.x - cx) * Math.sin(w.out + w.turn) + (p.y - cy) * Math.cos(w.out + w.turn)
      for (const half of [a!, b!]) for (const p of lowRim(half)) expect(Math.abs(side(p))).toBeLessThanOrEqual(w.wide / 2 + 3)
    }
  })

  it('throws up no plate and no chip on the line from a lens to him, on any frame from the landing of the feet to TURN', () => {
    // Counted here on every frame and by its own sum: the middle of each piece against the line from the lens to him, 16 px and its own half size clear on every third frame
    // (the plan's own step), 12 px and its half size on every frame between.
    const things = [...plates.map((w) => ({ x: (lowRim(w)[0]!.x + lowRim(w)[1]!.x + 2 * lowRim(w)[3]!.x) / 4, y: (lowRim(w)[0]!.y + lowRim(w)[1]!.y + 2 * lowRim(w)[3]!.y) / 4, half: Math.max(w.long, w.wide) / 2 })), ...chips.map((l) => ({ x: l.x, y: l.y, half: l.size / 2 }))]
    expect(things.length).toBeGreaterThan(10)
    let counted = 0
    for (let f = SLAM_AT.frame; f <= CUE.TURN; f++) for (const t of things) {
      const d = offLine(t.x, t.y, f)
      if (d === null) continue
      counted++
      expect(d, `frame ${f}, piece at arena (${t.x.toFixed(0)}, ${t.y.toFixed(0)})`).toBeGreaterThanOrEqual(t.half + ((f - SLAM_AT.frame) % LIE.every === 0 ? LIE.line : LIE.line - 4) - 1e-6)
      expect(onSight(t.x, t.y, t.half)).toBe(false)
    }
    expect(counted).toBeGreaterThan(1000)
  })

  it('keeps the floor bare where he lands and lies: no plate, chip or thrown piece within BARE.r of his place or of the line from where he comes down to it, no dry crack within BARE.patch', () => {
    const at = slamHalt(), k = skid()
    expect(at).not.toBeNull()
    expect(k).not.toBeNull()
    expect(BARE.patch).toBeGreaterThanOrEqual(28)
    expect(BARE.r).toBeGreaterThanOrEqual(BARE.patch + 30)
    const off = (x: number, y: number): number => {
      const dx = k!.x1 - k!.x0, dy = k!.y1 - k!.y0, t = Math.min(1, Math.max(0, ((x - k!.x0) * dx + (y - k!.y0) * dy) / (dx * dx + dy * dy || 1)))
      return Math.min(Math.hypot(x - at!.x, y - at!.y), Math.hypot(x - k!.x0 - dx * t, y - k!.y0 - dy * t))
    }
    for (const w of plates) for (const p of [lowRim(w)[0]!, lowRim(w)[1]!]) expect(off(p.x, p.y)).toBeGreaterThanOrEqual(BARE.r)
    for (const w of plates) { expect(inBare(w.x, w.y, 0)).toBe(false); const run = w.long * Math.cos(w.tip); expect(off(w.x - Math.cos(w.out) * run, w.y - Math.sin(w.out) * run)).toBeGreaterThanOrEqual(BARE.r) }
    for (const l of chips) expect(off(l.x, l.y)).toBeGreaterThanOrEqual(BARE.r + l.size / 2 - 1e-6)
    for (const l of slamRubble(foot)) expect(off(l.x, l.y)).toBeGreaterThanOrEqual(BARE.r + l.size / 2 - 1e-6)
    const torn = slamCracks().filter((c) => c.torn)
    expect(torn.length).toBeGreaterThanOrEqual(WOUND.slam.near.hair)
    for (const c of torn) for (const p of c.pts) expect(off(p.x, p.y)).toBeGreaterThanOrEqual(BARE.patch - 1e-6)
  })

  it('lets the ground answer the slam: every chip is under 20 px, jumps where it lies as the slam\'s wall passes and is down again inside 12 frames', () => {
    expect(chips.length).toBeGreaterThan(8)
    for (const l of chips) {
      expect(l.size).toBeLessThan(20)
      expect(l.x0).toBe(l.x)
      expect(l.y0).toBe(l.y)
      expect(l.air * 60).toBeLessThanOrEqual(12)
      expect(l.high).toBeGreaterThanOrEqual(5)
      expect(l.high).toBeLessThanOrEqual(16)
      expect(l.born).toBeGreaterThanOrEqual(SLAM_AT.frame)
      expect(l.born).toBeLessThan(CUE.CRAWL)
      expect(l.floor).toBe(true)
    }
  })

  // (SCRATCH, on the slam tree only, by the Builder's word of 6:01 and 6:11 AM MT, December 2: "3.2 page px only for the mains of the slam's net; every other dry crack keeps
  // 2.6". Until then this test was named '... kinks, and nothing wider than 2.6 px' and its line read expect(Math.max(...w)).toBeLessThanOrEqual(2.6) for every torn crack.)
  it('tears every dry crack: widths that differ along it, none of one width for 6 px, kinks, and nothing wider than 2.6 px but a main of the net, and that never over 3.2', () => {
    const torn = slamCracks().filter((c) => c.torn)
    let long = 0
    for (const c of torn) {
      const w = c.pts.map((p) => p.w)
      expect(Math.max(...w)).toBeLessThanOrEqual(3.2)
      if (!c.main) expect(Math.max(...w)).toBeLessThanOrEqual(2.6)
      // no three places in a row of one width (a place every 5 px: no even bar of 10 px)
      for (let i = 0; i + 2 < w.length; i++) expect(Math.abs(w[i]! - w[i + 1]!) + Math.abs(w[i + 1]! - w[i + 2]!)).toBeGreaterThan(0.01)
      if (c.pts.length >= 6) { long++; expect(Math.max(...w) / Math.min(...w)).toBeGreaterThan(1.6) }
    }
    expect(long).toBeGreaterThanOrEqual(4)
  })

  it('leaves small thick stones of the floor by the pieces and at the cracks\' kinks: eight to fifteen, none on his bare floor, none on a line from a lens to him', () => {
    const grit = slamGrit(foot)
    expect(grit.length).toBeGreaterThanOrEqual(8)
    expect(grit.length).toBeLessThanOrEqual(15)
    const at = slamHalt()!
    for (const l of grit) {
      expect(l.size).toBeGreaterThanOrEqual(1.6)
      expect(l.size).toBeLessThanOrEqual(4.4)
      expect(l.thick!).toBeGreaterThanOrEqual(0.5)
      expect(l.floor).toBe(true)
      expect(Math.hypot(l.x - at.x, l.y - at.y)).toBeGreaterThanOrEqual(BARE.r)
      expect(inBare(l.x, l.y, l.size / 2)).toBe(false)
      expect(onSight(l.x, l.y, l.size)).toBe(false)
      expect(l.born).toBeGreaterThanOrEqual(SLAM_AT.frame)
      expect(l.air * 60).toBeLessThanOrEqual(12)
    }
  })

  it('is one plan for the whole film: every front plate breaks once behind the slam\'s wall and none is taken away', () => {
    for (const w of plates) {
      expect(w.from).toBeGreaterThan(CUE.SLAM)
      expect(w.from).toBeLessThan(CUE.CRAWL)
      expect((w as { gone?: number }).gone).toBeUndefined()
    }
  })
})
