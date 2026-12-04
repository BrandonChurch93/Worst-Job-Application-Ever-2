import sys,os
from PIL import Image
import numpy as np, cv2
from scipy import ndimage
def m(p,tpl,thr):
    a=np.asarray(Image.open(p).convert('RGB'))
    g=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)
    r=cv2.matchTemplate(g,tpl,cv2.TM_CCOEFF_NORMED)
    _,v,_,loc=cv2.minMaxLoc(r)
    wy=loc[1]
    out=[wy,round(v,2)]
    for t in thr:
        w=(a.min(axis=2)>t)[:wy,400:1500].copy(); w[:30]=False
        w=ndimage.binary_opening(w,iterations=2)
        lab,n=ndimage.label(w)
        best=None
        if n:
            sz=ndimage.sum(w,lab,range(1,n+1))
            for k,sl in enumerate(ndimage.find_objects(lab)):
                if sz[k]<1500 or sl[0].stop<wy-330 or sz[k]>120000: continue
                if best is None or sz[k]>best[0]: best=(sz[k],sl,k+1)
        if best is None: out.append(None); continue
        top=best[1][0].start
        xs=np.nonzero((lab[top:top+6]==best[2]).any(axis=0))[0]
        x=int(xs.mean())+400
        # rim above: walk up while dark
        y=top
        while y>2 and a[y-1,x-8:x+9].max(axis=1).min()<110: y-=1
        out.append((wy-top,wy-y,x))
    return out
if __name__=='__main__':
    k=sys.argv[1]
    b=cv2.cvtColor(np.asarray(Image.open('keep/e4/frame-002838-hd-draft.png').convert('RGB')),cv2.COLOR_RGB2GRAY)
    tpl=b[530:605,735:1075]
    for f in range(int(sys.argv[2]),int(sys.argv[3])+1):
        p='keep/%s/frame-00%d-hd-draft.png'%(k,f)
        if not os.path.exists(p): continue
        print(f,m(p,tpl,[243,200]))
