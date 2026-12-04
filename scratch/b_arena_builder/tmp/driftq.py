# usage: driftq.py TAG : how far a bend of each plume has travelled up it between frames ten apart (the row shift that best lays the plume's middle line of one frame on the next)
import sys
from PIL import Image
import numpy as np
T=sys.argv[1]
def mid(f,rows,x0,x1):
    J=np.asarray(Image.open(f'/tmp/p197-{f}-Jp.png').convert('RGB')).astype(float); A=np.asarray(Image.open(f'/tmp/p197-{f}-{T}.png').convert('RGB')).astype(float)
    d=np.abs(A-J).max(axis=2)[:,x0:x1]; xs=np.arange(x0,x1)
    return np.array([ (d[y]*xs).sum()/d[y].sum() if d[y].sum()>60 else np.nan for y in rows])
import os
for name,(y0,y1) in (('north east plume',(150,290)),('south east plume',(320,450))):
    rows=np.arange(y0,y1)
    for f in (10250,10260,10270):
        if not os.path.exists(f'/tmp/p197-{f+10}-Jp.png') or not os.path.exists(f'/tmp/p197-{f+10}-{T}.png'): print(name,f,'no join picture for',f+10); continue
        a=mid(f,rows,790,960); b=mid(f+10,rows,790,960); best=None
        for s in range(0,26):
            aa=a[s:]; bb=b[:len(b)-s] if s else b
            ok=~np.isnan(aa)&~np.isnan(bb)
            if ok.sum()<40: continue
            e=np.abs((aa[ok]-aa[ok].mean())-(bb[ok]-bb[ok].mean())).mean()
            if best is None or e<best[0]: best=(e,s)
        print(f"{T} {name} {f} to {f+10}: best lay at {best[1]} px up (mean misfit {best[0]:.1f} px; with no shift {np.nanmean(np.abs((a-np.nanmean(a))-(b-np.nanmean(b)))):.1f})")
