import math, random
from search11 import ev, HIM, PILs, px
from proj9 import pose, room
random.seed(7)
def mix(S,E,k):
    m=[S[i]+(E[i]-S[i])*k for i in range(5)]; m[4]=math.exp(math.log(S[4])+(math.log(E[4])-math.log(S[4]))*k); return m
def gapr(m,fov):
    P=pose(room(m[0],m[1],18),m[2],m[3],m[4],fov,0.06)
    h=[px(P,p) for p in HIM]; pl=[q for q in (px(P,p) for p in PILs) if q and -200<q[0]<2100 and -200<q[1]<1300]
    if not pl: return 9999
    return min(math.hypot(a[0]-b[0],a[1]-b[1]) for a in h for b in pl)
best=[]
for fov in (30,38):
  for n in range(60000):
    S=(random.uniform(150,200),random.uniform(470,520),random.uniform(-170,-148),random.uniform(26,38),random.uniform(100,145))
    E=(random.uniform(160,200),random.uniform(490,525),random.uniform(-186,-168),random.uniform(18,32),random.uniform(64,92))
    ok=True; sc=0; rec=[]
    for k in (0,0.25,0.503,0.75,1):
        m=mix(S,E,k); r=ev(m[0],m[1],18,m[2],m[3],m[4],fov)
        if not r: ok=False; break
        x0,x1,y0,y1,pmx,e=r
        if x0<60 or x1>1860 or y0<150 or y1>1020 or y1<900 or e[0]+960<-20: ok=False; break
        if k>=0.5 and pmx>-10: ok=False; break
        if k<0.5 and pmx>0 and gapr(m,fov)<230: ok=False; break
        sc+=abs((x0+x1)/2-960); rec.append((round(x0),round(x1),round(y0),round(y1),round(pmx)))
    if ok: best.append((round(sc),fov,tuple(round(v,1) for v in S),tuple(round(v,1) for v in E),rec))
best.sort(); print(len(best))
for b in best[:8]: print(b)
