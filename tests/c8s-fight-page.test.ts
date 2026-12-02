await vi.hoisted(async () => (await import('./lib/film-lengths')).filmLengthsOn())
import { describe, expect, it, vi } from 'vitest'
import { finishState } from '../src/boss/finish/acting'
import { fightPoseIn } from '../src/boss/fight/choreo'
import { CUE, filmFrameOf, setFilmFrame } from '../src/boss/film/cues'
import { finishNow } from '../src/boss/viewof'
import { config, stepHz } from '../src/config'
import { pages } from '../src/pages'
import { BotDriver } from '../src/stage/bots'
import { filmFlow, filmOptions, ScriptDriver, Stage, type FlowEntry } from '../src/stage/stage'

const PER = stepHz / config.film.fps
const ASKED = [CUE.ROUND2, 9200, CUE.FALL - 1, CUE.ARMS - 1]

describe('step 4 draws the standing figure through round two of the film, and only of the film', () => {
  it('in the film the page hands the figure to the finish on 8868, 9200, 9557 and 9666, and it stands in the fight\'s pose', () => {
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    const seen = new Map<number, { up: boolean; x: number; y: number }>()
    while (stage.page.id === 'step4' && stage.time < 400 && seen.size < ASKED.length) {
      stage.advance(PER)
      // The film's frame is told to the page by the app that draws it; here by the test, from the page's own clock.
      const f = filmFrameOf(stage.pageTimeAt(stage.time))
      const whole = Math.round(f)
      setFilmFrame(whole)
      stage.frameAt(stage.time)
      if (!ASKED.includes(whole) || seen.has(whole)) continue
      const i = finishNow()
      expect(i, `frame ${whole}`).not.toBeNull()
      const s = finishState(i!)
      seen.set(whole, { up: s.up, x: s.pose.x, y: s.pose.y })
      const p = fightPoseIn(whole)!
      expect([s.pose.x, s.pose.y], `frame ${whole}`).toEqual([p.x, p.y])
    }
    setFilmFrame(null)
    expect([...seen.keys()].sort((a, b) => a - b)).toEqual(ASKED)
    for (const v of seen.values()) expect(v.up).toBe(true)
  }, 600000)

  it('on the live site a film frame left behind by a film changes nothing: no figure before the power-up', () => {
    const flow: FlowEntry[] = [{ page: 'step4' }, { page: 'step5' }]
    const run = (frame: number | null): (number | null)[] => {
      const stage = new Stage({ mode: 'live', flow, pages, driver: new BotDriver('keen', config.seed), seed: config.seed })
      const out: (number | null)[] = []
      for (let n = 0; n < 240; n++) {
        if (frame !== null) setFilmFrame(frame)
        stage.advance(PER)
        if (frame !== null) setFilmFrame(frame)
        stage.frameAt(stage.time)
        out.push(finishNow()?.time ?? null)
      }
      setFilmFrame(null)
      return out
    }
    const plain = run(null)
    expect(run(9200)).toEqual(plain)
    expect(plain.every((t) => t === null)).toBe(true)
  }, 600000)
})
