import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import copy from '../content/copy.json'
import { names } from '../src/ui/names'
import { word } from '../src/ui/words'

const sheet = readFileSync('src/ui/interface.module.css', 'utf8')
const code = readFileSync('src/ui/interface.ts', 'utf8')
const icons = readFileSync('src/ui/icons.ts', 'utf8')
// The last rule of the sheet for a selector: the one of its own, after any it shares with others.
const ruleOf = (selector: string): string => {
  const at = sheet.lastIndexOf(`\n${selector} {`)
  expect(at, selector).toBeGreaterThan(0)
  return sheet.slice(at, sheet.indexOf('}', at))
}
const line = (rule: string, name: string): string => rule.split('\n').find((l) => l.trim().startsWith(`${name}:`))?.trim() ?? ''
// The least a pressed thing is high, in px of the screen.
const HIT = 24

describe('the control that skips a step reads as a button', () => {
  it('keeps the locked words, which are its name: no other word is given to it', () => {
    expect(word('skip')).toBe('Skip step (Accept Defeat)')
    expect(word('skip')).toBe(copy.live.skip)
    expect(Object.keys(names)).not.toContain('skip')
    const at = code.indexOf("const skip = el('button', css.act, live)")
    expect(at).toBeGreaterThan(0)
    const made = code.slice(at, code.indexOf('press(skip', at))
    expect(made).toContain("skip.type = 'button'")
    expect(made).toContain("skip.append(icon('skip'))")
    expect(made).toContain("draw(el('span', css.words, skip), word('skip'), TYPE)")
    expect(made).not.toContain('aria-label')
  })

  it('has a sign of its own among the icons, drawn like the others', () => {
    expect(icons).toMatch(/skip: \{ fill: 'M[^']+', line: '' \}/)
  })

  it('stands in the ring of the sound control, with no underline, at least 24 px high', () => {
    const act = ruleOf('.act')
    const sound = ruleOf(".root[data-mode='live'] .live .icon")
    expect(line(act, 'box-shadow')).not.toBe('')
    expect(line(act, 'box-shadow')).toBe(line(sound, 'box-shadow'))
    expect(line(act, 'border-radius')).toBe(line(sound, 'border-radius'))
    expect(act).not.toContain('text-decoration')
    expect(line(act, 'min-height')).toBe(`min-height: max(${HIT}px, calc(var(--u) * 32));`)
    expect(line(ruleOf('.link'), 'text-decoration')).toBe('text-decoration: underline;')
  })

  it('takes the look of the row at rest, under the pointer and with the focus', () => {
    expect(sheet).toContain('.icon,\n.link,\n.act {\n  appearance: none;')
    expect(sheet).toContain('.icon:hover,\n.link:hover,\n.act:hover {')
    expect(sheet).toContain('.icon:focus-visible,\n.link:focus-visible,\n.act:focus-visible,\n.position:focus-visible {\n  outline: 2px solid var(--accent);')
  })
})

describe('the still of the film before it has begun', () => {
  it('lies under a pale veil of a named strength, and only until the film begins', () => {
    const veil = sheet.match(/--veil: ([0-9.]+);/)
    expect(veil).not.toBeNull()
    expect(Number(veil![1])).toBeGreaterThanOrEqual(0.5)
    expect(Number(veil![1])).toBeLessThan(1)
    expect(line(ruleOf(".root[data-mode='film'][data-started='false'] .surface"), 'background-color')).toBe('background-color: rgba(241, 238, 231, var(--veil));')
    expect(sheet.match(/\.surface \{[^}]*background/g)).toHaveLength(1)
    expect(sheet).toContain('--light: #f1eee7;')
  })

  it('leaves the Play disc as it was, over the veil', () => {
    const disc = ruleOf(".root[data-mode='film'][data-started='false'] .offer")
    expect(line(disc, 'background')).toBe('background: rgba(30, 29, 27, 0.9);')
    expect(line(disc, 'color')).toBe('color: var(--light);')
    expect(code.indexOf("el('div', css.offer, surface)")).toBeGreaterThan(0)
  })
})
