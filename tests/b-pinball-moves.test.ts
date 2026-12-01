import { describe, expect, it } from 'vitest'
import { pages } from '../src/pages'
import events from '../src/pages/step3/film-events.json'
import { DRIFTS, driftAt, LEADS, leadAt, MOVES, moveAt } from '../src/pages/step3/moves'
import { projectPage } from '../src/stage/camera'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import type { CameraPose } from '../src/stage/types'

const FIRST = 4758
const TOP = [6090, 6119]
const GATE = [6181, 6215]
const LARGE = 200
const STANDS = 20
const SKIP = [1.5, 1]
const WAIT = 14
const CREEP = 1
const seen = (() => {
  const s = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
  const out = new Map<number, { view: CameraPose; x: number; y: number; wide: number }>()
  for (const [from, to] of [TOP, GATE]) {
    for (let f = from! - 1; f <= to! + 2; f++) {
      const b = s.frameAt((f - FIRST + 0.25) / 60).list.find((x) => x.id === 'ball.clear')!
      const view = s.page.camera('film', (f - FIRST + 0.25) / 60)!
      const mid = projectPage(view, b.x + b.w / 2, b.y + b.h / 2, (b.z0 ?? 0) + b.w / 2)
      const edge = projectPage(view, b.x + b.w, b.y + b.h / 2, (b.z0 ?? 0) + b.w / 2)
      out.set(f, { view, x: mid.x, y: mid.y, wide: 2 * Math.hypot(edge.x - mid.x, edge.y - mid.y) })
    }
  }
  return out
})()
const gap = (a: CameraPose, b: CameraPose): number => Math.hypot(a.eye[0] - b.eye[0], a.eye[1] - b.eye[1], a.eye[2] - b.eye[2]) + Math.hypot(a.target[0] - b.target[0], a.target[1] - b.target[1], a.target[2] - b.target[2])

