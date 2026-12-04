import csv, json, numpy as np, collections, sys
rows=[r for r in csv.DictReader(l for l in open('pin/pinball-hit-events-cb4be3a6.csv') if not l.startswith('#'))]
def kindOf(r):
    k=r['kind']
    if k=='ball': return 'clear' if r['ball']=='clear' else 'steel'
    return {'sling':'post','rubber':'post'}.get(k,k)
ev=[dict(t=int(r['film_frame'])+float(r['ms_in_frame'])/16.667,k=kindOf(r),k0=r['kind'],v=float(r['speed']),row=int(r['row']),ball=r['ball'],thing=r['thing'],step=int(r['step'])) for r in rows]
def run(gapSame, win, cap):
    why={}; seen={}; e1=[]
    for e in ev:
        key=(e['step'],e['ball'])
        if key in seen:
            o=seen[key]
            if e['v']>o['v']: e1.remove(o); e1.append(e); seen[key]=e; why[o['row']]='corner pair: the other thing met on the same step sounds'
            else: why[e['row']]='corner pair: the other thing met on the same step sounds'
        else: seen[key]=e; e1.append(e)
    e2=[]
    for e in sorted(e1,key=lambda e:-e['v']):
        if any(o['k']==e['k'] and abs(o['t']-e['t'])<gapSame for o in e2): why[e['row']]='a faster hit of the same kind inside %g frames sounds'%gapSame
        else: e2.append(e)
    e3=[]
    for e in sorted(e2,key=lambda e:-e['v']):
        if sum(1 for o in e3 if abs(o['t']-e['t'])<win)>=cap: why[e['row']]='ceiling: %d faster hits inside %g frames sound'%(cap,win)
        else: e3.append(e)
    return e3, why
if __name__=='__main__':
    for g,w,c in ((0,0,999),(2,6,4),(2,6,3),(3,6,3),(3,6,2)):
        e3,why=run(g,w,c); t=sorted(e['t'] for e in e3)
        cov=sum(1 for e in ev if any(abs(o['t']-e['t'])<=1 and o['k']==e['k'] for o in e3)); cova=sum(1 for e in ev if any(abs(o['t']-e['t'])<=1 for o in e3))
        d6=max(sum(1 for x in t if f<=x<f+6) for f in t); d30=max(sum(1 for x in t if f<=x<f+30) for f in t)
        print('same kind %g fr, at most %d in %g fr: %d sound, %d silent (%s) | contacts with a sound of their kind within 1 frame %d of 261, with any touch sound %d | most starts in 0.1 s %d, in 0.5 s %d | per kind %s'%(g,c,w,len(e3),len(why),dict(collections.Counter(x.split(':')[0].split(' inside')[0] for x in why.values())),cov,cova,d6,d30,dict(collections.Counter(e['k'] for e in e3))))
