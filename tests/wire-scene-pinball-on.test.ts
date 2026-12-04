import { describe, expect, it, vi } from 'vitest'
await vi.hoisted(async () => {
  vi.doMock('../src/film-order.json', async () => {
    const real = (await vi.importActual<{ default: { scenes: Record<string, { on: boolean }> } }>('../src/film-order.json')).default
    return { default: { ...real, scenes: { ...real.scenes, pinball: { ...real.scenes.pinball, on: true } } } }
  })
  vi.resetModules()
  await import('./setup')
})
import order from '../src/film-order.json'
import { config, filmSeconds, sourceFrame } from '../src/config'
import { PLACED, SCENES_ON, filmFrames, innerOf, outerOf, sceneAt } from '../src/film/scenes'
import { scene } from '../src/scenes/pinball'

// The pinball scene switched on, every other switch as committed: the film shows the scene in place of the frames its entry names and plays every other
// frame by its own number.
const entry = (order as unknown as { scenes: { pinball: { on: boolean; unit: string; from: number; until: number } } }).scenes.pinball
const inner = Math.round(filmSeconds() * config.film.fps)

describe('the pinball scene switched on', () => {
  it('lies on the frames its entry names, found through the film as it is played', () => {
    expect(entry.on).toBe(true)
    expect(SCENES_ON).toBe(true)
    expect(PLACED.stretches.length).toBe(1)
    const s = PLACED.stretches[0]!
    expect(sourceFrame(s.from, true)).toBe(entry.from)
    expect(sourceFrame(s.until, true)).toBe(entry.until)
    expect(sourceFrame(s.from - 1, true)).toBeLessThan(entry.from)
    expect(s.frames).toBe(scene.frames)
  })

  it('shows the scene from its frame 0 to its last and then the first frame the entry keeps', () => {
    const s = PLACED.stretches[0]!
    expect(sceneAt(s.first - 1)).toBeNull()
    expect(innerOf(s.first - 1)).toBe(s.from - 1)
    expect(sceneAt(s.first)).toMatchObject({ n: 0, unit: entry.unit, first: s.first })
    expect(sceneAt(s.first)!.scene).toBe(scene)
    expect(sceneAt(s.first + scene.frames - 1)!.n).toBe(scene.frames - 1)
    expect(sceneAt(s.first + scene.frames)).toBeNull()
    expect(sourceFrame(innerOf(s.first + scene.frames), true)).toBe(entry.until)
    expect(outerOf(s.until)).toBe(s.first + scene.frames)
  })

  it('makes the film longer by the scene less what it replaces, and loses no frame outside it', () => {
    const s = PLACED.stretches[0]!
    expect(filmFrames()).toBe(inner + scene.frames - (s.until - s.from))
    const seen = new Set<number>()
    for (let f = 0; f < filmFrames(); f++) if (!sceneAt(f)) seen.add(innerOf(f))
    expect(seen.size).toBe(inner - (s.until - s.from))
    for (let f = 0; f < inner; f++) expect(seen.has(f)).toBe(f < s.from || f >= s.until)
  })
})
