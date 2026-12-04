#!/usr/bin/env python3
# apply10c.py TREE: on top of 10b: the embers are fire orange with a dark edge, so they are found on a pale ground; the light a little stronger.
import sys
T = '/home/user/workspace/' + sys.argv[1] + '/'
def sub(s, old, new, n=1):
    assert s.count(old) == n, (s.count(old), old[:90])
    return s.replace(old, new)
p = T + 'src/table/pinfx.ts'; s = open(p).read()
s = sub(s, "lit: [0.85, 0.33, 0.22, 0.6, 0.3, 1]", "lit: [0.9, 0.36, 0.34, 0.62, 0.5, 1]")
s = sub(s, "shedBig: 6,", "shedBig: 5, shedEdge: [0.12, 0.45],")
s = sub(s, "shedHeart: [0.4, 0.75, 0.6, 0.95]", "shedHeart: [0.62, 0.9, 0.5, 0.9]")
open(p, 'w').write(s)
p = T + 'src/table/real/lights/pinfx.ts'; s = open(p).read()
s = sub(s, "    hot = mix(hot, vec3(1.6, 0.66, 0.12), step(9.5, seed) * uRide", "    hot = mix(hot, vec3(1.5, 0.5, 0.06), step(9.5, seed) * uRide")
s = sub(s, "    rgb = hot * core * fade;\n    a = smoothstep(0.35, 0.8, d) * fade;\n",
"""    rgb = hot * core * fade;
    // An ember shed from the slow run's body is solid further out than it is bright (RIDE.slowBody.shedEdge), so it has a dark red edge and is found on a pale ground.
    float shedK = step(9.5, seed) * uRide * (1.0 - uStand);
    a = smoothstep(mix(0.35, ${RIDE.slowBody.shedEdge[0]!.toFixed(2)}, shedK), mix(0.8, ${RIDE.slowBody.shedEdge[1]!.toFixed(2)}, shedK), d) * fade;
""")
s = sub(s, "mix(0.3, 1.0, smoothstep(0.45, 0.95, rr)) * (0.85 + 0.3 * n);", "mix(0.5, 1.0, smoothstep(0.45, 0.95, rr)) * (0.85 + 0.3 * n);")
open(p, 'w').write(s)
print('applied 10c to', sys.argv[1])
