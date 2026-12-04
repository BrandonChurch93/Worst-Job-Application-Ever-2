# usage: dropmeasure.py <with dir> <without dir> frames...   at 1,920: each mark of 30 or more pixels, its size and its count of pixels at level 235 or more
import sys
from PIL import Image
import numpy as np
from scipy import ndimage
W,O=sys.argv[1],sys.argv[2]
for f in [int(x) for x in sys.argv[3:]]:
    a=np.asarray(Image.open('%s/frame-%06d-hd-draft.png'%(W,f)).convert('L')).astype(int)
    b=np.asarray(Image.open('%s/frame-%06d-hd-draft.png'%(O,f)).convert('L')).astype(int)
    m=ndimage.binary_dilation(np.abs(a-b)>=30,iterations=2)
    lab,n=ndimage.label(m)
    out=[]
    for i in range(1,n+1):
        k=lab==i
        if k.sum()>=60:
            ys,xs=np.where(k); out.append((int(k.sum()),int(xs.mean()),int(ys.mean()),int((a[k]>=235).sum()),int(a[k].max())))
    out.sort(reverse=True)
    print(f,'marks',len(out)); 
    for o in out: print('   size %4d at (%4d,%4d) white %2d brightest %d'%o)
