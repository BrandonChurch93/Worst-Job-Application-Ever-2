import sys,glob,os
import numpy as np
from PIL import Image
a,b=sys.argv[1],sys.argv[2]
bad=0;n=0
for f in sorted(glob.glob(a+'/*.png')):
    g=os.path.join(b,os.path.basename(f))
    if not os.path.exists(g): print('MISSING',g); bad+=1; continue
    x=np.asarray(Image.open(f).convert('RGB')).astype(int); y=np.asarray(Image.open(g).convert('RGB')).astype(int)
    d=np.abs(x-y).max(axis=2); n+=1
    ys,xs=np.nonzero(d>0)
    box=(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())) if len(xs) else None
    print(os.path.basename(f),'px differing',int((d>0).sum()),'at 8+',int((d>=8).sum()),'largest',int(d.max()),'box',box)
    if (d>0).any(): bad+=1
print('files',n,'with a difference',bad)
sys.exit(1 if bad else 0)
