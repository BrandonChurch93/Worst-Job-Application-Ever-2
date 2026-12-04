import sys
from PIL import Image
import numpy as np
def L(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
# word boxes by eye on real-size crops (film px): the white letters of Submit, with 3 px round them
WORD={11606:(654,187,731,206),11608:(684,192,756,212),11610:(700,196,790,222)}
CAP={11606:(651,184,736,228),11608:(646,183,761,221),11610:(661,184,811,231)}
for f in map(int,sys.argv[2:]):
    import os
    t=f'{sys.argv[1]}/f{f}-t2.png'; b=f'keep674/f{f}-base.png'
    if not os.path.exists(b): b=f'{sys.argv[1]}/f{f}-base.png'
    if not (os.path.exists(t) and os.path.exists(b)): print(f,'missing'); continue
    a=L(t); bb=L(b); d=np.abs(a-bb).max(axis=2); ys,xs=np.nonzero(d>0)
    s=f'{f}: differ any level {len(xs)}, 24+ {(d>=24).sum()}'
    if len(xs): s+=f', box x {xs.min()}-{xs.max()} y {ys.min()}-{ys.max()}'
    for nm,B in (('word',WORD),('cap',CAP)):
        if f in B:
            x0,y0,x1,y1=B[f]; s+=f'; in {nm} box {B[f]}: {(d[y0:y1+1,x0:x1+1]>0).sum()} px'
            if len(xs):
                dx=np.maximum(0,np.maximum(x0-xs,xs-x1)); dy=np.maximum(0,np.maximum(y0-ys,ys-y1)); s+=f', nearest {np.hypot(dx,dy).min():.1f}'
    print(s)
