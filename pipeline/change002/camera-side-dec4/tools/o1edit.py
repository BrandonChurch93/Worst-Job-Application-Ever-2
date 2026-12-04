import sys
p = '/home/user/workspace/wja/src/pages/step4/index.ts'
s = open(p).read()
a = "import { keepLens } from '../../boss/film/screen'"
b = "        if (v.time >= GROUND.barLands && barLeft() <= 0) {"
assert s.count(a) == 1 and s.count(b) == 1, (s.count(a), s.count(b))
s = s.replace(a, "import { keepLens, SCREEN } from '../../boss/film/screen'").replace(b, "        if (v.time >= GROUND.barLands && barLeft() <= 0 && (SCREEN.bar || filmFrameNow() === null)) {")
open(p, 'w').write(s)
