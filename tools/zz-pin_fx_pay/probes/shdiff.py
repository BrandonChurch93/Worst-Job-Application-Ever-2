import sys,os
from PIL import Image
import numpy as np
a,b=sys.argv[1],sys.argv[2]
for n in map(int,sys.argv[3].split(',')):
    fa='%s/f%06d.png'%(a,3516+n); fb='%s/f%06d.png'%(b,3516+n)
    if not (os.path.exists(fa) and os.path.exists(fb)): continue
    A=np.asarray(Image.open(fa).convert('RGB')).astype(int); B=np.asarray(Image.open(fb).convert('RGB')).astype(int)
    d=np.abs(A-B).max(axis=2)>24
    ys,xs=np.nonzero(d)
    if len(xs)==0: print(n,'no difference'); continue
    # split into clusters by x gaps > 40
    order=np.argsort(xs); xs2=xs[order]; ys2=ys[order]
    cuts=[0]+[i+1 for i in range(len(xs2)-1) if xs2[i+1]-xs2[i]>30]+[len(xs2)]
    out=[]
    for i in range(len(cuts)-1):
        x=xs2[cuts[i]:cuts[i+1]]; y=ys2[cuts[i]:cuts[i+1]]
        if len(x)>=8: out.append('x %d-%d y %d-%d (%d px)'%(x.min(),x.max(),y.min(),y.max(),len(x)))
    print(n,len(xs),'|',' ; '.join(out))
