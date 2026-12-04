import sys, numpy as np
from PIL import Image
from scipy import ndimage as ni
import lipref
def white(k,f,thr=232,guess=330):
    a=np.asarray(Image.open(lipref.K%(k,f)).convert('RGB')).astype(int)
    r=lipref.lip(a.astype(np.uint8),guess,120)
    m=(a.min(axis=2)>thr)
    lab,n=ni.label(m)
    tot=0; top=None
    if r is None: return None,None,None
    for i,sl in enumerate(ni.find_objects(lab)):
        ys,xs=sl
        cx=(xs.start+xs.stop)/2
        if 680<=cx<=980 and r-70<=ys.stop<=r+6 and (xs.stop-xs.start)<400:
            c=int((lab[sl]==i+1).sum())
            if c>=20:
                tot+=c; top=ys.start if top is None else min(top,ys.start)
    return r,tot,(r-top if top is not None else None)
if __name__=='__main__':
    k=sys.argv[1]
    for f in map(int,sys.argv[2:]):
        print(f,*white(k,f))
