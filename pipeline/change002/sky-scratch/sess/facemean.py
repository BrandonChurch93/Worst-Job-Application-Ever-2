import sys
from PIL import Image
import numpy as np
m=np.load(sys.argv[1])
for p in sys.argv[2:]:
    a=np.asarray(Image.open(p).convert('RGB')).astype(float)
    print(p.split('/')[-1], 'face mean (R, G, B)', tuple(round(float(v),1) for v in a[m].mean(axis=0)), 'px', int(m.sum()))
