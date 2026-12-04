import sys,os
from PIL import Image
import numpy as np, cv2
from scipy import ndimage
T=None
def word(a):
    global T
    g=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)
    if T is None:
        b=np.asarray(Image.open('keep/e4/frame-002830-hd-draft.png').convert('RGB'))
        bg=cv2.cvtColor(b,cv2.COLOR_RGB2GRAY)
        # find word box in 2830: dark letters on light cover below orange stripe
        T=bg
    return g
def m(p,tpl):
    a=np.asarray(Image.open(p).convert('RGB'))
    g=cv2.cvtColor(a,cv2.COLOR_RGB2GRAY)
    r=cv2.matchTemplate(g,tpl,cv2.TM_CCOEFF_NORMED)
    _,v,_,loc=cv2.minMaxLoc(r)
    wy=loc[1]; wx=loc[0]
    w=(a.min(axis=2)>243)[:wy,400:1500].copy(); w[:30]=False
    lab,n=ndimage.label(w)
    best=None
    if n:
        sz=ndimage.sum(w,lab,range(1,n+1))
        for k,sl in enumerate(ndimage.find_objects(lab)):
            if sz[k]<1500 or sl[0].stop<wy-330: continue
            if best is None or sz[k]>best[0]: best=(sz[k],sl,k+1)
    if best is None: return (wx,wy,round(v,2),None,None,None)
    top=best[1][0].start
    xs=np.nonzero((lab[top:top+6]==best[2]).any(axis=0))[0]
    return (wx,wy,round(v,2),top,wy-top,int(xs.mean())+400)
if __name__=='__main__':
    k=sys.argv[1]
    src=sys.argv[4] if len(sys.argv)>4 else 'keep/e4/frame-002838-hd-draft.png'
    box=tuple(map(int,sys.argv[5:9])) if len(sys.argv)>8 else None
    b=cv2.cvtColor(np.asarray(Image.open(src).convert('RGB')),cv2.COLOR_RGB2GRAY)
    tpl=b[box[1]:box[3],box[0]:box[2]]
    for f in range(int(sys.argv[2]),int(sys.argv[3])+1):
        p='keep/%s/frame-00%d-hd-draft.png'%(k,f)
        if not os.path.exists(p): continue
        print(f,m(p,tpl))
