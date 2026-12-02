import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import order from '../src/film-order.json'
import list from '../cut/CUTLIST.json'
import { fightEvents } from '../src/boss/fight/events'
import { BREATH, SCORE, beatAt, breathAt, fightFrames, setBreathSilence, breathSilence } from '../src/boss/fight/score'
import { config, unitStart } from '../src/config'
import { CUE, type CueName } from '../src/boss/film/cues'
import { FIGHT_BEFORE, FIGHT_ON, FIGHT_ROOM, FIGHT_UNIT, POWER_UP, POWER_UP_FRAMES, ROUND_ONE, fightFilm, fightRoomProblem, scoreBeatAt, scoreBreathAt, scoreFrames } from '../src/film/fight'
import { powerUpBeats, powerUpProblem } from '../src/film/takes'

describe('the film clock beside the config', () => {
  it('loads the entry and nothing else, so the config loads nothing of the film', () => {
    const text = fs.readFileSync(path.resolve(__dirname, '../src/film-clock.ts'), 'utf8')
    expect([...text.matchAll(/^\s*(?:import|export)\s[^'"]*from\s+['"]([^'"]+)['"]/gm)].map((m) => m[1])).toEqual(['./film-order.json'])
    const config = fs.readFileSync(path.resolve(__dirname, '../src/config.ts'), 'utf8')
    expect(config).not.toMatch(/from '\.\/(film|boss|audio)\//)
  })

  it('counts the score as the fight helper counts it', () => {
    const s = order.fightLong.score
    expect({ base: s.base, beatSeconds: s.beatSeconds, fps: s.fps, firstBar: s.firstBar, lastBar: s.lastBar, tailBar: s.tailBar, tailBeats: s.tailBeats }).toEqual({ base: SCORE.base, beatSeconds: SCORE.beatSeconds, fps: SCORE.fps, firstBar: SCORE.firstBar, lastBar: SCORE.lastBar, tailBar: SCORE.tailBar, tailBeats: SCORE.tailBeats })
    expect(s.breathBar).toBe(BREATH.bar)
    const was = breathSilence()
    setBreathSilence(order.fightLong.breath)
    try {
      for (const [, at] of order.fightLong.pairs) if (at !== 'breath') expect(scoreBeatAt(String(at)), String(at)).toBe(beatAt(String(at)))
      for (let bar = s.firstBar; bar <= s.lastBar; bar++) for (let beat = 1; beat <= 4; beat++) expect(scoreBeatAt(`${bar}.${beat}`), `${bar}.${beat}`).toBe(beatAt(`${bar}.${beat}`))
      for (const at of ['79.1', '79.3', '80.1', '80.3', '81.2', '81.3']) expect(scoreBeatAt(at), at).toBe(beatAt(at))
      for (const at of ['72.1', '78.4', '81.4']) expect(() => scoreBeatAt(at), at).toThrow(/not a beat of the film/)
      expect(order.fightLong.lastSpan).toBe(0)
      expect(scoreBreathAt()).toBe(breathAt())
      expect(scoreFrames()).toBe(fightFrames())
    } finally {
      setBreathSilence(was)
    }
  })

  it('plays the power-up over whole beats, the beats its take gives', () => {
    expect(Number.isInteger(POWER_UP.beats)).toBe(true)
    expect(POWER_UP_FRAMES).toBe(POWER_UP.on ? Math.round(POWER_UP.beats * POWER_UP.beatFrames) : POWER_UP.until - POWER_UP.from)
    expect(powerUpProblem()).toBeNull()
    const take = { id: POWER_UP.line, seconds: 14.2, starts: [0, 2.7, 5.4], [POWER_UP.mark]: 8.1 }
    expect(powerUpBeats([take])).toBe(Math.ceil((6.1 * 60) / POWER_UP.beatFrames))
    expect(powerUpProblem([{ ...take, seconds: 20 }])).toMatch(/gives/)
    expect(powerUpBeats([{ id: POWER_UP.line, seconds: 14.2 }])).toBeNull()
  })

  it('plays round one from the boss formed to the blow that fells the arrow over whole beats, taken out of its first stretch, on the frames of the boss helper\'s cue table', () => {
    expect({ from: ROUND_ONE.from, until: ROUND_ONE.until, hit: ROUND_ONE.hit }).toEqual({ from: CUE.FORMED, until: CUE.STRAFE, hit: CUE.HIT2 })
    expect(Number.isInteger(ROUND_ONE.beats)).toBe(true)
    const played = fightFilm(ROUND_ONE.hit) - fightFilm(ROUND_ONE.from)
    expect(played).toBe(ROUND_ONE.on ? Math.round(ROUND_ONE.beats * POWER_UP.beatFrames) : ROUND_ONE.hit - ROUND_ONE.from)
    expect(fightFilm(ROUND_ONE.hit) - fightFilm(ROUND_ONE.until)).toBe(ROUND_ONE.hit - ROUND_ONE.until)
  })

  it('with round one on, the cut list carries its blows from the boss helper\'s cue table, name and frame, and with it off none', () => {
    const inList = (list.events as { name: string; frame: number }[]).filter((e) => e.name.startsWith('round1-')).map((e) => `${e.frame} ${e.name}`)
    const first = (list.units as { id: string; first: number }[]).find((u) => u.id === FIGHT_UNIT)!.first
    const file = Math.round(unitStart(FIGHT_UNIT) * config.film.fps)
    const own = ROUND_ONE.blows.map((b) => `${Math.round(fightFilm(CUE[b.cue as CueName] + b.after) + first - file)} round1-${b.name}`)
    expect(ROUND_ONE.blows.map((b) => `${b.name} ${b.cue} ${b.after}`)).toEqual(['strafe STRAFE 30', 'sweep SWEEP 0', 'hit1 HIT1 0', 'slam SLAM 12', 'hit2 HIT2 0'])
    expect(inList).toEqual(ROUND_ONE.on ? own : [])
  })

  it('with the fight on, the cut list carries the fight helper\'s own events, name and frame, and with it off none', () => {
    const inList = (list.events as { name: string; frame: number }[]).filter((e) => e.name.startsWith('fight-')).map((e) => `${e.frame} ${e.name}`)
    const first = (list.units as { id: string; first: number }[]).find((u) => u.id === FIGHT_UNIT)!.first
    const file = Math.round(unitStart(FIGHT_UNIT) * config.film.fps)
    const own = fightEvents().map((e) => `${first + e.frame + FIGHT_BEFORE - file} ${e.name}`)
    expect(inList).toEqual(FIGHT_ON ? own : [])
    if (FIGHT_ON) expect(own.length).toBeGreaterThan(0)
  })

  it('with the fight\'s length off and a score longer than the frames the file gives the fight, names it as a problem of the cut, in the fight helper\'s number', () => {
    expect(FIGHT_ROOM).toBe(order.fightLong.until - order.fightLong.from)
    expect(SCORE.frames).toBeGreaterThan(FIGHT_ROOM)
    expect(fightRoomProblem()).toBe(FIGHT_ON ? null : `the fight is ${SCORE.frames - FIGHT_ROOM} frames longer than its room and is not whole`)
  })
})
