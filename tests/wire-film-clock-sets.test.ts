import { describe, expect, it, vi } from 'vitest'
import { config, sourceFrame } from '../src/config'

const sets: (number | null)[] = []

vi.mock('../src/boss/film/cues', async (real) => {
  const m = await real<typeof import('../src/boss/film/cues')>()
  return {
    ...m,
    setFilmFrame: (f: number | null): void => {
      sets.push(f)
      m.setFilmFrame(f)
    }
  }
})
vi.mock('../src/arena/roomlight', async (real) => ({ ...(await real<typeof import('../src/arena/roomlight')>()), roomLightApply: (): void => {} }))

// The film clock of the fight is set by src/app.ts alone, in the drawing of a film frame and in the probe of the film panel. With the lengths off it is set
// as it was on ef2a2dda: once for the frame, once for the first pose, once for every sample of the shutter the picture asks for, and cleared once after the picture.
const SHUTTER = [0.125, 0.375, 0.625, 0.875]
const STRETCH = [100, 2000, 5000, 9300, 9301, 9302, 9303, 9304, 10250]

type Pose = (s: number) => void

const bare = async (): Promise<Record<string, unknown>> => {
  const { App } = await import('../src/app')
  const app = Object.create(App.prototype) as Record<string, unknown>
  const none = (): void => {}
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
    put: none,
    setCamera: none,
    film: () => ({ frameAt: () => ({ scroll: 0 }) }),
    filmFrame: () => ({ frame: {}, page: {}, pose: {} }),
    shot: (pose: Pose) => pose
  })
  return app
}

const asWas = (frame: number): (number | null)[] => {
  const k = config.film.shutterDegrees / 360
  return [frame, frame, ...SHUTTER.map((s) => frame + s * k), null]
}

describe('how often and with what the film clock is set, the lengths off', () => {
  it('counts on a shutter of half the frame, and a played frame is its own frame of the files', () => {
    expect(config.film.shutterDegrees / 360).toBe(0.5)
    for (const f of STRETCH) expect(sourceFrame(f, true)).toBe(f)
  })

  it('sets it six times in the drawing of each frame of the stretch, with the values of ef2a2dda', async () => {
    const app = await bare()
    const draw = app.renderFilmFrame as (played: number, tier: string) => Promise<void>
    for (const f of STRETCH) {
      sets.length = 0
      await draw.call(app, f, 'draft')
      expect(sets).toEqual(asWas(f))
      expect(sets).toEqual([f, f, f + 0.0625, f + 0.1875, f + 0.3125, f + 0.4375, null])
    }
  })

  it('sets it six times for each frame the probe of the film panel is asked, with the values of ef2a2dda', async () => {
    const app = await bare()
    const probe = app.filmMeets as (frames: number[], panel: unknown) => Promise<number[]>
    sets.length = 0
    expect(await probe.call(app, STRETCH, { x: 0, y: 0, width: 10, height: 10 })).toEqual([])
    expect(sets).toEqual(STRETCH.flatMap(asWas))
  })
})
