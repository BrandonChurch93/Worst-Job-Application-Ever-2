await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { afterEach, describe, expect, test, vi } from 'vitest'
import { FIGHT_BEFORE, fileFilm, setPlayedFrame } from '../src/film/fight'
import { fightClock } from '../src/boss/fight/score'
import { STATE, stateAt } from '../src/boss/film/act'
import { CUE } from '../src/boss/film/cues'

const FALL = Math.round(fightClock(CUE.FALL)), SPAN = CUE.FALL - CUE.VOLLEY
const E = STATE.end, D = STATE.dead, G = STATE.gutter
const DEATH = FALL - E.eye.length - E.drop.length
const at = (own: number) => { setPlayedFrame(own + FIGHT_BEFORE, own + FIGHT_BEFORE); return stateAt(fileFilm(own + FIGHT_BEFORE)) }

describe('the last gutter of the boss on the long fight', () => {
  afterEach(() => setPlayedFrame(null))

  test('the fight is longer than the file and the last gutter lies in a held file frame', () => {
    expect(FALL).toBeGreaterThan(CUE.FALL)
    setPlayedFrame(FALL - 1 + FIGHT_BEFORE, FALL - 1 + FIGHT_BEFORE)
    expect(Math.round(fightClock(fileFilm(FALL - 1 + FIGHT_BEFORE)))).toBe(FALL - 1)
  })

  test('in an outage the gun dips by a part, deeper each time, and never to the floor', () => {
    const deep: number[] = []
    let now = 0
    for (let own = FALL - SPAN; own < DEATH; own++) {
      const s = at(own)
      expect(s.sag, `sag at ${own}`).toBeLessThanOrEqual(D.sag * E.dip[1])
      if (s.lit <= G.low[0]) now = Math.max(now, s.sag)
      else if (now > 0) { deep.push(now); now = 0 }
    }
    expect(deep.length).toBeGreaterThanOrEqual(4)
    for (let i = 1; i < deep.length; i++) expect(deep[i]!, `outage ${i}`).toBeGreaterThan(deep[i - 1]!)
    expect(deep[0]!).toBeGreaterThanOrEqual(D.sag * E.dip[0])
    expect(at(DEATH - 1).sag).toBeLessThanOrEqual(0)
  })

  test('the eye dies in dims that grow, each longer than the last, and is out before the gun moves', () => {
    const dims: number[] = []
    let run = 0
    for (let own = DEATH; own < DEATH + E.eye.length; own++) {
      const s = at(own)
      expect(s.sag, `sag at ${own}`).toBe(0)
      if (s.eye <= E.lit) run++
      else if (run > 0) { dims.push(run); run = 0 }
    }
    expect(run).toBe(0)
    expect(dims.length).toBeGreaterThanOrEqual(2)
    for (let i = 1; i < dims.length; i++) expect(dims[i]!).toBeGreaterThan(dims[i - 1]!)
    expect(E.eye.length).toBeGreaterThanOrEqual(6)
    expect(E.eye.length).toBeLessThanOrEqual(10)
    for (let own = DEATH + E.eye.length; own < FALL; own++) expect(at(own).eye, `eye at ${own}`).toBe(0)
  })

  test('the gun goes to the floor once, with weight, over eight frames or more and one small bounce', () => {
    const sag = Array.from({ length: E.drop.length }, (_, i) => at(DEATH + E.eye.length + i).sag)
    expect(sag.length).toBeGreaterThanOrEqual(8)
    expect(sag[0]!).toBeGreaterThan(0)
    expect(sag[sag.length - 1]!).toBe(D.sag)
    const floor = sag.findIndex((v) => v >= D.sag)
    expect(floor).toBeGreaterThanOrEqual(5)
    for (let i = 1; i <= floor; i++) expect(sag[i]!, `down at ${i}`).toBeGreaterThanOrEqual(sag[i - 1]!)
    for (let i = 4; i <= floor; i += 2) expect(sag[i]! - sag[i - 2]!, `faster at ${i}`).toBeGreaterThan(sag[i - 2]! - sag[i - 4]!)
    let back = 0
    for (let i = 1; i < sag.length; i++) if (sag[i]! < sag[i - 1]!) { back++; expect(sag[i - 1]! - sag[i]!).toBeLessThanOrEqual(D.sag * 0.15) }
    expect(back).toBe(1)
    for (let own = FALL - SPAN; own < DEATH + E.eye.length; own++) expect(at(own).sag, `floor at ${own}`).toBeLessThan(D.sag)
    expect(at(FALL).sag).toBe(D.sag)
  })
})
