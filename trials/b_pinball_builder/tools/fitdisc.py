import sys
from PIL import Image
import numpy as np
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float).mean(axis=2)
b=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float).mean(axis=2)
ys,xs=np.nonzero(a-b>25)
A=np.c_[2*xs,2*ys,np.ones(len(xs))]; y=xs**2+ys**2
c=np.linalg.lstsq(A,y,rcond=None)[0]; cx,cy=c[0],c[1]; r=np.sqrt(c[2]+cx*cx+cy*cy)
d=np.hypot(xs-cx,ys-cy)
print('px',len(xs),'centre %.1f %.1f line radius %.1f, spread of radius %.1f'%(cx,cy,r,d.std()))
