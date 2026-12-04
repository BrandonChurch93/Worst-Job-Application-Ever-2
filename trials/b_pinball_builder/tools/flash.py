import sys
from PIL import Image
import numpy as np
# usage: flash.py base.png now.png x y ; pixels over 235 in luma now and not in base within 160 px of the strike point
b,n,x,y=sys.argv[1:5]; x=float(x); y=float(y)
def L(f):
    a=np.asarray(Image.open(f).convert('RGB')).astype(float); return 0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
lb,ln=L(b),L(n)
yy,xx=np.mgrid[0:ln.shape[0],0:ln.shape[1]]; r=np.hypot(xx-x,yy-y)
m=(ln>235)&(lb<=235)&(r<=160)
if m.sum()==0: print('added over 235 within 160 px of the strike: 0 px'); sys.exit()
cx,cy=xx[m].mean(),yy[m].mean(); rc=np.hypot(xx-cx,yy-cy)
print('added over 235 within 160 px of the strike: %d px; beyond 30 px of the strike point: %d; flash middle (%.0f, %.0f), %.0f px from the strike point; beyond 30 px of the flash middle: %d; box %d by %d px'%(m.sum(),(m&(r>30)).sum(),cx,cy,np.hypot(cx-x,cy-y),(m&(rc>30)).sum(),xx[m].max()-xx[m].min()+1,yy[m].max()-yy[m].min()+1))
