import math, itertools
from proj9 import pose, proj, room
HIM=[room(150,476,0),room(150,476,30),room(245,515,0),room(245,515,14),room(212,470,10),room(205,535,0),room(195,495,10)]
PIL=[room(x,y,h) for (x,y) in ((147,410),(223,410),(223,334),(147,334)) for h in (0,8)]+[room(x,y,h) for (x,y) in ((157,400),(213,400),(213,344),(157,344)) for h in (0,120,260)]
def px(P,p):
    q=proj(P,p); return None if q is None else (960+q[0]*960, 540-q[1]*540)
def ev(ax,ay,lift,az,el,tall):
    P=pose(room(ax,ay,lift),az,el,tall,38,0.06)
    h=[px(P,p) for p in HIM]
    if any(q is None for q in h): return None
    pl=[px(P,p) for p in PIL]
    pin=[q for q in pl if q is not None and -0<q[0]<1920 and 0<q[1]<1080]
    xs=[q[0] for q in h]; ys=[q[1] for q in h]
    return dict(x0=min(xs),x1=max(xs),y0=min(ys),y1=max(ys),pin=len(pin),pmaxx=max([q[0] for q in pl if q is not None and q[1]>-200 and q[1]<1300] or [-9999]),eye=P[0])
best=[]
for az in range(-178,-128,6):
  for el in (20,24,28,32):
    for tall in (96,104,112,122):
      for ax in range(170,281,15):
        for ay in range(470,541,10):
          for lift in (20,40,60):
            r=ev(ax,ay,lift,az,el,tall)
            if not r: continue
            if r['pmaxx']>-10: continue
            if r['x0']<120 or r['x1']>1800: continue
            if not (880<=r['y1']<=980): continue
            cx=(r['x0']+r['x1'])/2
            best.append((abs(cx-960),az,el,tall,ax,ay,lift,round(r['x0']),round(r['x1']),round(r['y0']),round(r['y1']),round(r['pmaxx'])))
best.sort(); print(len(best))
seen=set()
for b in best:
    key=(b[1],b[2],b[3])
    if key in seen: continue
    seen.add(key); print(b)
    if len(seen)>25: break
