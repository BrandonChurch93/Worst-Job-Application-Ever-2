import { describe, expect, it } from 'vitest'
import { ARENA, PAGE, PANES, PILLARS } from '../src/arena/layout'
import { STANDS, brokenBy } from '../src/arena/solids'
import { FILM_BREAKS, FIRST_ID, STRAFED, SWEEP, SWEPT, THROWN, brokenAt, downOf, firstOf, sweepAngleAt, sweepFrameOf, sweepReach, tally, viewBreaks } from '../src/boss/film/breaks'
import { CUE, SAID, SCENE, cueEnd } from '../src/boss/film/cues'

const HOME = { x: 960, y: 548 }

describe('the one list of breaks of the film fight', () => {
  it('is in the order of the film and its ids are its own', () => {
    for (let i = 1; i < FILM_BREAKS.length; i++) expect(FILM_BREAKS[i]!.frame).toBeGreaterThanOrEqual(FILM_BREAKS[i - 1]!.frame)
    expect(FILM_BREAKS.every((b, i) => b.id === FIRST_ID + i)).toBe(true)
    expect(FILM_BREAKS.every((b) => b.frame >= CUE.STRAFE && b.frame <= CUE.FALL)).toBe(true)
    expect(FILM_BREAKS.every((b) => b.x >= 0 && b.x <= PAGE.w && b.y >= 0 && b.y <= PAGE.h)).toBe(true)
  })

  it('never heals: what is broken at a frame is broken at every later frame', () => {
    let before = 0
    for (let f = SCENE.first; f <= SCENE.last; f += 7) {
      const now = brokenAt(f).length
      expect(now).toBeGreaterThanOrEqual(before)
      before = now
      const t = tally(f)
      expect(t.pillar.whole + t.pillar.hurt + t.pillar.down).toBe(PILLARS.length)
    }
    for (let i = 0; i < PILLARS.length; i++) for (let f = CUE.STRAFE; f < SCENE.last; f += 11) if (downOf('pillar', i, f)) expect(downOf('pillar', i, f + 11)).toEqual(downOf('pillar', i, f))
  })

  it('at the fall no pillar and no pane stands whole, and no gun', () => {
    const t = tally(CUE.FALL)
    expect(t.pillar).toEqual({ whole: 0, hurt: 0, down: PILLARS.length })
    expect(t.pane).toEqual({ whole: 0, hurt: 0, down: PANES.length })
    expect(t.gun.whole).toBe(0)
    expect(t.slab.whole).toBe(0)
    expect(tally(CUE.STRAFE - 1).pillar.whole).toBe(PILLARS.length)
  })

  it('keeps the three things the arrow is thrown at and the strafe takes', () => {
    const pane = (id: string): number => PANES.findIndex((p) => p.id === id)
    const pillar = (id: string): number => PILLARS.findIndex((p) => p.id === id)
    expect(firstOf('pane', pane(STRAFED.pane), SCENE.last)!.cue).toBe('STRAFE')
    expect(firstOf('pane', pane(STRAFED.pane), SCENE.last)!.frame).toBeLessThanOrEqual(SAID.guarantee)
    expect(firstOf('pillar', pillar(STRAFED.pillar), SCENE.last)!.frame).toBeLessThanOrEqual(SAID.guarantee)
    expect(firstOf('pane', pane(THROWN.pane), SCENE.last)!.cue).toBe('HIT1')
    expect(firstOf('pillar', pillar(THROWN.pillar), SCENE.last)!.cue).toBe('HIT3')
    expect(STRAFED.pane).toBe('pane.1')
    expect(THROWN).toEqual({ pane: 'pane.0', pillar: 'pillar.4' })
  })

  it('the sweep cuts every pillar its beam reaches and no other', () => {
    const half = Math.hypot(ARENA.pillar.side, ARENA.pillar.side) / 2
    const reached: string[] = []
    for (const p of PILLARS) {
      const d = Math.hypot(p.x - HOME.x, p.y - HOME.y)
      const f = sweepFrameOf(p.x, p.y)
      const wide = (Math.asin((half + SWEEP.wide / 2) / d) / (SWEEP.turn * Math.PI / 180)) * (cueEnd('SWEEP') - CUE.SWEEP)
      const inArc = f + wide >= CUE.SWEEP && f - wide <= cueEnd('SWEEP')
      if (inArc && d - half <= sweepReach(Math.atan2(p.y - HOME.y, p.x - HOME.x))) reached.push(p.id)
    }
    expect(reached.sort()).toEqual([...SWEPT].sort())
    const cuts = FILM_BREAKS.filter((b) => b.cue === 'SWEEP')
    expect(cuts.map((b) => b.arena)).toEqual([...SWEPT])
    expect(cuts.every((b) => b.how === 'cut' && b.frame > CUE.SWEEP && b.frame < cueEnd('SWEEP'))).toBe(true)
    for (const b of cuts) expect(Math.abs(Math.atan2(Math.sin(sweepAngleAt(b.frame) - Math.atan2(b.y - HOME.y, b.x - HOME.x)), Math.cos(sweepAngleAt(b.frame) - Math.atan2(b.y - HOME.y, b.x - HOME.x))))).toBeLessThan(0.03)
  })

  it('gives the arena one line through each thing that is down, at the time its frame comes', () => {
    const lines = viewBreaks(CUE.FALL, 100)
    expect(lines.length).toBe(PILLARS.length + PANES.length)
    for (const s of STANDS) expect(brokenBy(lines, 100, s)).not.toBeNull()
    expect(viewBreaks(CUE.STRAFE - 1, 5)).toEqual([])
    const one = viewBreaks(CUE.HIT1, 9)
    for (const k of one) expect(k.at).toBeLessThanOrEqual(9)
    const later = viewBreaks(CUE.FALL, 9 + (CUE.FALL - CUE.HIT1) / SCENE.fps)
    one.forEach((k, i) => expect(later[i]!.at).toBeCloseTo(k.at, 9))
  })
})
