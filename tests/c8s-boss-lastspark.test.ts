await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { afterEach, describe, expect, test, vi } from 'vitest'
import { FIGHT_BEFORE, fileFilm, setPlayedFrame } from '../src/film/fight'
import { fightClock } from '../src/boss/fight/score'
import { LAST_SPARK } from '../src/boss/film/act'
import { CUE } from '../src/boss/film/cues'
import { MARK, lastSparkAge } from '../src/boss/look1/marks'

const FALL = Math.round(fightClock(CUE.FALL))
const age = (own: number) => { setPlayedFrame(own + FIGHT_BEFORE, own + FIGHT_BEFORE); return lastSparkAge(fileFilm(own + FIGHT_BEFORE)) }

describe('the last spark of the boss on the long fight', () => {
  afterEach(() => setPlayedFrame(null))

  test('the file frame of the last spark is held for more frames than its flash may last', () => {
    const held = Array.from({ length: 600 }, (_, i) => FALL - 1 - i).filter((own) => { setPlayedFrame(own + FIGHT_BEFORE, own + FIGHT_BEFORE); return fileFilm(own + FIGHT_BEFORE) === LAST_SPARK })
    setPlayedFrame(null)
    expect(held.length).toBeGreaterThan(MARK.last.flash[1]!)
  })

  test('the spark is not lit while its file frame is held: it starts on the last frame before the fall', () => {
    for (let own = FALL - 400; own < FALL - 1; own++) expect(age(own), `own ${own}`).toBeLessThan(0)
    expect(age(FALL - 1)).toBe(0)
  })

  test('from the fall on it runs frame by frame as the file does', () => {
    for (let n = 0; n <= MARK.last.life; n++) expect(age(FALL + n), `fall + ${n}`).toBe(n + 1)
  })

  test('the flash is lit on no more frames than its own length', () => {
    let lit = 0
    for (let own = FALL - 400; own <= FALL + MARK.last.life; own++) { const a = age(own); if (a >= 0 && a < MARK.last.flash[1]!) lit++ }
    expect(lit).toBe(MARK.last.flash[1]!)
  })
})
