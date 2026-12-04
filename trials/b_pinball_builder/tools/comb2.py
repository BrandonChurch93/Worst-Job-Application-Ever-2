import sys
from PIL import Image, ImageFilter
import numpy as np
def comb(p, c, R):
    im=np.asarray(Image.open(p).convert('L'),dtype=float)
    x,y=c
    a=im[y-R:y+R,x-R:x+R]
    med=np.asarray(Image.fromarray(a.astype('uint8')).filter(ImageFilter.MedianFilter(5)),dtype=float)
    yy,xx=np.mgrid[-R:R,-R:R]; m=(xx*xx+yy*yy)<R*R
    return np.abs(a-med)[m].mean()
cs={'20.98':(398,277),'21.00':(497,285),'21.02':(560,290),'0029':(398,277),'0030':(497,285),'0031':(560,290)}
for p in sys.argv[1:]:
    k=[k for k in cs if k in p.split('/')[-1]][0]; c=cs[k]
    print(p, 'ball %.2f arrow %.2f'%(comb(p,c,34), comb(p,(c[0]-8,c[1]+10),18)))
