import json
b=json.load(open('/tmp/p1/src/scenes/pinball/take.json'))
o=[]
for e in b['names']:
    if e['name'] in ('wallTop','try3Land','click1','bank.1','signHit','kickBack','steelHit','click2','click3','hqStrike'): o.append('%s %d (%.3f)'%(e['name'], e['n'], e['t']*60))
print('length', b['length'], ' | '.join(o))
