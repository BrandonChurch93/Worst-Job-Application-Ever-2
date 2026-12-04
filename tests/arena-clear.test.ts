import { describe, expect, it } from 'vitest'
import type { ViewBreak } from '../src/boss/view'
import { FALLEN } from '../src/boss/plan'
import { ARENA, PAGE, PANES, PILLARS } from '../src/arena/layout'
import { KEEP, LIP, LYING, RUBBLE_EACH, SHARDS_EACH, columnLie, floorKept, lipMayStand, nearKeep, nearStand, offButton, offKept, offWalk, offWords, rubbleRest, shardRest, walkLine, wordsBox } from '../src/arena/clear'
import { kneelSpot } from '../src/boss/finish/acting'
import { CUE } from '../src/boss/film/cues'
import { SIZE } from '../src/boss/look1/pose'
import { LAST } from '../src/boss/tune'
import { feetFor } from '../src/cursor/stand/rig'
import { SCORCH, chipsOf, scorchFrom } from '../src/arena/scorch'
import { WRECK_CUT, edgeFar, wreckCut } from '../src/arena/finish'

// The Builder's ruling of 01:54Z: no piece of the arena lies on, in front of or within 140 px of the arrow's stand (440, 650), of the line from it to the button (960, 650) or of the kneel spot, from finish-arms to the page turn.
// Every blast of the cannon is over by then, so what is asked is where each loose piece comes to rest. The lists below are the whole lists: the low, medium and high levels all draw them in full (the levels thin sparks, smoke, dust and the chips of the last blast, never the wreck).
const LEVELS = ['low', 'medium', 'high'] as const
const SEEDS = [20261124, 7, 991]

// Blasts of the cannon through a place from every side, and a few that only pass near it.
const blasts = (x: number, y: number): ViewBreak[] => {
  const out: ViewBreak[] = []
  let id = 1
  for (let a = 0; a < 24; a++) {
    for (const miss of [0, 22, -22]) {
      const ux = Math.cos((a * Math.PI) / 12), uy = Math.sin((a * Math.PI) / 12)
      const cx = x - uy * miss, cy = y + ux * miss
      out.push({ id: id++, at: 10, x0: cx - ux * 420, y0: cy - uy * 420, x1: cx + ux * 380, y1: cy + uy * 380 } as ViewBreak)
    }
  }
  return out
}

