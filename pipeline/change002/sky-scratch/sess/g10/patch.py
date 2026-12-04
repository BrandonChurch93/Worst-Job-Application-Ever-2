import re
R='/home/user/workspace/wjae/'
def sub(p, a, b, n=1):
    s=open(R+p).read(); assert s.count(a)==n, (p, a[:50], s.count(a)); open(R+p,'w').write(s.replace(a,b))
p='src/ui/kept.ts'
s=open(R+p).read()
s=s.rstrip('\n')+"\n// The narrow form of the row, where the whole of it is wider than the window: 'line' puts the control that skips a step with its full words on a second line of the row, 'sign' shows its sign alone.\nexport const SKIP_NARROW = 'line' as 'line' | 'sign'\n"
open(R+p,'w').write(s)
p='src/ui/interface.ts'
sub(p,"import { BAR_WORDS, DOCK_CAPSULE } from './kept'","import { BAR_WORDS, DOCK_CAPSULE, SKIP_NARROW } from './kept'")
sub(p,"  // Where the whole row would end past the window's right edge, the control that skips a step shows its sign alone. Its words stay in the page as its name.\n","  // Where the whole row would end past the window's right edge it takes the narrow form of SKIP_NARROW. The second line is taken only above the picture and where the window has room for it there. Under the sign alone the words stay in the page as its name.\n")
sub(p,"    if (live.getBoundingClientRect().right > document.documentElement.clientWidth - EDGE_ROOM) root.dataset.tight = 'true'\n",
"    const past = () => live.getBoundingClientRect().right > document.documentElement.clientWidth - EDGE_ROOM\n    if (!past()) return\n    root.dataset.tight = SKIP_NARROW\n    if (SKIP_NARROW === 'line' && (root.dataset.row !== 'above' || r.top < live.offsetHeight + ROW_ROOM || past())) root.dataset.tight = 'sign'\n")
p='src/ui/interface.module.css'
sub(p,"/* The narrow form of the row, where the whole of it is wider than the window: the skip control is its sign in its ring, and its words stay as its name for a reader that does not see. */\n.root[data-tight='true'] .act {",
"/* The narrow form of the row, where the whole of it is wider than the window. 'line': the skip control with its words stands on a second line, the row as wide as its widest control, --line-gap between the lines. */\n.root[data-tight='line'] .live {\n  --line-gap: 4px;\n  flex-wrap: wrap;\n  width: min-content;\n  row-gap: var(--line-gap);\n}\n\n/* 'sign': the skip control is its sign in its ring, and its words stay as its name for a reader that does not see. */\n.root[data-tight='sign'] .act {")
sub(p,".root[data-tight='true'] .act .words {",".root[data-tight='sign'] .act .words {")
p='tests/b-shell-row-narrow.test.ts'
sub(p,"""    expect(fit).toContain("if (live.getBoundingClientRect().right > document.documentElement.clientWidth - EDGE_ROOM) root.dataset.tight = 'true'")\n""",
"""    expect(fit).toContain('const past = () => live.getBoundingClientRect().right > document.documentElement.clientWidth - EDGE_ROOM')\n    expect(fit).toContain('if (!past()) return')\n    expect(fit).toContain('root.dataset.tight = SKIP_NARROW')\n""")
sub(p,"""ruleOf(".root[data-tight='true'] .act")""","""ruleOf(".root[data-tight='sign'] .act")""")
sub(p,"""ruleOf(".root[data-tight='true'] .act .words")""","""ruleOf(".root[data-tight='sign'] .act .words")""")
sub(p,"expect(sheet.match(/data-tight/g)).toHaveLength(2)","expect(sheet.match(/data-tight='sign'/g)).toHaveLength(2)\n    expect(sheet.match(/data-tight='line'/g)).toHaveLength(1)\n    expect(sheet.match(/data-tight/g)).toHaveLength(3)")
sub(p,"it('shows the skip control as its sign in its ring, at least 24 px wide'","it('under the form sign shows the skip control as its sign in its ring, at least 24 px wide'")
open(R+'tests/b-shell-skip-narrow.test.ts','w').write('''import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SKIP_NARROW } from '../src/ui/kept'

const sheet = readFileSync('src/ui/interface.module.css', 'utf8')
const code = readFileSync('src/ui/interface.ts', 'utf8')
const kept = readFileSync('src/ui/kept.ts', 'utf8')
const ruleOf = (selector: string): string => {
  const at = sheet.indexOf(`\\n${selector} {`)
  expect(at, selector).toBeGreaterThan(0)
  return sheet.slice(at, sheet.indexOf('}', at))
}
const at = code.indexOf('const fit = ')
const fit = code.slice(at, code.indexOf('\\n  }\\n', at))

describe('the setting SKIP_NARROW of the narrow row', () => {
  it('is line, stands in kept.ts once with its two words, and one word brings the sign back', () => {
    expect(SKIP_NARROW).toBe('line')
    expect(kept.match(/export const SKIP_NARROW = '(line|sign)' as 'line' \\| 'sign'\\n/g)).toHaveLength(1)
  })

  it('is the form the row takes where it would end past the window, and nothing else in the code names a form', () => {
    expect(fit).toContain('root.dataset.tight = SKIP_NARROW')
    expect(code.match(/dataset\\.tight = /g)).toHaveLength(3)
    expect(fit).toContain("root.dataset.tight = 'false'")
    expect(fit).toContain("root.dataset.tight = 'sign'")
  })

  it('takes the second line only above the picture, with room for both lines there and inside the window, else the sign', () => {
    expect(fit).toContain("if (SKIP_NARROW === 'line' && (root.dataset.row !== 'above' || r.top < live.offsetHeight + ROW_ROOM || past())) root.dataset.tight = 'sign'")
    expect(fit.indexOf('root.dataset.tight = SKIP_NARROW')).toBeLessThan(fit.indexOf("root.dataset.tight = 'sign'"))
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
    expect(sheet.match(/clip-path: inset\\(50%\\)/g)).toHaveLength(1)
    expect(ruleOf(".root[data-tight='sign'] .act .words")).toContain('clip-path: inset(50%);')
  })
})
''')
