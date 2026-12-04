import sys
from PIL import Image
import numpy as np
from scipy import ndimage
def h(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(int)[60:520,520:1150]
    m=(a.min(axis=2)>243)
    lab,n=ndimage.label(m)
    if n==0: return None
    sz=ndimage.sum(m,lab,range(1,n+1)); k=int(np.argmax(sz))+1
    ys,xs=np.nonzero(lab==k)
    return ys.min()+60, ys.max()+60, xs.min()+520, xs.max()+520, int(sz[k-1])
if __name__=='__main__':
    k=sys.argv[1]
    for f in map(int,sys.argv[2:]):
        r=h('keep/%s/frame-00%d-hd-draft.png'%(k,f)); print(f,r,'height',r[1]-r[0] if r else None)
