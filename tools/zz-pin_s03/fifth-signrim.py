# the sign's gold rim: the topmost row of the picture that holds a run of the rim's gold over the house, pixels under the picture's top
import sys
from PIL import Image
import numpy as np
d=sys.argv[1]; a,b=int(sys.argv[2]),int(sys.argv[3])
for n in range(a,b+1):
    im=np.asarray(Image.open(f'{d}/f{n+3516:06d}.png').convert('RGB')).astype(int)
    R,G,B=im[...,0],im[...,1],im[...,2]
    gold=(R>150)&(G>90)&(G<R-25)&(B<G-30)&(B<120)
    gold[:,:150]=False; gold[:,800:]=False; gold[200:,:]=False
    rows=gold.sum(axis=1); ys=np.nonzero(rows>=5)[0]
    print(n,'gold rows from',ys[:1].tolist(),'count',rows[ys[0]] if len(ys) else 0)
