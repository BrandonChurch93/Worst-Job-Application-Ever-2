import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { finishState, type FinishInput } from '../src/boss/finish/acting'
import { finishNow, keepView, seatView, setFinish, viewNow } from '../src/boss/viewof'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'

const marks = { arms: 1, charge: 1.2, thrust: 3.4, fire: 4, end: 7.5 }
const said = (time: number, fired: boolean): FinishInput => ({ time, arrow: { x: 550, y: 650 }, marks: fired ? marks : { arms: 1, charge: 1.2, thrust: 3.4 }, charge: 1, shot: fired ? 1 : 0 })
const keep = (step: number, i: FinishInput | null): void => { setFinish(i); keepView(7, step) }

describe('what a picture between two steps of the boss page gives the standing arrow', () => {
  it('gives it the later step\'s marks at the picture\'s own time, and the step itself on a whole step', () => {
    const a = said(4 - 1 / stepHz, false)
    const b = said(4, true)
    keep(960, a)
    keep(961, b)
    seatView({ v: [7, 961] })
    expect(finishNow()).toBe(b)
    seatView({ v: [7, 960] })
    expect(finishNow()).toBe(a)
    for (const k of [0.125, 0.25, 0.5, 0.75, 0.9]) {
      seatView({ v: [7, 960 + k] })
      const got = finishNow()!
      expect(got.time).toBeCloseTo(a.time + k / stepHz, 9)
      expect(got.marks).toBe(b.marks)
      expect(got.shot).toBe(1)
    }
    expect(b.time).toBe(4)
  })

  it('gives it the later step as it is when the step before is not kept or held no figure', () => {
    const b = said(5, true)
    keep(2001, b)
    seatView({ v: [7, 2000.5] })
    expect(finishNow()).toBe(b)
    keep(3000, null)
    keep(3001, b)
    seatView({ v: [7, 3000.5] })
    expect(finishNow()).toBe(b)
  })

  it('in the film, the samples of one shutter draw the recoil at as many moments as there are samples, where they drew two', () => {
    const stage = new Stage({ mode: 'film', flow: filmFlow('boss'), pages, driver: new ScriptDriver(), film: filmOptions('boss') })
    const open = config.film.shutterDegrees / 360 / config.film.fps
    const frame = (9839 - 7278) / config.film.fps
    for (const count of [8, 24]) {
      const leans: number[] = []
      const views = new Set<number>()
      for (let n = 0; n < count; n++) {
        const f = stage.frameAt(frame + ((n + 0.5) / count) * open)
        seatView(f.list.find((s) => s.id === 'finish-figure')!)
        leans.push(finishState(finishNow()!).pose.lean)
        views.add(viewNow()!.time)
      }
      expect(new Set(leans.map((v) => v.toFixed(6))).size).toBe(count)
      expect(views.size).toBe(2)
      const steps = leans.slice(1).map((v, k) => v - leans[k]!)
      expect(Math.min(...steps)).toBeGreaterThan(0)
      expect(Math.max(...steps)).toBeLessThan((2.5 * (leans[count - 1]! - leans[0]!)) / (count - 1))
    }
  })
})
