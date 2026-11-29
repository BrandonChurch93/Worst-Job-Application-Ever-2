import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { config } from '../src/config'
import { pages } from '../src/pages'
import { boxOf } from '../src/shell/layout'
import { SCREEN_H } from '../src/shell/parts'
import { measure } from '../src/shell/metrics'
import { Stage, type Driver, type DriverView, type Pointer } from '../src/stage/stage'
import { CAPTION } from '../src/ui/said'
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
  const head = boxOf(layout, 'final-heading')
  const note = boxOf(layout, 'process-footnote')
  const oneRow = 2 * CAPTION.padY + CAPTION.fontPx * CAPTION.lineHigh

  it('lies over neither the foot\'s button nor the line under it while the footer is in view, comes there without a jump, and a caption of one row has no word under it at the foot', () => {
    const s = new Stage({ mode: 'live', flow: [{ page: 'marketing' }], pages, driver: wheel, seed: config.seed })
    let seen = 0
    let before = { low: s.page.chrome!()!.caption!, scroll: s.page.scroll() }
    expect(before.low).toBe(980)
    for (let i = 0; i < 1200; i++) {
      s.advance(1)
      const scroll = s.page.scroll()
      const low = s.page.chrome!()!.caption!
      expect(Math.abs(low - before.low), `step ${i}`).toBeLessThanOrEqual(Math.abs(scroll - before.scroll) + 1e-6)
      before = { low, scroll }
      if (scroll + SCREEN_H <= rule.y) continue
      seen++
      const top = low - CAPTION.high
      for (const b of [button, under]) expect(low <= b.y - scroll || top >= b.y + b.h - scroll, `scroll ${scroll}`).toBe(true)
    }
    expect(seen).toBeGreaterThan(100)
    const scroll = s.page.scroll()
    const low = s.page.chrome!()!.caption!
    expect(low).toBeLessThanOrEqual(head.y - scroll)
    expect(low - oneRow).toBeGreaterThanOrEqual(note.y + note.h - scroll)
  })
})
