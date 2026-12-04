import json,glob,sys
import numpy as np
from PIL import Image, ImageFilter
caps=json.load(open('/tmp/sess/t97/kept960-tonight-cut2-holes.json'))['captions']
T=float(sys.argv[1]) if len(sys.argv)>1 else 10; M=6
def busy(fr):
    g=glob.glob(f'/tmp/sess/K/z[jkd]*-f{fr}.png')[0]
    a=np.asarray(Image.open(g).convert('L').filter(ImageFilter.GaussianBlur(1.2)),dtype=float)
    gx=np.abs(np.diff(a,axis=1,prepend=a[:,:1])); gy=np.abs(np.diff(a,axis=0,prepend=a[:1,:]))
    return (gx+gy)>T
frs=sorted(int(p.split('-f')[1][:-4]) for p in glob.glob('/tmp/sess/K/z[jkd]*-f13*.png'))
for c in [x for x in caps if x['key']=='decision.letter.0']:
    fs=[f for f in frs if c['first']<=f<=c['last']]
    u=np.zeros((540,960),bool)
    for f in fs: u|=busy(f)
    x,y,w,h=c['panel']['box']; W=int(np.ceil(w))+2*M; H=int(np.ceil(h))+2*M
    I=np.pad(u.astype(np.int32).cumsum(0).cumsum(1),((1,0),(1,0)))
    n=I[H:,W:]-I[:-H,W:]-I[H:,:-W]+I[:-H,:-W]
    ys,xs=np.nonzero(n==0)
    cx0,cy0=x+w/2,y+h/2
    print(f"phrase {c['phrase']} \"{c['words']}\" {c['first']} to {c['last']}: panel {w}x{h} at x {x} y {y}; samples {fs}; busy px under the panel now (union): {int(u[int(y):int(y+h)+1,int(x):int(x+w)+1].sum())}; clear places: {len(ys)}")
    if len(ys):
        cx=xs+W/2; cy=ys+H/2; d=np.hypot(cx-cx0,cy-cy0); k=d.argmin()
        print(f"   nearest clear: panel x {xs[k]+M} y {ys[k]+M} (moved {cx[k]-cx0:+.0f}, {cy[k]-cy0:+.0f} px, {d[k]:.0f} px away)")
        mid=np.abs(cx-480)<=1
        if mid.any():
            dm=np.where(mid,np.abs(cy-cy0),1e9); k=dm.argmin(); print(f"   nearest clear in the middle of the picture: panel y {ys[k]+M} to {ys[k]+M+h:.0f} (moved {cy[k]-cy0:+.0f} px)")
            yy=sorted(set(ys[mid]+M)); runs=[]; s=yy[0]; p=yy[0]
            for v in yy[1:]:
                if v!=p+1: runs.append((s,p)); s=v
                p=v
            runs.append((s,p)); print('   centred tops clear:',runs)
        else: print('   no clear place in the middle of the picture')
    Image.fromarray((u*255).astype(np.uint8)).save(f'/tmp/sess/t97/busy-{c["phrase"]}.png')
