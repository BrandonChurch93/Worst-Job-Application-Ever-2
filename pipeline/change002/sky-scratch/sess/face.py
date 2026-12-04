import sys
from PIL import Image
import numpy as np
def im(t,f): return np.asarray(Image.open('/tmp/sess/K/%s-f%d.png'%(t,f)).convert('RGB')).astype(int)
for f in (7690,7700,7740):
    m=im('saxm',f); r,g,b=m[...,0],m[...,1],m[...,2]
    mask=(r>110)&(g>40)&(g<100)&(b<50)&(r-b>90)
    ys,xs=np.nonzero(mask); 
    print(f,'mask px',int(mask.sum()),'box',xs.min(),ys.min(),xs.max(),ys.max())
    for t in ('saA','saxm','saxe'):
        a=im(t,f)[mask]; print('  ',t,'median',tuple(int(v) for v in np.median(a,axis=0)))
