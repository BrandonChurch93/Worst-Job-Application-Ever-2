import sys
from PIL import Image, ImageChops
import numpy as np
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); b=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int)
d=np.abs(a-b).max(axis=2); n=int((d>0).sum())
ys,xs=np.nonzero(d)
print(sys.argv[1].split('/')[-1],'vs',sys.argv[2].split('/')[-1],'px differ',n,'max level',int(d.max()), 'box',(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())) if n else '')
sys.exit(0 if n==0 else 1)
