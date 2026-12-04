import sys; sys.path.insert(0,'/tmp/k1')
import lensm as L, numpy as np, itertools, math
EYE=(-180,-5,178); BOSS=(-74.2,-5.1,0)
def spots(feet,half,high,ft=1.7):
    return [(feet[0]+x*half*(ft if z<0.1 else 1), feet[1]+y*half*(ft if z<0.1 else 1), feet[2]+z*high) for x in (-1,0,1) for y in (-1,0,1) for z in (0.03,0.36,0.7,1)]
def crosses(e,to,lo,hi):
    t0,t1=0,1
    for i in range(3):
        d=to[i]-e[i]
        if abs(d)<1e-9:
            if e[i]<lo[i] or e[i]>hi[i]: return False
            continue
        a=(lo[i]-e[i])/d; c=(hi[i]-e[i])/d; t0=max(t0,min(a,c)); t1=min(t1,max(a,c))
        if t0>t1: return False
    return True
BL=[((px-28,py-28,0),(px+28,py+28,210)) for px,py in L.PIL]
def blocks(ps, feet):
    eye=ps[0]; sp=spots(feet,36,150)+spots(BOSS,70,130); out=[]
    for i,(lo,hi) in enumerate(BL):
        near=math.sqrt(sum(max(0,lo[k]-eye[k],eye[k]-hi[k])**2 for k in range(3)))
        pts=[L.seen(ps,(x,y,z)) for x in (lo[0],hi[0]) for y in (lo[1],hi[1]) for z in (0,70,140,210)]
        vis=[p for p in pts if p is not None]
        if not vis: continue
        if len(vis)<len(pts): x0,x1,y0,y1=0,960,0,540
        else:
            x0=max(0,min(p[0] for p in vis)); x1=min(960,max(p[0] for p in vis)); y0=max(0,min(p[1] for p in vis)); y1=min(540,max(p[1] for p in vis))
        if x1<=x0 or y1<=y0: continue
        if near<95 or any(crosses(eye,s,lo,hi) for s in sp): continue
        out.append((i,round(x0),round(x1),round((x1-x0)*(y1-y0)/(960*540),3),round(min(p[2] for p in vis))))
    return out
def feet_of(r):
    h=r['him']; return (h[0],h[1],max(0,h[2]-50))
def ev(tgt, az, el, tall, fov=46, frames=None, verbose=False):
    rows=[]
    for o in frames:
        r=L.ROWS[o]; him=np.array(r['him']); ps=L.pose(tgt(him,o),az,el,tall,fov)
        hs=L.seen(ps,him); es=L.seen(ps,EYE)
        if hs is None or es is None: return None
        top=L.seen(ps,him+[0,0,50]); bot=L.seen(ps,him-[0,0,50])
        if top is None or bot is None: return None
        b=blocks(ps,feet_of(r))
        rows.append(dict(o=o,hx=round(hs[0]),hy=round(hs[1]),hlen=round(bot[1]-top[1]),ex=round(es[0]),ey=round(es[1]),hd=round(hs[2]),pil=b))
    return rows
def ok(rows, emarg=40, hmarg=70, cov=0.10, front=60):
    for r in rows:
        if not(emarg<r['ex']<960-emarg and emarg<r['ey']<540-emarg): return False
        if not(hmarg+20<r['hx']<960-hmarg-20 and r['hy']-r['hlen']/2>hmarg-30 and r['hy']+r['hlen']/2<540-hmarg+30): return False
        for (i,x0,x1,a,dp) in r['pil']:
            if dp<r['hd'] and (a>cov or (x1-x0)>front): return False
            if x0-60<r['hx']<x1+60 and dp<r['hd']: return False
    return True
