import sys
from PIL import Image
import numpy as np
d=sys.argv[1]
L=lambda f,n: np.asarray(Image.open(f'{d}/f{f}-{n}.png').convert('RGB')).astype(int)
for f in sys.argv[2:]:
    df=np.abs(L(f,'t2')-L(f,'base')).max(axis=2); m=df>=8
    def box(x0,y0,x1,y1,l=8): return int((df[y0:y1+1,x0:x1+1]>=l).sum())
    ys,xs=np.nonzero(m)
    print(f'{f}: whole by 8: {int(m.sum())} top row {ys.min() if len(ys) else None} | sky by 1: {box(0,0,359,119,1)} | his by 8: {box(0,240,265,539)} by 1: {box(0,240,265,539,1)} | word by 8: {box(616,346,704,377)} by 1: {box(616,346,704,377,1)} | cap by 8: {box(560,310,775,395)} by 1: {box(560,310,775,395,1)} | wheels by 8: {box(765,410,845,450)} | spray box (ask the arena) n/a')
import os
for f in sys.argv[2:]:
    if os.path.exists(f'{d}/f{f}-twice.png'):
        df=np.abs(L(f,'t2')-L(f,'twice')).max(axis=2); print(f'{f} drawn twice the same way: px differing by 1 level or more: {int((df>=1).sum())}, by 8: {int((df>=8).sum())}')
