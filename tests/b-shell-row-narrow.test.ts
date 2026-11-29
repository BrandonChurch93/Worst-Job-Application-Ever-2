import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const sheet = readFileSync('src/ui/interface.module.css', 'utf8')
const code = readFileSync('src/ui/interface.ts', 'utf8')
const ruleOf = (selector: string): string => {
  const at = sheet.indexOf(`\n${selector} {`)
  expect(at, selector).toBeGreaterThan(0)
  return sheet.slice(at, sheet.indexOf('}', at))
}
// The least a pressed thing is wide and high, in px of the screen.
const HIT = 24

describe('the narrow form of the row of controls', () => {
  it('is taken where the whole row would end past the window, measured in the page and looked at again when the row grows', () => {
    const at = code.indexOf('const fit = ')
    const fit = code.slice(at, code.indexOf('\n  }\n', at))
    expect(fit).toContain("root.dataset.tight = 'false'")
    expect(fit).toContain('const past = () => live.getBoundingClientRect().right > document.documentElement.clientWidth - EDGE_ROOM')
    expect(fit).toContain('if (!past()) return')
    expect(fit).toContain('root.dataset.tight = SKIP_NARROW')
    expect(fit.indexOf("root.dataset.tight = 'false'")).toBeLessThan(fit.indexOf('getBoundingClientRect'))
    expect(code).toMatch(/const EDGE_ROOM = [0-9]+\n/)
    expect(code).toContain('watch?.observe(live)')
  })

  it('under the form sign shows the skip control as its sign in its ring, at least 24 px wide', () => {
    const act = ruleOf(".root[data-tight='sign'] .act")
    expect(act).toContain(`width: max(${HIT}px, calc(var(--u) * 32));`)
    expect(act).toContain('padding: 0;')
    expect(act).not.toContain('box-shadow')
  })

  it('keeps the words of the skip control in the page as its name: hidden from the eye by a clip, not taken out', () => {
    const words = ruleOf(".root[data-tight='sign'] .act .words")
    expect(words).toContain('clip-path: inset(50%);')
    expect(words).not.toContain('display')
    expect(words).not.toContain('visibility')
    expect(code).toContain("draw(el('span', css.words, skip), word('skip'), TYPE)")
  })

  it('leaves the sound control and the link to the film as they are', () => {
    expect(sheet.match(/data-tight='sign'/g)).toHaveLength(2)
    expect(sheet.match(/data-tight='line'/g)).toHaveLength(1)
    expect(sheet.match(/data-tight/g)).toHaveLength(3)
  })
})
