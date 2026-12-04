await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { describe, expect, it, vi } from 'vitest'
import { CUES, SCORE, beatAt, cueAt, frameAt } from '../src/boss/fight/score'

describe('the score of round two: the fight on the bars of the track', () => {
  it('the grid: bar 42 beat 1 is the base, 30 bars are 3,429 frames, the ten beats after the join make 3,715, and a beat is 28 or 29 frames', () => {
    expect(beatAt('42.1')).toBe(0)
    expect(frameAt('42.1')).toBe(SCORE.base)
    // The join (the Builder's ruling "(Z)"): after bar 71 the film goes on at bar 79, on the frame bar 72 beat 1 had; ten beats; ARMS on 81.3 is the end.
    expect(beatAt('79.1')).toBe(3429)
    expect([SCORE.tailBar, SCORE.tailBeats]).toEqual([79, 10])
    expect(beatAt('81.3')).toBe(SCORE.frames)
    expect(SCORE.frames).toBe(3715)
    expect(['79.1', '79.3', '80.1', '80.3', '81.2', '81.3'].map(frameAt)).toEqual([12297, 12354, 12411, 12468, 12554, 12583])
    // No beat of bars 72 to 78 is in the film, and none after ARMS.
    for (let bar = 72; bar <= 78; bar++) for (let beat = 1; beat <= 4; beat++) expect(() => beatAt(`${bar}.${beat}`), `${bar}.${beat}`).toThrow()
    for (const at of ['81.3e', '81.4', '82.1', '41.4']) expect(() => beatAt(at), at).toThrow()
    const tail = ['79.1', '79.2', '79.3', '79.4', '80.1', '80.2', '80.3', '80.4', '81.1', '81.2', '81.3']
    for (let n = 1; n < tail.length; n++) expect([28, 29]).toContain(beatAt(tail[n]!) - beatAt(tail[n - 1]!))
    expect(SCORE.lastBar - SCORE.firstBar + 1).toBe(30)
    for (let bar: number = SCORE.firstBar; bar <= SCORE.lastBar; bar++) for (let beat = 1; beat <= 4; beat++) {
      const next = beat === 4 ? `${bar === SCORE.lastBar ? SCORE.tailBar : bar + 1}.1` : `${bar}.${beat + 1}`
      const long = beatAt(next) - beatAt(`${bar}.${beat}`)
      expect(long === 28 || long === 29, `${bar}.${beat}: ${long}`).toBe(true)
      // The sixteenths between two beats stand in order, 7 or 8 frames apart.
      const run = ['', 'e', '+', 'a'].map((s) => beatAt(`${bar}.${beat}${s}`))
      for (let n = 1; n < 4; n++) expect([7, 8]).toContain(run[n]! - run[n - 1]!)
    }
    expect(() => beatAt('42.5')).toThrow()
    expect(() => beatAt('fortytwo')).toThrow()
  })

  it('every cue stands on its place in the track, in order, inside the bars of the fight; no two cues share a place', () => {
    expect(CUES.length).toBeGreaterThan(100)
    CUES.forEach((c, n) => {
      expect(c.d, c.at).toBe(beatAt(c.at))
      expect(cueAt(c.at)).toBe(c)
      if (n) expect(c.d, c.at).toBeGreaterThan(CUES[n - 1]!.d)
      expect(c.d).toBeGreaterThanOrEqual(0)
      expect(c.d).toBeLessThan(SCORE.frames)
      for (const p of [c.boss, c.arrow]) {
        expect(p[0] >= 0 && p[0] <= 1920, `${c.at} x ${p[0]}`).toBe(true)
        expect(p[1] >= 0 && p[1] <= 1080, `${c.at} y ${p[1]}`).toBe(true)
      }
    })
    expect(CUES[0]!.at).toBe('42.1')
    expect(() => cueAt('42.2')).toThrow()
  })

  it('the shots run in order and none comes back; every blow of his is answered and every strike of the boss is taken', () => {
    const seen: string[] = []
    for (const c of CUES) {
      if (seen[seen.length - 1] === c.shot) continue
      expect(seen, `shot ${c.shot} comes twice`).not.toContain(c.shot)
      seen.push(c.shot)
    }
    const blows = CUES.filter((c) => c.blow)
    expect(blows.every((c) => c.answer)).toBe(true)
    // No blow of his is thrown twice: no two exchanges are the same exchange.
    expect(new Set(blows.map((c) => c.blow)).size).toBe(blows.length)
    expect(new Set(blows.map((c) => c.answer))).toEqual(new Set(['BLOCK', 'BACK', 'OVER', 'THROWN']))
    const strikes = CUES.filter((c) => c.strike)
    expect(strikes.every((c) => c.taken)).toBe(true)
    // He is knocked about too: more than once back, once down, once up, once thrown.
    const taken = strikes.map((c) => c.taken)
    for (const k of ['BACK', 'DOWN', 'UP', 'FLY', 'BLOCK', 'DODGE']) expect(taken, k).toContain(k)
  })
})
