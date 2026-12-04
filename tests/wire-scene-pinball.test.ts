import { describe, expect, it } from 'vitest'
import './setup'
import take from '../src/scenes/pinball/take.json'
import { FRAMES, NAMES, SEQUENCE_IDS, at, has, ramp, since, span, within } from '../src/scenes/pinball/clock'
import { LAYERS, SPANS, atOf } from '../src/scenes/pinball/contract'
import { borders } from '../src/scenes/pinball/borders'
import { scene } from '../src/scenes/pinball'
import { SCENES } from '../src/scenes'

// The pinball scene over its take (the pinball director, December 4): the take is the clock, and every frame is read from it by its name.
describe('the pinball scene over its take', () => {
  it('reads every frame from the take by its name and refuses a name the take does not have', () => {
    for (const [name, frame] of Object.entries(take.frames)) expect(at(name)).toBe(frame)
    expect(has('out')).toBe(true)
    expect(() => at('no such name')).toThrow()
    for (let i = 1; i < NAMES.length; i++) expect(NAMES[i]!.frame).toBeGreaterThanOrEqual(NAMES[i - 1]!.frame)
  })

  it('takes its length and its sequences from the take', () => {
    expect(scene.frames).toBe(at('out'))
    expect(FRAMES).toBe(at('out'))
    expect(SPANS.map((s) => s.id)).toEqual([...SEQUENCE_IDS])
    expect(SPANS[0]!.first).toBe(0)
    for (let i = 0; i < SPANS.length; i++) {
      const s = SPANS[i]!
      expect(s.first).toBe(at(s.id))
      expect(s.until).toBe(i + 1 < SPANS.length ? at(SPANS[i + 1]!.id) : at('out'))
      expect({ from: s.first, until: s.until }).toEqual(span(s.id))
      expect(s.frames).toBeGreaterThan(0)
      expect(s.folder).toBe(s.id)
    }
    expect(new Set(LAYERS).size).toBe(LAYERS.length)
  })

  it('answers by name where a frame lies', () => {
    expect(within(at('s02'), 's02', 's03')).toBe(true)
    expect(within(at('s03'), 's02', 's03')).toBe(false)
    expect(ramp(at('s02'), 's02', 's03')).toBe(0)
    expect(ramp(at('s03'), 's02', 's03')).toBe(1)
    expect(ramp((at('s02') + at('s03')) / 2, 's02', 's03')).toBeCloseTo(0.5, 9)
    expect(since(at('s04') + 7, 's04')).toBe(7)
  })

  it('asks a cell with the frame, its sequence and its place in it', () => {
    for (const s of SPANS) {
      const a = atOf(s.first)
      expect([a.n, a.seq, a.local, a.u]).toEqual([s.first, s.id, 0, 0])
      const z = atOf(s.until - 1)
      expect([z.seq, z.local, z.frames]).toEqual([s.id, s.frames - 1, s.frames])
    }
  })

  it('has a border for the first frame of every sequence and one for the frame the old page takes over on', () => {
    expect(borders.map((b) => b.name)).toEqual([...SEQUENCE_IDS, 'out'])
    for (const b of borders) {
      expect(b.frame).toBe(at(b.name))
      for (const words of [b.ball, b.he, b.table, b.lens]) expect(words.length).toBeGreaterThan(0)
    }
  })

  it('is a scene the film knows by the name of its switch', () => {
    expect(SCENES[scene.id]).toBe(scene)
    expect(scene.page).toBe(`scene-${scene.id}`)
  })

  it('draws a frame as a plain function of the frame: asked twice, in any order, the same', () => {
    const asked = SPANS.flatMap((s) => [s.first, s.first + 0.25, s.first + Math.floor(s.frames / 2), s.until - 1])
    const first = asked.map((n) => JSON.stringify(scene.frameAt(n)))
    const again = [...asked].reverse().map((n) => JSON.stringify(scene.frameAt(n))).reverse()
    expect(again).toEqual(first)
    for (const n of asked) {
      const f = scene.frameAt(n)
      expect(f.frame.page).toBe(scene.page)
      expect(f.pose.fov).toBeGreaterThan(0)
      expect(Array.isArray(f.frame.list)).toBe(true)
    }
  })
})
