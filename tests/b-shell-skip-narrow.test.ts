import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SKIP_NARROW } from '../src/ui/kept'

const sheet = readFileSync('src/ui/interface.module.css', 'utf8')
const code = readFileSync('src/ui/interface.ts', 'utf8')
const kept = readFileSync('src/ui/kept.ts', 'utf8')
const ruleOf = (selector: string): string => {
  const at = sheet.indexOf(`\n${selector} {`)
  expect(at, selector).toBeGreaterThan(0)
  return sheet.slice(at, sheet.indexOf('}', at))
}
const at = code.indexOf('const fit = ')
const fit = code.slice(at, code.indexOf('\n  }\n', at))

describe('the setting SKIP_NARROW of the narrow row', () => {
  it('is line, stands in kept.ts once with its two words, and one word brings the sign back', () => {
    expect(SKIP_NARROW).toBe('line')
    expect(kept.match(/export const SKIP_NARROW = '(line|sign)' as 'line' \| 'sign'\n/g)).toHaveLength(1)
  })

  it('is the form the row takes where it would end past the window, and nothing else in the code names a form', () => {
    expect(fit).toContain('root.dataset.tight = SKIP_NARROW')
    expect(code.match(/dataset\.tight = /g)).toHaveLength(3)
    expect(fit).toContain("root.dataset.tight = 'false'")
    expect(fit).toContain("root.dataset.tight = 'sign'")
  })

  it('takes the second line only above the picture, with room for both lines there and inside the window, else the sign', () => {
    expect(fit).toContain("if (SKIP_NARROW === 'line' && (root.dataset.row !== 'above' || r.top < live.offsetHeight + ROW_ROOM || past())) root.dataset.tight = 'sign'")
    expect(fit.indexOf('root.dataset.tight = SKIP_NARROW')).toBeLessThan(fit.indexOf("root.dataset.tight = 'sign'"))
  })

  it('is looked at again in the same turn in which the skip control comes or goes', () => {
    expect(code).toContain('          skip.hidden = !due\n          place()\n')
  })

  it('under line the row wraps and is as wide as its widest control, so the skip control stands alone on the second line', () => {
    const row = ruleOf(".root[data-tight='line'] .live")
    expect(row).toContain('flex-wrap: wrap;')
    expect(row).toContain('width: min-content;')
    expect(row).toContain('row-gap: var(--line-gap);')
    expect(row).toMatch(/--line-gap: [0-9]+px;/)
  })

  it('under line the skip control keeps its words in sight: no rule of the form hides them or makes the control round', () => {
    expect(sheet).not.toContain("[data-tight='line'] .act")
    expect(ruleOf('.words')).not.toContain('clip-path')
    expect(ruleOf(".root[data-tight='sign'] .act .words")).toContain('clip-path: inset(50%);')
  })
})
