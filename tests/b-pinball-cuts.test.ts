import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { pages } from '../src/pages'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'

// FIRST: the scene's first film frame. CUT: how far the eye and the aim together jump between two samples at a cut (px of the page; the largest move that is no cut is 113, the smallest cut 516). CUTS: the hard cuts of the scene as its shot list stands. WAIT: the test's time (ms).
const FIRST = 4758
const UNIT = 'pinball'
const CUT = 300
const CUTS = 24
const WAIT = 240000
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)

describe('the cuts of the scene and the film\'s shutter', () => {
  it('changes the lens only where the shutter is closed: no film frame at the final setting mixes two views', () => {
    const fps = config.film.fps
    const count = config.tiers.final.samplesPerFrame
    const open = config.film.shutterDegrees / 360
    const frames = Math.floor(config.film.units.find((u) => u.id === UNIT)!.seconds * fps)
    const s = new Stage({ mode: 'film', flow: filmFlow(UNIT), pages, driver: new ScriptDriver(), film: filmOptions(UNIT) })
    const shut: number[] = []
    const seen: string[] = []
    let was: { eye: readonly number[]; target: readonly number[] } | null = null
    for (let f = 0; f < frames; f++) {
      for (let k = 0; k < count; k++) {
        const t = (f + ((k + 0.5) / count) * open) / fps
        s.frameAt(t)
        const view = s.page.camera('film', s.pageTimeAt(t))
        if (view && was && far(view.eye, was.eye) + far(view.target, was.target) > CUT) {
          if (k === 0) shut.push(FIRST + f)
          else seen.push(`frame ${FIRST + f} sample ${k}`)
        }
        was = view
      }
    }
    expect(seen).toEqual([])
    expect(shut.length).toBe(CUTS)
  }, WAIT)
})
