import { describe, expect, it } from 'vitest'
import { pages } from '../src/pages'
import events from '../src/pages/step3/film-events.json'
import { nearAt, SAVE_NEAR } from '../src/pages/step3/moves'
import { projectPage, toWorld } from '../src/stage/camera'
import { filmFlow, filmOptions, ScriptDriver, Stage } from '../src/stage/stage'
import type { CameraPose, Shape } from '../src/stage/types'
import { BALL, MID, TIER_Y } from '../src/table/layout'

const FIRST = 4758
const SHOT = [6896, 6950]
const STAND = [6908, 6916]
const FIFTH = 0.2
const WIDE = 1920
const STANDS = 20
const UNDER_WAY = 1
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!)
const disc = (view: CameraPose, b: Shape): { x: number; y: number; r: number } => {
  const mid = projectPage(view, b.x + b.w / 2, b.y + b.h / 2, (b.z0 ?? 0) + b.w / 2)
  const side = projectPage(view, b.x + b.w, b.y + b.h / 2, (b.z0 ?? 0) + b.w / 2)
  const top = projectPage(view, b.x + b.w / 2, b.y + b.h / 2, (b.z0 ?? 0) + b.w)
  return { x: mid.x, y: mid.y, r: Math.max(Math.hypot(side.x - mid.x, side.y - mid.y), Math.hypot(top.x - mid.x, top.y - mid.y)) }
}

describe('the nearer view at the save', () => {
  const film: [number, string, number][] = [[0, 'a', 0], ...[1, 2, 3, 4, 5, 6].map((n): [number, string, number] => [n, SAVE_NEAR.shot, 0]), [7, 'a', 0]]
  const clock = (scene: number): number => scene

  it('is one move from the cut of the sixth low view: nothing at the cut, more than half of it halfway, the whole of it when its seconds are over, and no other shot', () => {
    expect(SAVE_NEAR.nth).toBe(5)
    for (let i = 0; i <= 5; i++) expect(nearAt(film, i, i + 0.1, clock)).toBeNull()
    expect(nearAt(film, 7, 7.1, clock)).toBeNull()
    expect(nearAt(film, 6, 6, clock)).toBe(0)
    expect(nearAt(film, 6, 6 + SAVE_NEAR.seconds / 2, clock)!).toBeGreaterThan(0.5)
    expect(nearAt(film, 6, 6 + SAVE_NEAR.seconds / 2, clock)!).toBeLessThan(1)
    expect(nearAt(film, 6, 6 + SAVE_NEAR.seconds, clock)).toBe(1)
    expect(nearAt(film, 6, 6.9, clock)).toBe(1)
    const on = SAVE_NEAR.on
    SAVE_NEAR.on = 0
    expect(nearAt(film, 6, 6.5, clock)).toBeNull()
    SAVE_NEAR.on = on
    expect(on).toBe(1)
  })

  it('is under way before the bat\'s blow, shows the clear ball at a fifth of the frame or more through the stand with no steel ball between it and the lens, never stands longer than the rule, and is the low view\'s own camera on its way to the near place', () => {
    const blow = events.events.find((e) => e.kind === 'flipper-save')!.frame
    expect(blow).toBeGreaterThan(SHOT[0]! + 6)
    expect(blow).toBeLessThan(STAND[0]!)
    const place = toWorld((MID + SAVE_NEAR.eye[0]!) * BALL, (TIER_Y[SAVE_NEAR.tier]! + SAVE_NEAR.eye[1]!) * BALL, SAVE_NEAR.eye[2]! * BALL)
    const s = new Stage({ mode: 'film', flow: filmFlow('pinball'), pages, driver: new ScriptDriver(), film: filmOptions('pinball') })
    let was: CameraPose | null = null
    let run = 0
    let home: number[] | null = null
    for (let f = FIRST; f <= SHOT[1]!; f++) {
      const t = (f - FIRST + 0.25) / 60
      const frame = s.frameAt(t)
      if (f < SHOT[0]!) continue
      const view = s.page.camera('film', t)!
      const named = s.page.camera(SAVE_NEAR.shot, t)!
      if (f === SHOT[0]!) home = [...view.eye]
      expect(far(named.eye, view.eye), `frame ${f}`).toBeLessThan(1e-6)
      expect(view.omit?.id, `frame ${f}`).toBe('last.out')
      const whole = far(place, home!)
      const gone = far(view.eye, home!)
      expect(gone, `frame ${f}`).toBeLessThanOrEqual(whole + 1e-6)
      expect(gone + far(view.eye, place), `frame ${f}`).toBeCloseTo(whole, 4)
      if (was) {
        const moved = far(view.eye, was.eye) + far(view.target, was.target)
        if (f <= blow) expect(far(view.eye, was.eye), `frame ${f}`).toBeGreaterThan(UNDER_WAY)
        run = moved < 1e-3 ? run + 1 : 0
        expect(run, `frame ${f}`).toBeLessThanOrEqual(STANDS)
      }
      was = view
      if (f < STAND[0]! || f > STAND[1]!) continue
      const clear = disc(view, frame.list.find((x) => x.id === 'ball.clear')!)
      expect((2 * clear.r) / WIDE, `frame ${f}`).toBeGreaterThanOrEqual(FIFTH)
      expect(clear.x - clear.r, `frame ${f}`).toBeGreaterThan(0)
      expect(clear.x + clear.r, `frame ${f}`).toBeLessThan(WIDE)
      const lies = (b: Shape): number[] => toWorld(b.x + b.w / 2, b.y + b.h / 2, (b.z0 ?? 0) + b.w / 2)
      const own = frame.list.find((x) => x.id === 'ball.clear')!
      for (const steel of frame.list.filter((x) => x.id.startsWith('ball.steel.') && x.kind === 'ball')) {
        if (far(view.eye, lies(steel)) > far(view.eye, lies(own))) continue
        const d = disc(view, steel)
        expect(Math.hypot(d.x - clear.x, d.y - clear.y), `frame ${f}, ${steel.id}`).toBeGreaterThan(d.r + clear.r)
      }
    }
  })
})
