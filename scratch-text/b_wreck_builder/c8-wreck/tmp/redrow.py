# Red share of a picture outside the Submit button's face, in 100: px with red over 150 and red over twice green. second: orange-bright (red over 200, green over 60).
import sys, os, numpy as np
from PIL import Image
def fig(p):
    a=np.asarray(Image.open(p).convert('RGB')).astype(int); r,g,b=a[...,0],a[...,1],a[...,2]
    btn=(r>215)&(g>85)&(g<150)&(b<70)
    red=(r>150)&(r>2*g)&~btn
    return 100*red.mean(), 100*((r>200)&(g>60)&(r>2*g)&~btn).mean(), int((a.min(axis=2)>240).sum())
if __name__=='__main__':
    for d in sys.argv[1].split(','):
        for f in sys.argv[2].split(','):
            p=f's47/{d}/f{f}.png'
            if os.path.exists(p): print(d,f,'red %.2f orange-bright %.2f white px %d'%fig(p))
