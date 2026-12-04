#!/usr/bin/env python3
# apply10e.py TREE: on top of 10d: the light stronger at the rim and on the arrow's near flank and shorter across the glass; the embers slower, nearer the fire's point, larger and brighter.
import sys
T = '/home/user/workspace/' + sys.argv[1] + '/'
def sub(s, old, new, n=1):
    assert s.count(old) == n, (s.count(old), old[:90])
    return s.replace(old, new)
p = T + 'src/table/pinfx.ts'; s = open(p).read()
s = sub(s, "lit: [0.9, 0.36, 0.34, 0.62, 0.5, 1]", "lit: [1.25, 0.3, 0.62, 0.44, 0.35, 1]")
s = sub(s, "shedBig: 3.2,", "shedBig: 5,")
s = sub(s, "shedBorn: [1, 8], shedAt: [0.55, 0.85, 0.35], shedSeen: [1, 2.2],", "shedBorn: [2, 9], shedAt: [0.75, 1, 0.45], shedSeen: [0.3, 1.2],")
s = sub(s, "shed: [1, 1, 6],", "shed: [1, 1, 5],")
s = sub(s, "shedGo: [0.05, 0.14, 0.26, 0.012]", "shedGo: [0.04, 0.06, 0.13, 0.01]")
s = sub(s, "shedHeart: [0.62, 0.9, 0.5, 0.9]", "shedHeart: [0.5, 0.85, 0.6, 0.95]")
open(p, 'w').write(s)
p = T + 'src/table/real/lights/pinfx.ts'; s = open(p).read()
s = sub(s, "    hot = mix(hot, vec3(1.5, 0.5, 0.06), step(9.5, seed) * uRide", "    hot = mix(hot, vec3(1.8, 0.7, 0.1), step(9.5, seed) * uRide")
s = sub(s, "      a = inB * max(${RIDE.slowBody.lit[0]!.toFixed(2)} * cres, ${RIDE.slowBody.lit[2]!.toFixed(2)} * warm);", "      a = min(0.92, inB * max(${RIDE.slowBody.lit[0]!.toFixed(2)} * cres, ${RIDE.slowBody.lit[2]!.toFixed(2)} * warm));")
s = sub(s, "level * ride * bodyK * (1 - 0.5 * a01), 0, RIDE.slowBody.shedGo[1]!", "level * ride * bodyK * (1 - 0.3 * a01), 0, RIDE.slowBody.shedGo[1]!")
open(p, 'w').write(s)
print('applied 10e to', sys.argv[1])
