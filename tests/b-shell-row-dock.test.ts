import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { pages } from '../src/pages'
import { TICKER } from '../src/pages/marketing/layout'
import { boxOf } from '../src/shell/layout'
import { SCREEN_H } from '../src/shell/parts'
import type { Frame } from '../src/stage/stage'
import type { Shape } from '../src/stage/types'
import { footOf, FOOT_RULE } from '../src/ui/backing'
import { BAR_WORDS, DOCK_CAPSULE } from '../src/ui/kept'

const sheet = readFileSync('src/ui/interface.module.css', 'utf8')
const code = readFileSync('src/ui/interface.ts', 'utf8')
const page = pages.marketing!()
const PAGE_W = 1920
// The windows the order names: 16 to 9, so the picture fills them.
const SIZES = [[1920, 1080], [1280, 720], [960, 540]] as const
const ruleOf = (selector: string): string => {
  const at = sheet.indexOf(`${selector} {`)
  expect(at, selector).toBeGreaterThan(0)
  return sheet.slice(at, sheet.indexOf('}', at))
}
// A length of the sheet written as max(Apx, calc(var(--u) * B)), in px of the screen for a picture `w` wide.
const lengthOf = (name: string): ((w: number) => number) => {
  const m = sheet.match(new RegExp(`${name}: max\\(([0-9.]+)px, calc\\(var\\(--u\\) \\* ([0-9.]+)\\)\\);`))
  expect(m, name).not.toBeNull()
  return (w) => Math.max(Number(m![1]), (Number(m![2]) * w) / PAGE_W)
}
const bar = lengthOf('--bar')
const air = lengthOf('--air')
const footAir = Number(code.match(/const FOOT_AIR = ([0-9]+)/)![1])
const rule = boxOf(page.layout, FOOT_RULE)
const words = boxOf(page.layout, 'ticker-0')
const last = boxOf(page.layout, 'marketing').h - SCREEN_H
const frame = (scroll: number): Frame => ({ list: [{ id: FOOT_RULE, y: rule.y } as Shape], cursor: {} as never, turn: 0, scroll, page: 'marketing', view: null })
// The row's lower edge in px of the screen from the picture's upper edge, as the sheet places it.
const rowEnd = (w: number, h: number, scroll: number): number => {
  const foot = footOf(frame(scroll), 'marketing')
  return h - Math.max(bar(w) + air(w), foot > 0 ? (foot * w) / PAGE_W + footAir : 0)
}

describe('the dock of the row of controls on the careers page', () => {
  it('is placed by the sheet above the sound bar, and the bar takes its height from the same length', () => {
    expect(ruleOf(".root[data-mode='live'][data-step='0'][data-row='over'] .live")).toContain('bottom: max(calc(var(--bar) + var(--air)), var(--foot, 0px));')
    expect(ruleOf('.notice')).toContain('height: var(--bar);')
  })

  it('at scroll 0 the row ends above the strip of quotes and above the sound bar, at the three sizes', () => {
    for (const [w, h] of SIZES) {
      const u = w / PAGE_W
      const end = rowEnd(w, h, 0)
      expect(Math.max(0, end - TICKER.y * u), `${w}: the band`).toBe(0)
      expect(Math.max(0, end - words.y * u), `${w}: the words`).toBe(0)
      expect(h - bar(w) - end, `${w}: the bar`).toBeGreaterThanOrEqual(air(w))
    }
  })

  it('the strip of quotes lies under the sound bar from end to end', () => {
    for (const [w, h] of SIZES) expect(h - bar(w), String(w)).toBeLessThanOrEqual((TICKER.y * w) / PAGE_W)
    expect(TICKER.x).toBe(0)
    expect(TICKER.w).toBe(PAGE_W)
  })

  it('at the foot of the page the strip of quotes is out of the picture and the row ends above the footer\'s hairline', () => {
    for (const [w, h] of SIZES) {
      const u = w / PAGE_W
      expect((words.y + words.h - last) * u, `${w}: the words`).toBeLessThan(0)
      expect(rowEnd(w, h, last), `${w}: the hairline`).toBeLessThanOrEqual((rule.y - last) * u - footAir)
    }
  })

  it('the bar keeps the gap it left for the row before order G8, and one word of kept.ts closes it', () => {
    expect(BAR_WORDS).toBe('row')
    expect(code).toContain('root.dataset.barWords = BAR_WORDS')
    expect(code.match(/setProperty\('--row'/g)).toHaveLength(2)
    expect(code.match(/if \(BAR_WORDS === 'row'[^\n]*setProperty\('--row'/g)).toHaveLength(2)
    expect(sheet.match(/var\(--row/g)).toHaveLength(1)
    expect(ruleOf(".root[data-bar-words='row'] .notice")).toContain('padding-left: calc(var(--row, 0px) + max(16px, calc(var(--u) * 40)));')
    expect(ruleOf('.notice')).toContain('padding: 0 max(16px, calc(var(--u) * 40));')
  })

  it('the capsule is the white one it had before order G8, and one word of kept.ts makes it the dark of the film\'s bar', () => {
    expect(DOCK_CAPSULE).toBe('pale')
    expect(code).toContain('root.dataset.capsule = DOCK_CAPSULE')
    const dark = ruleOf(".root[data-mode='film'] .bar").match(/background: (rgb\([0-9, ]+\));/)
    expect(dark).not.toBeNull()
    expect(ruleOf(".root[data-mode='live'][data-step='0'][data-capsule='dark'][data-row='over'] .live")).toContain(`background-color: ${dark![1]};`)
    expect(ruleOf(".root[data-mode='live'][data-step='0'][data-row='over'] .live")).toContain('background-color: #ffffff;')
  })
})
