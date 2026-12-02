await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FIGHT_BEFORE, fileFilm, setPlayedFrame } from '../src/film/fight'
import { BLOWS } from '../src/cursor/film/blows'
import { fightClock } from '../src/boss/fight/score'
import { ANSWER, blowFile, blowSparks, blowsLast, handClear, staggerAt } from '../src/boss/film/blows-answer'
import { EYE } from '../src/boss/look1/dread'
import { CUE } from '../src/boss/film/cues'

// The frame of the file the film shows on a frame of the fight's own count, told to the clock as the film tells it.
const shown = (own: number): number => { setPlayedFrame(null, own + FIGHT_BEFORE); return fileFilm(own + FIGHT_BEFORE) }

describe('the blows of the fight are asked by the frame of the file, with the fight\'s length on', () => {
  afterEach(() => setPlayedFrame(null))

  it('flashes for at most three frames and no wider than 40 px on every row of the table, and the sparks are out after their life', () => {
    expect(blowsLast()).toBeGreaterThanOrEqual(Math.max(...BLOWS.map((b) => b.frame)))
    for (const b of BLOWS) {
      for (let age = 0; age <= ANSWER.sparks.life + 2; age++) {
        const file = shown(b.frame + age)
        expect(fightClock(file), `row ${b.frame} age ${age}`).toBe(b.frame + age)
        const s = blowSparks(file).find((x) => x.index === BLOWS.indexOf(b))
        if (age > ANSWER.sparks.life) { expect(s, `row ${b.frame} age ${age}`).toBeUndefined(); continue }
        expect(s, `row ${b.frame} age ${age}`).toBeDefined()
        expect(s!.age).toBe(age)
        expect(s!.flash).toBeLessThanOrEqual(40)
        if (age >= 3) expect(s!.flash).toBe(0)
        if (b.kind !== 'blast') { expect(s!.flash).toBe(0); if (age < ANSWER.sparks.late) expect(s!.count).toBe(0) }
      }
    }
  })

  it('has the eye\'s red streak out from 6 frames before a punch or kick of any row lands to 3 after, and back within 8', () => {
    const [lead, trail, back] = EYE.blow
    expect(lead).toBeGreaterThanOrEqual(6)
    expect(trail).toBeGreaterThanOrEqual(3)
    const hands = BLOWS.filter((b) => b.kind !== 'blast')
    expect(hands.length).toBeGreaterThan(10)
    for (const b of hands) for (let f = b.frame - lead; f <= b.frame + trail; f++) expect(handClear(shown(f), lead, trail), `row ${b.frame} frame ${f}`).toBeLessThanOrEqual(0)
    const first = Math.min(...hands.map((b) => b.frame))
    expect(handClear(shown(first - lead - back), lead, trail)).toBe(back)
  })

  it('reaches every row of the table inside the fight\'s room in the file', () => {
    expect(fightClock(CUE.ARMS - 1)).toBeGreaterThan(CUE.ARMS - 1)
    for (const b of BLOWS) {
      expect(b.frame).toBeLessThanOrEqual(blowsLast())
      expect(blowFile(b.frame)).toBeGreaterThanOrEqual(CUE.ROUND2)
      expect(blowFile(b.frame)).toBeLessThan(CUE.ARMS)
      expect(fightClock(blowFile(b.frame))).toBeGreaterThanOrEqual(b.frame)
    }
  })

  it('throws no spark of a blow of the table and staggers nothing from the arms cue on, once the last sparks are out', () => {
    const last = Math.max(...BLOWS.map((b) => b.frame))
    for (let f = CUE.ARMS; f <= CUE.PRESS + CUE.WALK - CUE.GONE; f++) {
      if (fightClock(f) <= last + ANSWER.sparks.life) continue
      expect(blowSparks(f).filter((s) => s.index < ANSWER.own), `frame ${f}`).toEqual([])
      expect(staggerAt(f), `frame ${f}`).toEqual({ x: 0, y: 0, pitch: 0, roll: 0, helm: 0, dip: 0 })
    }
    expect(fightClock(CUE.WALK)).toBeGreaterThan(last + ANSWER.sparks.life)
  })
})
