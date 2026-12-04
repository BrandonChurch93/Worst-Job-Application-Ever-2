import sys, itertools, collections, numpy as np; sys.path.insert(0,'/tmp')
import coil6 as k6
H0=float(sys.argv[1]) if len(sys.argv)>1 else 2.75
p0=[-90,4.6,H0,0,0,1.6]
fr=list(range(6564,6637,3))+[6628,6636]; fr=sorted(set(fr))
cnt=collections.Counter(); res=[]
for A,R,H,tx,ty,tz in itertools.product([-210,-220,-230,-240,-250],[3.2,3.9,4.6],[0.5,0.85,1.2],[-1.5,-1.0,-0.5,0,0.5,1.0,1.5],[-1.5,-1.0,-0.5,0,0.5,1.0,1.5],[-1.25]):
    p1=[A,R,H,tx,ty,tz]
    o=k6.run(p0,p1,0.5,frames=fr); L=o[-1]; why=[]
    if not (780<=L['x']<=860): why.append('x6636')
    if not (200<=L['y']<=340): why.append('y6636')
    if any(not(180<=q['y']<=360) for q in o): why.append('y')
    if any(q['x']-q['s']/2<0 or q['x']+q['s']/2>960 for q in o): why.append('edge')
    if min(q['s'] for q in o)<115 or max(q['s'] for q in o)>240: why.append('size')
    if any(np.hypot(q['eye'][0]-5.2,q['eye'][1]-5.43)<2.3 for q in o): why.append('near garage')
    if any(3.95<q['eye'][0]<7.05 and 2.0<q['eye'][1]<4.1 and q['eye'][2]<0.1 for q in o): why.append('in police')
    def bin_(q):
        if not q['beacon']: return False
        x,y,r=q['beacon']; return -r<x<960+r and -r<y<540+r
    if any(q['f']>=6620 and bin_(q) for q in o): why.append('beacon')
    pol=[q['police'] for q in o if q['police'] is not None]
    if pol[-1]>0.25: why.append('roof')
    for w in why: cnt[w]+=1
    cnt['all']+=1
    res.append((len(why),why,p1,round(pol[-1],2),(round(L['x']),round(L['y']),round(L['s'])),[round(float(v),2) for v in L['eye']]))
print(cnt)
res=[r for r in res if 'x6636' not in r[1]]; print(len(res)); res.sort(key=lambda r:(r[0],r[3]))
for r in res[:25]: print(r)
