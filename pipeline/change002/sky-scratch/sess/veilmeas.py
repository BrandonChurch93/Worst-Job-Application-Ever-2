import sys
from PIL import Image
import numpy as np, scipy.ndimage as nd
A,B=sys.argv[1],sys.argv[2]
L=lambda t,f:np.asarray(Image.open(f'K/{t}-f{f}.png').convert('RGB')).astype(int)
for f in [int(v) for v in sys.argv[3:]]:
    a,b=L(A,f),L(B,f)
    o=(b[...,0]>110)&(b[...,2]<90)&(b[...,0]-b[...,2]>80)&(b[...,1]<b[...,0]*0.62)&(b[...,1]>b[...,0]*0.3)
    lab,n=nd.label(nd.binary_opening(o,iterations=2)); m=lab==(1+int(np.argmax(nd.sum(o,lab,range(1,n+1)))))
    ys,xs=np.nonzero(m); d=np.abs(a-b).max(2)
    full=nd.binary_fill_holes(m); out=~nd.binary_dilation(full,iterations=3)
    ys2,xs2=np.nonzero((d>3)&out)
    print(f"{f}: face px {int(m.sum())} box x {xs.min()}..{xs.max()} y {ys.min()}..{ys.max()}; median as is {tuple(int(v) for v in np.median(a[m],axis=0))} mended {tuple(int(v) for v in np.median(b[m],axis=0))}; mean as is {tuple(round(float(v),1) for v in a[m].mean(0))} mended {tuple(round(float(v),1) for v in b[m].mean(0))}; px differing by more than 3: whole frame {int((d>3).sum())}, farther than 3 px outside the face's outline {len(xs2)}" + (f" box {xs2.min()},{ys2.min()},{xs2.max()},{ys2.max()} largest {int(d[out].max())}" if len(xs2) else ""))
