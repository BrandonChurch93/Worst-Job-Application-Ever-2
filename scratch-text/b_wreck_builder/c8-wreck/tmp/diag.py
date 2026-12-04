p='/home/user/workspace/wja-scratch/c8/wreck-wt/src/arena/wounds/furrow.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert a in s, a[:50]; s=s.replace(a,b,1)
rep("let rips: Lump[] | null = null","export const WHY: Record<string, number> = {} /*DIAG*/\nconst why = (k: string): void => { WHY[k] = (WHY[k] ?? 0) + 1 }\nlet rips: Lump[] | null = null")
rep("      if (offButton(x0 + PAGE.w / 2, PAGE.h / 2 - y0) < R.button + size / 2) continue\n","      if (!big) continue\n      why('tried')\n      if (offButton(x0 + PAGE.w / 2, PAGE.h / 2 - y0) < R.button + size / 2) { why('button0 d' + Math.round(here)); continue }\n")
rep("        if (!furrowFree(px, py, born, size / 2) || onCut(x, y, rest) || offBarrel(px, py) < size / 2 || offWords(px, py) < FURROW.lift.words + rest || arrowPasses(px, py, born, 40 + rest)) continue\n",
"""        const tag = ' d' + Math.round(here) + ' k' + k
        if (slabOf(px, py) < 0) { why('slab'); continue }
        if (nearArrow(px, py, born, size / 2)) { why('nearArrow' + tag); continue }
        if (byFinish(px, py, size / 2)) { why('byFinish'); continue }
        if (nearKeep(px, py).d < KEEP.clear + size / 2) { why('keep' + tag); continue }
        if (!furrowFree(px, py, born, size / 2)) { why('free' + tag); continue }
        if (onCut(x, y, rest)) { why('oncut'); continue }
        if (offBarrel(px, py) < size / 2) { why('barrel' + tag); continue }
        if (offWords(px, py) < FURROW.lift.words + rest) { why('words'); continue }
        if (arrowPasses(px, py, born, 40 + rest)) { why('passes' + tag); continue }
""")
rep("          if (offButton(p.x + PAGE.w / 2, PAGE.h / 2 - p.y) < R.button + size / 2 || hidesFinish(p.x + PAGE.w / 2, PAGE.h / 2 - p.y, p.z, size / 2, f, R.pad)) continue place","          if (offButton(p.x + PAGE.w / 2, PAGE.h / 2 - p.y) < R.button + size / 2) { why('button' + tag); continue place }\n          if (hidesFinish(p.x + PAGE.w / 2, PAGE.h / 2 - p.y, p.z, size / 2, f, R.pad)) { why('hides' + tag + ' f' + f); continue place }")
rep("          if (inFinishSight(p.x + PAGE.w / 2, PAGE.h / 2 - p.y, size / 2, f, f)) continue place","          if (inFinishSight(p.x + PAGE.w / 2, PAGE.h / 2 - p.y, size / 2, f, f)) { why('sight' + tag + ' f' + f); continue place }")
open(p,'w').write(s)
