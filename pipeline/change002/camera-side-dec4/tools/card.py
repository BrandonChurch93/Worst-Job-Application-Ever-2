import numpy as np
from PIL import Image
from scipy import ndimage as ni
from scipy.spatial import ConvexHull
def card(path, mask=None, near=None):
    a=np.asarray(Image.open(path).convert('RGB')).astype(int); m=(a.min(axis=2)>215)&((a.max(axis=2)-a.min(axis=2))<22)
    if mask is not None: m&=mask
    lab,n=ni.label(ni.binary_closing(m,iterations=2))
    if n==0: return None
    sz=ni.sum(m,lab,range(1,n+1))
    if near is not None:
        cs=ni.center_of_mass(m,lab,range(1,n+1)); i=1+int(np.argmax([s if (abs(c[1]-near[0])<120 and abs(c[0]-near[1])<120) else 0 for s,c in zip(sz,cs)]))
    else: i=int(np.argmax(sz))+1
    ys,xs=np.where(lab==i); pts=np.c_[xs,ys]
    h=pts[ConvexHull(pts).vertices]; d=np.sqrt(((h[:,None,:]-h[None,:,:])**2).sum(-1)).max()
    return dict(x0=int(xs.min()),x1=int(xs.max()),y0=int(ys.min()),y1=int(ys.max()),long=int(round(d)),px=int(sz[i-1]))
def himmask(d,f):
    a=np.asarray(Image.open(f'{d}/none-f{f:06d}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'{d}/him-f{f:06d}.png').convert('RGB')).astype(int)
    return np.abs(a-b).max(axis=2)>24
def redeye(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(int); m=(a[...,0]>220)&(a[...,1]<120)&(a[...,2]<90); m[300:]=False; lab,n=ni.label(m)
    if n==0: return None
    sz=ni.sum(m,lab,range(1,n+1)); i=int(np.argmax(sz))+1; ys,xs=np.where(lab==i); return (int(round(xs.mean())),int(round(ys.mean())))
