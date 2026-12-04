import re
R='/home/user/workspace/wjae/'
open(R+'src/ui/looks.ts','w').write("""// The two looks of order G8 that go past its letter. One word here undoes each.

// The capsule of the row of controls on the careers page: 'dark' is the colour of the film's bar, 'pale' is the white capsule it had before.
export const DOCK_CAPSULE = 'dark' as 'dark' | 'pale'
// Where the words of the careers page's sound bar begin: 'edge' is the bar's own left padding, 'row' is past the row's right end, the gap the bar left before.
export const BAR_WORDS = 'edge' as 'edge' | 'row'
""")
p=R+'src/ui/interface.ts'
s=open(p).read()
def rep(old,new):
    global s
    assert old in s, old
    s=s.replace(old,new,1)
rep("import { icon, setIcon } from './icons'\n","import { icon, setIcon } from './icons'\nimport { BAR_WORDS, DOCK_CAPSULE } from './looks'\n")
rep("""// The air between the row's lower edge and the hairline of the careers page's footer, in px of the screen.
const FOOT_AIR = 8
""","""// The air between the row's lower edge and the hairline of the careers page's footer, in px of the screen.
const FOOT_AIR = 8
// The air the row keeps to the window's right edge, in px of the screen. A row that would end past it goes to its narrow form.
const EDGE_ROOM = 8
""")
rep("""  const root = el('div', css.root, host)
""","""  const root = el('div', css.root, host)
  root.dataset.capsule = DOCK_CAPSULE
  root.dataset.barWords = BAR_WORDS
""")
rep("""  const fit = (r: { top: number; width: number }) => {
    root.dataset.row = 'strip'
    const h = live.offsetHeight
    if (!h) return
    if (live.offsetTop + h / 2 <= (STRIP * r.width) / PAGE_W) return
    root.dataset.row = r.top >= h + ROW_ROOM ? 'above' : 'over'
  }
""","""  // Where the whole row would end past the window's right edge, the control that skips a step shows its sign alone. Its words stay in the page as its name.
  const fit = (r: { top: number; width: number }) => {
    root.dataset.tight = 'false'
    root.dataset.row = 'strip'
    const h = live.offsetHeight
    if (!h) return
    if (live.offsetTop + h / 2 > (STRIP * r.width) / PAGE_W) root.dataset.row = r.top >= h + ROW_ROOM ? 'above' : 'over'
    if (live.getBoundingClientRect().right > document.documentElement.clientWidth - EDGE_ROOM) root.dataset.tight = 'true'
  }
""")
rep("""  watch?.observe(api.canvas)
""","""  watch?.observe(api.canvas)
  // The row grows when the skip control comes and when its words get their outlines: its form is looked at again.
  watch?.observe(live)
""")
rep("""      notice.hidden = false
""","""      notice.hidden = false
      if (BAR_WORDS === 'row') root.style.setProperty('--row', `${live.offsetLeft + live.offsetWidth}px`)
""")
rep("""  const look = window.setInterval(() => {
""","""  const look = window.setInterval(() => {
    if (BAR_WORDS === 'row' && noticeState === 'shown') root.style.setProperty('--row', `${live.offsetLeft + live.offsetWidth}px`)
""")
open(p,'w').write(s)
p=R+'src/ui/interface.module.css'
s=open(p).read()
rep("""/* The careers page: its own bar with the company's name stands where the row stands on the steps, so the row has a dock of its own in the left margin, above the strip of quotes and the sound bar that lies over it. Its capsule is the dark of the film's bar: the row is the site's, not the company's page. */
.root[data-mode='live'][data-step='0'][data-row='strip'] .live,
.root[data-mode='live'][data-step='0'][data-row='over'] .live {
  --quiet: rgba(241, 238, 231, 0.86);
  --ink: #fbf8f2;
  --accent: #f08a4b;
  left: max(12px, calc(var(--u) * 24));
  top: auto;
  bottom: max(calc(var(--bar) + var(--air)), var(--foot, 0px));
  transform: none;
  margin-left: 0;
  background-color: rgb(30, 29, 27);
  transition: none;
  box-shadow: 0 max(2px, calc(var(--u) * 4)) max(6px, calc(var(--u) * 14)) rgba(38, 37, 34, 0.22);
}
""","""/* The careers page: its own bar with the company's name stands where the row stands on the steps, so the row has a dock of its own in the left margin, above the strip of quotes and the sound bar that lies over it. */
.root[data-mode='live'][data-step='0'][data-row='strip'] .live,
.root[data-mode='live'][data-step='0'][data-row='over'] .live {
  --quiet: rgba(38, 37, 34, 0.86);
  left: max(12px, calc(var(--u) * 24));
  top: auto;
  bottom: max(calc(var(--bar) + var(--air)), var(--foot, 0px));
  transform: none;
  margin-left: 0;
  background-color: #ffffff;
  transition: none;
  box-shadow: 0 0 0 1px rgba(38, 37, 34, 0.16), 0 max(2px, calc(var(--u) * 4)) max(6px, calc(var(--u) * 14)) rgba(38, 37, 34, 0.14);
}

/* The dark capsule of DOCK_CAPSULE in looks.ts: the dark of the film's bar, so the row is the site's and not the company's page. */
.root[data-mode='live'][data-step='0'][data-capsule='dark'][data-row='strip'] .live,
.root[data-mode='live'][data-step='0'][data-capsule='dark'][data-row='over'] .live {
  --quiet: rgba(241, 238, 231, 0.86);
  --ink: #fbf8f2;
  --accent: #f08a4b;
  background-color: rgb(30, 29, 27);
  box-shadow: 0 max(2px, calc(var(--u) * 4)) max(6px, calc(var(--u) * 14)) rgba(38, 37, 34, 0.22);
}
""")
rep(""".words {
  display: inline-flex;
  align-items: center;
}
""",""".words {
  display: inline-flex;
  align-items: center;
}

/* The narrow form of the row, where the whole of it is wider than the window: the skip control is its sign in its ring, and its words stay as its name for a reader that does not see. */
.root[data-tight='true'] .act {
  justify-content: center;
  gap: 0;
  width: max(24px, calc(var(--u) * 32));
  padding: 0;
}

.root[data-tight='true'] .act .words {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
""")
rep(""".notice[data-leaving='true'] {""","""/* The gap of BAR_WORDS 'row' in looks.ts: the words begin past the row's right end. */
.root[data-bar-words='row'] .notice {
  padding-left: calc(var(--row, 0px) + max(16px, calc(var(--u) * 40)));
}

.notice[data-leaving='true'] {""")
open(p,'w').write(s)
p=R+'tests/b-shell-row-dock.test.ts'
s=open(p).read()
rep("import { footOf, FOOT_RULE } from '../src/ui/backing'\n","import { footOf, FOOT_RULE } from '../src/ui/backing'\nimport { BAR_WORDS, DOCK_CAPSULE } from '../src/ui/looks'\n")
a=s.index("  it('the bar no longer leaves room for the row")
s=s[:a]+"""  it('the bar leaves no gap for the row, and one word of looks.ts brings the gap back', () => {
    expect(BAR_WORDS).toBe('edge')
    expect(code).toContain('root.dataset.barWords = BAR_WORDS')
    expect(code.match(/setProperty\\('--row'/g)).toHaveLength(2)
    expect(code.match(/if \\(BAR_WORDS === 'row'[^\\n]*setProperty\\('--row'/g)).toHaveLength(2)
    expect(sheet.match(/var\\(--row/g)).toHaveLength(1)
    expect(ruleOf(".root[data-bar-words='row'] .notice")).toContain('padding-left: calc(var(--row, 0px) + max(16px, calc(var(--u) * 40)));')
    expect(ruleOf('.notice')).toContain('padding: 0 max(16px, calc(var(--u) * 40));')
  })

  it('the capsule is the dark of the film\\'s bar, and one word of looks.ts brings the white one back', () => {
    expect(DOCK_CAPSULE).toBe('dark')
    expect(code).toContain('root.dataset.capsule = DOCK_CAPSULE')
    const dark = ruleOf(".root[data-mode='film'] .bar").match(/background: (rgb\\([0-9, ]+\\));/)
    expect(dark).not.toBeNull()
    expect(ruleOf(".root[data-mode='live'][data-step='0'][data-capsule='dark'][data-row='over'] .live")).toContain(`background-color: ${dark![1]};`)
    expect(ruleOf(".root[data-mode='live'][data-step='0'][data-row='over'] .live")).toContain('background-color: #ffffff;')
  })
})
"""
open(p,'w').write(s)
open(R+'tests/b-shell-row-narrow.test.ts','w').write("""import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const sheet = readFileSync('src/ui/interface.module.css', 'utf8')
const code = readFileSync('src/ui/interface.ts', 'utf8')
const ruleOf = (selector: string): string => {
  const at = sheet.indexOf(`\\n${selector} {`)
  expect(at, selector).toBeGreaterThan(0)
  return sheet.slice(at, sheet.indexOf('}', at))
}
// The least a pressed thing is wide and high, in px of the screen.
const HIT = 24

describe('the narrow form of the row of controls', () => {
  it('is taken where the whole row would end past the window, measured in the page and looked at again when the row grows', () => {
    const at = code.indexOf('const fit = ')
    const fit = code.slice(at, code.indexOf('\\n  }\\n', at))
    expect(fit).toContain("root.dataset.tight = 'false'")
    expect(fit).toContain("if (live.getBoundingClientRect().right > document.documentElement.clientWidth - EDGE_ROOM) root.dataset.tight = 'true'")
    expect(fit.indexOf("root.dataset.tight = 'false'")).toBeLessThan(fit.indexOf('getBoundingClientRect'))
    expect(code).toMatch(/const EDGE_ROOM = [0-9]+\\n/)
    expect(code).toContain('watch?.observe(live)')
  })

  it('shows the skip control as its sign in its ring, at least 24 px wide', () => {
    const act = ruleOf(".root[data-tight='true'] .act")
    expect(act).toContain(`width: max(${HIT}px, calc(var(--u) * 32));`)
    expect(act).toContain('padding: 0;')
    expect(act).not.toContain('box-shadow')
  })

  it('keeps the words of the skip control in the page as its name: hidden from the eye by a clip, not taken out', () => {
    const words = ruleOf(".root[data-tight='true'] .act .words")
    expect(words).toContain('clip-path: inset(50%);')
    expect(words).not.toContain('display')
    expect(words).not.toContain('visibility')
    expect(code).toContain("draw(el('span', css.words, skip), word('skip'), TYPE)")
  })

  it('leaves the sound control and the link to the film as they are', () => {
    expect(sheet.match(/data-tight/g)).toHaveLength(2)
  })
})
""")