describe('the shots that move', () => {
  it('eases each move from nothing at the cut to the whole of it at the next cut, and leaves every other shot alone', () => {
    const film: [number, string, number][] = [[0, 'a', 0], [1, MOVES[0]!.shot, 0], [3, 'a', 0], [4, MOVES[0]!.shot, 0], [5, 'a', 0]]
    expect(moveAt(film, 0, 0.5)).toBeNull()
    expect(moveAt(film, 3, 4.5)).toBeNull()
    expect(moveAt(film, 1, 1)!.k).toBe(0)
    expect(moveAt(film, 1, 2)!.k).toBeCloseTo(0.5, 9)
    expect(moveAt(film, 1, 3)!.k).toBe(1)
    expect(moveAt(film, 1, 1.5)!.k).toBeLessThan(0.25)
    expect(moveAt(film, 1, 2.5)!.k).toBeGreaterThan(0.75)
  })

  it('starts the view from over the Office tier at a place of its own in the film, near the ball, and goes along the tray with it for the whole of its half second: never still, the ball large and whole in the picture on every frame', () => {
    expect(MOVES.find((m) => m.shot === 'table-replyall')!.from).toBeDefined()
    for (let f = TOP[0]! + 2; f <= TOP[1]!; f++) expect(gap(seen.get(f)!.view, seen.get(f - 1)!.view), `frame ${f}`).toBeGreaterThan(0.5)
    for (let f = TOP[0]!; f <= TOP[1]!; f++) {
      const at = seen.get(f)!
      expect(at.wide, `frame ${f}`).toBeGreaterThan(LARGE)
      expect(at.x - at.wide / 2, `frame ${f}`).toBeGreaterThan(0)
      expect(at.x + at.wide / 2, `frame ${f}`).toBeLessThan(1920)
      expect(at.y - at.wide / 2, `frame ${f}`).toBeGreaterThan(0)
      expect(at.y + at.wide / 2, `frame ${f}`).toBeLessThan(1080)
    }
    expect(seen.get(TOP[1]!)!.x - seen.get(TOP[0]!)!.x).toBeGreaterThan(1920 / 3)
  })

  it('shows the ball through the gate from over the high rail: in the picture and large on every frame of the fall, the lens never still', () => {
    for (let f = GATE[0]!; f <= GATE[1]!; f++) {
      const at = seen.get(f)!
      expect(at.wide, `frame ${f}`).toBeGreaterThan(150)
      expect(at.x - at.wide / 2, `frame ${f}`).toBeGreaterThan(0)
      expect(at.x + at.wide / 2, `frame ${f}`).toBeLessThan(1920)
      expect(at.y - at.wide / 2, `frame ${f}`).toBeGreaterThan(0)
      expect(at.y + at.wide / 2, `frame ${f}`).toBeLessThan(1080)
      if (f > GATE[0]! + 1) expect(gap(at.view, seen.get(f - 1)!.view), `frame ${f}`).toBeGreaterThan(0.5)
    }
    expect(seen.get(GATE[1]!)!.y - seen.get(GATE[0]!)!.y).toBeGreaterThan(1080 / 3)
  })

  it('cuts to the low view of the street on the frame the frenzy opens, a fifth of a second or more after the cut before and six frames or more before the first strike', () => {
    const cut = GATE[1]! + 1
    expect(gap(seen.get(cut)!.view, seen.get(cut - 1)!.view)).toBeGreaterThan(500)
    expect(gap(seen.get(cut + 1)!.view, seen.get(cut)!.view)).toBeLessThan(1)
    expect(cut - GATE[0]!).toBeGreaterThanOrEqual(12)
    expect(events.events.find((e) => e.frame >= cut - 1 && e.kind === 'frenzy-start')!.frame).toBe(cut)
    expect(events.events.find((e) => e.frame >= cut && e.kind === 'strike' && e.ball === 0)!.frame - cut).toBeGreaterThanOrEqual(6)
  })

  it('lets a standing view drift over the film\'s own seconds: nothing at the cut, under way on the next frame, the whole of it at the next cut, and no jump where the scene\'s clock skips', () => {
    const film: [number, string, number][] = [[0, 'a', 0], [1, DRIFTS.find((d) => !d.key)!.shot, 0], [4, 'a', 0]]
    const clock = (scene: number): number => scene - Math.max(0, Math.min(SKIP[1]!, scene - SKIP[0]!))
    expect(driftAt(film, 0, 0.5, clock)).toBeNull()
    expect(driftAt(film, 1, 1, clock)!.k).toBe(0)
    expect(driftAt(film, 1, 4, clock)!.k).toBe(1)
    expect(driftAt(film, 1, 1 + 1 / 60, clock)!.k).toBeGreaterThan(0.5 / 120)
    expect(driftAt(film, 1, SKIP[0]! + SKIP[1]!, clock)!.k).toBeCloseTo(driftAt(film, 1, SKIP[0]!, clock)!.k, 9)
  })

  it('leaves no view standing longer than 20 frames between the launch and the drain', () => {
    const s = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    const from = events.events.find((e) => e.kind === 'launch')!.frame
    const to = events.events.find((e) => e.kind === 'drain')!.frame
    let was: CameraPose | null = null
    let run = 0
    let most = 0
    for (let f = FIRST; f <= to; f++) {
      s.frameAt((f - FIRST + 0.25) / 60)
      if (f < from) continue
      const view = s.page.camera('film', (f - FIRST + 0.25) / 60)!
      run = was && gap(view, was) < 1e-3 ? run + 1 : 0
      most = Math.max(most, run)
      was = view
    }
    expect(most).toBeLessThanOrEqual(STANDS)
  })

  it('brings the lens in on the ball while it waits on the plunger: off its place at the cut, home when the seconds are over, and the view moving on every frame up to the launch', () => {
    const lead = LEADS[0]!
    const film: [number, string, number][] = [[0, 'a', 0], [1, lead.shot, 0], [4, 'a', 0]]
    const clock = (scene: number): number => scene
    expect(leadAt(film, 0, 0.5, clock)).toBeNull()
    expect(leadAt(film, 1, 1, clock)!.k).toBe(1)
    expect(leadAt(film, 1, 1 + lead.seconds / 2, clock)!.k).toBeLessThan(1)
    expect(leadAt(film, 1, 1 + lead.seconds, clock)).toBeNull()
    const s = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    const to = events.events.find((e) => e.kind === 'launch')!.frame
    let was: CameraPose | null = null
    for (let f = FIRST; f <= to; f++) {
      s.frameAt((f - FIRST + 0.25) / 60)
      if (f < to - WAIT - 1) continue
      const view = s.page.camera('film', (f - FIRST + 0.25) / 60)!
      if (f >= to - WAIT) expect(gap(view, was!), `frame ${f}`).toBeGreaterThan(CREEP)
      was = view
    }
  })
})
