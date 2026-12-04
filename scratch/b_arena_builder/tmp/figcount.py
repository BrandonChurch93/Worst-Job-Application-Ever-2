# usage: figcount.py A B FRAMES : the arrow's figure (white body and limbs) in B's picture; px of A differing from B on it and in its 10 px ring
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
A,B=sys.argv[1],sys.argv[2]
for f in sys.argv[3:]:
    a=np.asarray(Image.open(f'/tmp/p197-{f}-{A}.png').convert('RGB')).astype(int); b=np.asarray(Image.open(f'/tmp/p197-{f}-{B}.png').convert('RGB')).astype(int)
    d=np.abs(a-b).max(axis=2)
    core=(b.min(axis=2)>250); core[344:419,566:753]=False; core[:, :100]=False
    lab,n=ndi.label(core)
    if n==0: print(f,'no white body'); continue
    sizes=ndi.sum(core,lab,range(1,n+1)); k=int(np.argmax(sizes))+1
    w=(b.min(axis=2)>232); w[344:419,566:753]=False
    lw,_=ndi.label(w); ids=np.unique(lw[lab==k]); body=np.isin(lw,ids[ids>0])
    ys,xs=np.nonzero(body); bx=(xs.min(),ys.min(),xs.max(),ys.max())
    # limbs: black px (max<45) joined to the body within 45 px
    near=ndi.binary_dilation(body,iterations=45)
    dark=(b.max(axis=2)<45)&near
    l2,n2=ndi.label(dark|ndi.binary_dilation(body,iterations=2))
    ids=np.unique(l2[body]); fig=np.isin(l2,ids[ids>0])
    ring=ndi.binary_dilation(fig,iterations=10)&~fig
    print(f"{f} {A} vs {B}: white body {int(body.sum())} px, box x {bx[0]} to {bx[2]}, y {bx[1]} to {bx[3]}; figure (white and limbs) {int(fig.sum())} px: differing {int((d[fig]>0).sum())}, largest {int(d[fig].max())}; 10 px ring {int(ring.sum())} px: differing {int((d[ring]>0).sum())}, over 8 levels {int((d[ring]>8).sum())}, largest {int(d[ring].max())}, lighter by over 8: {int(((a-b).mean(axis=2)[ring]>8).sum())}")
