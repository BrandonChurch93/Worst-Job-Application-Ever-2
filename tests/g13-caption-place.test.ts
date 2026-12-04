import { readFileSync } from 'node:fs'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { config, stepHz } from '../src/config'
import { pages } from '../src/pages'
import { ScriptDriver, Stage, wholeFilmFlow, type Driver } from '../src/stage/stage'
import { CAPTION, CAREERS_TOP, careersCaptionLow, makeCaption } from '../src/ui/said'

const still: Driver = { name: 'bot', input: () => ({ x: 960, y: 500, down: false }) }
const wheeling: Driver = { name: 'bot', input: () => ({ x: 960, y: 500, down: false, wheel: 400 }) }
const live = (driver: Driver, steps: number): Stage => {
  const s = new Stage({ mode: 'live', flow: [{ page: 'marketing' }], pages, driver, seed: config.seed })
  s.advance(steps)
  return s
}
interface Kept { key: string; phrase: number; page: string; scroll?: number; lowerEdgeY: number; first: number; panel: { box: number[] } }
const lists = ['shell-film-captions.json', 'shell-film-captions-960x540.json'].map((f) => JSON.parse(readFileSync(path.resolve(__dirname, '../pipeline/change002', f), 'utf8')) as { fps: number; size: { width: number }; captions: Kept[] })

afterEach(() => vi.unstubAllGlobals())

