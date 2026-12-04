import { describe, expect, it } from 'vitest'
import './setup'
import take from '../src/scenes/pinball/take.json'
import { FRAMES, NAMES, SEQUENCE_IDS, TARGETS_NOW, at, has, laidOver, ramp, since, span, within } from '../src/scenes/pinball/clock'
import { LAYERS, SPANS, atOf } from '../src/scenes/pinball/contract'
import { borders } from '../src/scenes/pinball/borders'
import { scene } from '../src/scenes/pinball'
import { SCENES } from '../src/scenes'

// The pinball scene over its take (the pinball director, December 4): the take is the clock, and every frame is read from it by its name.
describe('the pinball scene over its take', () => {
  it('reads every frame from the take by its name and refuses a name the take does not have', () => {
    const read = laidOver(take.frames)
    expect(read.laid).toBe(TARGETS_NOW)
    for (const [name, frame] of Object.entries(take.frames)) expect(at(name)).toBe(TARGETS_NOW ? read.frames[name] : frame)
    expect(has('out')).toBe(true)
    expect(() => at('no such name')).toThrow()
    for (let i = 1; i < NAMES.length; i++) expect(NAMES[i]!.frame).toBeGreaterThanOrEqual(NAMES[i - 1]!.frame)
  })

  it('lays the one list of targets over a take of the path, span by span, only where the take has not measured the span', () => {
    // No take of the path (no officeLand on s02): nothing is laid.
    const first = { s01: 0, s02: 480, s03: 750, s04: 1005, s05: 1395, out: 1695 }
    expect(laidOver(first)).toEqual({ frames: first, laid: false })
    // The take 763dbe78: spans 2 to 5 are the old targets, all four are laid end to end from s02.
    const old = { s01: 0, launch: 150, edge1: 282, officeLand: 286, s02: 286, cupsFast: 346, chuteRail: 511, houseSlam: 556, s03: 556, click1: 796, s04: 811, wireOn: 826, click3: 1186, s05: 1201, wireOn2: 1201, tubeIn: 1461, out: 1501 }
    const a = laidOver(old)
    expect(a.laid).toBe(true)
    expect([a.frames.s01, a.frames.launch, a.frames.edge1]).toEqual([0, 150, 282])
    expect([a.frames.s02, a.frames.s03, a.frames.s04, a.frames.s05, a.frames.out]).toEqual([286, 456, 592, 841, 963])
    expect([a.frames.officeLand, a.frames.cupsFast, a.frames.streetLand, a.frames['chuteRail.1'], a.frames.houseSlam, a.frames.click1, a.frames.wireOn, a.frames.click3, a.frames.wireOn2, a.frames.tubeIn]).toEqual([286, 346, 437, 437, 456, 582, 594, 839, 841, 941])
    // A name of the take the list does not have is held inside its span.
    expect(a.frames.chuteRail).toBe(286 + 169)
    // Span 2 measured by the path (186 frames): it is read from the take; spans 3 to 5 are laid from the take's own s03.
    const next = { s01: 0, officeLand: 286, s02: 286, tripleKick: 439, streetLand: 452, houseSlam: 472, s03: 472, click1: 712, s04: 727, s05: 1117, wireOn2: 1117, out: 1417 }
    const b = laidOver(next)
    expect(b.laid).toBe(true)
    expect([b.frames.s02, b.frames.tripleKick, b.frames.streetLand, b.frames.s03, b.frames.houseSlam, b.frames.click1, b.frames.s04, b.frames.s05, b.frames.out]).toEqual([286, 439, 452, 472, 472, 598, 608, 857, 979])
    expect(b.frames.cupsFast).toBeUndefined()
    // Every span measured: the take alone.
    const lawful = { s01: 0, officeLand: 286, s02: 286, s03: 472, s04: 600, s05: 900, out: 1100 }
    expect(laidOver(lawful)).toEqual({ frames: lawful, laid: false })
  })

  it('lays its own ruled name panesOut on the roof\'s burst while the take does not carry it', () => {
    expect(has('panesOut')).toBe(true)
    expect(at('panesOut')).toBe(at('windowsRoof'))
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
