# face and outline of an arrow: face = bright region grown from a seed, stopped by dark; outline = the dark band next to the face
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
def seg(path, box, seed=None, lo=150):
    im=np.asarray(Image.open(path).convert('RGB')).astype(float)
    x0,y0,x1,y1=box; c=im[y0:y1,x0:x1]; m=c.mean(axis=2)
    sat=c.max(axis=2)-c.min(axis=2)
    bright=(m>=lo)&(sat<60)
    lab,n=ndi.label(bright)
    if seed is None:
        # biggest bright component touching the middle third
        h,w=m.shape; mid=lab[h//3:2*h//3,w//3:2*w//3]; ids=[i for i in np.unique(mid) if i]
        k=max(ids,key=lambda i:(lab==i).sum())
    else: k=lab[seed[1]-y0,seed[0]-x0]
    face=lab==k
    ring=ndi.binary_dilation(face,iterations=3)&~ndi.binary_dilation(face,iterations=1)
    return c,m,face,ring
def figs(path, box, seed=None, lo=150):
    c,m,face,ring=seg(path,box,seed,lo)
    f=c[face]; r=m[ring]
    return dict(n=int(face.sum()), face=[int(np.median(f[:,i])) for i in range(3)], hot=round(100*float((m[face]>=250).mean()),1), ring_med=int(np.median(r)), ring_q25=int(np.percentile(r,25)), ring_dark=round(100*float((r<80).mean()),0))
if __name__=='__main__':
    print(figs('/tmp/pg/f005335.png',(150,280,205,325),seed=(170,298)))
    c,m,face,ring=seg('/tmp/pg/f005335.png',(150,280,205,325),seed=(170,298))
    for r in range(face.shape[0]): print(''.join('#' if face[r,i] else ('o' if ring[r,i] else '.') for i in range(face.shape[1])))
