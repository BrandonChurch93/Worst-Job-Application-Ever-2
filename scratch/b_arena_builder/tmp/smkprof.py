# usage: smkprof.py TAG FRAME : along each strand of the walk's smoke (root, way), per 10 px: darkest level under the join and the width (px across with 8 or more under)
import sys, math, numpy as np
from PIL import Image
T,F=sys.argv[1],sys.argv[2]
A=np.asarray(Image.open(f'/tmp/p197-{F}-Jp.png').convert('RGB')).astype(int); B=np.asarray(Image.open(f'/tmp/p197-{F}-{T}.png').convert('RGB')).astype(int)
d=(B-A).mean(axis=2); dd=np.abs(B-A).max(axis=2)
W=(0.34,-0.94)
ROOTS=[('upright',(311,262),10,190),('east',(828,258),-5,190),('west',(130,414),0,250)]
if len(sys.argv)>3: ROOTS=eval(sys.argv[3])
for name,(x0,y0),turn,L in ROOTS:
    wl=math.hypot(*W); ax,ay=W[0]/wl,W[1]/wl; t=math.radians(turn); c,n=math.cos(t),math.sin(t); ax,ay=ax*c-ay*n,ax*n+ay*c
    dk=[];wd=[]
    for s in range(0,L,10):
        m=0;w=0
        for ds in range(0,10,2):
            col=[]
            for o in range(-45,46):
                x=int(round(x0+ax*(s+ds)-ay*o)); y=int(round(y0+ay*(s+ds)+ax*o))
                col.append(d[y,x] if 0<=x<960 and 0<=y<540 else 0)
            col=np.array(col); m=min(m,col.min()); w=max(w,int((col<=-8).sum()))
        dk.append(int(round(m))); wd.append(w)
    print(f"{F} {T} {name}: darkest under the join per 10 px from the root: {dk}")
    print(f"{F} {T} {name}: width (px across, 8 or more under): {wd}")
ch=dd>8; edge=np.zeros_like(ch); edge[:80]=1; edge[-80:]=1; edge[:,:80]=1; edge[:,-80:]=1
print(f"{F} {T}: px changed over 8 levels {int(ch.sum())}, of them within 80 px of the frame's edge {int((ch&(edge>0)).sum())} ({100*(ch&(edge>0)).sum()/max(1,ch.sum()):.0f} per cent)")
la=A.mean(axis=2); bed=(la<70)&(dd>3)
from scipy import ndimage as ndi
hot=(d>55)&(la<70); lab,n=ndi.label(hot); big=max(ndi.sum(hot,lab,range(1,n+1))) if n else 0
print(f"{F} {T}: bed (join under 70) px changed over 3: {int(bed.sum())}, mean {d[bed].mean() if bed.any() else 0:+.1f}, most {d[la<70].max():+.0f}, largest patch over 55: {int(big)} px")
def br(x): R,G,Bc=x[...,0],x[...,1],x[...,2]; return int(((R>200)&(G>80)&(G<190)&(Bc<110)&(R-Bc>110))[:,760:].sum())
print(f"{F} {T}: bright crack px right of x 760: join {br(A)}, try {br(B)}; button box {int((dd[344:419,566:753]>0).sum())} px, words box {int((dd[76:121,545:781]>0).sum())} px")
