import sys
from PIL import Image
import numpy as np
D='f674t'
def L(f,k):
    return np.asarray(Image.open(f'{D}/f{f}-{k}.png' if k=='t2' or f not in (11670,11672,11680) else f'keepY4/f{f}-base.png').convert('RGB')).astype(int)
def cnt(d,box,lv):
    x0,y0,x1,y1=box; return int((d[y0:y1+1,x0:x1+1]>=lv).sum())
WORD={11606:(655,192,722,213),11608:(676,196,751,222),11610:(670,198,743,221),11612:(655,198,724,221)}
SW=(654,280,756,308); CAP30=(656,254,780,356)
for f in (11606,11608,11610,11612,11670,11672,11676,11688,11690,11692,11708):
    a=L(f,'t2'); b=L(f,'base'); d=np.abs(a-b).max(2)
    w=WORD.get(f,SW); ys,xs=np.nonzero(d>=8)
    line=f'{f}: whole picture differ>=8: {len(xs)}, any level: {int((d>=1).sum())}; word box {w}: any level {cnt(d,w,1)}'
    if f>=11668 and f<11700: line+=f'; cap+30 box {CAP30}: any {cnt(d,CAP30,1)}, >=3 levels {cnt(d,CAP30,3)}, >=8 levels {cnt(d,CAP30,8)}'
    drop=(b-a).max(2); line+=f'; darker than without by >=8: {int((drop>=8).sum())}'
    print(line)
HULL=(560,205,905,335); GROUND=(430,336,959,430)
for k in ('t2','base'):
    a=L(11690,k); b=L(11692,k); d=np.abs(a-b).max(2)
    print('between 11690 and 11692,', 'with' if k=='t2' else 'without', ': hull box',HULL,cnt(d,HULL,8),'; ground box',GROUND,cnt(d,GROUND,8),'; whole',int((d>=8).sum()))
