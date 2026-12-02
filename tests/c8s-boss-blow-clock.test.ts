import { describe, expect, it } from 'vitest'
import { BLOWS } from '../src/cursor/film/blows'
import { fightClock } from '../src/boss/fight/score'
import { ANSWER, blowClock, blowFile, blowSparks, blowsLast, dentsAt, handClear, staggerAt, tornAt } from '../src/boss/film/blows-answer'
import { eyeHotAt } from '../src/boss/film/top'
import { CUE } from '../src/boss/film/cues'

const ASKED = { from: 10069, until: 10436 } as const
const STILL = { x: 0, y: 0, pitch: 0, roll: 0, helm: 0, dip: 0 }

describe('the blows of the fight are asked by the frame of the file, with the fight\'s length off', () => {
  it('has the file\'s frame as the fight\'s own frame, and a table that runs past the fight\'s room in the file', () => {
    for (const f of [CUE.ROUND2, CUE.ARMS - 1, CUE.ARMS, CUE.WALK, CUE.PRESS]) expect(fightClock(f)).toBe(f)
    expect(blowsLast()).toBe(CUE.ARMS - 1)
    expect(BLOWS.some((b) => b.frame >= CUE.ARMS)).toBe(true)
    expect(BLOWS.some((b) => b.frame > ASKED.from - ANSWER.sparks.life && b.frame <= ASKED.until)).toBe(true)
  })

  it('throws no spark of a blow of the table on any frame from the arms cue to the end of the press, the walk and the tail of the press among them', () => {
    expect(CUE.ARMS + ANSWER.sparks.life).toBeLessThan(ASKED.from)
    const until = Math.max(ASKED.until, CUE.PRESS + ASKED.until - ASKED.from)
    for (let f = CUE.ARMS + ANSWER.sparks.life + 1; f <= until; f++) expect(blowSparks(f).filter((s) => s.index < ANSWER.own), `frame ${f}`).toEqual([])
    for (let f = ASKED.from; f <= ASKED.until; f++) expect(blowSparks(f).filter((s) => s.index < ANSWER.own), `frame ${f}`).toEqual([])
  })

  it('takes no blow the file never reaches: no stagger, no new dent, no torn plate, no hot eye and no fist to clear after the last blow inside the room', () => {
    const inside = BLOWS.filter((b) => b.frame <= blowsLast())
    expect(inside.length).toBeGreaterThan(0)
    expect(inside.length).toBeLessThan(BLOWS.length)
    const strong = inside.filter((b) => b.force >= ANSWER.torn.force).length
    for (let f = ASKED.from; f <= ASKED.until; f++) {
      expect(staggerAt(f), `frame ${f}`).toEqual(STILL)
      expect(dentsAt(f).length, `frame ${f}`).toBe(inside.length)
      expect(tornAt(f).length, `frame ${f}`).toBe(strong)
      expect(eyeHotAt(f).heat, `frame ${f}`).toBe(0)
      expect(handClear(f, 0, 0), `frame ${f}`).toBeGreaterThan(0)
    }
  })

  it('finds each blow inside the room on its own frame, and its sparks from that frame for their life', () => {
    BLOWS.forEach((b, i) => {
      if (b.frame > blowsLast()) return
      expect(blowClock(blowFile(b.frame))).toBe(b.frame)
      expect(blowSparks(blowFile(b.frame) - 1).some((s) => s.index === i)).toBe(false)
      expect(blowSparks(blowFile(b.frame)).find((s) => s.index === i)?.age).toBe(0)
      expect(blowSparks(blowFile(b.frame) + ANSWER.sparks.life + 1).some((s) => s.index === i)).toBe(false)
    })
  })
})
