import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { pages } from '../src/pages'
import list from '../src/pages/step3/film-events.json'
import { HAND, handed } from '../src/pages/step3/hand'
import { frameOf, hitsOf, isHit } from '../src/pages/step3/hits'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import { HANDED } from '../src/table/handed'

const per = stepHz / config.film.fps
const save = frameOf('flipper-save')
const bursts = list.events.filter((e) => e.kind === 'strike' && e.loot === 3 && e.frame >= save)
const last = Math.max(...bursts.map((e) => e.frame))

describe('the strikes of the scene handed over as numbers', () => {
  const stage = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
  stage.advance((save - 2 - list.first) * per)
  const frames = Array.from({ length: last + 3 - save }, (_, i) => save - 1 + i).map((f) => ({ f, frame: stage.frameAt((f - list.first + 0.0001) / list.fps) }))

  it('names for every strike drawn at the last save its event, never one later than the frame, and the same one for all its life', () => {
    const of = new Map<number, number>()
    let rows = 0
    for (const { f, frame } of frames) {
      for (const h of hitsOf(frame.list, (f - list.first) / list.fps)) {
        rows++
        expect(h.frame, `serial ${h.serial} at ${f}`).toBeGreaterThan(0)
        expect(h.frame).toBeLessThanOrEqual(f)
        expect(h.ball).toBeGreaterThanOrEqual(0)
        expect(of.get(h.serial) ?? h.frame).toBe(h.frame)
        of.set(h.serial, h.frame)
      }
    }
    expect(rows).toBeGreaterThan(bursts.length)
  })

  it('gives each burst of a steel ball its frame and its ball', () => {
    const got = new Map<number, { frame: number; ball: number }>()
    for (const { f, frame } of frames) for (const h of hitsOf(frame.list, (f - list.first) / list.fps)) if (h.loot === 3) got.set(h.serial, { frame: h.frame, ball: h.ball })
    expect([...got.values()].map((h) => [h.frame, h.ball])).toEqual(bursts.map((e) => [e.frame, e.ball]))
  })

  it('marks no strike while the hand-over is off, and with it on only the strikes from the save on', () => {
    expect(HAND.on).toBe(0)
    const at = frames[frames.length - 1]!
    const time = (at.f - list.first) / list.fps
    const strikes = at.frame.list.filter(isHit)
    expect(strikes.length).toBeGreaterThan(0)
    for (const s of strikes) expect(s.v![HANDED.at]).toBeUndefined()
    HAND.on = 1
    const marked = strikes.filter((s) => handed(s, time))
    HAND.on = 0
    expect(marked.length).toBeGreaterThan(0)
    for (const s of strikes) expect(marked.includes(s)).toBe(hitsOf([s], time)[0]!.frame >= save)
    expect(strikes.some((s) => handed(s, time))).toBe(false)
  })
})
