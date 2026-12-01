import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { pages } from '../src/pages'
import { makePage } from '../src/pages/step3'
import { DRIFTS, driftAt, keyed, KEYED, keyTime } from '../src/pages/step3/moves'
import { projectPage, toWorld } from '../src/stage/camera'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import type { CameraPose } from '../src/stage/types'
import { APRON_Y, BALL } from '../src/table/layout'

const FIRST = 4758
const WIDE = [5293, 5531]
const NAME = 'table-wide'
const MOVES_BY = 0.5
const GROWS = 2.5
const SIZE = 0.85
const SHORT = 0.5
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)

describe('the view of the whole table as the ball is loaded', () => {
  const drift = DRIFTS.find((d) => d.shot === NAME)!
  const at = keyTime(NAME)
  const BEFORE = 2.3
  const AFTER = 1.7
  const film: [number, string, number][] = [[0, 'a', 0], [at - BEFORE, NAME, 0], [at + AFTER, 'a', 0]]
  const clock = (scene: number): number => scene

  it('names its key, and is at its own place at the key: short of it before by less than half the way, the whole way gone at the next cut', () => {
    expect(drift.key).toBe(NAME)
    expect(keyed(NAME)).toBe(true)
    expect(keyed('street-low')).toBe(false)
    expect(driftAt(film, 1, at, clock)!.k).toBe(0)
    expect(driftAt(film, 1, at - BEFORE, clock)!.k).toBeLessThan(0)
    expect(driftAt(film, 1, at - BEFORE, clock)!.k).toBeGreaterThan(-SHORT)
    expect(driftAt(film, 1, at + AFTER, clock)!.k).toBeCloseTo(1, 9)
  })

  it('gathers speed from cut to cut, and goes across the table only after the key', () => {
    expect(KEYED.even).toBeGreaterThan(0)
    expect(KEYED.even).toBeLessThan(1)
    let was = driftAt(film, 1, at - BEFORE, clock)!.k
    let step = 0
    for (let f = 1; f < 60 * (BEFORE + AFTER); f++) {
      const now = driftAt(film, 1, at - BEFORE + f / 60, clock)!
      expect(now.k - was, `frame ${f}`).toBeGreaterThan(step)
      step = now.k - was
      was = now.k
      if (f <= 60 * BEFORE) expect(now.across!).toBeCloseTo(0, 12)
      else if (f > 60 * BEFORE + 1) expect(now.across!).toBeGreaterThan(0)
    }
    expect(driftAt(film, 1, at + AFTER, clock)!.across).toBeCloseTo(1, 9)
    expect(driftAt(film, 0, 0.5, clock)).toBeNull()
  })

  it('pushes toward the plunger lane: nearer, lower and to the right, the look further down the table', () => {
    expect(drift.eye[0]).toBeGreaterThan(0)
    expect(drift.eye[1]).toBeLessThan(0)
    expect(drift.eye[2]).toBeLessThan(0)
    expect(drift.at[0]).toBeGreaterThan(0)
    expect(drift.at[1]).toBeGreaterThan(0)
  })

  it('shows the key from the live page\'s own place, starts with the machine in the middle and no smaller than the ruled share, moves on every frame, and brings the ball up in size', () => {
    const page = makePage()
    page.reset({ mode: 'live', variant: '', applicant: null, seed: config.seed })
    const own = page.camera(NAME, 0)!
    const apron = toWorld(0, APRON_Y * BALL)[1]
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
      if (f === WIDE[0]!) expect((apron - own.eye[1]) / (apron - view.eye[1])).toBeGreaterThanOrEqual(SIZE)
      if (f <= key) {
        expect(view.eye[0], `frame ${f}`).toBeCloseTo(own.eye[0], 6)
        expect(view.target[0], `frame ${f}`).toBeCloseTo(own.target[0], 6)
      }
      if (f === key) expect(far(view.eye, own.eye)).toBeLessThan(1e-6)
      else expect(far(view.eye, own.eye), `frame ${f}`).toBeGreaterThan(MOVES_BY)
      if (was) expect(far(view.eye, was.eye), `frame ${f}`).toBeGreaterThan(MOVES_BY)
      was = view
      const b = frame.list.find((x) => x.id === 'ball.clear')!
      const mid = projectPage(view, b.x + b.w / 2, b.y + b.h / 2, (b.z0 ?? 0) + b.w / 2)
      const edge = projectPage(view, b.x + b.w, b.y + b.h / 2, (b.z0 ?? 0) + b.w / 2)
      wide.push(Math.hypot(edge.x - mid.x, edge.y - mid.y))
    }
    expect(wide[wide.length - 1]! / wide[0]!).toBeGreaterThan(GROWS)
  })

  it('leaves the last screen out only where the lens is the table-wide camera\'s: on every frame of the shot the lens is that camera\'s live place moved by the drift\'s own way, over the apron side, and the page draws the last screen as ever', () => {
    const page = makePage()
    page.reset({ mode: 'live', variant: '', applicant: null, seed: config.seed })
    const own = page.camera(NAME, 0)!
    const apron = toWorld(0, APRON_Y * BALL)[1]
    const s = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    for (let f = FIRST; f <= WIDE[1]!; f++) {
      const t = (f - FIRST) / 60
      s.frameAt(t)
      if (f < WIDE[0]!) continue
      const view = s.page.camera('film', t)!
      const named = s.page.camera(NAME, t)!
      expect(view.omit?.id, `frame ${f}`).toBe('last.out')
      expect(named.omit?.id, `frame ${f}`).toBe('last.out')
      expect(far(named.eye, view.eye), `frame ${f}`).toBeLessThan(1e-6)
      const k = (own.eye[1] - view.eye[1]) / (BALL * drift.eye[1])
      expect(k, `frame ${f}`).toBeGreaterThan(-SHORT)
      expect(k, `frame ${f}`).toBeLessThanOrEqual(1)
      expect(view.eye[2] - own.eye[2], `frame ${f}`).toBeCloseTo(BALL * drift.eye[2] * k, 6)
      const side = (view.eye[0] - own.eye[0]) / (BALL * drift.eye[0])
      expect(side, `frame ${f}`).toBeGreaterThanOrEqual(-1e-9)
      expect(side, `frame ${f}`).toBeLessThanOrEqual(1)
      expect(view.eye[1], `frame ${f}`).toBeLessThan(apron)
      expect(view.eye[2], `frame ${f}`).toBeGreaterThan(0)
      const list: { id: string }[] = []
      s.page.draw(list as never)
      expect(list.some((x) => x.id === 'last.out')).toBe(false)
      expect(s.page.view()?.omit).toBeUndefined()
    }
  })
})
