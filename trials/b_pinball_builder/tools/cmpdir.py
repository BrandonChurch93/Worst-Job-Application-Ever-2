import sys,os
from PIL import Image, ImageChops
import numpy as np
a,b=sys.argv[1],sys.argv[2]
for f in sorted(os.listdir(a), key=lambda s:int(''.join(c for c in s if c.isdigit()) or 0)):
    pb=os.path.join(b,f)
    if not os.path.exists(pb): continue
    A=np.asarray(Image.open(os.path.join(a,f)).convert('RGB')).astype(int)
    B=np.asarray(Image.open(pb).convert('RGB')).astype(int)
    if A.shape!=B.shape: print(f,'shape',A.shape,B.shape); continue
    d=np.abs(A-B).max(axis=2)
    ys,xs=np.nonzero(d>0)
    box=(xs.min(),ys.min(),xs.max(),ys.max()) if len(xs) else None
    print(f, 'px>0',int((d>0).sum()),'px>8',int((d>8).sum()),'max',int(d.max()),'box',box, A.shape[1],'x',A.shape[0])
