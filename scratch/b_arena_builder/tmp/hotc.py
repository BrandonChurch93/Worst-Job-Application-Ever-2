import sys
from PIL import Image
import numpy as np
for p in sys.argv[1:]:
    a=np.asarray(Image.open(p).convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
    for name,h in (('R>140 and R>1.6B',(r>140)&(r>1.6*b)),('R>150 and R>G+40 and R>B+60',(r>150)&(r>g+40)&(r>b+60)),('R>180,G<150,B<90',(r>180)&(g<150)&(b<90))):
        print(p.split('/')[-1],name,int(h.sum()))
