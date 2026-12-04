import sys
from PIL import Image
import numpy as np
f=sys.argv[1]; a=np.asarray(Image.open(f).convert('RGB')).astype(int)
for p in sys.argv[2:]:
    x,y=map(int,p.split(','))
    print(f.split('/')[-1],p,a[y-3:y+4,x-3:x+4].reshape(-1,3).mean(0).round().astype(int).tolist(), 'max',a[y-3:y+4,x-3:x+4].reshape(-1,3).max(0).tolist())
