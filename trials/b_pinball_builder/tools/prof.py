import sys
from PIL import Image
import numpy as np
cx,cy,r=map(float,sys.argv[1:4])
octs=(('up left',-157.5,-112.5),('up',-112.5,-67.5),('low left',112.5,157.5),('right',-22.5,22.5))
for p in sys.argv[4:]:
    A=np.asarray(Image.open(p).convert('RGB')).astype(float)
    h,w=A.shape[:2]; yy,xx=np.mgrid[0:h,0:w]; d=np.hypot(xx-cx,yy-cy)/r; ang=np.degrees(np.arctan2(yy-cy,xx-cx))
    L=A.mean(axis=2); S=A.max(axis=2)-A.min(axis=2)
    print(p)
    edges=np.arange(0.88,1.08,0.015)
    print('   rho      '+' '.join('%5.3f'%e for e in edges[:-1]))
    for name,a0,a1 in octs:
        row=[]
        for lo,hi in zip(edges[:-1],edges[1:]):
            m=(d>=lo)&(d<hi)&(ang>=a0)&(ang<a1); row.append('%5.0f'%L[m].mean())
        print('   %-9s'%name+' '.join(row))
