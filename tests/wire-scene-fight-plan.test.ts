import { describe, expect, it } from 'vitest'
import './setup'
import { GRID } from '../src/scenes/fight/clock'
import { PLAN as SWITCH, plan53 } from '../src/scenes/fight/clock/now'
import { FOLDERS, LAYERS, NEW_FOLDERS, NEW_PICTURE_SPANS, NEW_SPANS, PLAN, SPANS, newAtOf, newSpanAt } from '../src/scenes/fight/contract'
import { borders, scene } from '../src/scenes/fight'
import { BORDERS } from '../src/scenes/fight/clock'

// Wiring's two files over the keeper's switch between the two clocks of the fight (clock/plan.json). As committed the switch says cut55: the scene is
// the 55-bar cut, built from the very same spans as before the second plan was laid. The second plan's grid stands ready beside it and is asked by nothing.
describe('the fight scene as committed, the second plan beside it', () => {
  it('plays the 55-bar cut: the switch as committed, the scene built from that cut', () => {
    expect(SWITCH).toBe('cut55')
    expect(PLAN).toBe('cut55')
    expect(scene.frames).toBe(GRID.frames)
    expect(scene.spans).toBe(SPANS)
    expect(borders).toBe(BORDERS)
  })

  it('holds a folder for each sequence of the second plan, none of them a folder of the 55-bar cut', () => {
    expect(Object.keys(NEW_FOLDERS)).toEqual(plan53.SEQUENCES.map((s) => s.id))
    const all = Object.values(FOLDERS)
    expect(new Set(all).size).toBe(all.length)
    for (const [id, folder] of Object.entries(NEW_FOLDERS)) expect((FOLDERS as Record<string, string>)[id]).toBe(folder)
    expect(all.length).toBe(16)
    for (const folder of Object.values(NEW_FOLDERS)) { expect(folder).toMatch(/^n\d-bars-\d{3}-\d{3}$/); expect(folder).not.toMatch(/frame|\d{4}/) }
    for (const s of plan53.SEQUENCES) {
      const [from, last] = NEW_FOLDERS[s.id].split('-').slice(2).map(Number)
      expect(`${from}.1`).toBe(s.from)
      expect(`${last! + 1}.1`).toBe(s.until)
    }
    expect(new Set(LAYERS).size).toBe(LAYERS.length)
  })

  it('lays the second plan end to end over its whole picture, the first sequence on frame 0, the last up to the walk', () => {
    expect(NEW_SPANS.map((s) => s.id)).toEqual(plan53.SEQUENCES.filter((s) => s.frames > 0).map((s) => s.id))
    expect(NEW_PICTURE_SPANS[0]!.first).toBe(0)
    for (let i = 1; i < NEW_SPANS.length; i++) expect(NEW_SPANS[i]!.first).toBe(NEW_SPANS[i - 1]!.until)
    expect(NEW_SPANS[NEW_SPANS.length - 1]!.until).toBe(plan53.GRID.frames)
    expect(plan53.GRID.frames).toBe(plan53.at(plan53.GRID.end))
    for (const s of NEW_SPANS) { expect(s.frames).toBeGreaterThan(0); expect(s.folder).toBe(NEW_FOLDERS[s.id]) }
  })

  it('asks a cell of the second plan with the frame, the sequence, the bar and the beat of the 53 bars', () => {
    for (const s of NEW_PICTURE_SPANS) {
      const a = newAtOf(s.first), z = newAtOf(s.until - 1)
      expect([a.n, a.scene, a.seq, a.local, a.u]).toEqual([s.first, s.first, s.id, 0, 0])
      expect([z.seq, z.local, z.frames]).toEqual([s.id, s.frames - 1, s.frames])
      expect(newSpanAt(s.first)).toBe(s)
      const bar = Number(plan53.SEQUENCES.find((q) => q.id === s.id)!.from.split('.')[0])
      // A sequence's first whole frame lies within half a frame of its first beat, a hair before it or a hair after.
      expect(Math.abs((a.bar - bar) * plan53.GRID.beatsPerBar + (a.beat - 1))).toBeLessThan(0.02)
      expect(a.seconds).toBe(plan53.trackSecondsAt(s.first))
    }
  })
})
