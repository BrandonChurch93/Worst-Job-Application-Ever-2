import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { pages } from '../src/pages'
import { boxOf } from '../src/shell/layout'
import { SCREEN_H } from '../src/shell/parts'
import type { Frame } from '../src/stage/stage'
import type { Shape } from '../src/stage/types'
import { footOf, FOOT_RULE } from '../src/ui/backing'

const page = pages.marketing!()
const rule = boxOf(page.layout, FOOT_RULE)
const height = boxOf(page.layout, 'marketing').h
const last = height - SCREEN_H
const frame = (scroll: number, over: Partial<Frame> = {}): Frame => ({ list: [{ id: FOOT_RULE, y: rule.y } as Shape], cursor: {} as never, turn: 0, scroll, page: 'marketing', view: null, ...over })

describe('the row of controls and the footer of the careers page', () => {
  it('the footer reaches up from the lower edge by what the page has scrolled past its hairline, and by nothing before', () => {
    expect(footOf(frame(0), 'marketing')).toBe(0)
    expect(footOf(frame(rule.y - SCREEN_H), 'marketing')).toBe(0)
    expect(footOf(frame(last), 'marketing')).toBe(height - rule.y)
    expect(height - rule.y).toBeGreaterThan(0)
  })

  it('it comes up without a jump: one px of scroll is at most one px of rise', () => {
    let before = footOf(frame(rule.y - SCREEN_H - 20), 'marketing')
    for (let s = rule.y - SCREEN_H - 19; s <= last; s++) {
      const now = footOf(frame(s), 'marketing')
      expect(now - before).toBeGreaterThanOrEqual(0)
      expect(now - before).toBeLessThanOrEqual(1)
      before = now
    }
  })

  it('every word of the footer lies below the hairline the row stands above', () => {
    for (const id of ['footer-brand', 'footer-tagline', 'footer-closing', 'footer-not-real', 'footer-credit']) expect(boxOf(page.layout, id).y, id).toBeGreaterThan(rule.y)
  })

  it('no other page and no missing picture lifts the row', () => {
    expect(footOf(null, 'marketing')).toBe(0)
    expect(footOf(frame(last), 'step1')).toBe(0)
    expect(footOf(frame(last, { list: [] }), 'marketing')).toBe(0)
  })

  it('the row in the lower left corner takes its lower edge from the footer and the site tells it', () => {
    const sheet = readFileSync('src/ui/interface.module.css', 'utf8')
    const at = sheet.indexOf("[data-step='0'][data-row='over'] .live {")
    expect(at).toBeGreaterThan(0)
    expect(sheet.slice(at, sheet.indexOf('}', at))).toContain('var(--foot, 0px)')
    expect(readFileSync('src/ui/interface.ts', 'utf8')).toContain("setProperty('--foot'")
    expect(readFileSync('src/main.ts', 'utf8')).toContain('footOf(shown, stage.page.unit)')
  })
})
