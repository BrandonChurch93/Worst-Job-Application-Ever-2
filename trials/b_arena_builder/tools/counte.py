import sys
from PIL import Image
import numpy as np
def L(f,t): return np.asarray(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')).astype(int)
tw,tn,to=sys.argv[1:4]; frames=[int(x) for x in sys.argv[4].split(',')]
for f in frames:
    n,w,o=L(f,tn),L(f,tw),L(f,to); d=np.abs(w-n).max(2); t=np.abs(n-o).max(2)
    ys,xs=np.nonzero(d>4)
    print(f,'any/over 4/by 8/most',int((d>0).sum()),int((d>4).sum()),int((d>=8).sum()),int(d.max()),'| twice',int((t>0).sum()),'| sky',int((d[0:60,0:300]>0).sum()),'| over-4 box',(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())) if len(xs) else '-')
