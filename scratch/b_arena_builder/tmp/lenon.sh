#!/bin/sh
# Turn the film's four lengths on in a tree of 7b4c3150 or later (the wiring helper, 4:30 AM MT): fightLong, verifyRest, powerUp, vacuumCut.
cd "$1" && python3 - <<'PY'
import json
p='src/film-order.json'; d=json.load(open(p))
for k in ('fightLong','verifyRest','powerUp','vacuumCut'):
    assert k in d and 'on' in d[k], k
    d[k]['on']=True
for k in ('beatBorders','pinballSlow','seamArrow','roundOne'):
    if k in d and isinstance(d[k],dict) and 'on' in d[k]: assert d[k]['on'] is False, k
json.dump(d,open(p,'w'),indent=2); open(p,'a').write('\n')
print('lengths ON', {k:d[k]['on'] for k in d if isinstance(d[k],dict) and 'on' in d[k]})
PY
