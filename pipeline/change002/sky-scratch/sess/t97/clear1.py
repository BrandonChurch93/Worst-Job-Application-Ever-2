import json,glob,sys
import numpy as np
from PIL import Image, ImageFilter
caps=json.load(open('/tmp/sess/t97/kept960-tonight-cut2-holes.json'))['captions']
M=6
def busy(fr,T):
    g=glob.glob(f'/tmp/sess/K/z[jkd]*-f{fr}.png')[0]
    a=np.asarray(Image.open(g).convert('L').filter(ImageFilter.GaussianBlur(1.2)),dtype=float)
    gx=np.abs(np.diff(a,axis=1,prepend=a[:,:1])); gy=np.abs(np.diff(a,axis=0,prepend=a[:1,:]))
    return (gx+gy)>T
for T in (10,5):
  for fr in (13500,13540,13567,13600,13680):
    c=[x for x in caps if x['first']<=fr<=x['last']][0]; u=busy(fr,T)
    x,y,w,h=c['panel']['box']; W=int(np.ceil(w))+2*M; H=int(np.ceil(h))+2*M
    I=np.pad(u.astype(np.int32).cumsum(0).cumsum(1),((1,0),(1,0)))
    n=I[H:,W:]-I[:-H,W:]-I[H:,:-W]+I[:-H,:-W]
    ys,xs=np.nonzero(n==0); cx0,cy0=x+w/2,y+h/2; cx=xs+W/2; cy=ys+H/2; d=np.hypot(cx-cx0,cy-cy0); k=d.argmin()
    out=f"T {T} frame {fr} \"{c['words'][:24]}\": under the panel now {int(u[int(y):int(y+h)+1,int(x):int(x+w)+1].sum())} busy px; nearest clear: x {xs[k]+M} y {ys[k]+M} (moved {cx[k]-cx0:+.0f}, {cy[k]-cy0:+.0f})"
    mid=np.abs(cx-480)<=1
    if mid.any():
        yy=sorted(set(ys[mid]+M)); runs=[]; s=yy[0]; p=yy[0]
        for v in yy[1:]:
            if v!=p+1: runs.append((int(s),int(p))); s=v
            p=v
        runs.append((int(s),int(p))); out+=f"; centred tops clear: {runs}"
    else: out+="; centred: none"
    print(out)
