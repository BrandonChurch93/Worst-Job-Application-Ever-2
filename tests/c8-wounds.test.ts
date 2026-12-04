import * as THREE from 'three'
import { describe, expect, it, vi } from 'vitest'
await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { KEEP, nearKeep } from '../src/arena/clear'
import { ARENA, PAGE, PANES, SLABS } from '../src/arena/layout'
import { slabAt } from '../src/arena/lava/slabs'
import { CUT, GLASS, faceAt, halfAt, landed, paneCuts, pillarCuts, stumpRubble } from '../src/arena/wounds/cuts'
import { ARROW, BURST, FINISH, SIGHT, arrowHalts, blownOut, finishPlace, wordPlaces, inSight, nearArrow } from '../src/arena/wounds/arrow'
import { finishShot, marksOf } from '../src/boss/finish/camera'
import { ROWS, filmLens } from '../src/boss/film/shots'
import { WOUND_LIGHT, woundLights } from '../src/arena/wounds/lights'
import { HOLES, SLAM_AT, WOUND, charHalf, cracksOf, edgeOf, inMouth, lumpAt, onEdge, rubbleOf, slamCracks, slamFront, slamPlates, slamRubble, trench, trenchGlass, trenchMolten, trenchRubble, wallAt, wedgesOf } from '../src/arena/wounds/plan'
import { SHOCK, shockAt } from '../src/boss/film/act'
import { makeFilmWounds } from '../src/arena/wounds'
import { FILM_BREAKS, SWEEP } from '../src/boss/film/breaks'
import { CUE, SCENE, cueEnd, filmFrameNow, setFilmFrame } from '../src/boss/film/cues'
import { arrowAt } from '../src/boss/film/path'
import { setOldStands } from '../src/arena/wreck'

vi.mock('../src/arena/wreck', async (real) => ({ ...(await real<typeof import('../src/arena/wreck')>()), setOldStands: vi.fn() }))

// (The Builder, 5:46 AM MT, December 2, "two clocks": with the fight's film-only length on the fight is played over more frames than the file gives it, and a frame of the file
// is held while he fights on.) Where he is while frame f of the file is on the screen, read here from the film's path, the wiring helper's pairs and the fight's own place, and
// not from the wounds' helper: one place with the length off or on a tree without it; with it on every place of his in the played frames that show this frame, none past the fight's end.
const CLOCK = Object.values(import.meta.glob<{ FIGHT_ON?: boolean; fightPairs?: () => readonly (readonly [number, number])[] }>('../src/film-clock.ts', { eager: true }))[0]
const CHOREO = Object.values(import.meta.glob<{ fightPlaceIn?: (own: number) => [number, number, number] | null }>('../src/boss/fight/choreo.ts', { eager: true }))[0]
const PAIRS = CLOCK?.FIGHT_ON && CLOCK.fightPairs && CHOREO?.fightPlaceIn ? CLOCK.fightPairs() : null
const SHOWN = new Map<number, { x: number; y: number }[]>()
if (PAIRS) for (const [own, file] of PAIRS) { const q = CHOREO!.fightPlaceIn!(own); if (q) SHOWN.set(file, [...(SHOWN.get(file) ?? []), { x: q[0], y: q[1] }]) }
function hisPlaces(f: number): { x: number; y: number }[] {
  if (PAIRS && f >= PAIRS[0]![1]) return SHOWN.get(f) ?? []
  const a = arrowAt(f)
  return a ? [a] : []
}

