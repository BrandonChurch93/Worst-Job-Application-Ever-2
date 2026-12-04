import sys, os
from PIL import Image
import numpy as np
A,B=sys.argv[1],sys.argv[2]
fr=[int(v) for v in os.environ.get('FR','11610,11612,11770,12363,12371,12420,12500,12700,12894').split(',')]
for p in fr:
    a=np.asarray(Image.open(f'{A}/f-{p}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'{B}/f-{p}.png').convert('RGB')).astype(int)
    d=np.abs(a-b).max(axis=2); ys,xs=np.nonzero(d); sky=d[0:60,0:200]
    print(p,'differ',int((d>0).sum()),'over8',int((d>8).sum()),'max',int(d.max()),'sky box 200x60 top left',int((sky>0).sum()), 'box',(int(xs.min()),int(xs.max()),int(ys.min()),int(ys.max())) if len(xs) else '')
