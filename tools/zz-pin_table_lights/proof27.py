# For every frame the steel ball's light is up: where the picture with the light differs from the picture as laid.
import sys
from PIL import Image
import numpy as np
on,laid=sys.argv[1],sys.argv[2]
bad=[]
for n in range(490,523):
    f=3516+n
    a=np.asarray(Image.open(f'/tmp/{laid}/f{f:06d}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'/tmp/{on}/f{f:06d}.png').convert('RGB')).astype(int)
    d=np.abs(b-a).max(axis=2); ys,xs=np.nonzero(d>0)
    if not len(xs): print(n,'the same picture'); continue
    yy,xx=np.unravel_index(np.argmax((b-a).sum(axis=2)),d.shape)
    r=np.hypot(xs-xx,ys-yy)
    print(n,'changed',len(xs),'box x',xs.min(),'to',xs.max(),'y',ys.min(),'to',ys.max(),'cap at',xx,yy,'furthest change',int(r.max()),'changed over 150 from the cap',int((r>150).sum()),'largest change there',int(d[ys[r>150],xs[r>150]].max()) if (r>150).any() else 0)
