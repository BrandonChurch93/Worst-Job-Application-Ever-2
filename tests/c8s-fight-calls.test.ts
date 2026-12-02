import { describe, expect, it } from 'vitest'
import { fightCallAt, fightCalls } from '../src/boss/fight/calls'
import { fightContacts, fightPlaceAt } from '../src/boss/fight/choreo'
import { CUES, frameAt } from '../src/boss/fight/score'
import { BLOWS } from '../src/cursor/film/blows'

// The rows the boss helper's answers read (calls.ts): one for each contact, named by its cue's bar, so that no frame and no place is typed twice.
describe('the fight\'s calls to the boss', () => {
  const rows = fightCalls()
  it('there is one row for each contact, each on a cue of the sheet, no bar twice, in the order of the fight', () => {
    expect(rows.length).toBe(fightContacts().length)
    expect(new Set(rows.map((k) => k.bar)).size).toBe(rows.length)
    for (const k of rows) expect(frameAt(k.bar), k.bar).toBe(k.frame)
    expect(rows.map((k) => k.frame)).toEqual(rows.map((k) => k.frame).slice().sort((a, b) => a - b))
  })
  it('a row says the sheet\'s own words and the choreography\'s own numbers', () => {
    const k = fightCallAt('43.3')!, cue = CUES.find((c) => c.at === '43.3')!, b = BLOWS.find((v) => v.frame === k.frame)!
    expect(k.call).toBe('straight_right')
    expect(k.answer).toBe(cue.answer)
    expect(k.at).toEqual([cue.boss[0], cue.boss[1]])
    expect(k.hit).toEqual([Math.round(b.x), Math.round(b.y), Math.round(b.z)])
    const s = fightPlaceAt(k.frame)!
    expect(k.from).toEqual([Math.round(s[0]), Math.round(s[1])])
    expect(k.hisLift).toBe(Math.round(s[2]))
    // A strike of the boss's that he blocks is told as his.
    expect(fightCallAt('46.2+')!.answer).toBe('he: BLOCK')
    expect(fightCallAt('99.1')).toBeNull()
  })
  it('every blow of his that lands has its row', () => {
    for (const b of BLOWS) expect(rows.some((k) => k.frame === b.frame), `blow ${b.frame}`).toBe(true)
  })
})
