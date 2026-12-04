#!/usr/bin/env python3
# apply10b.py TREE: on top of apply10: the embers are thrown back along his way by a length, not left where he was.
import sys
T = '/home/user/workspace/' + sys.argv[1] + '/'
def sub(s, old, new, n=1):
    assert s.count(old) == n, (s.count(old), old[:90])
    return s.replace(old, new)
p = T + 'src/table/pinfx.ts'; s = open(p).read()
s = sub(s, "shed: [1, 2, 8], shedCarry: 0.2,", "shed: [1, 2, 8], shedThrow: [1.15, 0.3],")
open(p, 'w').write(s)
p = T + 'src/table/real/lights/pinfx.ts'; s = open(p).read()
a = s.index("        // Embers thrown off behind him: RIDE.slowBody.shed[0] on every shed[1]-th film frame")
b = s.index("        for (let k = 0; k < RIDE.slowBody.shed[2]!; k++) {", a)
s = s[:a] + """        // Embers thrown off behind him: RIDE.slowBody.shed[0] on every shed[1]-th film frame, each gone in shed[2] frames. An ember lies on the way he came, RIDE.slowBody.shedThrow[0] ball radii of that way behind his middle when it is shed and shedThrow[1] radii further behind on each film frame after; it drifts a little to one side, rises and falls (RIDE.slowBody.shedGo: the most to a side, the least and the most it rises, how fast it falls), cools and dies.
""" + s[b:]
s = sub(s, "          along(path, back[k]! * (1 - RIDE.slowBody.shedCarry), WAS)\n",
"""          const gone = (RIDE.slowBody.shedThrow[0]! + RIDE.slowBody.shedThrow[1]! * (k + lead)) * BALL / 2
          let at = 1
          while (at < TRACK.points - 2 && far[at]! < gone) at++
          const run = far[at]! - far[at - 1]!
          along(path, (run > 0 ? at - Math.min(1, Math.max(0, (far[at]! - gone) / run)) : at) / TRACK.hz, WAS)
""")
open(p, 'w').write(s)
print('applied 10b to', sys.argv[1])
