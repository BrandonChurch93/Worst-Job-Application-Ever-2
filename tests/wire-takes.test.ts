import { describe, expect, it } from 'vitest'
import { CUE } from '../src/boss/film/cues'
import { SHOUT, shoutOf } from '../src/boss/tune'
import { markOf, SCREAM_TAKE, takeLength, takeRows } from '../src/film/takes'

describe('the lengths a voice take sets', () => {
  it('stand in for the film as it is while no take says otherwise', () => {
    expect(takeLength('powerUp', []).frames).toBe(CUE.ROUND2 - CUE.POWERUP)
    expect(takeLength('finish', []).frames).toBe(CUE.GONE - CUE.ARMS)
    expect(takeLength('powerUp', []).from).toBe('stand-in')
  })

  it('gives the finish of the kept shout the length the boss scene works out from the same take', () => {
    const now = takeLength('finish')
    expect(now.seconds).toBeCloseTo(SHOUT.gone - SHOUT.arms, 3)
    expect(now.cues).toEqual(['ARMS', 'GONE'])
  })

  it('agrees with the marks of the shout for any take of three phrases or more', () => {
    const id = takeRows().finish.take
    const takes = [
      { starts: [0.1, 0.66, 1.3], peak: 1.85, seconds: 4.015 },
      { starts: [0.1, 0.54, 1.46], peak: 2.08, seconds: 3.52 },
      { starts: [0.1, 1.04, 4.13], seconds: 6.26 },
      { starts: [0, 0.6, 4.2], seconds: 5.5 },
      { starts: [0.1, 0.7, 1.6], peak: 2.2, seconds: 5 },
      { starts: [0.1, 0.5, 0.9], peak: 1.1, seconds: 1.6 }
    ]
    for (const t of takes) expect(takeLength('finish', [{ id, ...t }]).seconds, JSON.stringify(t)).toBeCloseTo(shoutOf(t).gone, 3)
  })

  it('follows the marks of a new take', () => {
    expect(takeLength('powerUp', [{ id: SCREAM_TAKE, seconds: 3.2, starts: [0.05] }])).toMatchObject({ seconds: 3.2, frames: 192, from: 'take' })
    expect(markOf({ id: 'x', seconds: 5, starts: [0.1, 0.7, 1.6] }, 'peak')).toBe(1.6)
    expect(markOf({ id: 'x', seconds: 5, starts: [0.1, 0.7, 1.6] }, -2)).toBe(0.7)
    expect(markOf({ id: 'x', seconds: 5 }, 'holdEnd')).toBeNull()
  })
})
