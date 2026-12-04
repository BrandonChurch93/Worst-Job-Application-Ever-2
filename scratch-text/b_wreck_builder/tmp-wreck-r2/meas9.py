import sys
from PIL import Image
import numpy as np
def L(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
# trial 9, film pixels of 960 by 540, by eye on enlarged crops: the word Submit with 4 px round it; the cap
WORD={11606:None,11608:(693,196,752,214),11610:(721,197,779,217),11612:(743,196,804,215),11688:(652,320,738,346)}
CAP={11608:(662,192,805,230),11610:(690,195,835,228),11612:(707,197,853,225),11688:(596,309,848,360),11676:(596,309,848,360)}
for f in map(int,sys.argv[2:]):
    a=L(f'{sys.argv[1]}/f{f}-t2.png'); b=L(f'keep674/f{f}-base.png'); d=np.abs(a-b).max(2)
    s=f'{f}: whole picture differ any {int((d>0).sum())}, 3+ {int((d>=3).sum())}, 24+ {int((d>=24).sum())}'
    for nm,B,pad in (('word',WORD,0),('cap+30',CAP,30)):
        if B.get(f):
            x0,y0,x1,y1=B[f]; x0-=pad;y0-=pad;x1+=pad;y1+=pad; q=d[y0:y1+1,x0:x1+1]
            s+=f'; {nm} ({x0},{y0})-({x1},{y1}): any {int((q>0).sum())}, 3+ {int((q>=3).sum())}'
    print(s)