describe('the wounds of the boss arena in the film', () => {
  it('makes one hole for every crater of the list and one under every gun that breaks, at the frame the list gives', () => {
    const craters = FILM_BREAKS.filter((b) => b.thing === 'crater')
    const guns = new Set(FILM_BREAKS.filter((b) => b.thing === 'gun').map((b) => b.index))
    expect(HOLES.length).toBe(craters.length + guns.size)
    for (const b of craters) {
      const o = HOLES.find((x) => x.id === b.id)!
      expect(o.born).toBe(b.frame)
      expect(o.x).toBeCloseTo(b.x - PAGE.w / 2, 6)
      expect(o.y).toBeCloseTo(PAGE.h / 2 - b.y, 6)
      expect(o.slab).toBe(slabAt(b.x, b.y))
    }
    // The last is the crater where the boss comes down (the row fall.0, at DOWN).
    expect(HOLES.every((o) => o.born >= CUE.STRAFE && o.born <= CUE.DOWN)).toBe(true)
  })

  it('gives every hole an outline of its own, and no two the same', () => {
    const seen = new Set<string>()
    for (const o of HOLES) {
      const shape = Array.from({ length: 12 }, (_, i) => (edgeOf(o, (i / 12) * 6.283) / o.r).toFixed(3)).join(',')
      expect(seen.has(shape)).toBe(false)
      seen.add(shape)
      const rs = Array.from({ length: 36 }, (_, i) => edgeOf(o, (i / 36) * 6.283) / o.r)
      expect(Math.max(...rs) - Math.min(...rs)).toBeGreaterThan(0.04)
      expect(Math.min(...rs)).toBeGreaterThan(0.45)
      expect(o.deep).toBeGreaterThan(0)
    }
  })

  it('throws away what lies outside the mouth and keeps what lies inside, by the one law', () => {
    for (const o of HOLES) {
      expect(inMouth(o, o.x, o.y)).toBe(true)
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.283
        const inside = onEdge(o, a, 0.9), outside = onEdge(o, a, 1.1)
        expect(inMouth(o, inside.x, inside.y)).toBe(true)
        expect(inMouth(o, outside.x, outside.y)).toBe(false)
      }
    }
  })

  it('leaves the strafing guns single pits, longer in the gun\'s line than across it, with chips and no ring cracks', () => {
    const pits = HOLES.filter((o) => o.kind === 'pit')
    expect(pits.length).toBeGreaterThan(8)
    for (const o of pits) {
      expect(o.long).toBeGreaterThanOrEqual(WOUND.pit.long[0])
      expect(cracksOf(o).length).toBe(0)
      expect(rubbleOf(o, 0).length).toBeGreaterThanOrEqual(WOUND.rubble.chips[0])
    }
  })

  it('keeps a strafing gun\'s pit beside a place the arrow rests at or passes as small as it was: the arrow is never in the mouth of a grown pit, nor within WOUND.pit.pass px of its middle', () => {
    const pits = HOLES.filter((o) => o.kind === 'pit')
    let close = 0, grown = 0
    for (const o of pits) {
      const px = o.x + PAGE.w / 2, py = PAGE.h / 2 - o.y
      const b = FILM_BREAKS.find((q) => q.id === o.id)!
      // (the arrow's own places on the floor, frame by frame, read here from the film's path and not from the wounds' helper)
      let least = Infinity, inside = 0
      for (let f = o.born; f <= SCENE.last; f++) {
        for (const a of hisPlaces(f)) {
          least = Math.min(least, Math.hypot(a.x - px, a.y - py))
          if (inMouth(o, a.x - PAGE.w / 2, PAGE.h / 2 - a.y)) inside++
        }
      }
      if (nearArrow(px, py, o.born, WOUND.pit.off) || least < WOUND.pit.pass) {
        close++
        expect(o.close, `pit ${o.id}`).toBe(true)
        expect(o.r, `pit ${o.id}`).toBeCloseTo(b.r * WOUND.pit.near, 6)
      } else {
        grown++
        expect(inside, `pit ${o.id}`).toBe(0)
        expect(o.close, `pit ${o.id}`).toBeUndefined()
        expect(o.r, `pit ${o.id}`).toBeCloseTo(b.r * WOUND.pit.grow, 6)
      }
    }
    expect(close).toBeGreaterThan(0)
    // How many of each: on the long fight, the film-only lengths on, he rests at or passes by more than half of the thirty; on the short film (the next case) by four.
    expect([close, grown]).toEqual(PAIRS ? [16, 14] : [4, 26])
    expect(WOUND.pit.near).toBeLessThan(WOUND.pit.grow)
  })

  it('counts the same thirty pits on the short film, the film-only lengths off: 4 kept small and 26 grown, each by the same law', async () => {
    // The wounds made afresh with every film-only length off, whatever the file of the film's order says; this file's own imports stay as they were made.
    const lengths = await import('./lib/film-lengths')
    vi.doMock('../src/film-order.json', async () => {
      const real = (await vi.importActual<{ default: Record<string, unknown> }>('../src/film-order.json')).default
      const off = { ...real }
      for (const key of lengths.FILM_LENGTHS) off[key] = { ...(real[key] as object), on: false }
      return { default: off }
    })
    vi.resetModules()
    try {
      await import('./setup')
      const plan = await import('../src/arena/wounds/plan'), arrow = await import('../src/arena/wounds/arrow')
      const breaks = await import('../src/boss/film/breaks'), cues = await import('../src/boss/film/cues'), path = await import('../src/boss/film/path')
      const pits = plan.HOLES.filter((q) => q.kind === 'pit')
      expect(pits.length).toBe(30)
      let close = 0, grown = 0
      for (const o of pits) {
        const px = o.x + PAGE.w / 2, py = PAGE.h / 2 - o.y
        const b = breaks.FILM_BREAKS.find((q) => q.id === o.id)!
        // (his one place on each frame of the short film, read from the film's path)
        let least = Infinity, inside = 0
        for (let f = o.born; f <= cues.SCENE.last; f++) {
          const a = path.arrowAt(f)
          if (!a) continue
          least = Math.min(least, Math.hypot(a.x - px, a.y - py))
          if (plan.inMouth(o, a.x - PAGE.w / 2, PAGE.h / 2 - a.y)) inside++
        }
        if (arrow.nearArrow(px, py, o.born, plan.WOUND.pit.off) || least < plan.WOUND.pit.pass) {
          close++
          expect(o.close, `pit ${o.id}`).toBe(true)
          expect(o.r, `pit ${o.id}`).toBeCloseTo(b.r * plan.WOUND.pit.near, 6)
        } else {
          grown++
          expect(inside, `pit ${o.id}`).toBe(0)
          expect(o.close, `pit ${o.id}`).toBeUndefined()
          expect(o.r, `pit ${o.id}`).toBeCloseTo(b.r * plan.WOUND.pit.grow, 6)
        }
      }
      expect([close, grown]).toEqual([4, 26])
    } finally {
      // The lengths on again for whatever is made afresh after this case.
      await lengths.filmLengthsOn()
    }
  })

  it('lifts pieces of floor at the rim of every blown hole, outside its mouth', () => {
    HOLES.forEach((o, n) => {
      const w = wedgesOf(o, n)
      // (a hole beside a place where the arrow rests later keeps that side of its rim flat)
      if (o.kind !== 'pit' && !nearArrow(o.x + PAGE.w / 2, PAGE.h / 2 - o.y, o.born, o.r * 3)) expect(w.length).toBeGreaterThanOrEqual(WOUND.wedge.count[0])
      for (const x of w) {
        expect(inMouth(o, x.x, x.y)).toBe(false)
        expect(x.tip).toBeGreaterThan(0)
      }
    })
  })

  it('keeps what is thrown: a piece is in the air for its time, then lies where it fell for the rest of the film, on the page', () => {
    HOLES.forEach((o, n) => {
      for (const l of rubbleOf(o, n)) {
        expect(lumpAt(l, -0.1).shown).toBe(false)
        expect(lumpAt(l, l.air * 0.5).z).toBeGreaterThan(l.size * l.flat * 0.5)
        const rest = lumpAt(l, l.air + 0.01), late = lumpAt(l, 40)
        expect(rest.x).toBe(l.x)
        expect(late.x).toBe(rest.x)
        expect(late.y).toBe(rest.y)
        expect(late.z).toBe(rest.z)
        expect(late.turn).toBe(rest.turn)
        expect(Math.abs(l.x)).toBeLessThanOrEqual(PAGE.w / 2)
        expect(Math.abs(l.y)).toBeLessThanOrEqual(PAGE.h / 2)
      }
    })
  })

  it('cuts the trench in the frames of the sweep, in its order, each step filed on a slab', () => {
    const t = trench()
    expect(t.length).toBe(WOUND.trench.steps + 1)
    expect(t[0]!.born).toBe(CUE.SWEEP)
    expect(t[t.length - 1]!.born).toBeCloseTo(cueEnd('SWEEP'), 6)
    for (let i = 1; i < t.length; i++) expect(t[i]!.born).toBeGreaterThan(t[i - 1]!.born)
    for (const s of t) {
      expect(Math.hypot(s.nx, s.ny)).toBeCloseTo(1, 5)
      expect(s.half).toBeGreaterThanOrEqual(WOUND.trench.half * WOUND.trench.runWide[0] - 1e-9)
      expect(s.deep).toBeGreaterThan(0)
      expect(s.slab).toBeGreaterThanOrEqual(0)
      expect(s.slab).toBeLessThan(SLABS.length)
    }
    expect(SWEEP.reach).toBeGreaterThan(0)
    // Not of one width: straight runs and bites.
    const widths = new Set(t.map((s) => s.half.toFixed(2)))
    expect(widths.size).toBeGreaterThan(8)
    let runs = 0
    for (let i = 1; i < t.length; i++) if (t[i]!.half === t[i - 1]!.half) runs++
    expect(runs).toBeGreaterThan(t.length / 2)
    expect(Math.max(...t.map((s) => s.half))).toBeGreaterThan(WOUND.trench.half * WOUND.trench.biteWide[0] - 1e-9)
  })

  it('throws pieces out of the trench that stay where they fall', () => {
    const t = trench()
    const r = trenchRubble(t)
    expect(r.length).toBe(t.length)
    r.forEach((l, i) => {
      expect(l.born).toBe(t[i]!.born)
      expect(Math.hypot(l.x - t[i]!.x, l.y - t[i]!.y)).toBeGreaterThan(t[i]!.half * 0.5)
      expect(lumpAt(l, 30).x).toBeCloseTo(l.x, 6)
      expect(lumpAt(l, 30).y).toBeCloseTo(l.y, 6)
      expect(lumpAt(l, 300).x).toBe(lumpAt(l, 30).x)
    })
  })

  it('draws every crack as one line, thick at its root and thin at its end, and forks it', () => {
    const slam = slamCracks()
    const rays = slam.filter((c) => c.pts[0]!.w >= WOUND.slam.wide * 0.5)
    expect(rays.length).toBeGreaterThanOrEqual(WOUND.slam.rays - 2)
    for (const c of rays) {
      for (let i = 1; i < c.pts.length; i++) expect(c.pts[i]!.w).toBeLessThanOrEqual(c.pts[i - 1]!.w)
      expect(c.pts[c.pts.length - 1]!.w).toBeLessThan(c.pts[0]!.w)
    }
    // More cracks than rays and rings: the forks.
    expect(slam.length).toBeGreaterThan(WOUND.slam.rays + WOUND.slam.rings)
    const o = HOLES.find((x) => x.kind === 'crater')!
    expect(cracksOf(o).length).toBeGreaterThan(WOUND.crack.rays[0])
  })

  it('runs the slam\'s rings out from the feet after they land, on the page', () => {
    const c = slamCracks()
    expect(c.length).toBeGreaterThan(WOUND.slam.rings)
    for (const k of c) {
      expect(k.born).toBeGreaterThan(SLAM_AT.frame)
      // (the fine dry cracks round the arrow hold no lava)
      if (k.hot > 0) expect(k.kept).toBeGreaterThan(0)
      for (const p of k.pts) {
        expect(Math.abs(p.x)).toBeLessThan(PAGE.w / 2)
        expect(Math.abs(p.y)).toBeLessThan(PAGE.h / 2)
      }
    }
    // The feet land when the list says, not at the start of the cue.
    expect(SLAM_AT.frame).toBe(Math.min(...FILM_BREAKS.filter((b) => b.thing === 'crater' && b.cue === 'SLAM').map((b) => b.frame)))
    expect(SLAM_AT.frame).toBeGreaterThanOrEqual(CUE.SLAM)
  })

  it('draws nothing where there is no film frame: the live site and every still', () => {
    expect(filmFrameNow()).toBeNull()
    const w = makeFilmWounds(7)
    expect(w.object.visible).toBe(false)
    w.pose({} as never, 0)
    expect(w.object.visible).toBe(false)
    expect(w.object.children.length).toBe(SLABS.length)
    // The floor's own bodies take the slab pose, and the wounds take all of it.
    expect(WOUND.ride).toBe(1)
    expect(SCENE.last).toBeGreaterThan(CUE.FALL)
    w.dispose()
  })

  it('chars the beam\'s path as wide as the approved picture has it, with molten patches inside the char', () => {
    const t = trench()
    for (let n = 0; n < t.length; n++) {
      // Measured on references/approved-002/boss-arena-after-the-cannon.png: 90 px across at x 1250 and x 1450, about 100 px where it runs slanted.
      expect(charHalf(n) * 2).toBeGreaterThanOrEqual(80)
      expect(charHalf(n) * 2).toBeLessThanOrEqual(104)
      expect(charHalf(n)).toBeGreaterThan(t[n]!.half * 1.5)
    }
    const m = trenchMolten(t)
    // (The Builder, 9:14 AM MT: a dense crackle of many short jagged strands, 6 to 24 px long and 2 to 5 px wide, in islands with dark gaps between.)
    expect(m.length).toBeGreaterThan(150)
    for (const c of m) {
      expect(c.pts.length).toBe(3)
      const long = Math.hypot(c.pts[2]!.x - c.pts[0]!.x, c.pts[2]!.y - c.pts[0]!.y)
      expect(long).toBeGreaterThan(5)
      expect(long).toBeLessThanOrEqual(WOUND.trench.molten.strand[1] + 0.01)
      // None of it within 60 px of a place the arrow rests at after the beam.
      for (const p of c.pts) expect(nearArrow(p.x + PAGE.w / 2, PAGE.h / 2 - p.y, c.born)).toBe(false)
      for (const p of c.pts) { expect(p.w).toBeGreaterThan(0.6); expect(p.w).toBeLessThanOrEqual(c.fork ? 8 : 5) }
    }
    for (const c of m) {
      expect(c.kept).toBeGreaterThan(0.3)
      for (const p of c.pts) {
        const d = Math.min(...t.map((s) => Math.hypot(p.x - s.x, p.y - s.y)))
        expect(d).toBeLessThan(WOUND.trench.char[1])
      }
    }
  })

  it('lifts plates along the slam\'s widest cracks and throws pieces that stay, none on the ground kept for the arrow', () => {
    const plates = slamPlates(0)
    expect(plates.length).toBeGreaterThan(12)
    for (const w of plates) expect(w.long).toBeGreaterThan(10)
    const thrown = [...slamRubble(0), ...trenchRubble(trench()), ...HOLES.flatMap((o, n) => rubbleOf(o, n))]
    expect(slamRubble(0).length).toBe(WOUND.slam.thrown.count)
    for (const l of thrown) {
      const x = l.x + PAGE.w / 2, y = PAGE.h / 2 - l.y
      expect(x).toBeGreaterThanOrEqual(8)
      expect(x).toBeLessThanOrEqual(PAGE.w - 8)
      expect(y).toBeGreaterThanOrEqual(8)
      expect(y).toBeLessThanOrEqual(PAGE.h - 8)
      // On the page first; where the page's edge and the kept ground meet, the page wins by a few px.
      expect(nearKeep(x, y).d).toBeGreaterThan(KEEP.clear - 1)
    }
  })

  it('gives the light of the wounds as at most six lights, strongest first, and none where there is no film frame', () => {
    expect(woundLights(null)).toEqual([])
    expect(woundLights(CUE.STRAFE - 1)).toEqual([])
    const lum = (l: { r: number; g: number; b: number }): number => 0.2126 * l.r + 0.7152 * l.g + 0.0722 * l.b
    // (The Builder, 3:46 PM MT: the wounds add no orange from the frame the video stands on, the one before the walk: no light of theirs from there to the end.)
    for (const f of [CUE.WALK - 1, CUE.WALK + 36, CUE.PRESS, SCENE.last]) expect(woundLights(f)).toEqual([])
    for (const f of [CUE.STRAFE + 40, CUE.SWEEP + 50, SLAM_AT.frame + 2, CUE.HIT3 + 4, CUE.STAGE2 + 60, CUE.BEAMS3 + 80, CUE.FIRE + 30]) {
      const l = woundLights(f)
      expect(l.length).toBeGreaterThan(0)
      expect(l.length).toBeLessThanOrEqual(WOUND_LIGHT.most)
      expect(WOUND_LIGHT.most).toBe(6)
      for (let i = 1; i < l.length; i++) expect(lum(l[i]!)).toBeLessThanOrEqual(lum(l[i - 1]!))
      for (const e of l) {
        expect(e.x).toBeGreaterThanOrEqual(0)
        expect(e.x).toBeLessThanOrEqual(PAGE.w)
        expect(e.y).toBeGreaterThanOrEqual(0)
        expect(e.y).toBeLessThanOrEqual(PAGE.h)
        expect(e.reach).toBeGreaterThan(0)
        // Never white: red is the strongest of the three.
        expect(e.r).toBeGreaterThan(e.g)
        expect(e.g).toBeGreaterThan(e.b)
      }
    }
    // While the beam cuts, the strongest light is the trench's head.
    const t = trench()
    const f = CUE.SWEEP + 50
    const head = [...t].reverse().find((s) => s.born <= f)!
    const first = woundLights(f)[0]!
    expect(Math.hypot(first.x - (head.x + PAGE.w / 2), first.y - (PAGE.h / 2 - head.y))).toBeLessThan(1)
    // The same frame, the same lights.
    expect(woundLights(f)).toEqual(woundLights(f))
  })

  it('cuts every pillar of the list at the waist: a stump that stays, an upper part that slides off, falls and lies clear of the kept ground', () => {
    const cuts = pillarCuts()
    const rows = FILM_BREAKS.filter((b) => b.thing === 'pillar' && (b.how === 'cut' || b.how === 'shot'))
    expect(cuts.length).toBe(new Set(rows.map((b) => b.index)).size)
    const side = ARENA.pillar.side
    for (const c of cuts) {
      const row = rows.find((b) => b.index === c.index)!
      expect(c.born).toBe(row.frame)
      expect(c.how).toBe(row.how)
      const share = c.low ? CUT.low.share : 1
      expect(c.waist / ARENA.pillar.high).toBeGreaterThanOrEqual(CUT.waist[c.how][0] * share)
      expect(c.waist / ARENA.pillar.high).toBeLessThanOrEqual(CUT.waist[c.how][1] * share)
      // A beam cuts a column in two and nothing is lost; a shot takes a piece of it away.
      expect(c.waist + c.long).toBeCloseTo(ARENA.pillar.high - CUT.gone[c.how], 6)
      // (The Builder, 8:38 AM MT: a shot pillar's stump is low.)
      if (c.how === 'shot') expect(c.waist).toBeLessThan(ARENA.pillar.high * 0.31)
      // At the cut it stands where it stood.
      const at0 = halfAt(c, 0)
      expect(at0.x).toBeCloseTo(c.x, 6)
      expect(at0.z).toBeCloseTo(c.waist, 6)
      expect(at0.tip).toBe(0)
      // It goes down and never under the floor, and lies for good.
      let last = at0.z
      // (A top thrown off a low stump flies in an arc first.)
      for (let age = 0; age <= c.slide + CUT.fall; age += 1 / 60) { const at = halfAt(c, age); if (!c.low) expect(at.z).toBeLessThanOrEqual(last + 1e-9); expect(at.z - (side / 2) * Math.sin(at.tip)).toBeGreaterThan(-1e-6); last = at.z }
      const rest = halfAt(c, landed(c) + 1 / 60)
      expect(rest.tip).toBeCloseTo(Math.PI / 2, 6)
      expect(rest.z).toBeCloseTo(side / 2, 6)
      expect(halfAt(c, 500)).toEqual(rest)
      for (let s = 0; s <= c.long; s += c.long / 8) {
        const x = rest.x + Math.cos(c.dir) * s + PAGE.w / 2, y = PAGE.h / 2 - (rest.y + Math.sin(c.dir) * s)
        expect(x).toBeGreaterThan(0)
        expect(x).toBeLessThan(PAGE.w)
        expect(y).toBeGreaterThan(0)
        expect(y).toBeLessThan(PAGE.h)
        expect(nearKeep(x, y).d).toBeGreaterThanOrEqual(KEEP.clear)
      }
    }
  })

  it('breaks the shot pillar beside the arrow\'s rest under the close lens low, throws its top to the far side from that lens, and leaves rubble at its foot (the Builder, 10:28 AM MT)', () => {
    const cuts = pillarCuts()
    const close = arrowHalts().filter((a) => a.gap >= ARROW.close)
    expect(close.length).toBeGreaterThan(0)
    const low = cuts.filter((c) => c.low)
    expect(low.length).toBeGreaterThan(0)
    for (const c of low) {
      const px = c.x + PAGE.w / 2, py = PAGE.h / 2 - c.y
      const rest = close.find((a) => Math.hypot(a.x - px, a.y - py) < CUT.low.near)!
      expect(rest).toBeDefined()
      expect(c.how).toBe('shot')
      // A third of a shot stump's height, and never a flat top: the torn face falls by more than a third of the stump across the section.
      expect(c.waist).toBeLessThanOrEqual(ARENA.pillar.high * CUT.waist.shot[1] * CUT.low.share + 1e-9)
      const hs = ARENA.pillar.side / 2
      const tops = [-hs, 0, hs].flatMap((u) => [-hs, 0, hs].map((v) => faceAt(c, u, v)))
      expect(Math.max(...tops) - Math.min(...tops)).toBeGreaterThan(c.waist / 3)
      expect(Math.min(...tops)).toBeGreaterThan(0)
      // The top lies beyond the stump from every lens of the close rows of that rest, all of it farther from the lens than the stump is, and clear of the arrow.
      const lying = halfAt(c, landed(c) + 1)
      for (let f = Math.max(c.born, rest.from); f <= rest.to; f += 4) {
        const l = filmLens(f)
        if (!l || !ARROW.closeRows.includes(l.row)) continue
        const far = Math.hypot(c.x - l.eye[0], c.y - l.eye[1])
        for (let s = 0; s <= c.long; s += c.long / 6) expect(Math.hypot(lying.x + Math.cos(c.dir) * s - l.eye[0], lying.y + Math.sin(c.dir) * s - l.eye[1])).toBeGreaterThan(far + ARENA.pillar.side / 2)
      }
      for (let s = 0; s <= c.long; s += c.long / 6) expect(nearArrow(lying.x + Math.cos(c.dir) * s + PAGE.w / 2, PAGE.h / 2 - (lying.y + Math.sin(c.dir) * s), c.born, ARENA.pillar.side / 2)).toBe(false)
      // Rubble at its foot: small, close by, none where the arrow rests.
      const rubble = stumpRubble(c)
      expect(rubble.length).toBeGreaterThanOrEqual(8)
      for (const r of rubble) {
        expect(r.size).toBeLessThanOrEqual(CUT.low.size[1])
        expect(Math.hypot(r.x - c.x, r.y - c.y)).toBeLessThanOrEqual(CUT.low.far[1])
        expect(nearArrow(r.x + PAGE.w / 2, PAGE.h / 2 - r.y, c.born, r.size / 2)).toBe(false)
      }
    }
    // A shot pillar away from such a rest keeps its height.
    for (const c of cuts.filter((k) => k.how === 'shot' && !k.low)) expect(c.waist / ARENA.pillar.high).toBeGreaterThanOrEqual(CUT.waist.shot[0])
  })

  it('leaves every broken pane jagged remains: low and broken toward its ends with a hole where the shot went through, then low teeth after the blast, and shards that stay', () => {
    const panes = paneCuts()
    expect(panes.length).toBe(PANES.length)
    const high = ARENA.pane.high
    for (const g of panes) {
      const rows = FILM_BREAKS.filter((b) => b.thing === 'pane' && b.index === g.index)
      // The pane bursts on the frame the list gives for its shot (pane.0: CUE.HIT1), and is knocked down on the frame of its blast.
      expect(g.shot).toBe(rows.find((b) => b.how === 'shot')!.frame)
      expect(g.blown).toBe(rows.find((b) => b.how === 'blown')!.frame)
      if (PANES[g.index]!.id === 'pane.0') expect(g.shot).toBe(CUE.HIT1)
      // (The Builder, 8:38 AM MT: a row of 5 to 8 upright jagged shards standing in the rail with gaps; none in the hole the shot left; under 14 pieces of glass in view with those in flight.)
      const [after, last] = g.rail as [typeof g.rail[number], typeof g.rail[number]]
      for (const rail of [after, last]) {
        // (A rail that stands between the film's lens and the arrow from TURN to ROUND2 keeps none: the Builder, 12:16 PM MT.)
        const sight = rail === after && g.shot <= SIGHT.to && g.blown >= SIGHT.from && inSight(PANES[g.index]!.x, (PANES[g.index]!.y0 + PANES[g.index]!.y1) / 2, 200)
        if (!sight) expect(rail.length).toBeGreaterThanOrEqual(5)
        expect(rail.length).toBeLessThanOrEqual(8)
        for (const l of rail) {
          expect(Math.abs(l.s)).toBeLessThanOrEqual(g.long / 2)
          // The Builder's word, 6:01 AM MT: a shot pane comes down; no strip of it is left standing tall.
          expect(l.high).toBeLessThan(high * 0.16)
          expect(l.w).toBeLessThan(l.high)
        }
      }
      for (const l of after) expect(Math.abs(l.s - g.cross)).toBeGreaterThanOrEqual(GLASS.shot.gap)
      // What flies is small: most of it under 9 px of the floor (some 40 px of the film's frame), two pieces bigger.
      expect(g.shards.filter((p) => p.size > GLASS.shard[1]).length).toBeLessThanOrEqual(GLASS.big * 2)
      for (const p of g.shards) expect(p.size).toBeLessThanOrEqual(GLASS.bigger[1])
      // A shot's shards leave the two sides of the hole, not its middle, and none from over 150 px up (the bar).
      for (const p of g.shards.filter((q) => q.born === g.shot && g.shot !== g.blown)) { expect(Math.abs(p.from - g.cross)).toBeGreaterThan(GLASS.shot.gap); expect(p.high).toBeLessThan(160) }
      expect(g.shards.length).toBe(GLASS.shards * 2)
      // The burst (the Builder, 9:14 AM MT): 20 to 30 pieces in the air after a shot, six of them large; they leave the two sides of the hole, go on outward along the rail and away from the boss, and none starts higher than the hole's top (the bar is above).
      if (g.shot !== g.blown) {
        expect(g.burst.length + GLASS.shards).toBeGreaterThanOrEqual(20)
        expect(g.burst.length + GLASS.shards).toBeLessThanOrEqual(30)
        expect(g.burst.filter((p) => p.size >= GLASS.burst.bigger[0]).length).toBe(6)
        for (const p of g.burst) {
          expect(Math.abs(p.from - g.cross)).toBeGreaterThan(GLASS.shot.gap)
          expect(Math.sign(p.dy)).toBe(Math.sign(p.from - g.cross))
          expect(Math.sign(p.dx)).toBe(Math.sign(g.x))
          expect(p.high).toBeLessThan(GLASS.ring.high + 12)
        }
      }
      for (const p of g.shards) {
        const x = p.x + PAGE.w / 2, y = PAGE.h / 2 - p.y
        expect(x).toBeGreaterThanOrEqual(12)
        expect(x).toBeLessThanOrEqual(PAGE.w - 12)
        expect(y).toBeGreaterThanOrEqual(12)
        expect(y).toBeLessThanOrEqual(PAGE.h - 12)
        expect(nearKeep(x, y).d).toBeGreaterThan(KEEP.clear - 1)
      }
    }
  })

  it('takes the old stumps and teeth away only while there is a film frame, and gives them back after', () => {
    const fake = new THREE.MeshPhysicalMaterial()
    const kit = { standing: fake, fallen: fake, broken: fake } as never
    const spy = vi.mocked(setOldStands)
    const w = makeFilmWounds(7, kit)
    spy.mockClear()
    w.pose({} as never, 0)
    expect(spy).toHaveBeenLastCalledWith(true)
    setFilmFrame(CUE.SWEEP + 40)
    try {
      w.pose({} as never, 0)
      expect(spy).toHaveBeenLastCalledWith(false)
      expect(w.object.visible).toBe(true)
    } finally {
      setFilmFrame(null)
    }
    w.pose({} as never, 0)
    expect(spy).toHaveBeenLastCalledWith(true)
    expect(w.object.visible).toBe(false)
    // In the arena's root only while a film frame is drawn: the live tree of bodies is the one it was.
    const holder = new THREE.Group()
    const hung = makeFilmWounds(7, kit, holder)
    hung.pose({} as never, 0)
    expect(holder.children.length).toBe(0)
    setFilmFrame(CUE.SWEEP + 40)
    try { hung.pose({} as never, 0); expect(holder.children).toEqual([hung.object]) } finally { setFilmFrame(null) }
    hung.pose({} as never, 0)
    expect(holder.children.length).toBe(0)
    hung.dispose()
    // Without the kit there are no stands of mine, and the old ones stay even in the film.
    const bare = makeFilmWounds(7)
    setFilmFrame(CUE.SWEEP + 40)
    try { bare.pose({} as never, 0); expect(spy).toHaveBeenLastCalledWith(true) } finally { setFilmFrame(null) }
    w.dispose()
    bare.dispose()
    fake.dispose()
  })

  it('keeps clear ground round the arrow wherever the film\'s script rests it', () => {
    // The halts are read from the camera helper's arrowAt, no place of them is written here.
    // (Not the places kept for the words over the fallen button, the Builder at 5:51 PM MT: they are no rest of the arrow's, the script's path does not carry them and their gap is their own;
    //  tests/c8-wounds-furrow.test.ts holds them. Every rest of the arrow is held here as before.)
    const halts = arrowHalts().filter((a) => !wordPlaces().some((q) => q.x === a.x && q.y === a.y && q.from === a.from && q.gap === a.gap))
    expect(halts.length).toBeGreaterThan(5)
    // (All but the last: the place it stands for the finish comes from the finish itself, which the script's path does not carry.)
    const fin = finishPlace()
    for (const a of halts) {
      if (a.x === fin.x && a.y === fin.y && a.from === fin.from) continue
      const mid = hisPlaces(Math.round((a.from + a.to) / 2))
      expect(Math.min(...mid.map((q) => Math.hypot(q.x - a.x, q.y - a.y))), `the rest at (${a.x.toFixed(0)},${a.y.toFixed(0)}) from ${a.from} to ${a.to}`).toBeLessThanOrEqual(ARROW.gap / 2 + ARROW.slow)
    }
    // Where the film's lens lies low beside the arrow in the change (the camera helper, 8:00 AM MT) the clear ground is wider.
    const change = ROWS.filter((r) => ARROW.closeRows.includes(r.name))
    expect(change.length).toBe(ARROW.closeRows.length)
    const wide = halts.filter((a) => change.some((r) => a.to >= r.from && a.from < r.until))
    expect(wide.length).toBeGreaterThan(0)
    for (const a of halts) expect(a.gap).toBe(wide.includes(a) ? ARROW.close : ARROW.gap)
    expect(ARROW.close).toBeGreaterThanOrEqual(80)
    // From the slam's hit to round two the arrow rests for most of the time, so the gap is a real promise there.
    // (Seated again on the camera helper's b029f52a: from ROUND2 to FALL the arrow now fights and rests only about a quarter of the frames, MEASURED 0.24; before it was at rest over 0.7 of HIT2 to FALL.
    //  The same bound is kept where it still rests, and every rest of round two is still counted and still has its gap, the wider one under the lenses the camera helper named.)
    const share = (from: number, to: number): number => { let rests = 0; for (let f = from; f <= to; f++) if (halts.some((a) => f >= a.from && f <= a.to)) rests++; return rests / (to - from) }
    expect(share(CUE.HIT2, CUE.ROUND2)).toBeGreaterThan(0.7)
    const fight = halts.filter((a) => a.from >= CUE.ROUND2 && a.to <= CUE.ARMS)
    expect(fight.length).toBeGreaterThanOrEqual(8)
    expect(fight.filter((a) => a.gap === ARROW.close).length).toBeGreaterThanOrEqual(4)
    const page = (x: number, y: number) => ({ x: x + PAGE.w / 2, y: PAGE.h / 2 - y })
    const line = trench()
    const lumps = [...HOLES.flatMap((o, n) => rubbleOf(o, n)), ...slamRubble(0), ...trenchRubble(line)]
    expect(lumps.length).toBeGreaterThan(200)
    for (const l of lumps) { const p = page(l.x, l.y); expect(nearArrow(p.x, p.y, l.born, 0), `piece at ${Math.round(p.x)},${Math.round(p.y)} from ${l.born}`).toBe(false) }
    for (const w of slamPlates(0)) { const p = page(w.x, w.y); expect(nearArrow(p.x, p.y, SLAM_AT.frame, 0)).toBe(false) }
    HOLES.forEach((o, n) => { for (const w of wedgesOf(o, n)) { const p = page(w.x, w.y); expect(nearArrow(p.x, p.y, o.born, 0)).toBe(false) } })
    // Nor a crack: it bends round the clear ground.
    const cracks = [...slamCracks(), ...HOLES.flatMap((o) => cracksOf(o))]
    expect(cracks.length).toBeGreaterThan(30)
    for (const c of cracks) for (const q of c.pts) { const p = page(q.x, q.y); expect(nearArrow(p.x, p.y, c.born, 0), `crack at ${Math.round(p.x)},${Math.round(p.y)} from ${c.born}`).toBe(false) }
    for (const pane of paneCuts()) for (const sh of pane.shards) { const p = page(sh.x, sh.y); expect(nearArrow(p.x, p.y, sh.born, GLASS.clear - ARROW.gap), `shard at ${Math.round(p.x)},${Math.round(p.y)} from ${sh.born}`).toBe(false) }
  })
  it('keeps the glass few and small round the arrow: at most two pieces within 150 px of a place the film rests it, none longer than half the arrow', () => {
    for (const p of paneCuts()) {
      const near = p.shards.filter((s) => arrowHalts().some((a) => a.to >= s.born && Math.hypot(s.x + PAGE.w / 2 - a.x, PAGE.h / 2 - s.y - a.y) - s.size / 2 < GLASS.near))
      expect(near.length).toBeLessThanOrEqual(GLASS.few)
      for (const s of near) expect(s.size).toBeLessThanOrEqual(GLASS.small)
    }
  })

  it('leaves slag and chunks of glass on the lips of the beam\'s furrow, no glass of it near a place the film rests the arrow', () => {
    // (The Builder, 9:56 AM MT: lumps of slag and glass chunks on the furrow's lips.)
    const r = trenchRubble(trench())
    const S = WOUND.trench.slag
    const slag = r.filter((l) => l.size >= S.size[0]), glass = trenchGlass(trench())
    expect(slag.length).toBeGreaterThan(20)
    expect(r.some((l) => l.glass)).toBe(false)
    // (The Builder, 10:30 AM MT: the glass on the lips is LARGE, a fifth of the trench's width and more.)
    expect(glass.length).toBeGreaterThan(5)
    for (const l of glass) {
      const n = trench().findIndex((s) => s.x === l.x0 && s.y === l.y0)
      expect(l.size).toBeGreaterThanOrEqual((2 * charHalf(n)) / 5)
      for (const a of arrowHalts()) expect(Math.hypot(l.x + PAGE.w / 2 - a.x, PAGE.h / 2 - l.y - a.y) - l.size / 2).toBeGreaterThan(150)
    }
    // And the glow lies in patches: forks are marked as knots, none by a resting arrow.
    const m = trenchMolten(trench())
    expect(m.filter((c) => c.fork).length).toBeGreaterThan(20)
    expect(WOUND.trench.molten.gap[0]).toBeGreaterThanOrEqual(WOUND.trench.molten.island[0])
    expect(WOUND.trench.molten.gap[1]).toBeGreaterThanOrEqual(WOUND.trench.molten.island[1])
  })

  it('throws a few large panes with the burst of a shot pane, each at least twice the size of the other large pieces, none starting inside the hole', () => {
    // (The Builder, 9:56 AM MT: for the first 10 frames a few large panes turning near the lens, at least twice the size.)
    const B = GLASS.burst
    expect(B.pane[0]).toBeGreaterThanOrEqual(2 * B.bigger[0])
    expect(B.pane[1]).toBeGreaterThanOrEqual(2 * B.bigger[1])
    for (const p of paneCuts()) {
      if (!p.burst.length) continue
      const panes = p.burst.filter((f) => f.pane)
      expect(panes.length).toBe(B.panes)
      for (const f of panes) {
        expect(f.size).toBeGreaterThanOrEqual(B.pane[0])
        // Its nearer end is no closer to the hole's middle than the rim it left, and it goes on outward.
        expect(Math.hypot(f.from - p.cross, f.high - GLASS.ring.high) - f.size / 2).toBeGreaterThanOrEqual(GLASS.ring.r[0] - 1 - f.size * 0.07)
        expect(Math.sign(f.dy)).toBe(Math.sign(f.from - p.cross))
      }
    }
  })

  it('lifts three to five larger plates on the lens\'s side of the arrow after the slam, none on the arrow\'s clear ground', () => {
    const foot = HOLES.findIndex((o) => o.kind === 'slam')
    const plates = slamFront(foot)
    expect(plates.length).toBeGreaterThanOrEqual(3)
    expect(plates.length).toBeLessThanOrEqual(5)
    for (const w of plates) {
      const run = w.long * Math.cos(w.tip)
      for (const k of [0, 0.5, 1]) {
        const x = w.x - Math.cos(w.out) * run * k + PAGE.w / 2, y = PAGE.h / 2 - (w.y - Math.sin(w.out) * run * k)
        expect(nearArrow(x, y, SLAM_AT.frame, 0)).toBe(false)
      }
      expect(w.long * Math.sin(w.tip) + w.thick).toBeLessThan(42)
    }
  })

  it('keeps the place the arrow stands for the finish clear: nothing over 20 high within 160 px, nothing between it and the low lens, from ARMS to PRESS', () => {
    // (The Builder, 10:13 AM MT, after the camera helper found four lifted plates of a hole before the arrow at 9700 and 9760.)
    const f = finishPlace()
    expect(f.from).toBe(CUE.ARMS)
    expect(f.to).toBe(CUE.PRESS)
    expect(arrowHalts().some((a) => a.x === f.x && a.y === f.y && a.from === CUE.ARMS && a.to === CUE.PRESS)).toBe(true)
    const foot = HOLES.findIndex((o) => o.kind === 'slam')
    const plates = [...HOLES.flatMap((o, n) => wedgesOf(o, n)), ...slamPlates(foot), ...slamFront(foot)]
    const topOf = (w: (typeof plates)[number]): number => w.long * Math.sin(w.tip) + w.thick
    let near = 0
    for (const w of plates) {
      // The plate from its foot on the rim to its tip.
      const run = w.long * Math.cos(w.tip)
      for (const k of [0, 0.5, 1]) {
        const x = w.x - Math.cos(w.out) * run * k + PAGE.w / 2, y = PAGE.h / 2 - (w.y - Math.sin(w.out) * run * k)
        if (Math.hypot(x - f.x, y - f.y) < FINISH.reach) { near++; expect(topOf(w)).toBeLessThanOrEqual(FINISH.high) }
      }
    }
    // The hole beside it keeps its plates, laid flat.
    expect(near).toBeGreaterThan(0)
    // The thrown lumps there are small, and no cut pillar or its fallen half lies there.
    for (const o of HOLES) for (const l of rubbleOf(o, HOLES.indexOf(o))) if (Math.hypot(l.x + PAGE.w / 2 - f.x, PAGE.h / 2 - l.y - f.y) < FINISH.reach) expect(l.size).toBeLessThanOrEqual(FINISH.high)
    for (const l of trenchRubble(trench())) if (Math.hypot(l.x + PAGE.w / 2 - f.x, PAGE.h / 2 - l.y - f.y) < FINISH.reach) expect(l.size * l.flat).toBeLessThanOrEqual(FINISH.high)
    for (const c of pillarCuts()) expect(Math.hypot(c.x + PAGE.w / 2 - f.x, PAGE.h / 2 - c.y - f.y)).toBeGreaterThan(FINISH.reach)
    // The low lens of the finish, as the finish's own camera gives it for the film: no plate stands in the line from it to the arrow (its feet to its head).
    const marks = marksOf(true, 0, -1, (CUE.FIRE - CUE.ARMS) / SCENE.fps)
    let lows = 0
    for (let frame = CUE.ARMS; frame <= CUE.PRESS; frame += 2) {
      const shot = finishShot((frame - CUE.ARMS) / SCENE.fps, marks)
      if (!shot || shot.pose.eye[2] > 160) continue
      lows++
      const eye = shot.pose.eye
      for (const w of plates) {
        const top = topOf(w), half = Math.max(w.long, w.wide) / 2
        const mx = w.x - Math.cos(w.out) * w.long * Math.cos(w.tip) * 0.5, my = w.y - Math.sin(w.out) * w.long * Math.cos(w.tip) * 0.5
        for (const up of [0, 30, 60]) for (let k = 0.02; k < 1; k += 0.02) {
          const x = eye[0] + (f.x - PAGE.w / 2 - eye[0]) * k, y = eye[1] + (PAGE.h / 2 - f.y - eye[1]) * k, z = eye[2] + (up - eye[2]) * k
          if (Math.hypot(x - mx, y - my) < half) expect(z, `plate of hole ${w.hole} at film frame ${frame}`).toBeGreaterThan(top)
        }
      }
    }
    expect(lows).toBeGreaterThan(60)
  })

  it('lets the power-up burst blow every shard and chip near the arrow outward, and leaves the rest where it lies', () => {
    // (The Builder, 9:14 AM MT: the burst at 8747 to 8760 blows every shard and chip within about 160 px of the arrow outward.)
    const a = arrowAt(CUE.POWERUP)!
    for (let k = 0; k < 40; k++) {
      const r = 8 + k * 6, t = k * 1.7, x = a.x + r * Math.cos(t), y = a.y + r * Math.sin(t)
      expect(blownOut(x, y, CUE.POWERUP, k / 40)).toEqual({ x, y, z: 0 })
      const end = blownOut(x, y, CUE.POWERUP + BURST.long, k / 40)
      // Blown out of the reach, and not onto a place the arrow rests at later; what lay further off stays.
      if (r < BURST.reach) { expect(Math.hypot(end.x - a.x, end.y - a.y)).toBeGreaterThanOrEqual(BURST.reach); expect(nearArrow(end.x, end.y, CUE.POWERUP)).toBe(false) }
      else expect(end).toEqual({ x, y, z: 0 })
      expect(end.z).toBe(0)
    }
  })
  it('keeps every glowing fissure of the slam well off the places the arrow rests at afterwards', () => {
    // (The Builder, 9:14 AM MT: the glowing fissure of the slam under the arrow at 8252. A dry crack keeps the arrow's gap; a glowing one keeps ARROW.hot more.)
    let least = Infinity
    for (const c of slamCracks()) {
      if (c.hot <= 0) continue
      for (const a of arrowHalts()) {
        if (a.to < c.born) continue
        for (const p of c.pts) least = Math.min(least, Math.hypot(p.x + PAGE.w / 2 - a.x, PAGE.h / 2 - p.y - a.y) - p.w / 2 - a.gap)
      }
    }
    expect(least).toBeGreaterThanOrEqual(ARROW.hot - 6)
  })
  it('lifts the slam\'s plates as the boss helper\'s shock wall reaches them, nearest first', () => {
    // (The Builder, by the boss helper at 7:50 AM MT: my plates lift to the wall as it passes. Its shockAt and SHOCK are read, not copied.)
    let start = CUE.SLAM
    while (!shockAt(start, 'slam')) start++
    const foot = HOLES.findIndex((o) => o.kind === 'slam')
    const plates = slamPlates(foot)
    expect(plates.length).toBeGreaterThan(10)
    for (const w of plates) {
      const d = Math.hypot(w.x - SLAM_AT.x, w.y - SLAM_AT.y)
      expect(w.from).toBeGreaterThanOrEqual(start)
      // The wall is at the plate, to within a frame of its run, when the plate lifts (or the plate's own crack opened later).
      const wall = shockAt(Math.round(wallAt(d)), 'slam')
      if (wall) expect(Math.abs(wall.r - d)).toBeLessThan(SHOCK.slam.far / SHOCK.slam.long * 2 + 1)
      expect(w.from!).toBeGreaterThanOrEqual(wallAt(d) - 0.001)
    }
    const near = plates.filter((w) => Math.hypot(w.x - SLAM_AT.x, w.y - SLAM_AT.y) < 200), far = plates.filter((w) => Math.hypot(w.x - SLAM_AT.x, w.y - SLAM_AT.y) > 600)
    if (near.length && far.length) expect(Math.max(...near.map((w) => w.from!))).toBeLessThan(Math.min(...far.map((w) => w.from!)))
  })
})

describe('the standing glass and the lens (the Builder, 12:16 PM MT)', () => {
  it('leaves no shard standing in a rail between the film\'s lens and the arrow from TURN to ROUND2', () => {
    expect(SIGHT.from).toBe(CUE.TURN)
    expect(SIGHT.to).toBe(CUE.ROUND2)
    // The arrow's own place is in the sight; a place far behind the lens is not.
    const a = arrowAt(CUE.TURN + 60)!
    expect(inSight(a.x, a.y)).toBe(true)
    expect(inSight(PAGE.w - 40, 40)).toBe(false)
    let standing = 0
    for (const c of paneCuts()) {
      const p = PANES[c.index]!, mid = (p.y0 + p.y1) / 2
      c.rail.forEach((rail, stage) => {
        const from = stage === 0 ? c.shot : c.blown, to = stage === 0 ? c.blown : Infinity
        for (const t of rail) { standing++; if (from <= SIGHT.to && to >= SIGHT.from) expect(inSight(p.x, mid - t.s, t.w / 2)).toBe(false) }
      })
    }
    // Shards still stand in the rails elsewhere.
    expect(standing).toBeGreaterThanOrEqual(5)
  })
})