describe('arena kept ground', () => {
  it('knows the stand, the kneel spot and the button, and measures from all three', () => {
    expect(KEEP.stand).toEqual({ x: 440, y: 650 })
    expect(KEEP.button).toEqual({ x: FALLEN.x, y: FALLEN.y })
    expect(KEEP.clear).toBe(140)
    expect(nearKeep(440, 650).d).toBe(0)
    expect(nearKeep(700, 650).d).toBe(0)
    expect(nearKeep(816, 656).d).toBeCloseTo(6)
    expect(nearKeep(700, 500).d).toBeCloseTo(150)
    expect(nearKeep(300, 650).d).toBeCloseTo(140)
    expect(nearKeep(1100, 650).d).toBeCloseTo(140)
  })

  it('names where the finish stands the figure now and where its feet are: both read from the finish, both inside the kept ground', () => {
    expect(KEEP.figure).toEqual({ x: LAST.stand[0], y: LAST.stand[1] })
    // Plain numbers in clear.ts (the figure itself is not taken in there); held here to the figure's own feet.
    const feet = feetFor({ x: LAST.stand[0], y: LAST.stand[1] })
    expect(Math.hypot(KEEP.feet.x - feet.x, KEEP.feet.y - feet.y)).toBeLessThan(0.01)
    // The figure stands on the kept line; its feet stand off it, inside the band.
    expect(nearKeep(KEEP.figure.x, KEEP.figure.y).d).toBe(0)
    expect(nearKeep(KEEP.feet.x, KEEP.feet.y).d).toBeLessThan(KEEP.clear)
    // The film's measure counts from the feet too, and is never further than the live site's.
    expect(nearStand(KEEP.feet.x, KEEP.feet.y)).toBe(0)
    for (const [x, y] of [[300, 300], [567, 900], [960, 650], [1500, 800]] as const) expect(nearStand(x, y)).toBeLessThanOrEqual(nearKeep(x, y).d)
    expect(nearStand(KEEP.feet.x, KEEP.feet.y + 100)).toBeCloseTo(100)
  })

  it('opens the kept ground for the lips of the finishing cut, and only for them: a fixed slab no higher than 60 px, not before the beam has passed, 70 px off the button, a flat gap 120 px wide on the walk', () => {
    expect(LIP).toEqual({ high: 60, button: 70, walk: 120 })
    const passes = CUE.FIRE + 6
    // A slab on a lip of the near stretch, inside the band of the kept line, well off the button and the walk.
    const slab = { x: 730, y: 560, half: 20, high: 60, born: passes }
    expect(nearKeep(slab.x, slab.y).d).toBeLessThan(KEEP.clear)
    expect(lipMayStand(slab, passes)).toBe(true)
    // Too high, or there before the beam's head.
    expect(lipMayStand({ ...slab, high: 61 }, passes)).toBe(false)
    expect(lipMayStand({ ...slab, born: passes - 1 }, passes)).toBe(false)
    // The button's outline is its own size about where it lies; 70 px off it is the least, counted from the slab's edge.
    const w = SIZE.button.w / 2, h = SIZE.button.h / 2
    expect(offButton(KEEP.button.x, KEEP.button.y)).toBe(0)
    expect(offButton(KEEP.button.x - w - 70, KEEP.button.y)).toBeCloseTo(70)
    expect(offButton(KEEP.button.x + w + 30, KEEP.button.y - h - 40)).toBeCloseTo(50)
    expect(lipMayStand({ ...slab, x: KEEP.button.x - w - 70 - 20 + 1, y: KEEP.button.y - 150, half: 20 }, passes)).toBe(true)
    expect(lipMayStand({ ...slab, x: KEEP.button.x - w - 60, y: KEEP.button.y - h - 20, half: 20 }, passes)).toBe(false)
    expect(lipMayStand({ ...slab, x: KEEP.button.x, y: KEEP.button.y - h - 70 - 20 + 1, half: 20 }, passes)).toBe(false)
    expect(lipMayStand({ ...slab, x: KEEP.button.x, y: KEEP.button.y - h - 70 - 20 - 1, half: 20 }, passes)).toBe(true)
    // The walk: the line the page walks, by its own names. It ends where `kneelSpot` puts the feet for the fallen button and is LAST.far long, from the height
    // the feet stood. The acting helper measured it on the film: (510.3, 741.8) to (817.5, 659.0).
    const line = walkLine()
    expect(line.to).toEqual(kneelSpot({ x: FALLEN.x, y: FALLEN.y, w: SIZE.button.w }))
    expect(line.from.y).toBe(KEEP.feet.y)
    expect(Math.hypot(line.to.x - line.from.x, line.to.y - line.from.y)).toBeCloseTo(LAST.far)
    expect(Math.hypot(line.from.x - 510.3, line.from.y - 741.8)).toBeLessThan(3)
    expect(Math.hypot(line.to.x - 817.5, line.to.y - 659)).toBeLessThan(1)
    // Nothing within 60 px of that line, counted from the slab's edge; and of that line only.
    const half = { x: (line.from.x + line.to.x) / 2, y: (line.from.y + line.to.y) / 2 }
    expect(offWalk(half.x, half.y)).toBeCloseTo(0)
    expect(offWalk(line.from.x, line.from.y)).toBeCloseTo(0)
    expect(offWalk(line.from.x - 30, line.from.y)).toBeCloseTo(30)
    const ux = (line.to.x - line.from.x) / LAST.far, uy = (line.to.y - line.from.y) / LAST.far
    expect(offWalk(half.x - uy * 60, half.y + ux * 60)).toBeCloseTo(60)
    expect(lipMayStand({ ...slab, x: half.x - uy * 79, y: half.y + ux * 79, half: 20 }, passes)).toBe(false)
    expect(lipMayStand({ ...slab, x: half.x - uy * 81, y: half.y + ux * 81, half: 20 }, passes)).toBe(true)
    // Loose pieces are not excepted: the measure they keep to has not moved.
    expect(nearKeep(700, 500).d).toBeCloseTo(150)
  })

  for (const level of LEVELS) {
    it(`lays no toppled column, no rubble and no shard of glass within 140 px of it, whatever blast broke them (${level})`, () => {
      let columns = 0, lumps = 0, shards = 0, moved = 0
      for (const seed of SEEDS) {
        PILLARS.forEach((p, i) => {
          for (const k of blasts(p.x, p.y)) {
            const lie = columnLie(seed, i, k)
            expect(Math.hypot(lie.dx, lie.dy)).toBeCloseTo(1)
            if (lie.off !== LYING.off) moved++
            for (let s = lie.off; s <= lie.off + LYING.long + 0.01; s += LYING.long / 32) {
              const x = p.x + lie.dx * s, y = p.y + lie.dy * s
              expect(nearKeep(x, y).d).toBeGreaterThanOrEqual(KEEP.clear + ARENA.pillar.side / 2 - 1e-6)
              expect(x > 0 && x < PAGE.w && y > 0 && y < PAGE.h).toBe(true)
            }
            columns++
            for (let j = 0; j < RUBBLE_EACH; j++) {
              const r = rubbleRest(seed, i, j, k)
              expect(nearKeep(r.x, r.y).d).toBeGreaterThanOrEqual(KEEP.clear + r.size / 2 - 1e-6)
              lumps++
            }
          }
        })
        PANES.forEach((p, i) => {
          for (const k of blasts(p.x, (p.y0 + p.y1) / 2)) {
            for (const at of [p.y0, (p.y0 + p.y1) / 2, 650, p.y1]) {
              for (let j = 0; j < SHARDS_EACH; j++) {
                const r = shardRest(seed, i, j, k, at)
                expect(nearKeep(r.x, r.y).d).toBeGreaterThanOrEqual(KEEP.clear + r.size / 2 - 1e-6)
                shards++
              }
            }
          }
        })
      }
      expect(columns).toBe(SEEDS.length * PILLARS.length * 72)
      expect(lumps).toBe(columns * RUBBLE_EACH)
      expect(shards).toBe(SEEDS.length * PANES.length * 72 * 4 * SHARDS_EACH)
      // With every foot well away, no piece has to be thrown further than it falls by itself.
      expect(moved).toBe(0)
    })
  }

  it('stands every pillar, its foot and its drawn body from foot to top, at least 140 px away', () => {
    // A standing thing is drawn leaning up the screen and to the left by its height; the whole of that is asked, not only the foot. No pillar is named.
    for (const p of PILLARS) {
      expect(nearKeep(p.x, p.y).d).toBeGreaterThanOrEqual(KEEP.clear + ARENA.pillar.foot / 2)
      for (let z = 0; z <= ARENA.pillar.high; z += 10) {
        expect(nearKeep(p.x + ARENA.leanX * z, p.y - ARENA.lean * z).d).toBeGreaterThanOrEqual(KEEP.clear + ARENA.pillar.side / 2)
      }
    }
    // The one that was moved for it stands straight down the screen from where the picture has it.
    expect(PILLARS[3]).toEqual({ id: 'pillar.3', x: 563, y: 925 })
  })

  it('names the pane at x 372 as the one exception, and draws it behind the figure at the stand, never over it', () => {
    // Ruled by the Builder at 02:11Z: the approved picture has the figure standing close in front of that pane.
    const near = PANES.filter((p) => nearKeep(p.x, Math.max(p.y0, Math.min(p.y1, 650))).d < KEEP.clear).map((p) => p.x)
    expect(near).toEqual([372])
    expect(nearKeep(372, 650).d).toBeCloseTo(68)
    // The pane is drawn from its shoe up the screen and to the left, away from the stand: nothing of it, at any height, reaches the 40 px to either side of the stand that the figure fills.
    const p = PANES[0]!
    for (let z = 0; z <= ARENA.pane.high; z += 10) {
      const right = p.x + ARENA.leanX * z + ARENA.pane.thick / 2
      expect(right).toBeLessThanOrEqual(p.x + ARENA.pane.thick / 2)
      expect(right).toBeLessThan(KEEP.stand.x - 40 - 20)
    }
    expect(ARENA.leanX).toBeLessThan(0)
  })

  it('throws the chips of the last blast beside the trench and never onto the stand or the kneel spot', () => {
    // The chips are the blast's own and lie along its trench, as in the approved picture; they are small and flat. None lies within 50 px of where the arrow stands or kneels.
    for (const seed of SEEDS) {
      const s = scorchFrom({ x0: KEEP.stand.x, y0: KEEP.stand.y, x1: KEEP.button.x, y1: KEEP.button.y })
      for (const c of chipsOf(s, seed, SCORCH.chips)) {
        expect(Math.hypot(c.x - KEEP.stand.x, c.y - KEEP.stand.y)).toBeGreaterThan(50)
        expect(Math.hypot(c.x - KEEP.kneel.x, c.y - KEEP.kneel.y)).toBeGreaterThan(50)
      }
    }
  })
})

