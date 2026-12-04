import sys
from PIL import Image
import numpy as np
def L(p): return np.asarray(Image.open(p).convert('RGB')).astype(int)
a=L(sys.argv[1])
for p in sys.argv[2:]:
    b=L(p); df=np.abs(a-b).max(axis=2); n=(df>0).sum()
    if n:
        ys,xs=np.nonzero(df>0); print(p,'px',n,'over24',(df>24).sum(),'box x',xs.min(),xs.max(),'y',ys.min(),ys.max())
    else: print(p,'px 0')
