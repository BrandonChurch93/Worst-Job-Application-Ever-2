import sys
from PIL import Image
import numpy as np
a,b=sys.argv[1],sys.argv[2]
A=np.asarray(Image.open(a).convert('RGB')).astype(int); B=np.asarray(Image.open(b).convert('RGB')).astype(int)
d=np.abs(A-B).max(axis=2); print(a,'vs',b,'px>0',int((d>0).sum()),'px>8',int((d>8).sum()))