// The Builder's ruling of Dec 1 on film frame 10250: inside the reach of the wreck ground only the wreck ground may be seen, no tan wash of the
// blast scorch through it and no orange smudge of it; at its edge the scorch may stay as a soft fall-off of soot about 80 film px wide, without embers,
// and no bare gap may open between the two. The numbers of that cut and the two measures it is built on.
describe('the floor under the Submit button and its words is kept (the Builder, 3:08 to 3:18 AM MT, December 2)', () => {
  it('measures from the nearer of the two boxes: 0 on the words and on the button, the plain distance outside', () => {
    const w = wordsBox()
    expect(offKept((w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2)).toBe(0)
    expect(offKept(KEEP.button.x, KEEP.button.y)).toBe(0)
    expect(offKept(w.x0 - 50, w.y0 + 10)).toBeCloseTo(50)
    expect(offKept(w.x1 + 30, w.y0 - 40)).toBeCloseTo(50)
    const x = KEEP.button.x + SIZE.button.w / 2 + 90
    expect(offKept(x, KEEP.button.y)).toBeCloseTo(90)
    expect(offKept(x, KEEP.button.y)).toBe(Math.min(offWords(x, KEEP.button.y), offButton(x, KEEP.button.y)))
  })
  it('lets no part of a new hole, its rim or its rubble lie inside the two boxes grown by KEEP.clear (140 px), as a rule of the floor and not a list of blows', () => {
    const w = wordsBox()
    // A point, with no size: kept inside 140 px, free from there.
    expect(floorKept(w.x0 - 139, w.y0 + 10)).toBe(true)
    expect(floorKept(w.x0 - 141, w.y0 + 10)).toBe(false)
    // A hole of radius 70: its edge keeps the 140 px.
    expect(floorKept(w.x0 - 209, w.y0 + 10, 70)).toBe(true)
    expect(floorKept(w.x0 - 211, w.y0 + 10, 70)).toBe(false)
    // The same round the button.
    const right = KEEP.button.x + SIZE.button.w / 2
    expect(floorKept(right + 139 + 50, KEEP.button.y, 50)).toBe(true)
    expect(floorKept(right + 141 + 50, KEEP.button.y, 50)).toBe(false)
    // On the boxes themselves, always.
    expect(floorKept(KEEP.button.x, KEEP.button.y)).toBe(true)
    expect(floorKept((w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2)).toBe(true)
  })
  it('lets no stain reach the boxes themselves: a scorch that fades out farther than 140 px keeps its whole reach off them', () => {
    const w = wordsBox()
    expect(floorKept(w.x0 - 260, w.y0 + 10, 70, 200)).toBe(true)
    expect(floorKept(w.x0 - 271, w.y0 + 10, 70, 200)).toBe(false)
    // A short stain adds nothing to the 140 px.
    expect(floorKept(w.x0 - 211, w.y0 + 10, 70, 90)).toBe(false)
  })
})

describe('the blast scorch is cut by the reach of the wreck ground by day', () => {
  it('pins the cut: soot runs 12 px of the page in under the edge and falls off over 36 px outside it (about 77 px of the film at frame 10250), the distance is measured on cells of 4 px', () => {
    expect({ under: WRECK_CUT.under, edge: WRECK_CUT.edge, cell: WRECK_CUT.cell, standIn: WRECK_CUT.standIn }).toEqual({ under: 12, edge: 36, cell: 4, standIn: 0.86 })
  })
  it('holds the cut at none of itself until the wreck ground has its own mask and the Builder says so: with it the ground round the arrow was up to 142 levels lighter than the join (film frames 10128 and 10166, Dec 2), with it off 0 px over 8', () => {
    expect(WRECK_CUT.share).toBe(0)
  })
  it('leaves the whole soot at the edge, none deeper inside than `under` and none farther out than `edge`, and falls evenly between', () => {
    expect(wreckCut(0)).toBe(1)
    for (const d of [-400, -100, -WRECK_CUT.under]) expect(wreckCut(d)).toBe(0)
    for (const d of [WRECK_CUT.edge, 100, 400]) expect(wreckCut(d)).toBe(0)
    expect(wreckCut(WRECK_CUT.edge / 2)).toBeCloseTo(0.5, 6)
    expect(wreckCut(-WRECK_CUT.under / 2)).toBeCloseTo(0.5, 6)
    // No step in it: from one px to the next the soot changes by less than a tenth of the whole.
    for (let d = -40; d < 100; d++) expect(Math.abs(wreckCut(d + 1) - wreckCut(d))).toBeLessThan(0.15)
    // And it only falls with the distance on either side of the edge.
    for (let d = 0; d < 100; d++) expect(wreckCut(d + 1)).toBeLessThanOrEqual(wreckCut(d))
    for (let d = 0; d > -40; d--) expect(wreckCut(d - 1)).toBeLessThanOrEqual(wreckCut(d))
  })
  it('measures how far a cell lies from the edge of a reach: under nothing inside, over nothing outside, true to a cell for a round reach', () => {
    const w = 80, h = 60, cx = 38, cy = 31, R = 17
    const inside = new Uint8Array(w * h)
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) inside[j * w + i] = Math.hypot(i - cx, j - cy) < R ? 1 : 0
    const far = edgeFar(inside, w, h)
    let near = 0
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const d = far[j * w + i]!, real = Math.hypot(i - cx, j - cy) - R
      expect(d < 0).toBe(inside[j * w + i] === 1)
      // The two sweeps with steps of 1 and of the diagonal overstate a slanted way by up to 8 parts in a hundred, and never understate it by more than a cell.
      expect(Math.abs(d)).toBeGreaterThan(Math.abs(real) - 1)
      expect(Math.abs(d)).toBeLessThan(Math.abs(real) * 1.09 + 1)
      // Within the reach of the feather (`edge` px outside, `under` px inside) that is under two cells.
      if (real > -WRECK_CUT.under / WRECK_CUT.cell && real < WRECK_CUT.edge / WRECK_CUT.cell) near = Math.max(near, Math.abs(d - real))
    }
    expect(near).toBeLessThan(2)
  })
  it('is everywhere far outside where there is no reach at all, so the soot is cut whole', () => {
    const far = edgeFar(new Uint8Array(12 * 9), 12, 9)
    for (const d of far) expect(d * WRECK_CUT.cell).toBeGreaterThan(WRECK_CUT.edge)
  })
})
