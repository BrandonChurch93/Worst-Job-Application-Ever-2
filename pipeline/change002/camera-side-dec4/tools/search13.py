import math, random, sys
from search11 import ev, HIM, PILs, px
from search12 import mix, gapr
random.seed(11)
best=[]
fov=float(sys.argv[1])
for n in range(150000):
    S=(random.uniform(150,200),random.uniform(470,520),random.uniform(-172,-150),random.uniform(24,38),random.uniform(95,145))
    E=(random.uniform(160,200),random.uniform(490,525),random.uniform(-182,-170),random.uniform(20,30),random.uniform(66,92))
    ok=True; sc=0; rec=[]
    for k in (0,0.25,0.503,0.75,1):
        m=mix(S,E,k); r=ev(m[0],m[1],18,m[2],m[3],m[4],fov)
        if not r: ok=False; break
        x0,x1,y0,y1,pmx,e=r
        if x0<60 or x1>1860 or y0<150 or y1>1020 or y1<900 or e[0]+960<-15: ok=False; break
        if k>=0.5 and pmx>-10: ok=False; break
        if k==0 and pmx<120: ok=False; break
        if k<0.5 and pmx>0 and gapr(m,fov)<230: ok=False; break
        sc+=abs((x0+x1)/2-960); rec.append((round(x0),round(x1),round(y0),round(y1),round(pmx),round(e[0]+960)))
    if ok: best.append((round(sc),fov,tuple(round(v,1) for v in S),tuple(round(v,1) for v in E),rec))
best.sort(); print(len(best))
for b in best[:6]: print(b)
