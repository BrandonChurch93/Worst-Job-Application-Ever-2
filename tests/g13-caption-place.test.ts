import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { config, stepHz } from '../src/config'
import { pages } from '../src/pages'
import { Stage, type Driver } from '../src/stage/stage'
import { CAPTION, captionLow } from '../src/ui/said'

const still: Driver = { name: 'bot', input: () => ({ x: 960, y: 500, down: false }) }
const wheeling: Driver = { name: 'bot', input: () => ({ x: 960, y: 500, down: false, wheel: 400 }) }
const live = (driver: Driver, steps: number): Stage => {
  const s = new Stage({ mode: 'live', flow: [{ page: 'marketing' }], pages, driver, seed: config.seed })
  s.advance(steps)
  return s
}

describe('the caption panel on the careers page', () => {
  it('has the one place the film gives the page, and that is the usual low place', () => {
    expect(captionLow('marketing')).toBe(CAPTION.low)
    expect(pages.marketing!().chrome!()).toEqual({ header: 0, caption: CAPTION.low })
  })

  it('keeps that place in a live visit at the top of the page and at its foot', () => {
    const top = live(still, 120)
    const foot = live(wheeling, 20 * stepHz)
    expect(top.frameAt(top.step / stepHz).scroll).toBe(0)
    const scrolled = foot.frameAt(foot.step / stepHz).scroll
    expect(scrolled).toBeGreaterThan(1000)
    expect(live(wheeling, 30 * stepHz).frameAt(30).scroll).toBe(scrolled)
    expect(top.page.chrome!()).toEqual({ header: 0, caption: CAPTION.low })
    expect(foot.page.chrome!()).toEqual({ header: 0, caption: CAPTION.low })
  })

  it('has no rule that lifts the panel with a heading', () => {
    const src = readFileSync(path.resolve(__dirname, '../src/pages/marketing/index.ts'), 'utf8')
    expect(src).not.toContain('CAPTION_AIR')
    expect(src).not.toContain('lastHead')
    expect(src).toContain('chrome: () => CHROME,')
  })
})
