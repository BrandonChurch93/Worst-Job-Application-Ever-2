import sys
from PIL import Image
import numpy as np
A,B=sys.argv[1],sys.argv[2]
for p in (12420,12500,12700,12894):
    a=np.asarray(Image.open(f'{A}/f-{p}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'{B}/f-{p}.png').convert('RGB')).astype(int)
    d=np.abs(a-b).max(axis=2); ys,xs=np.nonzero(d)
    print(p,'differ',int((d>0).sum()),'over8',int((d>8).sum()),'max',int(d.max()), (int(xs.min()),int(xs.max()),int(ys.min()),int(ys.max())) if len(xs) else '')
