from PIL import Image
import numpy as np
def L(f,t): return np.asarray(Image.open(f'/tmp/p197-{f}-{t}.png').convert('RGB')).astype(int)
SKY=(slice(0,60),slice(0,300))
for f in (12420,12500):
    for a,b,name in (('BW','BN','all mine against none'),('BN','BM','none twice'),('BW','BS','my lava/index.ts alone (all mine against slabs+wounds mine)'),('BS','BT','my wounds/index.ts alone'),('BT','BN','my slabs.ts alone')):
        d=np.abs(L(f,a)-L(f,b)).max(2); ys,xs=np.nonzero(d>0)
        print(f"{f} {name}: {int((d>0).sum())} px, most {int(d.max())} levels, at {[(int(x),int(y),int(d[y,x])) for x,y in zip(xs[:6],ys[:6])]} | sky box {int((d[SKY]>0).sum())}")
