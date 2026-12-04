import sys
from PIL import Image
import numpy as np
def L(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
# trial 9, film pixels of 960 by 540, read on 4x crops with a ruler: the whole word Submit with 4 px round it; the cap's orange with 30 px round it
WORD={11606:(692,196,770,221),11608:(692,196,770,221),11610:(716,196,798,221),11612:(738,194,819,218),11668:(673,300,748,338),11670:(685,297,749,331),11672:(698,290,749,317),11676:(652,311,752,345),11688:(652,311,752,345)}
CAP={11608:(630,162,835,258),11676:(560,272,878,400),11688:(560,272,878,400)}
for f in map(int,sys.argv[2:]):
    a=L(f'{sys.argv[1]}/f{f}-t2.png'); b=L(f'keep674/f{f}-base.png'); d=np.abs(a-b).max(2)
    s=f'{f}: whole picture any {int((d>0).sum())}, 3+ {int((d>=3).sum())}'
    for nm,B in (('word',WORD),('cap+30',CAP)):
        if B.get(f):
            x0,y0,x1,y1=B[f]; q=d[y0:y1+1,x0:x1+1]
            s+=f'; {nm} ({x0},{y0})-({x1},{y1}): any {int((q>0).sum())}, 3+ {int((q>=3).sum())}, most {int(q.max())}'
            if (q>=3).any():
                ys,xs=np.nonzero(q>=3); s+=f' at x {x0+xs.min()}-{x0+xs.max()} y {y0+ys.min()}-{y0+ys.max()}'
    print(s)
