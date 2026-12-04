import sys, numpy as np
sys.path.insert(0,'/tmp')
from corners import corners, proj
card={'cTL':(560,255,0),'cTR':(1376,255,0),'cBL':(560,491,0),'cBR':(1376,491,0),'goBL':(560,597,0),'goBR':(772,597,0)}
ring={'ringL':(128,420,0),'ringR':(458,420,0),'ringT':(293,255,0),'ringB':(293,585,0)}
he={'he0':(293,420,0),'heTop':(293,420,48),'heW':(233,420,0),'heS':(293,480,0)}
def fit(lean, pts, m=24):
    best=None
    for D in np.arange(12,34,0.25):
        for ax in np.arange(-5,1.01,0.1):
            for ay in np.arange(16.5,20.5,0.1):
                at=[ax,ay,0.1]; eye=[ax, ay+D*np.sin(np.radians(lean)), 0.1+D*np.cos(np.radians(lean))]
                P=[proj(eye,at,p) for p in pts.values()]
                if not all(m<=x<=960-m and m<=y<=540-m for x,y in P): continue
                if lean>20:
                    d,c=corners(eye,at)
                    if not all(0<=x<=1920 and 0<=y<=1080 for x,y in c): continue
                sc=abs((min(x for x,y in P)-m)-(960-m-max(x for x,y in P)))+abs((min(y for x,y in P)-m)-(540-m-max(y for x,y in P)))
                if best is None or sc<best[0]: best=(sc,eye,at,D,dict(zip(pts,P)))
        if best: break
    return best
for name,pts in (('card+he',{**card,**he}),('card+ring',{**card,**ring,**he})):
  for lean in (0.5,30,35,40,45):
    b=fit(lean,pts)
    if not b: print(name,lean,'none'); continue
    sc,eye,at,D,P=b
    print(name,'lean',lean,'near x %.2f'%(3062/96/D),'eye',[round(float(v),2) for v in eye],'at',[round(float(v),2) for v in at]); print('   ',P)
