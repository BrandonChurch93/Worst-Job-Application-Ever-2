import sys, numpy as np
from PIL import Image
a,b=sys.argv[1],sys.argv[2]
import os
for f in sorted(os.listdir(a)):
    if not os.path.exists(b+'/'+f): continue
    x=np.asarray(Image.open(a+'/'+f).convert('RGB')).astype(int); y=np.asarray(Image.open(b+'/'+f).convert('RGB')).astype(int)
    d=np.abs(x-y).max(axis=2); print(f, 'px differ', int((d>0).sum()), 'over 8:', int((d>8).sum()))
