import sys, itertools, collections, numpy as np; sys.path.insert(0,'/tmp')
import coil6 as k6
H0=float(sys.argv[1]) if len(sys.argv)>1 else 2.75
p0=[-90,4.6,H0,0,0,1.6]
fr=sorted(set(list(range(6564,6637,3))+[6628,6636]))
res=[]
for A,R,H,tx,ty,tz in itertools.product([-222,-228,-234,-240],[3.4,3.7,4.0,4.3],[0.7,0.95,1.2],[0.2,0.5,0.8,1.1],[-0.6,-0.3,0,0.3],[-1.25,-1.05]):
    p1=[A,R,H,tx,ty,tz]
    o=k6.run(p0,p1,0.5,frames=fr); L=o[-1]
    if not (785<=L['x']<=845 and 215<=L['y']<=335): continue
    if any(not(180<=q['y']<=360) or q['x']-q['s']/2<0 or q['x']+q['s']/2>960 for q in o): continue
    if min(q['s'] for q in o)<115 or max(q['s'] for q in o)>236: continue
    if any(np.hypot(q['eye'][0]-5.2,q['eye'][1]-5.43)<2.3 for q in o): continue
    if any(3.95<q['eye'][0]<7.05 and 2.0<q['eye'][1]<4.1 and q['eye'][2]<0.1 for q in o): continue
    def bin_(q):
        if not q['beacon']: return False
        x,y,r=q['beacon']; return -r-8<x<960+r+8 and -r-8<y<540+r+8
    if any(q['f']>=6619 and bin_(q) for q in o): continue
    pol=[q['police'] for q in o if q['police'] is not None]
    if pol[-1]>0.22: continue
    q28=[q for q in o if q['f']==6628][0]
    res.append((round(pol[-1],2),p1,[round(v,2) for v in pol],(round(L['x']),round(L['y']),round(L['s'])),(round(q28['x']),round(q28['y']),round(q28['s'])),(round(min(q['x'] for q in o)),round(max(q['x'] for q in o))),(round(min(q['s'] for q in o)),round(max(q['s'] for q in o))),[round(float(v),2) for v in L['eye']]))
res.sort(key=lambda r:(abs(r[1][0]+222),r[0]))
print(len(res))
for r in res[:30]: print(r)
