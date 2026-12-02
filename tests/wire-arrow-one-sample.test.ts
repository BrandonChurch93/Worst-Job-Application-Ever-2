import { afterEach, describe, expect, it, vi } from 'vitest'
import { arrowOneSample, setArrowOneSample } from '../src/film-sharp'

vi.mock('../src/arena/roomlight', async (real) => ({ ...(await real<typeof import('../src/arena/roomlight')>()), roomLightApply: (): void => {} }))

// The arrow from one sample (src/film-sharp.ts), asked by the Builder on December 2 for the trial of the dash in step 1: between two frames a trial names, the arrow
// is drawn at the frame's own time on every sample of the shutter, and all else keeps the open shutter. Off until a trial says so.
const SHUTTER = [0.125, 0.375, 0.625, 0.875]
const BETWEEN = [1728, 1875] as const
const INSIDE = [1728, 1729, 1800, 1874]
const OUTSIDE = [0, 1139, 1140, 1727, 1875, 1876, 3263, 5000, 8250, 10250, 11330]

type Pose = (s: number) => void
interface Made { cursor: { x: number }; cursors: { x: number }[]; list: number[]; scroll: number }

const bare = async (): Promise<{ draw: (played: number) => Promise<void>; made: Made[]; put: Made[] }> => {
  const { App } = await import('../src/app')
  const app = Object.create(App.prototype) as Record<string, unknown>
  const none = (): void => {}
  const made: Made[] = []
  const put: Made[] = []
  Object.assign(app, {
    format: { width: 960, height: 540 },
    diagnostic: 'beauty',
    hole: { film: null, probing: false, probed: false },
    engine: {
      setSize: none,
      picture: async (shot: Pose): Promise<void> => {
        for (const s of SHUTTER) shot(s)
      }
    },
    setLevel: none,
    gate: none,
    mark: none,
    note: none,
    put: (frame: Made): void => {
      put.push(frame)
    },
    setCamera: none,
    film: () => ({ frameAt: () => ({ scroll: 0 }) }),
    filmFrame: (_unit: string, time: number) => {
      const frame: Made = { cursor: { x: time }, cursors: [{ x: time }], list: [time], scroll: time }
      made.push(frame)
      return { frame, page: {}, pose: {} }
    },
    shot: (pose: Pose) => pose
  })
  const render = app.renderFilmFrame as (played: number, tier: string) => Promise<void>
  return {
    made,
    put,
    draw: async (played: number): Promise<void> => {
      made.length = 0
      put.length = 0
      await render.call(app, played, 'draft')
    }
  }
}

afterEach(() => setArrowOneSample(null))

describe('the arrow from one sample', () => {
  it('is asked by nobody as the film stands: every sample of every frame is put as it was made', async () => {
    for (const f of [...INSIDE, ...OUTSIDE]) expect(arrowOneSample(f)).toBe(false)
    const app = await bare()
    for (const f of [...INSIDE, ...OUTSIDE]) {
      await app.draw(f)
      expect(app.put.length).toBe(1 + SHUTTER.length)
      app.put.forEach((frame, i) => expect(frame).toBe(app.made[i]))
    }
  })

  it('between the two frames a trial names, puts the arrow of the frame its own time on every sample, and all else of each sample', async () => {
    setArrowOneSample((f) => f >= BETWEEN[0] && f < BETWEEN[1])
    const app = await bare()
    for (const f of INSIDE) {
      expect(arrowOneSample(f)).toBe(true)
      await app.draw(f)
      expect(app.put.length).toBe(1 + SHUTTER.length)
      const own = app.made[0]!
      const times = app.made.map((m) => m.scroll)
      expect(new Set(times).size).toBe(times.length)
      app.put.forEach((frame, i) => {
        expect(frame.cursor).toBe(own.cursor)
        expect(frame.cursors).toBe(own.cursors)
        expect(frame.list).toBe(app.made[i]!.list)
        expect(frame.scroll).toBe(app.made[i]!.scroll)
      })
    }
  })

  it('leaves every frame outside the two as it was made while the trial is on, and the film as it was once the trial is off', async () => {
    setArrowOneSample((f) => f >= BETWEEN[0] && f < BETWEEN[1])
    const app = await bare()
    for (const f of OUTSIDE) {
      expect(arrowOneSample(f)).toBe(false)
      await app.draw(f)
      app.put.forEach((frame, i) => expect(frame).toBe(app.made[i]))
    }
    setArrowOneSample(null)
    for (const f of INSIDE) {
      await app.draw(f)
      app.put.forEach((frame, i) => expect(frame).toBe(app.made[i]))
    }
  })
})
