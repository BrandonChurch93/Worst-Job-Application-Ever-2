# usage: redq.py TAG... : red px (R over 140 and R over 1.6 B) whole at 960 on 10069, 10250, 10310, 10370, whole and without the Submit button's face (found as the largest connected blob of its orange)
import sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd
for F in (10069,10250,10310,10370):
    out=[]
    for T in sys.argv[1:]:
        try: g=np.asarray(Image.open(f'/tmp/p197-{F}-{T}.png').convert('RGB')).astype(int)
        except FileNotFoundError: out.append(f"{T} no picture"); continue
        r,gg,b=g[...,0],g[...,1],g[...,2]; hot=(r>140)&(r>1.6*b)
        face=(r>190)&(gg>80)&(gg<130)&(b<60)
        lab,n=nd.label(nd.binary_closing(face,iterations=2)); 
        if n:
            sz=nd.sum(np.ones_like(lab),lab,range(1,n+1)); k=int(np.argmax(sz))+1; blob=nd.binary_fill_holes(lab==k); ys,xs=np.where(blob)
            out.append(f"{T} {int(hot.sum())} whole, {int((hot&~blob).sum())} without the button's face ({int(blob.sum())} px at x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}); mean of R minus B over the frame {float((r-b).mean()):.1f}")
        else: out.append(f"{T} {int(hot.sum())} whole")
    print(F,' | '.join(out))
