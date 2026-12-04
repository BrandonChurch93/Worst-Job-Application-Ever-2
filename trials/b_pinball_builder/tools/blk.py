import sys
from PIL import Image
import numpy as np
def blk(p,cx,cy):
    a=np.asarray(Image.open(p).convert('RGB')).astype(float)[cy-48:cy+48,cx-48:cx+48]
    l=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
    return round(float(a.mean()),1), round(float(l.mean()),1)
for p in sys.argv[1:]:
    c=blk(p,912,912); b=blk(p,1296,912)
    print(p,'clock',c,'ball',b,'ratio mean',round(c[0]/b[0],3),'luma',round(c[1]/b[1],3))
