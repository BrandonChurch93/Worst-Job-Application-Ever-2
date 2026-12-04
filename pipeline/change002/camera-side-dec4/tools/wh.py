import sys,numpy as np
from PIL import Image
from scipy import ndimage as ni
def blob(p,box=None):
    a=np.asarray(Image.open(p).convert('RGB')).astype(int)
    m=(a.min(axis=2)>225)&((a.max(axis=2)-a.min(axis=2))<22)
    if box: 
        mm=np.zeros_like(m); x0,y0,x1,y1=box; mm[y0:y1,x0:x1]=m[y0:y1,x0:x1]; m=mm
    l,n=ni.label(m)
    if n==0: return None
    sz=ni.sum(m,l,range(1,n+1)); k=int(np.argmax(sz))+1
    ys,xs=np.where(l==k)
    return dict(n=int(sz[k-1]),x0=int(xs.min()),x1=int(xs.max()),y0=int(ys.min()),y1=int(ys.max()),w=int(xs.max()-xs.min()+1),h=int(ys.max()-ys.min()+1))
if __name__=='__main__':
    for p in sys.argv[1:]: print(p.split('/')[-1],blob(p))
