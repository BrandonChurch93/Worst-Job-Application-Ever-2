import sys
from PIL import Image
import numpy as np
tag=sys.argv[1]; frames=[int(f) for f in sys.argv[2:]]
for f in frames:
    j=np.asarray(Image.open(f'/tmp/p197-{f}-Jp.png').convert('RGB')).astype(int); e=np.asarray(Image.open(f'/tmp/p197-{f}-{tag}.png').convert('RGB')).astype(int)
    d=np.abs(j-e).max(axis=2); lj=j.sum(axis=2)/3; le=e.sum(axis=2)/3
    if f<10070: bb=(410,265,640,385); wb=None
    else: bb=(566,344,752,418); wb=(545,76,780,120)
    b=d[bb[1]:bb[3]+1,bb[0]:bb[2]+1]
    w=d[wb[1]:wb[3]+1,wb[0]:wb[2]+1] if wb else None
    west=d[:,:700]
    ys,xs=np.nonzero(west>0)
    lighter=int(((west>8)&((le-lj)[:,:700]>0)).sum()); darker=int(((west>8)&((le-lj)[:,:700]<0)).sum())
    print(f"{f} {tag} vs join: whole frame {int((d>0).sum())} px differ ({int((d>8).sum())} over 8 levels); button box {int((b>0).sum())} px; words box "+(f"{int((w>0).sum())} px, largest {int(w.max())}" if wb else "no words in this lens")+f"; west of x 700: {int((west>0).sum())} px ({int((west>8).sum())} over 8: {lighter} lighter, {darker} darker)"+(f", x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}" if len(xs) else ""))
