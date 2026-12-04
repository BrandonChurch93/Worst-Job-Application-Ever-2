import math
from proj9 import pose, proj, room
HIM=[room(156,480,0),room(154,478,30),room(239,510,0),room(239,510,12),room(214,478,10),room(203,526,0),room(203,526,10),room(195,495,14)]
PILs=[]
for (x0,y0,x1,y1) in ((147,410,223,410),(223,410,223,334),(147,410,147,334)):
    for t in range(0,11): PILs.append(room(x0+(x1-x0)*t/10,y0+(y1-y0)*t/10,6))
for (x,y) in ((157,400),(213,400),(213,344)):
    for h in range(0,301,10): PILs.append(room(x,y,h))
def px(P,p):
    q=proj(P,p); return None if q is None else (960+q[0]*960, 540-q[1]*540)
def ev(ax,ay,lift,az,el,tall,fov,drop=0.06):
    P=pose(room(ax,ay,lift),az,el,tall,fov,drop)
    h=[px(P,p) for p in HIM]
    if any(q is None for q in h): return None
    pl=[px(P,p) for p in PILs]
    xs=[q[0] for q in h]; ys=[q[1] for q in h]
    pmx=max([q[0] for q in pl if q and -60<q[1]<1140] or [-9999])
    return min(xs),max(xs),min(ys),max(ys),pmx,P[0]
if __name__=='__main__':
    out=[]
    for fov in (24,30,38):
      for az in range(-185,-149,5):
        for el in (20,24,28,32):
          for tall in (80,88,96,104,112,120):
            for ax in range(160,251,10):
              for ay in range(480,541,6):
                r=ev(ax,ay,18,az,el,tall,fov)
                if not r: continue
                x0,x1,y0,y1,pmx,e=r
                if pmx>-15 or x0<60 or x1>1860 or y0<200 or not (900<=y1<=1010): continue
                out.append((round(abs((x0+x1)/2-960)),fov,az,el,tall,ax,ay,round(x0),round(x1),round(y0),round(y1),round(pmx),(round(e[0]+960),round(540-e[1]),round(e[2]))))
    out.sort(); print(len(out)); seen=set()
    for o in out:
        k=(o[1],o[2],o[3])
        if k in seen: continue
        seen.add(k); print(o)
        if len(seen)>30: break