describe('the caption panel on the careers page', () => {
  it('has two places: in the band over the quotes strip while the page is scrolled 19 page px or less, the usual low place further down', () => {
    expect(CAREERS_TOP).toEqual({ low: 1017, topScroll: 19 })
    expect(careersCaptionLow(0)).toBe(1017)
    expect(careersCaptionLow(19)).toBe(1017)
    expect(careersCaptionLow(19.01)).toBe(CAPTION.low)
    expect(careersCaptionLow(4286)).toBe(CAPTION.low)
    expect(pages.marketing!().chrome!()).toEqual({ header: 0, caption: 1017 })
  })

  it('names the place by the scroll at every step of a live visit, at the top of the page and at its foot', () => {
    const top = live(still, 120)
    expect(top.frameAt(top.step / stepHz).scroll).toBe(0)
    expect(top.page.chrome!()).toEqual({ header: 0, caption: 1017 })
    const s = new Stage({ mode: 'live', flow: [{ page: 'marketing' }], pages, driver: wheeling, seed: config.seed })
    const seen = new Set<number>([s.page.chrome!()!.caption!])
    for (let i = 0; i < 20 * stepHz; i++) {
      s.advance(1)
      const at = s.page.chrome!()!.caption!
      expect(at, `step ${i}`).toBe(careersCaptionLow(s.page.scroll()))
      seen.add(at)
    }
    expect(s.page.scroll()).toBeGreaterThan(1000)
    expect([...seen]).toEqual([1017, CAPTION.low])
  })

  it('keeps the place a phrase began at while that phrase stands and takes the new one with the next phrase; the ease between other places is as it was', () => {
    const frames: (() => void)[] = []
    const el: any = { style: {}, dataset: {}, textContent: '' }
    vi.stubGlobal('document', { body: { append: () => undefined }, createElement: () => el, querySelector: () => null })
    vi.stubGlobal('window', { innerWidth: 1920, innerHeight: 1080, requestAnimationFrame: (fn: () => void) => { frames.push(fn); return frames.length } })
    const src = { now: 0, lines: [{ id: 'a', words: 'One.', start: 1, end: 3 }, { id: 'b', words: 'Two.', start: 3, end: 5 }, { id: 'c', words: 'Three.', start: 5, end: 7 }, { id: 'd', words: 'Four.', start: 8, end: 12 }] }
    const c = makeCaption(() => src)!
    const at = (now: number): number => {
      src.now = now
      frames.shift()!()
      return 1080 - parseFloat(el.style.bottom)
    }
    c.place(careersCaptionLow(0))
    c.wake()
    frames.shift()!()
    expect(at(1.5)).toBe(1017)
    c.place(careersCaptionLow(400))
    for (const t of [1.6, 2, 2.9]) expect(at(t), `at ${t}`).toBe(1017)
    expect(at(3.1)).toBe(CAPTION.low)
    c.place(careersCaptionLow(0))
    for (const t of [3.2, 4, 4.9]) expect(at(t), `at ${t}`).toBe(CAPTION.low)
    expect(at(5.1)).toBe(1017)
    c.place(undefined)
    expect(at(6.9)).toBe(1017)
    at(7.5)
    expect(at(8.1)).toBe(CAPTION.low)
    c.place(CAPTION.lowOn['step1.keys'])
    const moving = at(8.2)
    expect(moving).toBeLessThan(CAPTION.low)
    expect(moving).toBeGreaterThan(CAPTION.lowOn['step1.keys']!)
    expect(at(11.9)).toBeCloseTo(CAPTION.lowOn['step1.keys']!, 3)
  })

  it('gives each phrase of the film\'s line 1 the place of the film\'s own scroll at its first frame and leaves line 9, said through the turn of the page, at the usual low place, in both kept lists', () => {
    const film = new Stage({ mode: 'film', flow: wholeFilmFlow(), pages, driver: new ScriptDriver(), film: { arrive: false, leave: false } })
    const line1 = lists[0]!.captions.filter((x) => x.key === 'marketing.stroll.0')
    // Follows the partner's ruling of December 2, 8:11 PM MT: line N1 is shown with no voice at the foot of this page, so it takes its place by the film's own scroll as line 1 does.
    const scrolled = ['marketing.stroll.0', 'marketing.apply.N1']
    film.advance(Math.ceil((Math.max(...lists[0]!.captions.filter((x) => scrolled.includes(x.key)).map((x) => x.first)) / lists[0]!.fps + 1) * stepHz))
    for (const list of lists) {
      const careers = list.captions.filter((x) => x.page === 'marketing')
      expect(careers.map((x) => [x.key, x.phrase, x.first, x.lowerEdgeY])).toEqual([
        // Row 91: the phrases come from the laid recording's word times and the film shows version 20's texts, film only; the live site is untouched. The table follows the stand-in take and is restated when the real takes come.
        ['marketing.stroll.0', 0, 9, 1017], ['marketing.stroll.0', 1, 172, 1017], ['marketing.stroll.0', 2, 282, 1044], ['marketing.stroll.0', 3, 338, 1044],
        ['marketing.apply.N1', 0, 782, CAPTION.low], ['marketing.apply.N1', 1, 908, CAPTION.low],
        ['decision.reset.0', 0, 11145, CAPTION.low]
      ])
      const u = list.size.width / 1920
      for (const x of careers) {
        const name = `${x.key} phrase ${x.phrase}`
        if (scrolled.includes(x.key)) {
          const scroll = film.frameAt(x.first / list.fps).scroll
          expect(Math.abs(x.scroll! - scroll), name).toBeLessThanOrEqual(0.05)
          expect(x.lowerEdgeY, name).toBe(careersCaptionLow(scroll))
        } else expect(x.scroll, name).toBeUndefined()
        expect(Math.abs((x.panel.box[1]! + x.panel.box[3]!) / u - x.lowerEdgeY), name).toBeLessThanOrEqual(1)
      }
      for (const x of list.captions.filter((x) => x.page !== 'marketing')) expect(x.scroll, x.key).toBeUndefined()
    }
  })

  it('has no rule that lifts the panel with a heading', () => {
    const src = readFileSync(path.resolve(__dirname, '../src/pages/marketing/index.ts'), 'utf8')
    expect(src).not.toContain('CAPTION_AIR')
    expect(src).not.toContain('lastHead')
  })
})
