import { describe, expect, it } from 'vitest'
import { BLOWS } from '../src/cursor/film/blows'
import { PLACE2, bossPlaceAt, stateAt } from '../src/boss/film/act'
import { ANSWER, blowSparks, dentsAt, staggerAt, staggerOf, tornAt } from '../src/boss/film/blows-answer'
import { CUE } from '../src/boss/film/cues'
import { FELL, FILM_BREAKS } from '../src/boss/film/breaks'
import { LEFT } from '../src/boss/look1/pose'
import { FALLEN } from '../src/boss/plan'
import { KEEP } from '../src/arena/clear'
import { BODY, feetAt, hullTopAt } from '../src/boss/film/top'
import { TALL } from '../src/boss/look1/dread'

const mean = (from: number, to: number, of: (f: number) => number): number => { let s = 0; for (let f = from; f < to; f++) s += of(f); return s / (to - from) }

describe('the boss answers the blows of the list and nothing else', () => {
  const first = BLOWS[0]!, last = BLOWS[BLOWS.length - 1]!

  it('the list is in order of its frames and lies inside round two', () => {
    for (let i = 1; i < BLOWS.length; i++) expect(BLOWS[i]!.frame).toBeGreaterThanOrEqual(BLOWS[i - 1]!.frame)
    expect(first.frame).toBeGreaterThanOrEqual(CUE.ROUND2)
    expect(last.frame).toBeLessThan(CUE.FALL)
  })

  it('stands still before the first blow and again once the last has rung out', () => {
    for (const f of [first.frame - 1, last.frame + ANSWER.stagger.rest]) expect(staggerAt(f)).toEqual({ x: 0, y: 0, pitch: 0, roll: 0, helm: 0, dip: 0 })
  })

  it('is knocked the way each blow travels on the frame it lands, the forebody thrown up, and is at rest again after', () => {
    BLOWS.forEach((b, i) => {
      const at = staggerOf(b, i, 0)!
      if ((b.down ?? 0) < 1) expect(at.x * b.from[0] + at.y * b.from[1]).toBeGreaterThan(0)
      if ((b.down ?? 0) > 0) expect(at.dip).toBeGreaterThan(0); else expect(at.pitch).toBeGreaterThan(0)
      expect(staggerOf(b, i, ANSWER.stagger.rest)).toBeNull()
      expect(staggerOf(b, i, -1)).toBeNull()
      for (let age = 0; age < ANSWER.stagger.rest; age++) expect(staggerOf(b, i, age)!.dip).toBeGreaterThanOrEqual(0)
    })
  })

  it('keeps every dent: one more with each blow, none ever gone, none ever cold', () => {
    let had = 0
    for (let f = first.frame - 2; f <= CUE.ARMS; f += 3) {
      const d = dentsAt(f)
      expect(d.length).toBe(BLOWS.filter((b) => b.frame <= f).length)
      expect(d.length).toBeGreaterThanOrEqual(had)
      had = d.length
      for (const w of d) { expect(w.heat).toBeGreaterThanOrEqual(ANSWER.dent.keep); expect(w.heat).toBeLessThanOrEqual(1) }
    }
    expect(had).toBe(BLOWS.length)
  })

  it('flashes for at most three frames and no wider than 40 px, and the sparks are out after their life', () => {
    for (const b of BLOWS) {
      for (let age = 0; age <= ANSWER.sparks.life + 2; age++) {
        const s = blowSparks(b.frame + age).find((x) => x.index === BLOWS.indexOf(b))
        if (age > ANSWER.sparks.life) { expect(s).toBeUndefined(); continue }
        expect(s).toBeDefined()
        expect(s!.flash).toBeLessThanOrEqual(40)
        if (age >= 3) expect(s!.flash).toBe(0)
      }
    }
  })

  it('tears a plate only under the heaviest blows', () => {
    expect(tornAt(CUE.ARMS).length).toBe(BLOWS.filter((b) => b.force >= ANSWER.torn.force).length)
    expect(tornAt(first.frame - 1).length).toBe(0)
  })
})

