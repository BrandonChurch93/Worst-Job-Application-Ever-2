import sys,os
from PIL import Image
import numpy as np
from scipy import ndimage
def m(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(int)
    r,g,b=a[...,0],a[...,1],a[...,2]
    o=(r>170)&(g>50)&(g<170)&(b<90)&(r-b>110)
    cols=[]
    for x in range(700,760):
        ys=np.nonzero(o[:,x])[0]
        if len(ys): cols.append(ys.max())
    if not cols: return None
    ref=int(np.median(cols))
    w=(a.min(axis=2)>243)[:ref,560:1300].copy()
    w=ndimage.binary_opening(w,structure=np.ones((13,13)))
    lab,n=ndimage.label(w)
    if n==0: return (ref,None,0)
    sz=ndimage.sum(w,lab,range(1,n+1))
    best=None
    for k,sl in enumerate(ndimage.find_objects(lab)):
        cx=(sl[1].start+sl[1].stop)/2+560
        if sz[k]<1500 or sl[0].stop<ref-140 or cx<700 or cx>1150: continue
        if best is None or sz[k]>best[0]: best=(sz[k],sl,k+1)
    if best is None: return (ref,None,0)
    sl=best[1]; top=sl[0].start
    xs=np.nonzero((lab[top:top+6]==best[2]).any(axis=0))[0]
    return (ref, ref-top, int(xs.mean())+560)
if __name__=='__main__':
    k=sys.argv[1]; out=[]
    for f in range(int(sys.argv[2]),int(sys.argv[3])+1):
        p='keep/%s/frame-00%d-hd-draft.png'%(k,f)
        if not os.path.exists(p): continue
        r=m(p); out.append('%d:%s@%s'%(f,r[1] if r else '-',r[2] if r else '-'))
    for i in range(0,len(out),10): print('  '.join(out[i:i+10]))
