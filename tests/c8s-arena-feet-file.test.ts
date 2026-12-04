// The feet of round two with the film's lengths OFF (the wiring helper, 11:20 AM MT Dec 2): the file gives the fight its room only up to the arms going up, so
// no foot is dated on that frame or after it; the count is the file's frame; and nothing is trodden flat under the finish, the walk or the press.
import { describe, expect, it } from 'vitest'
import { FIGHT } from '../src/boss/fight/choreo'
import { CUE } from '../src/boss/film/cues'
import { FIGHT_BEFORE, FIGHT_ON, fileFilm } from '../src/film/fight'
import { footfalls, playedFrom, trodAt } from '../src/arena/wounds/feet'

describe('the feet with the fight\'s length off', () => {
  it('the length is off and the count is the file\'s frame', () => {
    expect(FIGHT_ON).toBe(false)
    expect(FIGHT_BEFORE).toBe(0)
    for (const f of [FIGHT.from - 300, FIGHT.from, FIGHT.from + 77, CUE.ARMS - 1, CUE.ARMS, CUE.WALK, CUE.PRESS]) { expect(fileFilm(f)).toBe(f); expect(playedFrom(f), `file ${f}`).toBe(f) }
  })

  it('there are feet up to the arms going up and none from that frame on', () => {
    const M = footfalls()
    expect(M.length).toBeGreaterThan(1000)
    expect(Math.min(...M.map((m) => m.frame))).toBeGreaterThanOrEqual(FIGHT.from)
    expect(Math.max(...M.map((m) => m.frame))).toBeLessThan(CUE.ARMS)
    expect(Math.max(...M.map((m) => m.frame))).toBeGreaterThan(CUE.ARMS - 60)
    expect(M.filter((m) => m.frame >= CUE.ARMS).length).toBe(0)
    for (const m of M) expect(m.file).toBe(m.frame)
  })

  it('a thing born from the arms going up on is never trodden', () => {
    for (const m of footfalls().filter((_, i) => i % 97 === 0)) {
      expect(trodAt(m.x - 960, 540 - m.y, 4, 1e9, CUE.ARMS)).toBe(Infinity)
      expect(trodAt(m.x - 960, 540 - m.y, 4, 1e9, CUE.WALK)).toBe(Infinity)
    }
  })
})
