import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { filmLinePage, unitPage } from '../src/audio/cues'
import { BOSS_LOW_PLACE, CAPTION, captionLow, KEYS_PLACE } from '../src/ui/said'

// The lines of the film whose panel takes the low place of the boss page, the words of their phrases in order,
// and the y of the panel's upper and lower edge there in pixels of the 1920 by 1080 film.
const LOW_LINES = ['boss.unfold.1', 'boss.unfold.2']
const WORDS = ['But then they remember their...', 'STUDENT LOANS!']
const EDGES = [982, 1044]
// At 960 wide the panel is 31.5 px high, 63 px of the page, so its upper edge lies up to this many px of the page higher there.
const HALF_SIZE_PX = 1
// The frames the kept lists were looked through for the arrow in front of those panels: the first of "But then they remember their..." to the last of "STUDENT LOANS!".
const LOOKED = 'frames 8516 to 8810 only'

interface Kept { key: string; phrase: number; words: string; page: string; lowerEdgeY: number; step?: unknown; panel: { box: number[] } }
interface KeptList { size: { width: number; height: number }; captions: Kept[]; holes: { looked: string; frames: { key: string; frame: number }[] } }
const read = (name: string) => JSON.parse(readFileSync(path.resolve(__dirname, `../pipeline/change002/${name}.json`), 'utf8')) as KeptList
const lists = [read('shell-film-captions'), read('shell-film-captions-960x540')]
// Follows the Builder's word of December 2, 9:03 PM MT: line N3, shown with no voice, lies at the place over the keyboard, which the film's screen file names for it; a line the screen file names a place for keeps that place.
const placed: Record<string, string> = Object.fromEntries(((JSON.parse(readFileSync(path.resolve(__dirname, '../content/film-screen.json'), 'utf8')) as { marked?: { key: string; place?: string }[] }).marked ?? []).filter((m) => m.place !== undefined).map((m) => [m.key, m.place!]))
const unitOf = (key: string): string => config.film.beats.find((b) => b.id === key.slice(0, key.lastIndexOf('.')))!.unit

describe('the caption of the film while the arrow comes down the middle of the boss page', () => {
  it('has a low place on the boss page under a name of its own, the usual low place, and the film gives it to those lines', () => {
    expect(CAPTION.lowOn[BOSS_LOW_PLACE]).toBe(CAPTION.low)
    expect(captionLow(BOSS_LOW_PLACE)).toBe(EDGES[1])
    expect(BOSS_LOW_PLACE).not.toBe(unitPage['boss'])
    expect(BOSS_LOW_PLACE).not.toBe(KEYS_PLACE)
    for (const key of LOW_LINES) expect(filmLinePage(key, 'boss'), key).toBe(BOSS_LOW_PLACE)
  })

  it('lays each of their phrases with its box from y 982 to 1044 of the 1920 by 1080 film, in both kept lists', () => {
    expect(lists.map((l) => l.size.width)).toEqual([1920, 960])
    for (const list of lists) {
      const k = list.size.width / 1920
      const low = list.captions.filter((x) => LOW_LINES.includes(x.key))
      expect(low.map((x) => x.words)).toEqual(WORDS)
      for (const x of low) {
        expect(x.page, x.words).toBe(BOSS_LOW_PLACE)
        expect(x.lowerEdgeY, x.words).toBe(EDGES[1])
        expect(x.panel.box[1]! / k, x.words).toBeLessThanOrEqual(EDGES[0]!)
        expect(x.panel.box[1]! / k, x.words).toBeGreaterThanOrEqual(EDGES[0]! - (k < 1 ? HALF_SIZE_PX : 0))
        expect((x.panel.box[1]! + x.panel.box[3]!) / k, x.words).toBeCloseTo(EDGES[1]!, 5)
        expect(Math.abs((x.panel.box[0]! + x.panel.box[2]! / 2) / k - 960), x.words).toBeLessThanOrEqual(0.5)
      }
    }
  })

  it('moves no other line: every other phrase of the boss part keeps the place of the boss page, and no phrase of another part is named the low place', () => {
    expect(filmLinePage('boss.verify.0', 'boss')).toBe('step4')
    expect(filmLinePage('boss.unfold.0', 'boss')).toBe('step4')
    for (const list of lists) {
      const others = list.captions.filter((x) => !LOW_LINES.includes(x.key))
      expect(others.length).toBe(list.captions.length - WORDS.length)
      for (const x of others) {
        const name = `${x.key} phrase ${x.phrase}`
        expect(x.page, name).not.toBe(BOSS_LOW_PLACE)
        expect(x.page, name).toBe(placed[x.key] ?? filmLinePage(x.key, unitOf(x.key)))
        if (unitOf(x.key) !== 'boss') continue
        expect(x.page, name).toBe('step4')
        expect(x.lowerEdgeY, name).toBe(CAPTION.lowOn.step4)
        if (!x.step) expect((x.panel.box[1]! + x.panel.box[3]!) / (list.size.width / 1920), name).toBeCloseTo(CAPTION.lowOn.step4!, 5)
      }
    }
  })

  it('needs no cut-out there: the kept lists were looked through on those frames and no frame of those lines has a picture with a hole', () => {
    for (const list of lists) {
      expect(list.holes.looked).toContain(LOOKED)
      expect(list.holes.frames.filter((h) => LOW_LINES.includes(h.key))).toEqual([])
    }
  })

  it('leaves the live site where it was: the boss page names no place of its own, so its panel keeps the place of the page', () => {
    expect(readFileSync(path.resolve(__dirname, '../src/pages/step4/index.ts'), 'utf8')).not.toContain('captionLow')
    expect(readFileSync(path.resolve(__dirname, '../src/audio/index.ts'), 'utf8')).not.toContain('BOSS_LOW_PLACE')
    expect(captionLow('step4')).toBe(CAPTION.lowOn.step4)
    expect(CAPTION.lowOn.step4).toBeLessThan(EDGES[0]!)
  })
})
