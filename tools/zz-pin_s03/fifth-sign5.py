# the sign's plate: per picture, the pale pixels (least channel over 170) in the band of rows under the sign's gold rim; their mean level
import sys
from PIL import Image
import numpy as np
def plate(p):
    im=np.asarray(Image.open(p).convert('RGB')).astype(int)
    R,G,B=im[...,0],im[...,1],im[...,2]
    gold=(R>150)&(G>90)&(G<R-25)&(B<G-30)&(B<120); gold[:,:150]=False; gold[:,800:]=False; gold[200:,:]=False
    ys=np.nonzero(gold.sum(axis=1)>=5)[0]; top=ys[0]
    band=im[top+3:top+45,150:800]; m=(band.min(axis=2)>110)&(band[...,0]>150)
    return top,m.sum(),band[m].mean(), np.median(band[m])
for a in sys.argv[1:]:
    d,n=a.split(':'); n=int(n); t,c,v,md=plate(f'{d}/f{n+3516:06d}.png'); print(a,'rim row %d, plate pixels %d, mean %.1f median %.0f'%(t,c,v,md))
