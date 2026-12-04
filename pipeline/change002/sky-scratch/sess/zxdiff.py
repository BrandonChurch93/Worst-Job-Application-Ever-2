import glob,re
import numpy as np
from PIL import Image
fs=sorted([p for p in glob.glob('/tmp/sess/K/z[xy]*-f*.png') if 10449<=int(re.search(r'-f(\d+)',p).group(1))<=10563],key=lambda p:int(re.search(r'-f(\d+)',p).group(1)))
prev=None
for p in fs:
    f=int(re.search(r'-f(\d+)',p).group(1)); a=np.asarray(Image.open(p).convert('RGB')).astype(int)
    if prev is not None:
        d=np.abs(a-prev[1]).max(axis=2); n=(d>0).sum(); n8=(d>8).sum()
        ys,xs=np.nonzero(d>8)
        box=(xs.min(),ys.min(),xs.max(),ys.max()) if n8 else None
        print(f"{prev[0]} -> {f}: differ {n} px, over 8 levels {n8} px, worst {d.max()}, box of the over-8 px (x0,y0,x1,y1 at 960x540) {box}")
    prev=(f,a)
