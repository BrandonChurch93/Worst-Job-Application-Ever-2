import sys
root=sys.argv[1]; way=sys.argv[2]
def edit(path, reps):
    p=root+path; s=open(p).read()
    for a,b in reps:
        assert s.count(a)==1, (path,a)
        s=s.replace(a,b)
    open(p,'w').write(s)
L=[("export const REST_AT = { x: 200, up: 122 }",
    "export const REST_AT = { x: 200, up: 122 }\nexport const WAY: string = '%s'\nconst SHEET_X = WAY === 'A' ? 380 : LEFT" % way),
   ("  const x = LEFT + LETTER_PAD.x\n  const on = heights.paper","  const x = SHEET_X + LETTER_PAD.x\n  const on = heights.paper"),
   ("return node('letter', 'paper', [LEFT, TOP, COLUMN, CONTENT_H], {","return node('letter', 'paper', [SHEET_X, TOP, COLUMN, CONTENT_H], {"),
   ("made = { cx: LEFT + COLUMN - MARK_AT.right","made = { cx: SHEET_X + COLUMN - MARK_AT.right"),
   ("  const x = RIGHT_X + REST_AT.x - Math.round(BLOCK.w / 2)\n  const y = BOTTOM - REST_AT.up - Math.round(BLOCK.h / 2)",
    "  const x = WAY === 'A' ? 1205 : RIGHT_X + REST_AT.x - Math.round(BLOCK.w / 2)\n  const y = WAY === 'A' ? TOP + Math.round((CONTENT_H - BLOCK.h) / 2) : BOTTOM - REST_AT.up - Math.round(BLOCK.h / 2)"),
   ("function metrics(): LayoutNode {\n","function metrics(): LayoutNode {\n  if (WAY === 'B') return waitSmall()\n"),
   ("    part: 'metrics', r: 24, states: SHOWN,\n","    part: 'metrics', r: 24, states: WAY === 'A' ? ['never'] : SHOWN,\n"),
   ("function stampAtRest(): LayoutNode {","""function waitSmall(): LayoutNode {
  const pad = 40
  const x = RIGHT_X + pad
  const on = heights.card
  const labelY = TOP + 36
  const counterY = labelY + cap(TYPE.value) + 18
  const counterH = 150
  const small = { font: 'inter-display-600', px: 60, align: 'centre' } satisfies TypeSpec
  const valueY = counterY + (counterH - cap(small)) / 2
  const counter = node('wait-small-counter', 'counter', [x, counterY, COLUMN - pad * 2, counterH], {
    part: 'wait', height: COUNTER_TOP, floor: on, tone: 'dark', r: 18,
    children: [text('wait-small-count', KEYS.waitCount, small, RIGHT_X + COLUMN / 2, valueY, { part: 'wait', on: COUNTER_TOP, tone: 'inkLight', runtime: words(KEYS.waitValue) })]
  })
  return node('metrics', 'card', [RIGHT_X, TOP, COLUMN, PANEL_H], {
    part: 'wait', r: 24, states: SHOWN,
    children: [
      text('wait-small-label', 'copy:step5.wait.label', TYPE.value, x, labelY, { part: 'type', on }),
      counter,
      text('wait-small-body', 'copy:step5.wait.body', TYPE.subline, x, counterY + counterH + 24, { part: 'type', on })
    ]
  })
}

function stampAtRest(): LayoutNode {""")]
edit('/src/pages/step5/layout.ts', L)
edit('/src/pages/step5/real/wait.ts', [("if (s.id !== 'wait-value' && s.id !== 'wait-count') return null","if (s.id !== 'wait-value' && s.id !== 'wait-count' && s.id !== 'wait-small-count') return null")])
if way=='B':
    edit('/src/pages/step5/index.ts', [("'step5.waitValue': spun(waitValue, lettering ? p / AT.spin : 0),","'step5.waitValue': spun(waitValue, lettering ? p / AT.spin : s.phase === 'wait' ? 0 : 1),")])
if way=='A':
    edit('/src/pages/step5/index.ts', [("import { COUNTER_TOP, KEYS, makeLayout,","import { COUNTER_TOP, KEYS, WAY, makeLayout,"),("if ((s.phase !== 'letter' || seconds() >= AT.panel[1]) && inRect(p, {","if (WAY !== 'A' && (s.phase !== 'letter' || seconds() >= AT.panel[1]) && inRect(p, {")])
