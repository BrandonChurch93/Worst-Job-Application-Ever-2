import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { pages } from '../src/pages'
import { boxOf } from '../src/shell/layout'
import { SCREEN_H } from '../src/shell/parts'
import { measure } from '../src/shell/metrics'
import { ScriptDriver, Stage, wholeFilmFlow, type Driver, type DriverView, type Pointer } from '../src/stage/stage'
import { CAPTION, careersCaptionLow } from '../src/ui/said'
import { word } from '../src/ui/words'

const sheet = readFileSync('src/ui/interface.module.css', 'utf8')
const layout = pages.marketing!().layout
const ruleOf = (selector: string): string => {
  const at = sheet.lastIndexOf(`${selector} {`)
  expect(at, selector).toBeGreaterThan(0)
  return sheet.slice(at, sheet.indexOf('}', at))
}
const share = (rule: string, name: string, nth = 0): number => {
  const line = rule.split('\n').find((l) => l.trim().startsWith(`${name}:`))
  expect(line, name).toBeDefined()
  const all = [...line!.matchAll(/calc\(var\(--u\) \* ([0-9.]+)\)/g)].map((m) => Number(m[1]))
  expect(line, name).not.toMatch(/max\(|min\(/)
  expect(all.length, name).toBeGreaterThan(nth)
  return all[nth]!
}
// The air the row keeps to the page's column, in page px: 8 px of the screen in the smallest window that has the row over the picture (960 wide).
const LANE_AIR = 16
// The least a pressed thing is high, in px of the screen.
const HIT = 24

describe('the row of controls on the careers page keeps to the margin', () => {
  it('is the same share of the picture at every size and ends before the page\'s column begins', () => {
    const row = ruleOf(".root[data-mode='live'][data-step='0'][data-row='over'] .live")
    const icon = ruleOf(".root[data-mode='live'][data-step='0'][data-row='over'] .live .icon")
    const link = ruleOf(".root[data-mode='live'][data-step='0'][data-row='over'] .live .link")
    const type = share(row, 'font-size')
    const right = share(row, 'left') + 2 * share(row, 'padding', 1) + share(icon, 'width') + share(row, 'gap') + 2 * share(link, 'padding') + measure('inter-500', word('watchFilm'), type).width
    const column = Math.min(...['footer-rule', 'footer-brand', 'final-cta-cap'].map((id) => boxOf(layout, id).x))
    expect(column).toBe(boxOf(layout, 'footer-rule').x)
    expect(right).toBeLessThanOrEqual(column - LANE_AIR)
  })

  it('keeps what is pressed at least 24 px high where the row itself is smaller', () => {
    const pad = ruleOf(".root[data-mode='live'][data-step='0'][data-row='over'] .live .link::before")
    expect(pad).toContain(`height: max(100%, ${HIT}px)`)
    expect(pad).toContain(`width: max(100%, ${HIT}px)`)
    expect(sheet).toContain(".root[data-mode='live'][data-step='0'][data-row='over'] .live .icon::before,")
  })
})

describe('the caption at the foot of the careers page', () => {
  const wheel: Driver = { name: 'bot', input: (v: DriverView): Pointer => ({ x: 960, y: 540, down: false, ...(v.step % 6 === 0 ? { wheel: 240 } : {}) }) }
  const button = boxOf(layout, 'final-cta-cap')
  const under = boxOf(layout, 'final-under')
  const rule = boxOf(layout, 'footer-rule')
  const tagline = boxOf(layout, 'footer-tagline')
  const credit = boxOf(layout, 'footer-credit')
  const oneRow = 2 * CAPTION.padY + CAPTION.fontPx * CAPTION.lineHigh
  // The least a caption of one row keeps clear of the line under the closing button and of the footer's words beside it, in page px.
  const CLEAR = 12
  const kept = JSON.parse(readFileSync('pipeline/change002/shell-film-captions.json', 'utf8')) as { fps: number; captions: { key: string; page: string; first: number; last: number; panel: { box: number[] } }[] }
  const voice = JSON.parse(readFileSync('content/narration.json', 'utf8')) as { pauseMark: string; film: Record<string, { text: string }[]> }
  const LINE_1 = 'marketing.stroll.0'
  const LINE_N1 = 'marketing.apply.N1'
  const brand = boxOf(layout, 'footer-brand')
  const notReal = boxOf(layout, 'footer-not-real')

  it('takes its place by the scroll alone, the usual low place below the top of the page; at the foot a caption of one row lies clear under the line under the button, inside the screen and between the footer\'s words', () => {
    const s = new Stage({ mode: 'live', flow: [{ page: 'marketing' }], pages, driver: wheel, seed: config.seed })
    expect(s.page.chrome!()!.caption).toBe(careersCaptionLow(0))
    for (let i = 0; i < 1200; i++) {
      s.advance(1)
      expect(s.page.chrome!()!.caption, `step ${i}`).toBe(careersCaptionLow(s.page.scroll()))
    }
    const scroll = s.page.scroll()
    const low = s.page.chrome!()!.caption!
    expect(low).toBe(CAPTION.low)
    expect(scroll + SCREEN_H).toBeGreaterThan(rule.y)
    expect(low).toBeLessThanOrEqual(SCREEN_H)
    for (const b of [button, under]) expect(low - oneRow).toBeGreaterThanOrEqual(b.y + b.h - scroll + CLEAR)
    const careers = kept.captions.filter((c) => c.page === 'marketing')
    // At least 5: the film shows line 1 in four phrases and line 9 in one, cut where the voice of the laid recording breaks (row 91: phrases from its word times; the film shows version 20's texts, film only; the live site untouched).
    expect(careers.length).toBeGreaterThanOrEqual(5)
    for (const c of careers) expect(c.panel.box[3]).toBe(Math.ceil(oneRow))
    // Row 91: the film shows line 1 in four phrases of version 20's text, wider than the room between the footer's words, film only; the live site is untouched.
    // So the room is asked of the live site's own phrases, the pieces of the voice text by the page's own measure, of every phrase of the film on this page but line 1's, and line 1's must have left before the foot comes on screen.
    const said = ['marketing.stroll', 'decision.reset'].flatMap((beat) => voice.film[beat]!.flatMap((l) => l.text.split(voice.pauseMark).map((x) => x.trim()).filter((x) => x.length > 0)))
    expect(said).toHaveLength(10)
    const film = new Stage({ mode: 'film', flow: wholeFilmFlow(), pages, driver: new ScriptDriver(), film: { arrive: false, leave: false } })
    const line1 = careers.filter((c) => c.key === LINE_1)
    film.advance(Math.ceil((Math.max(...line1.map((c) => c.last)) / kept.fps + 1) * stepHz))
    for (const c of line1) for (let f = c.first; f <= c.last; f++) expect(film.frameAt(f / kept.fps).scroll + SCREEN_H, `frame ${f}`).toBeLessThan(rule.y)
    const rest = careers.filter((c) => c.key !== LINE_1 && c.key !== LINE_N1)
    expect(rest.length).toBeGreaterThanOrEqual(1)
    for (const wide of [...said.map((x) => measure(CAPTION.face, x, CAPTION.fontPx).width + 2 * CAPTION.padX), ...rest.map((c) => c.panel.box[2]!)]) {
      expect(960 - wide / 2).toBeGreaterThanOrEqual(tagline.x + tagline.w + CLEAR)
      expect(960 + wide / 2).toBeLessThanOrEqual(credit.x - CLEAR)
    }
    // Follows the partner's ruling of December 2, 8:11 PM MT and the Builder's word of 9:03 PM MT: line N1 is shown with no voice at the foot, wider than that room, its place fault named.
    // So of its panels this is asked: at the foot each meets no word of the footer, not the button and not the line under it.
    const n1 = careers.filter((c) => c.key === LINE_N1)
    expect(n1.length).toBe(2)
    for (const c of n1) {
      const [x, y, w, h] = c.panel.box as [number, number, number, number]
      expect(y + h).toBe(low)
      for (const b of [button, under, brand, tagline, notReal, credit]) expect(x + w <= b.x || b.x + b.w <= x || y + h <= b.y - scroll || b.y + b.h - scroll <= y, `${c.key} against the box at ${b.x}, ${b.y}`).toBe(true)
    }
  })
})
