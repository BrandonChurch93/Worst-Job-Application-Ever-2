// The second clock of the fight scene (src/scenes/fight/clock/plan53, the cut of 53 bars) beside the clock of the 55-bar cut: the 55-bar clock's sheet and
// table are the same files as before; the factory answers as the 55-bar clock does; the second table is what the generator writes; its bars are the bars of
// the track the plan names; and a run of bars both cuts play lies a whole number of frames apart. No typed frame: places are asked by bar and beat.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as cut55 from '../src/scenes/fight/clock'
import * as table55 from '../src/scenes/fight/clock/table'
import { makeClock } from '../src/scenes/fight/clock/make'
import { PLAN, clock } from '../src/scenes/fight/clock/now'
import * as p53 from '../src/scenes/fight/clock/plan53'

const md5 = (path: string): string => createHash('md5').update(readFileSync(path)).digest('hex')
const SUBS = [['', 0], ['e', 0.25], ['+', 0.5], ['a', 0.75]] as const
const places = (bars: readonly { bar: number }[]): string[] => bars.flatMap((b) => [1, 2, 3, 4].flatMap((beat) => SUBS.map(([s]) => `${b.bar}.${beat}${s}`)))

describe('the second clock of the fight scene (53 bars) beside the first', () => {
  it('the sheet and the table of the 55-bar cut are the files they were, and its table is still what the generator writes', () => {
    expect(md5('src/scenes/fight/clock/sheet.json')).toBe('c2b81116672828f804d181ede2ad0e63')
    expect(md5('src/scenes/fight/clock/table.ts')).toBe('4de4422d5621332d9a72678663a9ed4d')
    expect(execFileSync('node', ['src/scenes/fight/clock/generate.mjs', '--check'], { encoding: 'utf8' })).toContain('table.ts is up to date')
  })

  it('the switch is off: the clock that plays is the clock of the 55-bar cut, function for function', () => {
    expect(JSON.parse(readFileSync('src/scenes/fight/clock/plan.json', 'utf8'))).toEqual({ plan: 'cut55' })
    expect(PLAN).toBe('cut55')
    expect(clock).toBe(cut55)
    expect(clock.at).toBe(cut55.at)
    expect(clock.GRID.frames).toBe(cut55.GRID.frames)
  })

  it('the factory is the same clock: bound to the table of the 55-bar cut it answers as index.ts does on every place and every frame', () => {
    const made = makeClock<table55.SeqId, typeof table55>(table55)
    for (const name of [...places(cut55.BARS), cut55.GRID.end]) {
      expect(made.at(name), name).toBe(cut55.at(name))
      expect(made.exact(name), name).toBe(cut55.exact(name))
      expect(made.trackSecondsOf(name), name).toBe(cut55.trackSecondsOf(name))
    }
    for (let f = cut55.at('1.1'); f <= cut55.GRID.frames; f++) {
      expect(made.acted(f)).toBe(cut55.acted(f))
      expect(made.beatAt(f)).toEqual(cut55.beatAt(f))
      expect(made.nameAt(f)).toEqual(cut55.nameAt(f))
      expect(made.sequenceAt(f)).toBe(cut55.sequenceAt(f))
      expect(made.trackSecondsAt(f)).toBe(cut55.trackSecondsAt(f))
      expect(made.cuesAt(f)).toEqual(cut55.cuesAt(f))
    }
    expect(made.acted(cut55.STOPS[0].frame + 2.5)).toBe(cut55.acted(cut55.STOPS[0].frame + 2.5))
    expect(made.span('s4')).toEqual(cut55.span('s4'))
    expect(made.ramp(cut55.at('26.2+') + 3, '26.2+', '26.3')).toBe(cut55.ramp(cut55.at('26.2+') + 3, '26.2+', '26.3'))
    expect(made.within(cut55.at('26.2+'), '26.2+', '26.3')).toBe(true)
    expect(made.since(cut55.at('26.2+') + 3, '26.2+')).toBe(3)
  })

  it('the second table is the one the generator writes from the files of its folder, with no mismatch of its sheet against its map', () => {
    const out = execFileSync('node', ['src/scenes/fight/clock/generate.mjs', '--plan', 'plan53', '--check'], { encoding: 'utf8' })
    expect(out).toContain('table.ts is up to date')
    expect(out).toContain(' 0 mismatches')
  })

  it('53 whole bars: frame 0 is running 5.1 as before, the walk begins on bar line 54, and every place is the nearest frame to its second of the cut track', () => {
    const { GRID, BARS, SEQUENCES, at, exact, nameAt, beatAt, trackSecondsOf, trackSecondsAt, sequenceAt, acted } = p53
    expect(BARS.length).toBe(53)
    expect(GRID.firstBar).toBe(1)
    expect(GRID.lastBar).toBe(53)
    expect(GRID.origin).toBe(cut55.GRID.origin)
    expect(at(GRID.origin)).toBe(0)
    expect(at('1.1')).toBe(cut55.at('1.1'))
    expect(GRID.end).toBe('54.1')
    expect(at('54.1')).toBe(GRID.frames)
    expect(() => at('54.2')).toThrow()
    expect(() => at('55.1')).toThrow()
    expect(GRID.trackSecondsAtOrigin).toBeCloseTo(cut55.GRID.trackSecondsAtOrigin, 4)
    // 49 bars of picture against 51: two bars fewer, each end on its own nearest frame
    expect(Math.abs(cut55.GRID.frames - GRID.frames - 2 * GRID.barSeconds * GRID.fps)).toBeLessThan(1)
    for (const b of BARS) for (let beat = 1; beat <= 4; beat++) for (const [sub, part] of SUBS) {
      const name = `${b.bar}.${beat}${sub}`
      const seconds = b.t + (beat - 1 + part) * GRID.beatSeconds
      expect(trackSecondsOf(name)).toBeCloseTo(seconds, 9)
      expect(Math.abs(at(name) - exact(name))).toBeLessThanOrEqual(0.5)
      expect(trackSecondsAt(exact(name))).toBeCloseTo(seconds, 9)
      expect(nameAt(at(name)).name).toBe(name)
      const back = beatAt(exact(name))
      expect(back.bar).toBe(b.bar)
      expect(back.beat).toBeCloseTo(beat + part, 6)
    }
    for (let i = 1; i < BARS.length; i++) expect(BARS[i].t - BARS[i - 1].t).toBeCloseTo(GRID.barSeconds, 5)
    expect(GRID.beatSeconds).toBeCloseTo(60 / GRID.bpm, 5)
    // the parts of the plan meet bar line on bar line and end where the walk begins
    expect(SEQUENCES.map((s) => [s.from, s.until])).toEqual([['1.1', '5.1'], ['5.1', '9.1'], ['9.1', '21.1'], ['21.1', '29.1'], ['29.1', '42.1'], ['42.1', '46.1'], ['46.1', '54.1']])
    for (const s of SEQUENCES) { expect(s.frame).toBe(at(s.from)); expect(s.frame + s.frames).toBe(at(s.until)); expect(sequenceAt(s.frame)?.id).toBe(s.id); expect(sequenceAt(s.frame + s.frames - 1)?.id).toBe(s.id) }
    expect(sequenceAt(GRID.frames)).toBeNull()
    // the one stop (40.4, four frames held after contact, caught up on 40.4+): the acted frame holds, never runs back, and is the scene frame everywhere else
    expect(p53.STOPS).toEqual([{ at: '40.4', until: '40.4+', frame: at('40.4'), hold: 4, caught: at('40.4+') }])
    for (let f = at('1.1'); f <= GRID.frames; f++) {
      if (f <= at('40.4') || f >= at('40.4+')) expect(acted(f)).toBe(f)
      else { expect(acted(f)).toBeGreaterThanOrEqual(acted(f - 1)); expect(acted(f)).toBeLessThan(f) }
    }
    for (let k = 1; k <= 4; k++) expect(acted(at('40.4') + k)).toBe(at('40.4'))
    for (const c of p53.CUES) expect(c.frame, c.at).toBe(at(c.at))
    for (const c of p53.CAPTIONS) { expect(c.frameIn).toBe(at(c.in)); expect(c.frameOut).toBe(at(c.out)) }
    // the rows of the even fight: 42 in 13 bars, no bar over four, none on 30.1 (the three fists of bar 29 are one row on 29.3+ and the two after it are hits too); every row of the plan that claims a hit stands on one in the cut's map
    const even = p53.CUES.filter((c) => c.seq === 'n4'), perBar = new Map<string, number>()
    for (const c of even) perBar.set(c.at.split('.')[0]!, (perBar.get(c.at.split('.')[0]!) ?? 0) + 1)
    expect(even.length).toBe(42)
    expect([...perBar.keys()].length).toBe(13)
    expect(Math.max(...perBar.values())).toBe(4)
    expect(even.some((c) => c.at === '30.1')).toBe(false)
    expect(even.filter((c) => c.at.startsWith('29.')).map((c) => c.at)).toEqual(['29.1', '29.1+', '29.3+'])
    const cell = (name: string): string => { const [bar, rest] = name.split('.'); return p53.BARS[+bar! - 1]!.cells[(+rest![0]! - 1) * 2 + (rest!.endsWith('+') ? 1 : 0)]! }
    for (const c of p53.CUES) if (c.expect === 'any') expect(cell(c.at), c.at).not.toBe('.')
    for (const fist of ['29.3+', '29.4', '29.4+']) expect(cell(fist), fist).not.toBe('.')
    for (const c of p53.CUES) if (c.expect === 'quiet') expect(cell(c.at), c.at).toBe('.')
    // the spoken texts are the sheet of record's, word for word, on the places of the same name; the 55-bar cut's own stand where they stood
    const said = (rows: readonly { in: string; out: string; text: string }[]): string[] => rows.map((c) => `${c.in}|${c.out}|${c.text}`)
    expect(said(p53.CAPTIONS.filter((c) => c.seq === 'n5' || c.seq === 'n6'))).toEqual(said(cut55.CAPTIONS.filter((c) => c.in === '45.1' || c.in === '46.1')))
    expect(said(p53.CAPTIONS.filter((c) => c.seq === 'n5' || c.seq === 'n6')).length).toBe(2)
    expect(p53.CAPTIONS.length).toBe(9)
    // the rows of the beating: 26 in 12 bars (the three rockets a beat apart, each its own row; the beam takes him a sixteenth after the shot of 13.1 and he slaps onto the pillar on 13.1+; bar 15 ends on his dash of 15.3 and bar 16 is the seesaw alone), no bar over four, one row each in bars 12, 14, 16, 18 and 19
    const beating = p53.CUES.filter((c) => c.seq === 'n2'), inBar = (bar: number): number => beating.filter((c) => c.at.startsWith(`${bar}.`)).length
    expect(beating.length).toBe(26)
    for (let bar = 9; bar <= 20; bar++) { expect(inBar(bar), `bar ${bar}`).toBeGreaterThan(0); expect(inBar(bar)).toBeLessThanOrEqual(4) }
    expect([12, 14, 16, 18, 19].map(inBar)).toEqual([1, 1, 1, 1, 1])
    // a border stands on every sequence line after the first
    expect(p53.BORDERS.map((b) => [b.at, b.out, b.in])).toEqual([['5.1', 'n0', 'n1'], ['9.1', 'n1', 'n2'], ['21.1', 'n2', 'n3'], ['29.1', 'n3', 'n4'], ['42.1', 'n4', 'n5'], ['46.1', 'n5', 'n6']])
  })

  it('its bars are the bars of the track the plan names, and where the 55-bar cut plays the same bar the two maps read the same eighths', () => {
    // the plan in bars: [first new bar, last new bar, the bar of the track the first one is]; null is the added silent bar
    const PLAN_ROWS: readonly [number, number, number | null][] = [[1, 8, 1], [9, 32, 42], [33, 34, 68], [35, 35, 71], [36, 40, 72], [41, 41, 78], [42, 44, 79], [45, 45, null], [46, 49, 82], [50, 53, 88]]
    const want = PLAN_ROWS.flatMap(([a, b, t]) => Array.from({ length: b - a + 1 }, (_, i) => (t === null ? null : t + i)))
    expect(p53.TRACK.map((r) => r.track)).toEqual(want)
    // the 55-bar cut is bars 1 to 8, 46 to 81, the silent bar and 82 to 91 of the track
    const today55 = (t: number | null): number | null => (t === null ? 45 : t <= 8 ? t : t >= 46 && t <= 81 ? t - 37 : t >= 82 ? t - 36 : null)
    for (const r of p53.TRACK) {
      expect(r.today, `bar ${r.bar}`).toBe(today55(r.track))
      if (r.today === null) continue
      expect(r.same, `bar ${r.bar}`).toBe(true)
      expect(p53.BARS[r.bar - 1].cells).toBe(cut55.BARS[r.today - 1].cells)
    }
    expect(p53.TRACK.filter((r) => r.today === null).map((r) => r.bar)).toEqual([9, 10, 11, 12])
    // the silent bar is silent, and the bar the lines begin on is the bar they begin on in the 55-bar cut
    expect(p53.BARS[45 - 1].cells).toBe('........')
    expect(p53.TRACK[21 - 1].today).toBe(17)
    expect(p53.TRACK[28 - 1].today).toBe(24)
  })

  it('a run of bars both cuts play lies a whole number of frames from the 55-bar cut, under half a frame off the track, and maps there and back', () => {
    const { RUNS, TRACK, at, today, fromToday } = p53
    let covered = 0
    for (const r of RUNS) {
      expect(r.frame).toBe(at(r.from))
      expect(r.frame + r.frames).toBe(at(r.until))
      expect(Math.abs(r.off)).toBeLessThan(0.5)
      covered += r.frames
      // every sixteenth of the run: the 55-bar clock's frame for the same place of the track is this clock's frame less the shift, to within one frame
      const first = Number(r.from.split('.')[0]), until = Number(r.until.split('.')[0]), there = Number(r.today.split('.')[0])
      for (let bar = first; bar < until; bar++) for (const name of places([{ bar }])) {
        const rest = name.slice(name.indexOf('.')), other = `${there + bar - first}${rest}`
        expect(Math.abs(at(name) - r.shift - cut55.at(other)), name).toBeLessThanOrEqual(1)
        expect(TRACK[bar - 1].today).toBe(there + bar - first)
      }
      for (const f of [r.frame, r.frame + 1, r.frame + r.frames - 1]) {
        expect(today(f)).toEqual({ frame: f - r.shift, run: r })
        expect(fromToday(f - r.shift)).toEqual({ frame: f, run: r })
      }
    }
    // the lines and the power-up: bars 21 to 28 here are bars 17 to 24 there, frame for frame
    expect(at('21.1') - cut55.at('17.1')).toBe(today(at('21.1'))!.run.shift)
    expect(today(at('21.1'))!.frame).toBe(cut55.at('17.1'))
    expect(today(at('29.1') - 1)!.frame).toBe(cut55.at('25.1') - 1)
    // bars 9 to 12 are new: nothing of the 55-bar cut lies there; every other frame of the cut is in a run
    expect(today(at('9.1'))).toBeNull()
    expect(today(at('13.1') - 1)).toBeNull()
    expect(covered).toBe(p53.GRID.frames - at('1.1') - (at('13.1') - at('9.1')))
    // the bars of the 55-bar cut this cut drops have no place here
    for (const gone of ['29.1', '30.3', '33.1', '40.3', '50.1', '51.4']) expect(fromToday(cut55.at(gone)), gone).toBeNull()
  })
})
