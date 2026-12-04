import sys, numpy as np
from PIL import Image
from scipy import ndimage
def chk(p, thr=6):
    A=np.asarray(Image.open(p).convert('L')).astype(float)
    c=A[1:-1,1:-1]-(A[1:-1,:-2]+A[1:-1,2:]+A[:-2,1:-1]+A[2:,1:-1])/4
    m=(np.abs(c)>thr)
    alt=np.zeros_like(m); alt[:,:-1]=m[:,:-1]&m[:,1:]&(c[:,:-1]*c[:,1:]<0)
    alt2=np.zeros_like(m); alt2[:-1,:]=alt[:-1,:]&m[1:,:]&(c[:-1,:]*c[1:,:]<0)
    d=ndimage.uniform_filter(alt2.astype(float),9)
    lab,n=ndimage.label(d>0.25)
    out=[]
    for i,sl in enumerate(ndimage.find_objects(lab)):
        a=(lab[sl]==i+1).sum()
        if a>150: out.append((a,sl[1].start+1,sl[0].start+1,sl[1].stop+1,sl[0].stop+1))
    return sorted(out,reverse=True)[:8]
for p in sys.argv[1:]:
    print(p, chk(p))
