import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { pages } from '../src/pages'
import { makePage } from '../src/pages/step3'
import { DRIFTS, driftAt, keyed, keyTime } from '../src/pages/step3/moves'
import { projectPage } from '../src/stage/camera'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import type { CameraPose } from '../src/stage/types'

const FIRST = 4758
const WIDE = [5293, 5531]
const NAME = 'table-wide'
const MOVES_BY = 1
const GROWS = 1.25
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)

describe('the view of the whole table as the ball is loaded', () => {
  const drift = DRIFTS.find((d) => d.shot === NAME)!
  const at = keyTime(NAME)

  it('names its key, and is at its own place at the key: short of it before, past it after, the whole of the move from cut to cut', () => {
    expect(drift.key).toBe(NAME)
    expect(keyed(NAME)).toBe(true)
    expect(keyed('street-low')).toBe(false)
    const film: [number, string, number][] = [[0, 'a', 0], [at - 2, NAME, 0], [at + 1, 'a', 0]]
    const clock = (scene: number): number => scene
    expect(driftAt(film, 1, at, clock)!.k).toBe(0)
    expect(driftAt(film, 1, at - 2, clock)!.k).toBeLessThan(0)
    expect(driftAt(film, 1, at + 1, clock)!.k).toBeGreaterThan(0)
    expect(driftAt(film, 1, at + 1, clock)!.k - driftAt(film, 1, at - 2, clock)!.k).toBeCloseTo(1, 9)
  })

  it('pushes toward the plunger lane: nearer, lower and to the right, the look further down the table', () => {
    expect(drift.eye[0]).toBeGreaterThan(0)
    expect(drift.eye[1]).toBeLessThan(0)
    expect(drift.eye[2]).toBeLessThan(0)
    expect(drift.at[0]).toBeGreaterThan(0)
    expect(drift.at[1]).toBeGreaterThan(0)
  })

  it('shows the key from the live page\'s own place, moves on every frame of the shot, and brings the ball up in size', () => {
    const page = makePage()
    page.reset({ mode: 'live', variant: '', applicant: null, seed: config.seed })
    const own = page.camera(NAME, 0)!
    const s = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    const key = FIRST + Math.round(60 * at)
    expect(key).toBeGreaterThan(WIDE[0]!)
    expect(key).toBeLessThan(WIDE[1]!)
    const wide: number[] = []
    let was: CameraPose | null = null
    for (let f = FIRST; f <= WIDE[1]!; f++) {
      const t = (f - FIRST) / 60
      const frame = s.frameAt(t)
      if (f < WIDE[0]!) continue
      const view = s.page.camera('film', t)!
      expect(far(s.page.camera(NAME, t)!.eye, view.eye), `frame ${f}`).toBeLessThan(1e-6)
      if (f === key) expect(far(view.eye, own.eye)).toBeLessThan(1e-6)
      else expect(far(view.eye, own.eye), `frame ${f}`).toBeGreaterThan(MOVES_BY)
      if (was) expect(far(view.eye, was.eye), `frame ${f}`).toBeGreaterThan(MOVES_BY)
      was = view
      const b = frame.list.find((x) => x.id === 'ball.clear')!
      const mid = projectPage(view, b.x + b.w / 2, b.y + b.h / 2, (b.z0 ?? 0) + b.w / 2)
      const edge = projectPage(view, b.x + b.w, b.y + b.h / 2, (b.z0 ?? 0) + b.w / 2)
      wide.push(Math.hypot(edge.x - mid.x, edge.y - mid.y))
    }
    expect(wide[wide.length - 1]! / wide[0]!).toBeGreaterThan(GROWS * 2)
    const live = new Stage({ mode: 'live', flow: filmFlow('pinball'), pages, driver: new ScriptDriver() })
    expect(live.page.camera(NAME, at)).toEqual(live.page.camera(NAME, 0))
  })
})
