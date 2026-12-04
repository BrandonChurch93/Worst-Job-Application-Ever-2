import sys
from PIL import Image
import numpy as np
from scipy import ndimage
import lipref
def top(a,r):
    y0=max(0,r-480)
    w=(a.min(axis=2)>236)[y0:r,520:1260]
    w=ndimage.binary_opening(w,structure=np.ones((9,9)))
    lab,n=ndimage.label(w)
    best=None
    for k,sl in enumerate(ndimage.find_objects(lab)):
        sz=(lab[sl]==k+1).sum()
        if sz<2500 or (r-y0)-sl[0].stop>150: continue
        if best is None or sz>best[0]: best=(sz,sl,k+1)
    if not best: return None
    sl=best[1]; t=sl[0].start
    xs=np.nonzero((lab[t:t+4]==best[2]).any(axis=0))[0]
    return (r-(y0+t), int(xs.mean())+520, int(best[0]))
k=sys.argv[1]; g=int(sys.argv[2])
for f in map(int,sys.argv[3:]):
    a=np.asarray(Image.open(lipref.K%(k,f)).convert('RGB'))
    r=lipref.lip(a,g)
    if r is None: print(f,'no ref'); continue
    g=r; print(f,'ref',r,'face top over ref, x, area',top(a,r))