describe('the body shows how the fight stands', () => {
  it('is full and steady until the third hit', () => {
    for (let f = CUE.FORMED; f < CUE.HIT3; f++) expect(stateAt(f)).toEqual({ lit: 1, sputter: 0 })
  })

  it('flickers after it: mostly lit, dropping out for a few frames at a time', () => {
    let low = 0
    for (let f = CUE.HIT3; f < CUE.VOLLEY; f++) { const s = stateAt(f); expect(s.lit).toBeGreaterThan(0.4); if (s.lit < 0.7) low++ }
    expect(low).toBeGreaterThan(20)
    expect(low).toBeLessThan((CUE.VOLLEY - CUE.HIT3) / 2)
  })

  it('gutters before the fall: darker than the flicker, darker still at the end, the vents coughing', () => {
    const flicker = mean(CUE.HIT3, CUE.VOLLEY, (f) => stateAt(f).lit)
    const early = mean(CUE.VOLLEY, CUE.VOLLEY + 40, (f) => stateAt(f).lit)
    const late = mean(CUE.FALL - 40, CUE.FALL, (f) => stateAt(f).lit)
    expect(early).toBeLessThan(flicker)
    expect(late).toBeLessThan(early)
    expect(mean(CUE.VOLLEY, CUE.FALL, (f) => (stateAt(f).sputter > 0 ? 1 : 0))).toBeGreaterThan(0.1)
  })
})

describe('where the boss stands in round two', () => {
  it('is the table at its own frames and moves evenly between them', () => {
    for (const [frame, x, y] of PLACE2) { const at = bossPlaceAt(frame); expect([at.x, at.y]).toEqual([x, y]) }
    const a = bossPlaceAt(8899)
    expect(a.x).toBeCloseTo(921, 0)
  })

  it('is thrown in the fall to the place of the press, and the crater of the fall is left clear of the button', () => {
    const fell = bossPlaceAt(CUE.FALL), down = bossPlaceAt(CUE.DOWN), late = bossPlaceAt(CUE.PRESS)
    expect([fell.x, fell.y]).toEqual([FELL.x, FELL.y])
    expect([down.x, down.y]).toEqual([LEFT.x, LEFT.y])
    expect([late.x, late.y]).toEqual([FALLEN.x, FALLEN.y])
    const crater = FILM_BREAKS.find((b) => b.arena === 'fall.0')!
    expect(Math.hypot(crater.x - LEFT.x, crater.y - LEFT.y)).toBeGreaterThan(KEEP.clear)
  })

  it('has a back to stand on: the deck beside the long barrel, the barrel along the middle, the helm ahead, nothing beyond the hull', () => {
    expect(BODY.risen).toBe(TALL.rise - TALL.drop)
    expect(BODY.spread).toBe(TALL.spread)
    const f = 9200, at = bossPlaceAt(f), c = Math.cos(at.heading), s = Math.sin(at.heading)
    const to = (fwd: number, left: number): [number, number] => [at.x + fwd * c + left * s, at.y + fwd * s - left * c]
    expect(hullTopAt(f, ...to(0, 0))).toBeCloseTo(186, 0)
    expect(hullTopAt(f, ...to(0, 40))).toBeCloseTo(131, 0)
    expect(hullTopAt(f, ...to(100, 0))).toBeCloseTo(237, 0)
    expect(hullTopAt(f, ...to(0, 80))).toBeNull()
    expect(hullTopAt(f, ...to(-200, 0))).toBeNull()
    for (const foot of feetAt(8900)) { const r = Math.hypot(foot.x - bossPlaceAt(8900).x, foot.y - bossPlaceAt(8900).y); expect(r).toBeGreaterThan(245); expect(r).toBeLessThan(260) }
  })
})
