import { describe, expect, it } from 'vitest'
import './setup'
import { GRID, SEQUENCES as CLOCK_SEQUENCES, STOPS, acted, at, span, trackSecondsAt } from '../src/scenes/fight/clock'
import { FOLDERS, LAYERS, PICTURE_SPANS, SPANS, atOf } from '../src/scenes/fight/contract'
import { scene } from '../src/scenes/fight'
import { SCENES } from '../src/scenes'

// The fight scene over its clock (the fight director's building order 1, December 4): the clock is the keeper's (tests/c8s-fight-clock.test.ts proves it);
// here, that the scene takes its length, its sequences and its stop from the clock and holds no frame of its own.
describe('the fight scene over its clock', () => {
  it('takes its length and its start of the track from the clock', () => {
    expect(scene.frames).toBe(GRID.frames)
    expect(scene.frames).toBe(at(GRID.end))
    expect(at(GRID.origin)).toBe(0)
    expect(scene.trackLead).toBe(-at(`${GRID.firstBar}.1`))
    expect(scene.trackSecondsAt!(0)).toBe(GRID.trackSecondsAtOrigin)
    expect(scene.trackSecondsAt!(GRID.fps)).toBeCloseTo(trackSecondsAt(0) + 1, 9)
    expect(scene.placeFrame('9.1')).toBe(at('9.1'))
  })

  it('has the sequences of the clock that have a frame, each with its folder', () => {
    expect(SPANS.map((s) => s.id)).toEqual(CLOCK_SEQUENCES.filter((s) => s.frames > 0).map((s) => s.id))
    for (const s of SPANS) {
      expect(s.folder).toBe(FOLDERS[s.id])
      expect({ from: s.first, until: s.until }).toEqual(span(s.id))
      expect(s.first).toBe(at(CLOCK_SEQUENCES.find((q) => q.id === s.id)!.from))
    }
  })

  it('asks a cell with the acted frame: the scene frame but through the stop, where it holds and then catches up', () => {
    for (const s of PICTURE_SPANS) {
      const a = atOf(s.first)
      expect([a.n, a.scene, a.seq, a.local, a.u]).toEqual([s.first, s.first, s.id, 0, 0])
      const z = atOf(s.until - 1)
      expect([z.seq, z.local, z.frames]).toEqual([s.id, s.frames - 1, s.frames])
    }
    for (const stop of STOPS) {
      const held = atOf(stop.frame + stop.hold)
      expect(held.n).toBe(stop.frame)
      expect(held.scene).toBe(stop.frame + stop.hold)
      expect(held.seconds).toBe(trackSecondsAt(stop.frame + stop.hold))
      expect([held.bar, held.beat]).toEqual([atOf(stop.frame).bar, atOf(stop.frame).beat])
      expect(atOf(stop.caught).n).toBe(stop.caught)
      for (let n = stop.frame; n <= stop.caught; n++) {
        expect(atOf(n).n).toBe(acted(n))
        expect(atOf(n + 1).n).toBeGreaterThanOrEqual(atOf(n).n)
        expect(atOf(n).seq).toBe(atOf(stop.frame).seq)
      }
    }
  })

  it('gives the bar and the beat of the acted frame', () => {
    const a = atOf(at('26.3'))
    expect(a.bar).toBe(26)
    expect(a.beat).toBeGreaterThanOrEqual(3 - 0.02)
    expect(a.beat).toBeLessThan(3 + 0.02)
  })
})

describe('the grid of the fight scene', () => {
  it('lays its sequences end to end over the whole picture, the first on frame 0', () => {
    expect(PICTURE_SPANS[0]!.first).toBe(0)
    for (let i = 1; i < SPANS.length; i++) expect(SPANS[i]!.first).toBe(SPANS[i - 1]!.until)
    expect(SPANS[SPANS.length - 1]!.until).toBe(scene.frames)
    for (const s of SPANS) expect(s.frames).toBeGreaterThan(0)
    expect(new Set(Object.values(FOLDERS)).size).toBe(Object.keys(FOLDERS).length)
    for (const folder of Object.values(FOLDERS)) expect(folder).not.toMatch(/frame|\d{4}/)
    expect(new Set(LAYERS).size).toBe(LAYERS.length)
  })

  it('is a scene the film knows by the name of its switch', () => {
    expect(SCENES[scene.id]).toBe(scene)
    expect(scene.page).toBe(`scene-${scene.id}`)
  })

  it('draws a frame as a plain function of the frame: asked twice, in any order, the same', () => {
    const asked = PICTURE_SPANS.flatMap((s) => [s.first, s.first + 0.25, s.first + Math.floor(s.frames / 2), s.until - 1])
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

  it('lists its sounds and its lines in the order of their frames', () => {
    const cues = scene.cues(), lines = scene.captions()
    for (let i = 1; i < cues.length; i++) expect(cues[i]!.frame).toBeGreaterThanOrEqual(cues[i - 1]!.frame)
    for (const l of lines) expect(l.to).toBeGreaterThan(l.from)
    for (const c of cues) expect(c.frame).toBeGreaterThanOrEqual(-scene.trackLead)
  })
})
