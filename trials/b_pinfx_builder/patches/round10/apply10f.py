#!/usr/bin/env python3
# apply10f.py TREE: on top of 10e: the arrow's warm light has its own fall (from lit[6] to lit[3] of the way across), so his near flank is warm and his far flank is clear, and the glass's crescent stays short.
import sys
T = '/home/user/workspace/' + sys.argv[1] + '/'
def sub(s, old, new, n=1):
    assert s.count(old) == n, (s.count(old), old[:90])
    return s.replace(old, new)
p = T + 'src/table/pinfx.ts'; s = open(p).read()
s = sub(s, "lit: [1.25, 0.3, 0.62, 0.44, 0.35, 1]", "lit: [1.25, 0.3, 0.5, 0.6, 0.35, 1, 0.25]")
open(p, 'w').write(s)
p = T + 'src/table/real/lights/pinfx.ts'; s = open(p).read()
s = sub(s, "    float warm = 1.0 - smoothstep(0.08, ${RIDE.slowBody.lit[3]!.toFixed(2)}, deep);", "    float warm = 1.0 - smoothstep(${RIDE.slowBody.lit[6]!.toFixed(2)}, ${RIDE.slowBody.lit[3]!.toFixed(2)}, deep);")
open(p, 'w').write(s)
print('applied 10f to', sys.argv[1])
