import numpy as np
from PIL import Image
K='K/'
def L(t,f): return np.asarray(Image.open(f'{K}{t}-f{f}.png').convert('RGB')).astype(int)
yy,xx=np.mgrid[0:540,0:960]
for f in (9562,9563,9569):
    a=L('ynZ',f); n=L('ykN',f); z0=L('ynZ0',f)
    w=(a.min(2)>=235)&(xx>=700)&(yy<225)
    rows=np.where(w.any(1))[0]; r=rows.max()
    core=w&(yy>=192)
    ys,xs=np.where(core)
    if len(xs)==0: print(f,'no core'); continue
    cx=int(round(xs.mean())); cy=int(round(ys.mean()))
    print(f,'lowest white row',r,'core white px',len(xs),'x',xs.min(),'..',xs.max(),'y',ys.min(),'..',ys.max(),'centre',cx,cy)
    dist=np.hypot(xx-cx,yy-cy)
    d=a-n; lum=d.mean(2)
    for lev in (8,20,40):
        m=(lum>=lev)&(dist<150)&(yy>=cy-25)&(yy<=cy+40)
        x=np.where(m.any(0))[0]; y=np.where(m.any(1))[0]
        if len(x): print(f'   after minus head at +{lev} round the foot: x {x.min()}..{x.max()} ({x.max()-x.min()+1} wide) y {y.min()}..{y.max()} px {int(m.sum())}')
    for nm,ref in (('head',n),('edge-off',z0)):
        dd=np.abs(a-ref).mean(2)
        m=(dist>60)&(yy>=215)
        print(f'   farther than 60 px from the foot, rows 215 down, after vs {nm}: mean {dd[m].mean():.2f} share over 3 levels {(dd[m]>3).mean():.4f} over 8 {(dd[m]>8).mean():.4f}')
        m=(dist>60)&(yy>=400)&(xx>=150)&(xx<700)
        print(f'   floor middle x 150..700 y 400..540 after vs {nm}: mean {dd[m].mean():.2f} share over 3 {(dd[m]>3).mean():.4f} over 8 {(dd[m]>8).mean():.4f}')
    # ring 20..60 from foot on the ground rows
    for r0,r1 in ((0,15),(15,30),(30,45),(45,60),(60,90)):
        m=(dist>=r0)&(dist<r1)&(yy>=cy-6)&(yy<=cy+20)
        print(f'   ground ring {r0}..{r1} px: after minus head mean {lum[m].mean():.1f}')
