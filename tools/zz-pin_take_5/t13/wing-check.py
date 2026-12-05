# Scratch check, in no pass: reads a laid take and says where the door's four wings stand on the door's catches and on the gold blow,
# so that one wing can be followed from catch to catch (ruling T131 io). Use: python3 -I wing-check.py <take file> <plan file>
import json, math, sys
d = json.load(open(sys.argv[1])); P = json.load(open(sys.argv[2]))
wingAt = P['doorWingAt']['v'] if isinstance(P['doorWingAt'], dict) else P['doorWingAt']
tr = d['tracks']['door']
def door(t):
    c = tr[0]
    for x in tr:
        if x['t'] <= t + 1e-12: c = x
    u = t - c['t']; a = c['a'] + [0, 0, 0, 0]
    return a[0] + a[1] * u + a[2] * u * u + a[3] * u * u * u
names = {x['name']: x for x in d['names']}
for n in sys.argv[3:]:
    x = names[n]; a = math.degrees(door(x['t'])) + wingAt
    print(n, 'film frame', x['n'], 'true frame', round(x['t'] * 60, 3), 'door turned degrees', round(a, 2), 'wings at', [round((a + 90 * j) % 360, 2) for j in range(4)])
