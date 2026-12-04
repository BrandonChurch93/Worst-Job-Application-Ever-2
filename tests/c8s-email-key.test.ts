import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { cutOfBuild } from '../tools/lib/cut-build.mjs'

// The film's own switch for step 1 (the Builder's ruling of 9:39 PM MT December 2): "step1Email": "one" in src/film-order.json.
// The file as committed has no such key. Held here: without the key the cut list of the build is, byte for byte, the film as it was;
// with the key it is, byte for byte, the one-field list that soloForce('one') gives, and nothing after step 1 moves;
// a visitor's page runs the same with the key as without it.

interface Event { frame: number; name: string }
interface List { frameCount: number; units: { id: string; first: number; last: number }[]; events: Event[]; lines: { id: string; first: number; last: number }[] }
interface Built {
  key: unknown
  asBuilt: string
  was: string
  one: string
  now: { rest: boolean; film: boolean; frame: boolean }
  live: { hash: string; events: string; page: string }
}

// One whole set of the modules, read with the file as committed (`key` null) or with the key laid in it.
const build = async (key: 'one' | null): Promise<Built> => {
  vi.resetModules()
  if (key) {
    vi.doMock('../src/film-order.json', async () => {
      const real = (await vi.importActual<{ default: Record<string, unknown> }>('../src/film-order.json')).default
      return { default: { ...real, step1Email: key } }
    })
  } else vi.doUnmock('../src/film-order.json')
  await import('./setup')
  const order = (await import('../src/film-order.json')).default as Record<string, unknown>
  const solo = await import('../src/pages/step1/solo')
  const cues = await import('../src/boss/film/cues')
  const P = await import('../src/pages')
  const S = await import('../src/stage/stage')
  const { config, stepHz } = await import('../src/config')
  await P.preparePages()
  const load = (file: string): Promise<any> => {
    if (file === '/src/film/cut.ts') return import('../src/film/cut')
    if (file === '/src/pages/index.ts') return import('../src/pages')
    if (file === '/src/stage/stage.ts') return import('../src/stage/stage')
    throw new Error(`the test loads no ${file}`)
  }
  const text = async (force: 'was' | 'one' | null): Promise<string> => {
    solo.soloForce(force)
    try {
      return (await cutOfBuild(load)).files[0]![1] as string
    } finally {
      solo.soloForce(null)
    }
  }
  const asBuilt = await text(null)
  const was = await text('was')
  const one = await text('one')
  // What the switch answers: at rest (no film frame, as on the site), to the page that runs as the film, and while a film frame is drawn.
  const rest = solo.soloNow()
  const film = solo.soloNow(true)
  cues.setFilmFrame(1700)
  const frame = solo.soloNow()
  cues.setFilmFrame(null)
  // A visitor's step 1 with a pointer that stands still: 40 seconds of it, every step.
  const stage = new S.Stage({ mode: 'live', flow: [{ page: 'step1' }, { page: 'step2' }], pages: P.pages, driver: { name: 'script' as const, input: () => ({ x: 300, y: 950, down: false }) }, seed: config.seed })
  stage.advance(Math.round(40 * stepHz))
  const live = { hash: stage.hash(), events: JSON.stringify(stage.events.map((e: { name: string; step: number; page: string }) => [e.page, e.name, e.step])), page: stage.page.id }
  return { key: order.step1Email, asBuilt, was, one, now: { rest, film, frame }, live }
}

const step1 = (text: string): { list: List; first: number; last: number } => {
  const list = JSON.parse(text) as List
  const unit = list.units.find((u) => u.id === 'step1')!
  return { list, first: unit.first, last: unit.last }
}
const after = (text: string): string => {
  const { list, last } = step1(text)
  return JSON.stringify([list.frameCount, list.units, list.events.filter((e) => e.frame > last), list.lines])
}
const inside = (text: string, name: string): number => {
  const { list, first, last } = step1(text)
  return list.events.filter((e) => e.frame >= first && e.frame <= last && e.name === name).length
}

let bare: Built
let keyed: Built

beforeAll(async () => {
  bare = await build(null)
  keyed = await build('one')
}, 900_000)
afterAll(() => {
  vi.doUnmock('../src/film-order.json')
  vi.resetModules()
})

describe('the film\'s switch for step 1, a key of src/film-order.json', () => {
  it('is not in the file as committed', () => {
    expect(bare.key).toBeUndefined()
    expect(keyed.key).toBe('one')
  })

  it('without the key gives the cut list of the film as it was, byte for byte, and the switch answers as before', () => {
    expect(bare.asBuilt).toBe(bare.was)
    expect(bare.now).toEqual({ rest: false, film: false, frame: false })
    expect(inside(bare.asBuilt, 'slab-drop')).toBe(3)
  })

  it('with the key gives the one-field cut list, byte for byte the list soloForce("one") gives with no key', () => {
    expect(keyed.asBuilt).toBe(bare.one)
    expect(keyed.asBuilt).not.toBe(bare.was)
    expect(inside(keyed.asBuilt, 'slab-drop')).toBe(1)
    expect(inside(keyed.asBuilt, 'bolt-fire')).toBe(16)
    expect(keyed.now.film).toBe(true)
    expect(keyed.now.frame).toBe(true)
  })

  it('with the key moves nothing of the film after step 1: its length, its units, every later event and every line', () => {
    expect(after(keyed.asBuilt)).toBe(after(bare.was))
  })

  it('leaves a forced choice above the key, so the tools can still ask for either', () => {
    expect(keyed.was).toBe(bare.was)
    expect(keyed.one).toBe(bare.one)
  })

  it('is not seen by a visitor\'s page: the live step 1 runs the same with the key, step for step', () => {
    expect(keyed.now.rest).toBe(false)
    expect(keyed.live.page).toBe(bare.live.page)
    expect(keyed.live.events).toBe(bare.live.events)
    expect(keyed.live.hash).toBe(bare.live.hash)
    expect(JSON.parse(bare.live.events).length).toBeGreaterThan(0)
  })
})
