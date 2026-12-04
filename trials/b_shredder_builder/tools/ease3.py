import math, itertools, numpy as np, him, ease
R=ease.R
WORDS={'drag':((345,609),490.8,511.0,0),'browse':((468,595),557.2,574.5,26)}
FR=range(2440,2491)
def cams(T,Wd,soft): return {f:him.cam(ease.camAt(f,T,Wd,soft)) for f in range(2420,2491)}
def cut(C,w,pad=0):
    (x0,x1),yt,yb,z=WORDS[w]; fr=[]
    for f in FR:
        c=C[f]
        t=min(him.proj(c,x,yt,z)[1] for x in (x0,x1))-pad
        b=max(him.proj(c,x,yb,z)[1] for x in (x0,x1))+pad
        if t<0 and b>0: fr.append(f)
    return fr
def him_ok(C):
    worst=1e9; side=1e9
    for f in range(2420,2491):
        pts=him.outline(R[f],C[f])
        worst=min(worst,min(p[1] for p in pts)); side=min(side,min(min(p[0],1920-p[0]) for p in pts),min(1080-p[1] for p in pts))
    return worst,side
def rough(T,Wd,soft):
    ys=[]; ds=[]
    for f in range(2420,2491):
        c=ease.camAt(f,T,Wd,soft); ys.append(c['target'][1]); ds.append(math.dist(c['eye'],c['target']))
    a=np.abs(np.diff(ys,2)).max(); b=np.abs(np.diff(ds,2)).max()
    return a,b
if __name__=='__main__':
    T0=[2436,64,0.85]; W0=[2446,0.65,1.2]
    C=cams(T0,W0,1.5)
    print('now',cut(C,'drag'),cut(C,'browse'),cut(C,'drag',3),cut(C,'browse',3),him_ok(C),rough(T0,W0,1.5))
    best=[]
    for at in (2430,2436,2442,2448):
      for amt in (40,64,80,100,120,140):
        for bend in (0.7,0.85,1.0,1.2,1.5,1.9):
          for wat in (2446,):
            for wamt in (0.4,0.65,0.9):
              for wb in (1.2,):
                for soft in (1.0,1.5,2.0):
                    T=[at,amt,bend]; Wd=[wat,wamt,wb]
                    C=cams(T,Wd,soft)
                    d=cut(C,'drag',3); b=cut(C,'browse',3)
                    if len(d)>4 or len(b)>4: continue
                    top,side=him_ok(C)
                    if top<60 or side<40: continue
                    r=rough(T,Wd,soft)
                    best.append((r[0]+r[1]*0.3,T,Wd,soft,len(d),len(b),round(top),round(side),[round(x,2) for x in r]))
    best.sort(key=lambda x:x[0])
    for b in best[:15]: print(b)
    print(len(best))
