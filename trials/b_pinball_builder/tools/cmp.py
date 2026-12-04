import sys, numpy as np
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); b=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int)
d=np.abs(a-b).max(axis=2); ys,xs=np.nonzero(d)
print(sys.argv[1], sys.argv[2], 'px differ', int((d>0).sum()), 'over 32:', int((d>32).sum()), 'most', int(d.max()), 'box', [int(xs.min()),int(xs.max()),int(ys.min()),int(ys.max())] if len(xs) else '-')
