import sys
from PIL import Image, ImageFilter
import numpy as np
def comb(p, c, R=34):
    im=np.asarray(Image.open(p).convert('L'),dtype=float)
    x,y=c
    a=im[y-R:y+R,x-R:x+R]
    med=np.asarray(Image.fromarray(a.astype('uint8')).filter(ImageFilter.MedianFilter(5)),dtype=float)
    yy,xx=np.mgrid[-R:R,-R:R]; m=(xx*xx+yy*yy)<R*R
    d=np.abs(a-med)[m]
    return d.mean(), np.percentile(d,95), (d>6).mean()
cs=[(398,277),(497,285),(560,290)]
for d,names in [(sys.argv[1],sys.argv[2].split(','))]:
    for n,c in zip(names,cs):
        print(n, '%.2f %.1f %.3f'%comb(d+'/'+n,c))
