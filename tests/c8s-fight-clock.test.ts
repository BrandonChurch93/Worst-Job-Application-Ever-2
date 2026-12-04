// The clock of the fight scene (src/scenes/fight/clock): the table is what the generator gives from the director's JSON, the functions agree with the
// table, and nothing here is a typed frame: every number is asked of the clock by bar and beat, or reckoned from the grid.
import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import { BARS, BORDERS, CAPTIONS, CUES, GRID, SEQUENCES, STOPS, acted, at, beatAt, cuesAt, exact, nameAt, ramp, sequenceAt, since, span, trackSecondsAt, trackSecondsOf, within } from '../src/scenes/fight/clock'

describe('the clock of the fight scene', () => {
  it('the table is the one the generator writes from the JSON files, and the sheet has no mismatch against the map', () => {
    const out = execFileSync('node', ['src/scenes/fight/clock/generate.mjs', '--check'], { encoding: 'utf8' })
    expect(out).toContain('table.ts is up to date')
    expect(out).toContain(' 0 mismatches')
  })

  it('frame 0 is the origin, bars before it are negative, and the end is the bar line after the last bar', () => {
    expect(at(GRID.origin)).toBe(0)
    expect(at('1.1')).toBeLessThanOrEqual(0)   // negative while bars 1 to 4 play, 0 when they are dropped
    expect(at(GRID.end)).toBe(GRID.frames)
    expect(SEQUENCES[SEQUENCES.length - 1].frame + SEQUENCES[SEQUENCES.length - 1].frames).toBe(GRID.frames)
    expect(() => at('56.2')).toThrow()
    expect(() => at('26.5')).toThrow()
    expect(() => at('0.1')).toThrow()
    expect(() => at('26')).toThrow()
  })

  it('a beat is a beat of the track: every place is the nearest frame to its second of the cut track', () => {
    const playing = BARS.filter((b) => b.plays)
    for (const b of playing) for (let beat = 1; beat <= 4; beat++) for (const [sub, part] of [['', 0], ['e', 0.25], ['+', 0.5], ['a', 0.75]] as const) {
      const name = `${b.bar}.${beat}${sub}`
      const seconds = b.t + (beat - 1 + part) * GRID.beatSeconds
      expect(trackSecondsOf(name)).toBeCloseTo(seconds, 9)
      expect(Math.abs(at(name) - exact(name))).toBeLessThanOrEqual(0.5)
      expect(trackSecondsAt(exact(name))).toBeCloseTo(seconds, 9)
      expect(nameAt(at(name)).name).toBe(name)
      expect(Math.abs(nameAt(at(name)).off)).toBeLessThanOrEqual(0.5)
      const back = beatAt(exact(name))
      expect(back.bar).toBe(b.bar)
      expect(back.beat).toBeCloseTo(beat + part, 6)
    }
    // the grid is even: a bar is four beats wherever it lies
    for (let i = 1; i < playing.length; i++) expect(playing[i].t - playing[i - 1].t).toBeCloseTo(GRID.barSeconds, 5)
    expect(GRID.barSeconds).toBeCloseTo(4 * GRID.beatSeconds, 5)
    expect(GRID.beatSeconds).toBeCloseTo(60 / GRID.bpm, 5)
  })

  it('every cue, caption, sequence and border of the table stands on the frame the clock gives for its bar and beat', () => {
    expect(CUES.length).toBeGreaterThan(150)
    for (const c of CUES) expect(c.frame, c.at).toBe(at(c.at))
    for (let i = 1; i < CUES.length; i++) expect(CUES[i].frame, CUES[i].at).toBeGreaterThanOrEqual(CUES[i - 1].frame)
    for (const c of CUES) { const s = span(c.seq); if (!c.dropped) expect(c.frame >= s.from && c.frame < s.until, c.at).toBe(true) }
    for (const c of CAPTIONS) { expect(c.frameIn).toBe(at(c.in)); expect(c.frameOut).toBe(at(c.out)); expect(c.frameOut).toBeGreaterThanOrEqual(c.frameIn) }
    for (let i = 0; i < SEQUENCES.length; i++) {
      const s = SEQUENCES[i]
      expect(s.frame).toBe(at(s.from))
      expect(s.frame + s.frames).toBe(at(s.until))
      if (i > 0) expect(s.from).toBe(SEQUENCES[i - 1].until)
      if (s.frames > 0) {   // a sequence whose bars are all dropped has no frame
        expect(sequenceAt(s.frame)?.id).toBe(s.id)
        expect(sequenceAt(s.frame + s.frames - 1)?.id).toBe(s.id)
      }
    }
    expect(sequenceAt(GRID.frames)).toBeNull()
    // a border on every line between two sequences and on the last line, each with all five of its parts
    for (const s of SEQUENCES.slice(1)) expect(BORDERS.some((b) => b.at === s.from && b.in === s.id), s.from).toBe(true)
    expect(BORDERS[BORDERS.length - 1].at).toBe(GRID.end)
    for (const b of BORDERS) {
      expect(b.frame).toBe(at(b.at))
      for (const part of [b.he, b.machine, b.damage, b.bare, b.lens]) expect(part.length, b.at).toBeGreaterThan(0)
    }
    const hit = CUES.find((c) => !c.dropped)!
    expect(cuesAt(hit.frame).some((c) => c.at === hit.at)).toBe(true)
  })

  it('the helpers read a span the way the choreography writes it', () => {
    const a = at('26.2+'), b = at('26.3')
    expect(within(a, '26.2+', '26.3')).toBe(true)
    expect(within(b, '26.2+', '26.3')).toBe(false)
    expect(within(a - 1, '26.2+', '26.3')).toBe(false)
    expect(ramp(a - 5, '26.2+', '26.3')).toBe(0)
    expect(ramp(b + 5, '26.2+', '26.3')).toBe(1)
    expect(ramp((exact('26.2+') + exact('26.3')) / 2, '26.2+', '26.3')).toBeCloseTo(0.5, 9)
    expect(since(a + 3, '26.2+')).toBe(3)
  })

  it('the one stop: the acting holds on the hit, the track runs on, and the acting has caught up on the named beat', () => {
    expect(STOPS.length).toBe(1)
    const s = STOPS[0]
    expect(s.frame).toBe(at(s.at))
    expect(s.caught).toBe(at(s.until))
    for (let k = 0; k <= s.hold; k++) expect(acted(s.frame + k)).toBe(s.frame)
    expect(acted(s.frame - 1)).toBe(s.frame - 1)
    expect(acted(s.caught)).toBe(s.caught)
    expect(acted(s.caught + 1)).toBe(s.caught + 1)
    // it never runs backward, never jumps by two frames, and is the scene frame everywhere else
    for (let f = at('1.1'); f <= GRID.frames; f++) {
      const step = acted(f + 1) - acted(f)
      expect(step).toBeGreaterThanOrEqual(0)
      expect(step).toBeLessThan(2)
      if (f <= s.frame || f >= s.caught) expect(acted(f)).toBe(f)
    }
    // plain: asked twice, and out of order, it gives the same
    expect(acted(s.frame + s.hold + 3)).toBe(acted(s.frame + s.hold + 3))
  })
})
