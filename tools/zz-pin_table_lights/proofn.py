# proofn.py ON LAID FRAMES : as proof27.py, for the scene's frames named (commas)
import sys
from PIL import Image
import numpy as np
on,laid=sys.argv[1],sys.argv[2]
for n in map(int,sys.argv[3].split(',')):
    f=3516+n
    a=np.asarray(Image.open(f'/tmp/{laid}/f{f:06d}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'/tmp/{on}/f{f:06d}.png').convert('RGB')).astype(int)
    d=np.abs(b-a).max(axis=2); ys,xs=np.nonzero(d>0)
    if not len(xs): print(n,'the same picture'); continue
    yy,xx=np.unravel_index(np.argmax((b-a).sum(axis=2)),d.shape)
    r=np.hypot(xs-xx,ys-yy)
    print(n,'changed',len(xs),'box x',xs.min(),'to',xs.max(),'y',ys.min(),'to',ys.max(),'cap at',xx,yy,'furthest change',int(r.max()),'changed over 150 from the cap',int((r>150).sum()),'largest change there',int(d[ys[r>150],xs[r>150]].max()) if (r>150).any() else 0)
