import { describe, expect, it, vi } from 'vitest'
await vi.hoisted(async () => {
  vi.doMock('../src/film-order.json', async () => {
    const real = (await vi.importActual<{ default: typeof import('../src/film-order.json') }>('../src/film-order.json')).default
    return { default: { ...real, vacuumCut: { ...real.vacuumCut, on: true } } }
  })
  vi.resetModules()
  await import('./setup')
})
import raw from '../config/showcase.json'
import order from '../src/film-order.json'
import { VACUUM_CUT, config, filmStart, filmUncut, pageSeconds, playedSeconds, sourceFrame, unitStart } from '../src/config'
import { narration, timedLines } from '../src/copy'
import { vacuumCutProblem } from '../src/film/cut'
import { filmFlow } from '../src/stage/stage'

const fps = raw.film.fps
const frame = (seconds: number): number => Math.round(seconds * fps)
const unitOf = (units: readonly { id: string; seconds: number }[]): number => units.find((u) => u.id === VACUUM_CUT.unit)!.seconds
const beatsOf = (beats: readonly { unit: string; id: string; from: number; to: number }[]) => beats.filter((b) => b.unit === VACUUM_CUT.unit)

describe('the vacuum cut turned on', () => {
  it('counts its frames with both ends', () => {
    expect(VACUUM_CUT.on).toBe(true)
    expect(VACUUM_CUT.frames).toBe(order.vacuumCut.last - order.vacuumCut.first + 1)
  })

  it('plays the unit that many frames shorter, with film.units as the file has it', () => {
    expect(frame(unitOf(raw.film.units)) - frame(unitOf(config.film.units))).toBe(VACUUM_CUT.frames)
    expect(unitOf(filmUncut.units)).toBe(unitOf(raw.film.units))
    expect(config.film.units.filter((u) => u.id !== VACUUM_CUT.unit)).toEqual(raw.film.units.filter((u) => u.id !== VACUUM_CUT.unit))
  })

  it('ends the beat the cut lies in that many frames sooner and starts every later beat of the unit that many sooner', () => {
    const file = beatsOf(raw.film.beats)
    const film = beatsOf(config.film.beats)
    expect(beatsOf(filmUncut.beats)).toEqual(file)
    expect(film.map((b) => b.id)).toEqual(file.map((b) => b.id))
    file.forEach((b, i) => {
      expect(frame(b.from) - frame(film[i]!.from)).toBe(i === 0 ? 0 : VACUUM_CUT.frames)
      expect(frame(b.to) - frame(film[i]!.to)).toBe(VACUUM_CUT.frames)
    })
    expect(config.film.beats.filter((b) => b.unit !== VACUUM_CUT.unit)).toEqual(raw.film.beats.filter((b) => b.unit !== VACUUM_CUT.unit))
  })

  it('jumps from the frame before the cut to the frame after it, and the page is that much further on', () => {
    const played = frame(filmStart(VACUUM_CUT.unit))
    const file = frame(unitStart(VACUUM_CUT.unit))
    expect(sourceFrame(played + VACUUM_CUT.first - 1)).toBe(file + VACUUM_CUT.first - 1)
    expect(sourceFrame(played + VACUUM_CUT.first)).toBe(file + VACUUM_CUT.last + 1)
    expect(sourceFrame(played + VACUUM_CUT.first + 0.5)).toBe(file + VACUUM_CUT.last + 1.5)
    expect(pageSeconds(VACUUM_CUT.unit, (VACUUM_CUT.first - 1) / fps)).toBeCloseTo((VACUUM_CUT.first - 1) / fps, 9)
    expect(pageSeconds(VACUUM_CUT.unit, VACUUM_CUT.first / fps)).toBeCloseTo((VACUUM_CUT.last + 1) / fps, 9)
    expect(pageSeconds('boss', 10)).toBe(10)
  })

  it('starts a line of the unit where its beat as the file has it puts it: before the cut on its own frame, past it that many frames sooner', () => {
    const start = filmStart(VACUUM_CUT.unit)
    const lines = timedLines(config, narration).filter((l) => beatsOf(raw.film.beats).some((b) => b.id === l.beat))
    expect(lines.length).toBeGreaterThan(0)
    for (const l of lines) {
      const b = beatsOf(raw.film.beats).find((x) => x.id === l.beat)!
      const at = (narration.film as Record<string, { at: number }[]>)[l.beat]!.map((x) => x.at).sort((a, x) => a - x)[l.index]!
      const page = b.from + at * (b.to - b.from)
      expect(l.start - start).toBeCloseTo(playedSeconds(VACUUM_CUT.unit, page), 9)
      expect(frame(page) - frame(l.start - start)).toBe(frame(page) < VACUUM_CUT.first ? 0 : frame(page) > VACUUM_CUT.last ? VACUUM_CUT.frames : frame(page) - VACUUM_CUT.first)
    }
  })

  it('still runs the page of the unit through every second of the file', () => {
    expect(filmFlow(VACUUM_CUT.unit).at(-1)!.closes).toBe(unitOf(raw.film.units))
  })

  it('names a page whose last press lies the cut further from the end of its unit, and no other', () => {
    const press = (at: number) => [{ name: 'button-press', frame: at, unit: VACUUM_CUT.unit }]
    expect(vacuumCutProblem(press(1000 - 60), 1000)).toBeNull()
    expect(vacuumCutProblem(press(1000 - 60 - VACUUM_CUT.frames), 1000)).toBe(`the vacuum cut is on and the last press of ${VACUUM_CUT.unit} falls ${60 + VACUUM_CUT.frames} frames before the end of its unit: its page does not read its own seconds (filmUncut)`)
    expect(vacuumCutProblem([], 1000)).toBe(`the vacuum cut is on and the unit ${VACUUM_CUT.unit} reports no press`)
  })
})
