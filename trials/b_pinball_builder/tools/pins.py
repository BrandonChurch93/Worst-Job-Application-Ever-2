import json,sys
b=json.load(open('/home/user/workspace/wjae/src/pages/step3/film-events.json'))['events']
a=json.load(open('/tmp/ev-old.json'))['events']
def keys(ev):
    out=[]
    for e in ev:
        if e['kind'] in ('frenzy-start','frenzy-held','frenzy-end','firehouse-take','firehouse-kick','riot-blackout','flipper-save','last-shot','drain','ball-open','peel-up','tier-fall','launch','ramp-roll','spiral') or (e['kind']=='strike' and 'burst' in e.get('id','')) or (e['kind'] in('ball-launch','ball-gone') and e['second']>24):
            out.append((e['kind'],e.get('id',''),e.get('ball'),e['second']))
    return out
ka=keys(a); kb=keys(b)
print('same' if ka==kb else 'DIFFERENT')
for x,y in zip(ka,kb):
    if x!=y: print(x,'->',y)
print(len(ka),len(kb))
