# word4.py FOLDER frame...: finds the word Submit's white letters on the orange cap top in a search box, prints the letters' bounding box
import sys
from PIL import Image
import numpy as np
from scipy import ndimage
d=sys.argv[1]
for f in sys.argv[2:]:
    f=int(f); im=np.asarray(Image.open(f'{d}/f{f}-t2.png').convert('RGB')).astype(int)
    sx0,sy0,sx1,sy1=(600,150,900,260) if f<11660 else (640,260,800,330)
    r,g,b=im[...,0],im[...,1],im[...,2]
    orange=(r>150)&(g>50)&(g<150)&(b<90)&(r-b>90)
    white=(im.min(2)>150)&((im.max(2)-im.min(2))<70)
    m=np.zeros(orange.shape,bool); m[sy0:sy1,sx0:sx1]=True
    near=ndimage.binary_dilation(orange&m,iterations=3)
    w=white&near&m
    lab,n=ndimage.label(ndimage.binary_dilation(w,iterations=3))
    best=None
    for k in range(1,n+1):
        ys,xs=np.nonzero((lab==k)&w)
        if len(xs)<12: continue
        if best is None or len(xs)>best[0]: best=(len(xs),xs.min(),ys.min(),xs.max(),ys.max())
    print(f,'white letter pixels',best)
