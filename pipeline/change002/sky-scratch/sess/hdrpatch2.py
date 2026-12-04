import sys
p=sys.argv[1]+'/src/pages/step4/index.ts'; s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a[:60]
    s=s.replace(a,b)
rep("import { filmFrameNow, filmFrameOf } from '../../boss/film/cues'\n","import { CUE, filmFrameNow, filmFrameOf } from '../../boss/film/cues'\n")
rep("const ofHeader = (id: string): boolean =>","// In the film the page's header (title, rule, step row) leaves the picture as a move up the page between these frames, this far (page px), and is left out from then until the press.\nconst CHROME_OUT = { from: CUE.ARRIVAL + 56, to: CUE.FORMED - 6, far: 2200 } as const\nconst ofHeader = (id: string): boolean =>")
rep("        const far = gone() * SCREEN_H\n","        const far = gone() * SCREEN_H\n        const f = filmFrameNow()\n        const u = f !== null && s.mode === 'film' && !s.inSocket ? Math.min(1, Math.max(0, (f - CHROME_OUT.from) / (CHROME_OUT.to - CHROME_OUT.from))) : 0\n        const lift = u * u * (3 - 2 * u)\n")
rep("          } else if (!kept.has(shape.id) && !shape.id.startsWith('submit') && !ofHeader(shape.id)) {\n",
"          } else if (lift > 0 && ofHeader(shape.id)) {\n            if (lift >= 1) out.splice(i, 1)\n            else {\n              shape.y -= lift * CHROME_OUT.far\n              shape.moved = true\n            }\n          } else if (!kept.has(shape.id) && !shape.id.startsWith('submit') && !ofHeader(shape.id)) {\n")
open(p,'w').write(s)
