import sys
from PIL import Image
import numpy as np
A=sys.argv[1]; pairs=[('48.35','39.55'),('48.37','39.57'),('48.55','39.75'),('48.57','39.77'),('48.72','39.92')]
for a,b in pairs:
    x=np.asarray(Image.open('%s/ab-%s.png%%(A,b)).convert('RGB')).astype(int); y=np.asarray(Image.open('/tmp/cardj5/ab-%s.png'%b).convert('RGB')).astype(int)
    d=np.abs(x-y).max(axis=2); d[150:290,90:215]=0
    ys,xs=np.nonzero(d>8)
    print(a,'px that differ at all',int((d>0).sum()),'over 8:',int((d>8).sum()),'box of over 8:',(int(xs.min()),int(xs.max()),int(ys.min()),int(ys.max())) if len(xs) else None)
