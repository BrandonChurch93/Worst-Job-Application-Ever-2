import sys, itertools, numpy as np; sys.path.insert(0,'/tmp')
import coil6 as k6, coil as c, coil3 as c3
H0=float(sys.argv[1]) if len(sys.argv)>1 else 2.75
p0=[-90,4.6,H0,0,0,1.6]
fr=list(range(6564,6637,2))+[6636]
res=[]
for A,R,H,tx,ty,tz in itertools.product([-215,-225,-235,-245],[3.2,3.8,4.4],[0.6,0.9,1.2],[-0.6,-0.2,0.2,0.6,1.0],[-0.8,-0.4,0,0.4,0.8],[-1.25]):
    p1=[A,R,H,tx,ty,tz]
    o=k6.run(p0,p1,0.5,frames=fr)
    L=o[-1]
    if not (780<=L['x']<=850 and 200<=L['y']<=340): continue
    if any(not(185<=q['y']<=355) or q['x']-q['s']/2<0 or q['x']+q['s']/2>960 for q in o): continue
    if min(q['s'] for q in o)<115 or max(q['s'] for q in o)>240: continue
    bad=False
    for q in o:
        e=q['eye']
        if np.hypot(e[0]-5.2,e[1]-5.43)<2.3: bad=True
        if 3.95<e[0]<7.05 and 2.0<e[1]<4.1 and e[2]<0.1: bad=True
        if e[0]>9.9: bad=True
        if q['f']>=6620 and q['beacon']:
            x,y,r=q['beacon']
            if -r<x<960+r and -r<y<540+r: bad=True
    if bad: continue
    pol=[q['police'] for q in o if q['police'] is not None]
    res.append((pol[-1],p1,[round(v,2) for v in pol],(round(L['x']),round(L['y']),round(L['s'])),(round(min(q['x'] for q in o)),round(max(q['x'] for q in o))),(round(min(q['s'] for q in o)),round(max(q['s'] for q in o))),[round(float(v),2) for v in L['eye']]))
res.sort(key=lambda r:r[0])
print(len(res))
for r in res[:25]: print(r)
